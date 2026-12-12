"""Build the original Continuum mesh, its studio matcap, and a matching still.
Run from any directory with Python, NumPy and Pillow. All assets are local.
"""
from pathlib import Path
import json
import struct
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "art"
OUT.mkdir(parents=True, exist_ok=True)
TAU = 2 * np.pi


def unit(a):
    return a / np.maximum(np.linalg.norm(a, axis=-1, keepdims=True), 1e-12)


def rotation(x, y, z):
    cx, cy, cz = np.cos([x, y, z])
    sx, sy, sz = np.sin([x, y, z])
    return np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])


def studio(size=768):
    # A local studio environment reflected by a chrome sphere. Wide softboxes
    # and slim strip lights describe the bends without an external HDRI.
    y, x = np.mgrid[:size, :size]
    nx = (x + .5) / size * 2 - 1
    ny = 1 - (y + .5) / size * 2
    rr = nx * nx + ny * ny
    nz = np.sqrt(np.maximum(0, 1 - rr))
    rx, ry, rz = 2 * nx * nz, 2 * ny * nz, 2 * nz * nz - 1
    theta, elev = np.arctan2(rx, rz), np.arcsin(np.clip(ry, -1, 1))
    color = np.zeros((*rr.shape, 3)) + [.029, .034, .036]
    color += (.13 + .12 * ry)[..., None] * [.75, .81, .85]

    def softbox(azimuth, elevation, width, height, softness, strength, rgb, tilt=0):
        u = (theta - azimuth + np.pi) % TAU - np.pi
        v = elev - elevation
        a, b = u * np.cos(tilt) + v * np.sin(tilt), v * np.cos(tilt) - u * np.sin(tilt)
        mask = (1 + np.tanh((width - abs(a)) / softness)) * (1 + np.tanh((height - abs(b)) / softness)) * .25
        color[:] += strength * mask[..., None] * rgb

    softbox(-1.08, .64, .85, .53, .18, .68, [1, .99, .96], -.27)
    softbox(-1.10, .83, .80, .11, .065, .22, [1, 1, 1], -.27)
    softbox(.85, .78, .62, .73, .27, .63, [.89, .94, 1], .3)
    softbox(1.58, -.19, .075, .88, .043, .74, [1, 1, 1], -.12)
    softbox(-2.32, -.05, .17, .96, .085, .87, [.90, .95, 1], .17)
    softbox(2.78, .46, .72, .14, .08, .84, [1, 1, .96], -.10)
    softbox(-.45, -.89, .92, .22, .16, .43, [.90, .93, .96], .19)
    softbox(-1.04, -.48, .32, .052, .042, .57, [.98, 1, .90], -.18)
    softbox(2.08, -.60, .37, .25, .13, .52, [.66, .93, .22], -.28)
    softbox(-.1, .03, .045, .84, .025, .29, [.91, .98, 1], -.7)
    fresnel = (1 - nz) ** 3
    color = color * (1 - .33 * fresnel[..., None]) + fresnel[..., None] * [.60, .64, .62]
    return (np.clip(color, 0, 1) * 255 + .5).astype(np.uint8)


