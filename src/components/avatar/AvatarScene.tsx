import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MathUtils, PMREMGenerator, Vector3 } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { RefObject } from 'react'
import { Character } from './Character'
import { GlbAvatar } from './GlbAvatar'
import { AVATAR_MODEL_URL } from './config'
import { createPoseSolver } from './pose'
import type { AvatarInput, Pose } from './pose'
import type { Theme } from '../../lib/theme'

type Props = {
  input: RefObject<AvatarInput>
  theme: Theme
  active: boolean
  onReady: () => void
  onLost: () => void
}

const HERO_CAM = new Vector3(0, -.55, 9.6), HERO_LOOK = new Vector3(0, -.55, 0)
const DOCK_CAM = new Vector3(0, .1, 6.4), DOCK_LOOK = new Vector3(0, .1, 0)

function Rig({ input, theme, onReady, reduced }: Omit<Props, 'active' | 'onLost'> & { reduced: boolean }) {
  const solve = useMemo(createPoseSolver, [])
  // Seeded so a model reading it before the first solve still has a valid pose
  // (child useFrame callbacks subscribe before the parent's; one frame of latency is invisible).
  const pose = useRef<Pose>(useMemo(() => ({ ...solve(input.current, 0, 0, performance.now()) }), [solve, input]))
  const look = useMemo(() => new Vector3(), [])
  const { camera, invalidate } = useThree()

  useEffect(() => {
    const frame = requestAnimationFrame(onReady)
    return () => cancelAnimationFrame(frame)
  }, [onReady])
  useEffect(() => { invalidate() }, [theme, invalidate])

  useFrame(({ clock }, delta) => {
    const p = solve(input.current, clock.elapsedTime, Math.min(delta, .05), performance.now())
    pose.current = p
    camera.position.lerpVectors(HERO_CAM, DOCK_CAM, p.dock)
    look.lerpVectors(HERO_LOOK, DOCK_LOOK, p.dock)
    camera.lookAt(look)
    if (reduced && Math.abs(p.dock - (input.current.docked ? 1 : 0)) > .002) invalidate()
  })

  const getPose = () => pose.current
  return AVATAR_MODEL_URL
    ? <GlbAvatar url={AVATAR_MODEL_URL} pose={getPose} />
    : <Character pose={getPose} />
}

export default function AvatarScene({ input, theme, active, onReady, onLost }: Props) {
  const reduced = input.current.reduced
  const dark = theme === 'dark'
  return <Canvas
    shadows="soft"
    frameloop={!active ? 'never' : reduced ? 'demand' : 'always'}
    dpr={[1, 1.75]}
    camera={{ position: HERO_CAM.toArray(), fov: 25, near: .1, far: 40 }}
    gl={{ alpha: true, antialias: true, powerPreference: 'low-power' }}
    onCreated={({ gl }) => {
      gl.setClearColor(0x000000, 0)
      gl.domElement.addEventListener('webglcontextlost', onLost, { once: true })
    }}>
    <hemisphereLight args={[dark ? '#E8E2D6' : '#FFF8EE', dark ? '#2A241E' : '#8C7B68', dark ? .5 : .6]} />
    <directionalLight position={[3, 4.5, 5]} intensity={dark ? 1.7 : 1.9} color="#FFF4E6" castShadow
      shadow-mapSize={[1024, 1024]} shadow-bias={-.0004} shadow-normalBias={.02} shadow-radius={6}
      shadow-camera-left={-2.5} shadow-camera-right={2.5} shadow-camera-top={2.5} shadow-camera-bottom={-3} shadow-camera-near={1} shadow-camera-far={16} />
    <directionalLight position={[-4, 1.5, 2.5]} intensity={.45} color="#E9EEF5" />
    {/* Soft olive rim from behind — the only accent in the scene */}
    <directionalLight position={[-2.5, 2.5, -4]} intensity={dark ? 1.6 : 1.0} color={dark ? '#FF9A5A' : '#E8A070'} />
    <Studio intensity={dark ? .4 : .5} />
    <Suspense fallback={null}>
      <Rig input={input} theme={theme} onReady={onReady} reduced={reduced} />
    </Suspense>
    <AdaptiveDpr active={active && !reduced} />
  </Canvas>
}

/** Keeps very slow devices honest: drops pixel ratio if frames get long. */
function AdaptiveDpr({ active }: { active: boolean }) {
  const { gl, setDpr } = useThree()
  const slow = useRef(0)
  useFrame((_, delta) => {
    if (!active) return
    slow.current = delta > 1 / 40 ? slow.current + 1 : Math.max(0, slow.current - 1)
    if (slow.current > 90) { setDpr(MathUtils.clamp(gl.getPixelRatio() - .25, 1, 2)); slow.current = 0 }
  })
  return null
}

/** Soft studio reflections for the physical materials (skin sheen, eye clearcoat, hair). */
function Studio({ intensity }: { intensity: number }) {
  const { gl, scene, invalidate } = useThree()
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const env = pmrem.fromScene(room, .04).texture
    scene.environment = env
    room.dispose?.()
    pmrem.dispose()
    invalidate()
    return () => { scene.environment = null; env.dispose() }
  }, [gl, scene, invalidate])
  useEffect(() => { scene.environmentIntensity = intensity; invalidate() }, [scene, intensity, invalidate])
  return null
}
