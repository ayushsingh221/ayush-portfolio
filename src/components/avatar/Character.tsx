import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CapsuleGeometry, CylinderGeometry, Group, LatheGeometry, MathUtils, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, SphereGeometry, TorusGeometry, Vector2, Vector3 } from 'three'
import { capGeometry, eyeTexture, faceZ, hairGeometry, headGeometry, tube } from './characterGeometry'
import type { Pose } from './pose'

/**
 * A stylised, fully 3D character (Pixar-like proportions): sculpted head, painted eyes with
 * lids that blink, clumped black hair, light stubble, and a white Madrid-style football shirt
 * (navy and gold collar, gold-trimmed short sleeves, a plain gold badge; no club crest or sponsor).
 * Driven every frame by the shared Pose: head turn, eye tracking, blinks, smile, brows and a wave.
 */
const C = {
  // Warm medium-brown Indian skin tone, black hair, dark brown eyes and light stubble.
  skin: '#C28560', blush: '#B66F4E', nose: '#BC7C57', ear: '#AD6F4E', stubble: '#5A3A2A',
  hair: '#14100E', brow: '#120E0B', lash: '#0E0A08', lip: '#86483C',
  shirt: '#F5F4F0', navy: '#1C2B4D', gold: '#C9A24A',
}

// Eye placement (head-local)
const EYE_X = .255, EYE_Y = .0, EYE_R = .158
const eyeZ = faceZ(EYE_X, EYE_Y) - .068
const LID_OPEN = -.62, LID_CLOSED = .82

// Shirt silhouette: (radius, y) revolved, then flattened front-to-back.
const BODY: [number, number][] = [[.26, -1.05], [.46, -1.1], [.76, -1.17], [.98, -1.3], [1.1, -1.5], [1.15, -1.8], [1.16, -2.3], [1.15, -3.1]]
const BODY_DEPTH = .6, BODY_Z = -.05
// Crew collar radius, where the neck meets the shoulders.
const COLLAR_R = .27
// The body sits higher than the sculpt origin so the neck reads short and sturdy.
const BODY_Y = .36
const HEAD_SCALE = 1.08
const bodyR = (y: number) => {
  for (let i = 1; i < BODY.length; i++) if (y >= BODY[i][1]) {
    const [r0, y0] = BODY[i - 1], [r1, y1] = BODY[i]
    return MathUtils.lerp(r0, r1, (y - y0) / (y1 - y0))
  }
  return BODY[BODY.length - 1][0]
}
const chestZ = (x: number, y: number) => Math.sqrt(Math.max(0, bodyR(y) ** 2 - x * x)) * BODY_DEPTH + BODY_Z