def knot():
    steps, sides = 208, 112
    t = np.arange(steps) * TAU / steps
    radius = 1.03 + .66 * np.cos(3*t+.16)
    path = np.stack([1.04*radius*np.cos(2*t), radius*np.sin(2*t), .76*np.sin(3*t+.16)], axis=1)
    tangent = unit(np.roll(path, -1, axis=0) - np.roll(path, 1, axis=0))
    side = unit(np.cross(tangent, [0, 0, 1]))
    up = unit(np.cross(side, tangent))
    angle = .46*np.sin(2*t+.7) + .24*np.cos(3*t) + .12
    a = side*np.cos(angle[:, None]) + up*np.sin(angle[:, None])
    b = up*np.cos(angle[:, None]) - side*np.sin(angle[:, None])
    s = np.arange(sides) * TAU / sides
    co, si = np.cos(s), np.sin(s)
    # Shallow channels run continuously around the laminated metal ribbon.
    ribs = 1 - .063 * (.5 + .5 * np.cos(12*s+.22))**4
    w = .395 + .052*np.sin(2*t+.46)
    h = .308 + .030*np.cos(3*t)
    sx = np.sign(co) * abs(co)**.78 * ribs
    sy = np.sign(si) * abs(si)**.78 * ribs
    pos = path[:, None, :] + (w[:, None]*a)[:, None, :] * sx[None, :, None] + (h[:, None]*b)[:, None, :] * sy[None, :, None]
    dt = np.roll(pos, -1, axis=0) - np.roll(pos, 1, axis=0)
    ds = np.roll(pos, -1, axis=1) - np.roll(pos, 1, axis=1)
    norm = unit(np.cross(dt, ds))
    if np.sum(norm*(pos-path[:, None])) < 0:
        norm = -norm

    # Bake ambient occlusion from neighboring, non-adjacent folds of the knot.
    ao = np.ones((steps, sides))
    for i in range(steps):
        wrapped = np.abs((np.arange(steps)-i+steps//2) % steps - steps//2)
        nearby = path[wrapped > steps*.11][::2]
        v = nearby[None, :, :] - pos[i][:, None, :]
        d = np.linalg.norm(v, axis=2)
        facing = np.maximum(0, np.sum(unit(v) * norm[i][:, None, :], axis=2))
        occlusion = np.max(np.exp(-2.4*np.maximum(d-.29, 0))*facing, axis=1)
        ao[i] = 1 - .78*occlusion
    colors = np.ones(pos.shape) * np.array([.96, .975, 1.0])
    # Enamel follows two of the ribbon's outer channels.
    for center, width, tint in [(.50, .093, [.57, .97, .095]), (3.63, .056, [.68, .92, .30])]:
        distance = np.abs((s-center+np.pi) % TAU - np.pi)
        fill = np.clip((width+.027-distance)/.046, 0, 1)
        colors = colors*(1-fill[None, :, None]) + np.array(tint)[None, None, :]*fill[None, :, None]
    colors *= ao[:, :, None]
    grid = np.arange(steps*sides).reshape(steps, sides)
    next_t, next_s = np.roll(grid, -1, axis=0), np.roll(grid, -1, axis=1)
    diagonal = np.roll(next_t, -1, axis=1)
    faces = np.stack([grid, next_t, next_s, next_s, next_t, diagonal], axis=2).reshape(-1, 3)
    pos = pos.reshape(-1, 3)
    norm = norm.reshape(-1, 3)
    if np.dot(np.cross(pos[faces[0, 1]]-pos[faces[0, 0]],pos[faces[0, 2]]-pos[faces[0, 0]]),norm[faces[0, 0]]) < 0:
        faces = faces[:, ::-1]
    pose = rotation(-.29, .31, .69)
    return pos @ pose.T, norm @ pose.T, colors.reshape(-1, 3), faces


def triangulate(points):
    # Ear clipping for the small, concave letter outlines.
    def cross(a, b, c):
        return (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])
    remaining = list(range(len(points)))
    if sum(points[i][0]*points[(i+1)%len(points)][1]-points[i][1]*points[(i+1)%len(points)][0] for i in remaining) < 0:
        remaining.reverse()
    tris = []
    while len(remaining) > 3:
        for j, k in enumerate(remaining):
            i, l = remaining[j-1], remaining[(j+1)%len(remaining)]
            a, b, c = points[i], points[k], points[l]
            if cross(a,b,c) <= 0: continue
            if any(min(cross(a,b,points[p]),cross(b,c,points[p]),cross(c,a,points[p])) >= 0 for p in remaining if p not in (i,k,l)): continue
            tris.append([i,k,l])
            remaining.pop(j)
            break
        else: raise ValueError("Invalid monogram outline")
    return tris + [remaining]


def monogram():
    mark = json.loads((ROOT / "src/art/mark.json").read_text())
    vertices, normals, colors, faces = [], [], [], []
    def triangle(a,b,c,tint):
        n = unit(np.cross(b-a,c-a))
        j = len(vertices)
        vertices.extend([a,b,c]); normals.extend([n]*3); colors.extend([tint]*3); faces.append([j,j+1,j+2])
    for line, polygon in enumerate(mark["polygons"]):
        p = np.array([[(x-42.5)*.0083,(13-y)*.0083] for x,y in polygon])
        front = np.column_stack([p, np.zeros(len(p))+.032])
        back = np.column_stack([p, np.zeros(len(p))-.032])
        tint = [.64,.96,.19] if line==len(mark["polygons"])-1 else [.88,.94,.96]
        for a,b,c in triangulate(p):
            triangle(front[a],front[b],front[c],tint); triangle(back[c],back[b],back[a],tint)
        for j in range(len(p)):
            k = (j+1)%len(p)
            triangle(front[j],back[j],front[k],tint); triangle(front[k],back[j],back[k],tint)
    r = rotation(-.31, .17, -.22)
    return np.array(vertices) @ r.T + [1.15,-1.40,1.10], np.array(normals) @ r.T, np.array(colors), np.array(faces)


def save_glb(positions, normals, colors, indices):
    blobs, views, accessors = [],[],[]
    def field(array, component, kind, limits=False, normalized=False):
        raw = array.tobytes()
        views.append(dict(buffer=0, byteOffset=sum(map(len,blobs)), byteLength=len(raw)))
        blobs.append(raw + b'\0'*((-len(raw))%4))
        item = dict(bufferView=len(views)-1,componentType=component,count=len(array),type=kind)
        if limits: item.update(min=array.min(axis=0).tolist(),max=array.max(axis=0).tolist())
        if normalized: item["normalized"]=True
        accessors.append(item)
        return len(accessors)-1
    p = field((np.round(positions*8192)/8192).astype('<f4'),5126,'VEC3',True)
    normal_bytes = np.column_stack([np.round(normals*127), np.zeros(len(normals))]).astype('i1')
    n = field(normal_bytes,5120,'VEC3',normalized=True)
    views[n]['byteStride'] = 4
    # glTF vertex colors are linear. RGBA keeps attributes four-byte aligned.
    rgba = np.column_stack([np.clip(colors,0,1)**2.2, np.ones(len(colors))])
    c = field((rgba*255+.5).astype('u1'),5121,'VEC4',normalized=True)
    ind = field(indices.reshape(-1).astype('<u2'),5123,'SCALAR')
    binary = b''.join(blobs)
    doc = dict(asset=dict(version="2.0",generator="ASR Continuum Studio"),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0,name="Continuum")],meshes=[dict(primitives=[dict(attributes={"POSITION":p,"NORMAL":n,"COLOR_0":c},indices=ind,material=0)])],materials=[dict(name="Polished alloy and enamel",doubleSided=True,pbrMetallicRoughness=dict(metallicFactor=.96,roughnessFactor=.19))],buffers=[dict(byteLength=len(binary))],bufferViews=views,accessors=accessors)
    doc['extensionsUsed'] = ['KHR_mesh_quantization']
    doc['extensionsRequired'] = ['KHR_mesh_quantization']
    encoded=json.dumps(doc,separators=(',',':')).encode()
    encoded+=b' '*((-len(encoded))%4)
    glb=struct.pack('<4sII',b'glTF',2,28+len(encoded)+len(binary))+struct.pack('<I4s',len(encoded),b'JSON')+encoded+struct.pack('<I4s',len(binary),b'BIN\0')+binary
    (OUT / 'continuum.glb').write_bytes(glb)


