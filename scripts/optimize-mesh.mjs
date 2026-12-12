// Losslessly compress the generated vertex streams with the standard glTF extension.
import { readFileSync, writeFileSync } from 'node:fs'
import meshopt from 'meshoptimizer'

const path = new URL('../public/art/continuum.glb', import.meta.url)
const file = readFileSync(path)
const jsonSize = file.readUInt32LE(12)
const gltf = JSON.parse(file.toString('utf8', 20, 20 + jsonSize))
if (gltf.extensionsRequired?.includes('EXT_meshopt_compression')) process.exit(0)

await meshopt.MeshoptEncoder.ready
const original = file.subarray(28 + jsonSize)
const chunks = []
let offset = 0

for (const [index, view] of gltf.bufferViews.entries()) {
  const accessor = gltf.accessors.find(item => item.bufferView === index)
  const stride = view.byteStride ?? view.byteLength / accessor.count
  const mode = accessor.type === 'SCALAR' ? 'TRIANGLES' : 'ATTRIBUTES'
  const source = original.subarray(view.byteOffset, view.byteOffset + view.byteLength)
  const packed = Buffer.from(meshopt.MeshoptEncoder.encodeGltfBuffer(source, accessor.count, stride, mode))
  view.extensions = { EXT_meshopt_compression: {
    buffer: 0, byteOffset: offset, byteLength: packed.length, byteStride: stride, count: accessor.count, mode,
  } }
  view.buffer = 1
  chunks.push(packed)
  const pad = (4 - packed.length % 4) % 4
  if (pad) chunks.push(Buffer.alloc(pad))
  offset += packed.length + pad
}

gltf.extensionsUsed = [...(gltf.extensionsUsed ?? []), 'EXT_meshopt_compression']
gltf.extensionsRequired = [...(gltf.extensionsRequired ?? []), 'EXT_meshopt_compression']
gltf.buffers = [
  { byteLength: offset },
  { byteLength: original.length, extensions: { EXT_meshopt_compression: { fallback: true } } },
]
const json = Buffer.from(JSON.stringify(gltf))
const padded = Buffer.alloc((json.length+3) & ~3, 0x20)
json.copy(padded)
const header = Buffer.alloc(20)
header.write('glTF')
header.writeUInt32LE(2, 4)
header.writeUInt32LE(28+padded.length+offset, 8)
header.writeUInt32LE(padded.length, 12)
header.write('JSON', 16)
const binaryHeader = Buffer.alloc(8)
binaryHeader.writeUInt32LE(offset)
binaryHeader.write('BIN', 4)
writeFileSync(path, Buffer.concat([header, padded, binaryHeader, ...chunks]))
console.log('Sculpture mesh:', file.length, '→', header.readUInt32LE(8), 'bytes')