export function Character({ pose }: { pose: () => Pose }) {
  const root = useRef<Group>(null)
  const head = useRef<Group>(null)
  const body = useRef<Group>(null)
  const eyes = useRef<Mesh[]>([])
  const lids = useRef<Group[]>([])
  const brows = useRef<Group[]>([])
  const mouth = useRef<Group>(null)
  const arm = useRef<Group>(null)
  const forearm = useRef<Group>(null)

  const mats = useMemo(() => {
    const skinParams = { roughness: .52, sheen: .5, sheenColor: '#F0C09C', sheenRoughness: .45 }
    return {
      face: new MeshPhysicalMaterial({ ...skinParams, vertexColors: true }),
      skin: new MeshPhysicalMaterial({ ...skinParams, color: C.skin }),
      nose: new MeshPhysicalMaterial({ ...skinParams, color: C.nose }),
      ear: new MeshPhysicalMaterial({ ...skinParams, color: C.ear }),
      hair: new MeshPhysicalMaterial({ color: C.hair, roughness: .42, sheen: 1, sheenColor: '#5A4A42', sheenRoughness: .35 }),
      brow: new MeshPhysicalMaterial({ color: C.brow, roughness: .7 }),
      lash: new MeshPhysicalMaterial({ color: C.lash, roughness: .6 }),
      lip: new MeshPhysicalMaterial({ color: C.lip, roughness: .5 }),
      eye: new MeshPhysicalMaterial({ map: eyeTexture(), roughness: .15, clearcoat: 1, clearcoatRoughness: .04 }),
      glint: new MeshBasicMaterial({ color: '#FFFFFF', toneMapped: false }),
      // Football-shirt fabric: bright white with a soft synthetic sheen.
      shirt: new MeshPhysicalMaterial({ color: C.shirt, roughness: .62, sheen: .6, sheenColor: '#FFFFFF', sheenRoughness: .5 }),
      navy: new MeshPhysicalMaterial({ color: C.navy, roughness: .55, sheen: .4, sheenColor: '#4A5C86', sheenRoughness: .6 }),
      gold: new MeshPhysicalMaterial({ color: C.gold, metalness: .55, roughness: .32, clearcoat: .5 }),
    }
  }, [])

  const geo = useMemo(() => {
    const browPts = (s: number) => [[.08, .25], [.18, .315], [.29, .33], [.4, .28]].map(([x, y]) => new Vector3(s * x, y, faceZ(x, y) + .028))
    const browR = (t: number) => .068 * (1 - .35 * t) * Math.pow(Math.sin(Math.PI * (.04 + t * .92)), .35)
    const mouthPts = [-.14, -.07, 0, .07, .14].map(x => {
      const y = -.47 + .045 * (x / .14) ** 2 + .012 * (x / .14)
      return new Vector3(x, y + .47, faceZ(x, y) - faceZ(0, -.47) + .006)
    })
    // A gold pinstripe down each side of the chest, following the shirt's surface.
    const stripe = (s: number) => [-1.2, -1.45, -1.75, -2.1, -2.5].map(y => {
      const x = s * Math.min(.86, bodyR(y) * .78)
      return new Vector3(x, y, chestZ(x, y) + .006)
    })
    return {
      head: headGeometry(C.skin, C.blush, C.stubble),
      cap: capGeometry(),
      hair: hairGeometry(),
      sphere: new SphereGeometry(1, 48, 32),
      eyeball: new SphereGeometry(EYE_R, 48, 32).rotateX(Math.PI / 2),
      lidUpper: new SphereGeometry(EYE_R * 1.07, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      lidLower: new SphereGeometry(EYE_R * 1.06, 40, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      lash: new TorusGeometry(EYE_R * 1.07, .011, 8, 40, Math.PI).rotateX(Math.PI / 2),
      browL: tube(browPts(-1), browR, 24, 10),
      browR: tube(browPts(1), browR, 24, 10),
      mouth: tube(mouthPts, t => .011 * Math.pow(Math.sin(Math.PI * t), .3) + .004, 24, 8),
      bridge: tube([-.1, -.16, -.22].map(y => new Vector3(0, y, faceZ(0, y) - .01 + (-y - .1) * .4)), t => .035 + .025 * t, 16, 12),
      neck: new CylinderGeometry(.2, .23, .85, 32),
      body: new LatheGeometry(BODY.map(([r, y]) => new Vector2(r, y)).reverse(), 72).scale(1, 1, BODY_DEPTH).translate(0, 0, BODY_Z),
      collar: new TorusGeometry(COLLAR_R, .075, 16, 72).rotateX(Math.PI / 2),
      collarTrim: new TorusGeometry(COLLAR_R + .07, .016, 10, 72).rotateX(Math.PI / 2),
      cuff: new TorusGeometry(.172, .03, 12, 40).rotateX(Math.PI / 2),
      cuffTrim: new TorusGeometry(.176, .01, 8, 40).rotateX(Math.PI / 2),
      stripeL: tube(stripe(-1), () => .012, 32, 6),
      stripeR: tube(stripe(1), () => .012, 32, 6),
      badge: new CylinderGeometry(.085, .085, .02, 32).rotateX(Math.PI / 2),
      badgeInner: new CylinderGeometry(.058, .058, .022, 32).rotateX(Math.PI / 2),
      upper: new CapsuleGeometry(.17, .6, 8, 16),
      lower: new CapsuleGeometry(.15, .55, 8, 16),
    }
  }, [])

  useEffect(() => () => {
    Object.values(mats).forEach(m => { (m as MeshPhysicalMaterial).map?.dispose(); m.dispose() })
    Object.values(geo).forEach(g => g.dispose())
  }, [mats, geo])

  // Everything casts and receives soft shadows, except the eye glints.
  useLayoutEffect(() => {
    root.current?.traverse(o => {
      const m = o as Mesh
      if (!m.isMesh) return
      m.castShadow = m.material !== mats.glint
      m.receiveShadow = m.material !== mats.glint
    })
  }, [mats])

  useFrame(() => {
    const p = pose()
    if (head.current) {
      head.current.rotation.set(p.pitch, p.yaw, p.roll)
      head.current.position.y = .25 + p.breath * .006 + p.brow * .01
    }
    if (body.current) {
      body.current.rotation.y = p.yaw * .18
      body.current.scale.set(1 + p.breath * .004, 1 + p.breath * .007, 1)
    }
    eyes.current.forEach(e => e?.rotation.set(p.eyeY * .32, p.eyeX * .42, 0))
    const open = LID_OPEN + Math.max(0, p.eyeY) * .1 + p.smile * .08
    lids.current.forEach(l => { if (l) l.rotation.x = MathUtils.lerp(open, LID_CLOSED, p.blink) })
    brows.current.forEach((b, k) => {
      if (!b) return
      b.position.y = p.brow * .035
      b.rotation.z = (k ? -1 : 1) * p.brow * .06
    })
    mouth.current?.scale.set(1 + p.smile * .22, 1 + p.smile * .9, 1)
    if (arm.current && forearm.current) {
      arm.current.rotation.set(-p.raise * .32, 0, .1 + p.raise * 2.6)
      forearm.current.rotation.z = p.raise * .5 + p.swing * .42
    }
  })

  const eye = (side: 1 | -1, k: number) => <group key={side} position={[side * EYE_X, EYE_Y, eyeZ]}>
    <mesh ref={el => { if (el) eyes.current[k] = el }} geometry={geo.eyeball} material={mats.eye} />
    {/* Glints stay put while the eye turns, like a real reflection. */}
    <mesh geometry={geo.sphere} material={mats.glint} position={[EYE_R * .36, EYE_R * .4, EYE_R * .86]} scale={EYE_R * .14} />
    <mesh geometry={geo.sphere} material={mats.glint} position={[-EYE_R * .22, -EYE_R * .28, EYE_R * .94]} scale={EYE_R * .06} />
    <group ref={el => { if (el) lids.current[k] = el }} rotation-x={LID_OPEN}>
      <mesh geometry={geo.lidUpper} material={mats.skin} />
      <mesh geometry={geo.lash} material={mats.lash} />
    </group>
    <mesh geometry={geo.lidLower} material={mats.skin} rotation-x={.78} />
  </group>

  return <group ref={root}>
    <group ref={body} position-y={BODY_Y}>
      <mesh geometry={geo.body} material={mats.shirt} />
      <mesh geometry={geo.neck} material={mats.skin} position={[0, -.82, -.06]} />
      {/* Crew collar: navy rib with a thin gold line, flattened to sit on the shoulders. */}
      <group position={[0, -1.04, -.05]} rotation-x={-.16} scale={[1.04, 1, .9]}>
        <mesh geometry={geo.collar} material={mats.navy} />
        <mesh geometry={geo.collarTrim} material={mats.gold} position-y={-.045} />
      </group>
      <mesh geometry={geo.stripeL} material={mats.gold} />
      <mesh geometry={geo.stripeR} material={mats.gold} />
      {/* A plain round gold badge on the wearer's left chest: no club crest. */}
      <group position={[.36, -1.5, chestZ(.36, -1.5) + .008]} rotation={[-.2, .32, 0]}>
        <mesh geometry={geo.badge} material={mats.gold} />
        <mesh geometry={geo.badgeInner} material={mats.navy} />
      </group>
      {/* Waving arm: short white sleeve with a navy and gold cuff, then a bare forearm. Hidden inside the torso at rest. */}
      <group ref={arm} position={[.62, -1.38, -.04]}>
        <mesh geometry={geo.upper} material={mats.shirt} position-y={-.38} />
        <mesh geometry={geo.cuff} material={mats.navy} position-y={-.68} />
        <mesh geometry={geo.cuffTrim} material={mats.gold} position-y={-.72} />
        <group ref={forearm} position-y={-.78}>
          <mesh geometry={geo.lower} material={mats.skin} position-y={-.34} />
          <mesh geometry={geo.sphere} material={mats.skin} position-y={-.78} scale={[.15, .19, .09]} />
          <mesh geometry={geo.sphere} material={mats.skin} position={[-.11, -.72, .02]} scale={[.05, .09, .05]} rotation-z={.6} />
        </group>
      </group>
    </group>
    <group ref={head} position-y={.25} rotation-order="YXZ" scale={HEAD_SCALE}>
      <mesh geometry={geo.head} material={mats.face} />
      <mesh geometry={geo.cap} material={mats.hair} />
      <mesh geometry={geo.hair} material={mats.hair} />
      {[-1, 1].map(s => <group key={s} position={[s * .59, -.1, -.06]} rotation-y={s * .45}>
        <mesh geometry={geo.sphere} material={mats.skin} scale={[.07, .17, .12]} />
        <mesh geometry={geo.sphere} material={mats.ear} position={[s * .035, 0, .02]} scale={[.04, .115, .075]} />
      </group>)}
      {eye(-1, 0)}{eye(1, 1)}
      {[-1, 1].map((s, k) => <group key={s} ref={el => { if (el) brows.current[k] = el }}>
        <mesh geometry={s < 0 ? geo.browL : geo.browR} material={mats.brow} />
      </group>)}
      <mesh geometry={geo.bridge} material={mats.skin} />
      <mesh geometry={geo.sphere} material={mats.nose} position={[0, -.25, faceZ(0, -.25) + .05]} scale={[.105, .095, .095]} />
      {[-1, 1].map(s => <mesh key={s} geometry={geo.sphere} material={mats.nose}
        position={[s * .075, -.29, faceZ(.075, -.29) + .005]} scale={[.045, .04, .04]} />)}
      <group ref={mouth} position={[0, -.47, faceZ(0, -.47)]}>
        <mesh geometry={geo.mouth} material={mats.lip} />
      </group>
    </group>
  </group>
}