def poster(points, normals, colors, faces, matcap, size=1050):
    # Orthographic, z-buffered render with per-pixel interpolated normals.
    scale = size / 4.40
    xy = points[:, :2] * [scale, -scale] + [size*.5,size*.5]
    zbuffer = np.full((size,size), -np.inf)
    canvas = np.zeros((size,size,4), dtype=np.uint8)
    for tri in faces:
        vs = xy[tri]; x0,y0 = np.maximum(np.floor(vs.min(0)).astype(int),0)
        x1,y1 = np.minimum(np.ceil(vs.max(0)).astype(int)+1,size)
        if x0>=x1 or y0>=y1: continue
        ax,ay=vs[0]; bx,by=vs[1]; cx,cy=vs[2]
        den=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
        if abs(den) < 1e-8: continue
        yy,xx = np.mgrid[y0:y1,x0:x1].astype(float)+.5
        u=((by-cy)*(xx-cx)+(cx-bx)*(yy-cy))/den
        v=((cy-ay)*(xx-cx)+(ax-cx)*(yy-cy))/den
        w=1-u-v
        depths=u*points[tri[0],2]+v*points[tri[1],2]+w*points[tri[2],2]
        patch=zbuffer[y0:y1,x0:x1]
        visible=(u>=0)&(v>=0)&(w>=0)&(depths>patch)
        if not np.any(visible): continue
        patch[visible]=depths[visible]
        weights=np.stack([u[visible],v[visible],w[visible]],axis=1)
        n=unit(weights @ normals[tri])
        n[n[:,2]<0]*=-1
        col=weights @ colors[tri]
        mx=np.clip(((n[:,0]*.495+.5)*len(matcap)).astype(int),0,len(matcap)-1)
        my=np.clip(((.5-n[:,1]*.495)*len(matcap)).astype(int),0,len(matcap)-1)
        dst=canvas[y0:y1,x0:x1]
        dst[visible, :3]=np.clip(matcap[my,mx]*col,0,255).astype(np.uint8)
        dst[visible, 3]=255
    image=Image.fromarray(canvas).resize((840,840), Image.Resampling.LANCZOS)
    image.save(OUT/'continuum.webp',quality=94,method=6)
    image.thumbnail((420,420),Image.Resampling.LANCZOS)
    image.save(OUT/'continuum-small.webp',quality=90,method=6)


