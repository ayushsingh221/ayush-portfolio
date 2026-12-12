import { useLayoutEffect, useMemo } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { Euler, Mesh, Object3D, Quaternion, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import type { Pose } from './pose'

/**
 * Drives a rigged GLB with the shared Pose. Works with common humanoid rigs
 * (Mixamo, Avaturn, Ready-Player-Me-style half bodies): bones are matched by name suffix,
 * facial expressions by ARKit blendshape names when present.
 * If a rig uses different axes, tune ARM_RAISE / FOREARM_SWING below.
 */
const ARM_RAISE = new Vector3(0, 0, 1)   // local axis the right upper arm lifts around
const FOREARM_SWING = new Vector3(0, 0, 1)

const BONES = {
  head: /head$/i, neck: /neck$/i, chest: /(spine2|chest|upperchest)$/i,
  eyeL: /lefteye$/i, eyeR: /righteye$/i, arm: /rightarm$/i, forearm: /rightforearm$/i,
}

export function GlbAvatar({ url, pose }: { url: string; pose: () => Pose }) {
  const gltf = useLoader(GLTFLoader, url, loader => loader.setMeshoptDecoder(MeshoptDecoder))

  const rig = useMemo(() => {
    const found: Partial<Record<keyof typeof BONES, Object3D>> = {}
    const morphs: Mesh[] = []
    gltf.scene.traverse(o => {
      for (const [key, re] of Object.entries(BONES) as [keyof typeof BONES, RegExp][]) {
        if (!found[key] && re.test(o.name)) found[key] = o
      }
      const mesh = o as Mesh
      if (mesh.isMesh && mesh.morphTargetDictionary) morphs.push(mesh)
    })
    const rest = new Map<Object3D, Quaternion>()
    Object.values(found).forEach(b => b && rest.set(b, b.quaternion.clone()))
    return { bones: found, morphs, rest }
  }, [gltf])

  // Frame the model like the placeholder: head at y≈0.25, scaled to a comparable size.
  useLayoutEffect(() => {
    const { head, chest } = rig.bones
    gltf.scene.updateMatrixWorld(true)
    if (!head) return
    const h = head.getWorldPosition(new Vector3())
    const c = chest ? chest.getWorldPosition(new Vector3()) : h.clone().setY(h.y - .5)
    const scale = 1.25 / Math.max(.05, h.distanceTo(c))
    gltf.scene.scale.setScalar(scale)
    gltf.scene.position.set(-h.x * scale, .25 - h.y * scale, -h.z * scale)
  }, [gltf, rig])

  const e = useMemo(() => new Euler(), [])
  const q = useMemo(() => new Quaternion(), [])

  useFrame(() => {
    const p = pose()
    const { bones, rest, morphs } = rig
    const apply = (bone: Object3D | undefined, x: number, y: number, z: number) => {
      if (!bone) return
      bone.quaternion.copy(rest.get(bone)!).multiply(q.setFromEuler(e.set(x, y, z, 'YXZ')))
    }
    apply(bones.neck, p.pitch * .4, p.yaw * .4, p.roll * .4)
    apply(bones.head, p.pitch * .6, p.yaw * .6, p.roll * .6)
    apply(bones.chest, p.breath * .01, p.yaw * .12, 0)
    apply(bones.eyeL, p.eyeY * .25, p.eyeX * .35, 0)
    apply(bones.eyeR, p.eyeY * .25, p.eyeX * .35, 0)
    if (bones.arm) bones.arm.quaternion.copy(rest.get(bones.arm)!).multiply(q.setFromAxisAngle(ARM_RAISE, p.raise * 1.9))
    if (bones.forearm) bones.forearm.quaternion.copy(rest.get(bones.forearm)!).multiply(q.setFromAxisAngle(FOREARM_SWING, p.raise * .5 + p.swing * .4))
    for (const mesh of morphs) {
      const dict = mesh.morphTargetDictionary!, inf = mesh.morphTargetInfluences!
      const set = (name: string, v: number) => { const i = dict[name]; if (i !== undefined) inf[i] = v }
      set('eyeBlinkLeft', p.blink); set('eyeBlinkRight', p.blink)
      set('mouthSmileLeft', p.smile * .6); set('mouthSmileRight', p.smile * .6)
      set('browInnerUp', p.brow * .5)
    }
  })

  return <primitive object={gltf.scene} />
}