def social_cover():
    cover = Image.new('RGB', (1200, 630), '#090909')
    draw = ImageDraw.Draw(cover)
    def font(size, italic=False):
        for name in (['georgiai.ttf','DejaVuSerif-Italic.ttf'] if italic else ['arial.ttf','DejaVuSans.ttf']):
            try: return ImageFont.truetype(name, size=size)
            except OSError: pass
        return ImageFont.load_default(size=size)
    logo = json.loads((ROOT / 'src/art/mark.json').read_text())['polygons']
    for i, polygon in enumerate(logo):
        draw.polygon([(62+x*.85,52+y*.85) for x,y in polygon],fill='#c5ff4a' if i==len(logo)-1 else '#f5f5f5')
    draw.text((62,153), 'AYUSH SINGH RATHORE', font=font(19), fill='#c8cabe')
    draw.text((57,194), 'Product', font=font(94), fill='#f5f5f5')
    draw.text((54,286), 'Designer.', font=font(104,True), fill='#c5ff4a')
    draw.text((62,487), 'AI products  /  SaaS  /  Healthcare', font=font(23), fill='#a1a59a')
    art = Image.open(OUT/'continuum.webp').convert('RGBA').resize((590,590),Image.Resampling.LANCZOS)
    cover.paste(art,(567,15),art)
    cover.save(OUT/'portfolio-cover.jpg', quality=90, optimize=True)


if __name__ == "__main__":
    material=studio()
    Image.fromarray(material).save(OUT/'studio.webp',quality=96,method=6)
    first, second = knot(), monogram()
    p,n,c=(np.concatenate([first[i],second[i]]) for i in range(3))
    faces=np.concatenate([first[3],second[3]+len(first[0])])
    save_glb(p,n,c,faces)
    subprocess.run(['node', str(ROOT/'scripts/optimize-mesh.mjs')], check=True)
    poster(p,n,c,faces,material)
    social_cover()
