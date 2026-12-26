import * as T from 'three'
import { night, reduce, clamp } from '../shared.js'
import { buildStudies } from './wire.js'
import { width } from './paper.js'
export function renderer(el) {
  const cvs = document.createElement('canvas')
  cvs.className = 'ribbon'
  el.append(cvs)
  let gl
  try {
    if (cvs.getContext('webgl2', { alpha: true, antialias: true }))
      gl = new T.WebGLRenderer({ canvas: cvs, antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {}
  let w,
    h,
    pixel,
    items = [],
    view,
    world,
    plane,
    light,
    lines,
    frames
  let fallback = gl ? null : cvs.getContext('2d')
  if (gl) {
    gl.setClearColor(0, 0)
    gl.autoClear = false
    plane = new T.PlaneGeometry(2, 2, 1, 220)
    view = new T.OrthographicCamera(-1, 1, 1, -1, 0, 10)
    view.position.z = 2
    world = new T.Scene()
    lines = new T.Scene()
    light = new T.LineBasicMaterial({ color: 0xdddddd, transparent: true, opacity: 0.6 })
    // True 3D wire studies in the space beyond the roll.
    frames = buildStudies(light)
    lines.add(...frames)
  }
  function change(sheets) {
    if (!gl) {
      items = sheets
      return
    }
    for (const o of items) {
      world.remove(o.mesh)
      o.tex.dispose()
      o.mesh.material.dispose()
    }
    items = sheets.map((s) => {
      const tex = new T.CanvasTexture(s.img)
      tex.colorSpace = T.NoColorSpace
      tex.anisotropy = 4
      const u = {
        sheet: { value: tex },
        bounds: { value: new T.Vector2(s.top, s.h) },
        params: { value: new T.Vector4() },
        shape: { value: new T.Vector3() },
        film: { value: tex },
        crop: { value: new T.Vector4(0, 0, 0, 0) },
        frame: { value: new T.Vector2() },
      }
      const mat = new T.ShaderMaterial({
        side: T.DoubleSide,
        depthWrite: false,
        depthTest: false,
        uniforms: u,
        vertexShader: `uniform vec4 params;uniform vec3 shape;uniform vec2 bounds;varying vec2 texPos;varying float bright;
    void main(){
      float t=1.-uv.y;
      float width=shape.x+shape.y*t+shape.z*t*t;
      float sy=params.x+params.y*t+params.z*t*t+params.w*t*t*t;
      texPos=vec2(uv.x,(sy-bounds.x)/bounds.y);
      bright=.64+.36*smoothstep(-.08,.52,t);
      gl_Position=vec4(position.x*width,position.y,0.,1.);
    }`,
        fragmentShader: `uniform sampler2D sheet;uniform sampler2D film;uniform vec4 crop;uniform vec2 frame;varying vec2 texPos;varying float bright;
    void main(){
     if(texPos.y<0.||texPos.y>=1.)discard;
     vec3 col=texture2D(sheet,vec2(texPos.x,1.-texPos.y)).rgb;
     vec2 p=(texPos-crop.xy)/max(crop.zw,vec2(.0001));
     if(crop.z>.0&&min(p.x,p.y)>0.&&max(p.x,p.y)<1.){
       p=(p-.5)*frame+.5;
       col=texture2D(film,vec2(p.x,1.-p.y)).rgb;
     }
     float edge=1.-smoothstep(.0,fwidth(texPos.x)*1.35,min(texPos.x,1.-texPos.x));
     gl_FragColor=vec4(mix(col*bright,vec3(.92),edge*.84),1.);
    }`,
      })
      const mesh = new T.Mesh(plane, mat)
      mesh.frustumCulled = false
      world.add(mesh)
      return { s, u, tex, mesh }
    })
  }
  function size(W, H, dpr) {
    w = W
    h = H
    pixel = Math.min(dpr, 1.65)
    if (gl) {
      gl.setPixelRatio(pixel)
      gl.setSize(w, h, false)
    } else {
      cvs.width = w * pixel
      cvs.height = h * pixel
      fallback.setTransform(pixel, 0, 0, pixel, 0, 0)
    }
  }
  let moving, clip
  function draw(map, now, mouse, film) {
    if (!gl) {
      fallback.clearRect(0, 0, w, h)
      for (let y = 0; y < h; y += 2) {
        let ay = map.sy(y / h),
          s = items.find((o) => ay >= o.top && ay < o.bottom)
        if (!s) continue
        const ww = map.sw(y / h) * w
        fallback.drawImage(
          s.img,
          0,
          (ay - s.top) * s.ratio,
          s.img.width,
          Math.max(1, (map.sy((y + 2) / h) - ay) * s.ratio),
          (w - ww) / 2,
          y,
          ww,
          2.35,
        )
      }
      return
    }
    light.color.set(night ? 0xdddddd : 0x385242)
    for (let i = 0; i < frames.length; i++) {
      const item = frames[i],
        x = i % 2 === 0 ? 1 : -1
      const f = ((i * 0.27 + 0.17 - map.scroll * 0.00021 + 9.65) % 1.64) - 0.134
      item.position.set(
        x * (0.721 + 0.154 * f + Math.sin(i * 2.5) * 0.04) + mouse.x * 0.03,
        1 - f * 2 + mouse.y * 0.045,
        0.2,
      )
      let s = (0.06 + 0.054 * f) * Math.min(w, h)
      item.scale.set((s / w) * 2, (s / h) * 2, 0.125)
      item.rotation.set(
        -0.48 + 0.47 * Math.sin(i + now * 0.00067) + mouse.y * 0.27,
        0.42 + map.scroll * 0.00062 + mouse.x * 0.43 + now * 0.0001 + i,
        0.24 * Math.cos(now * 0.00026 + i) - 0.14 + i * 0.18,
      )
      item.visible = !map.mobile && f < 0.78 && f > 0.106
    }
    if (clip !== film?.video) {
      moving?.dispose()
      moving = null
      clip = film?.video
      if (clip) {
        moving = new T.VideoTexture(clip)
        moving.minFilter = T.LinearFilter
      }
    }
    for (let { s, u, tex, mesh } of items) {
      mesh.visible = map.sy(1) >= s.top && map.sy(0) < s.bottom
      if (!mesh.visible) continue
      u.params.value.fromArray(map.p)
      u.shape.value.fromArray(map.f)
      if (moving && film.hit.y >= s.top && film.hit.y < s.bottom) {
        const { x, y, w: fw, h: fh } = film.hit.film
        u.film.value = moving
        u.crop.value.set(x / width, y / s.h, fw / width, fh / s.h)
        const m = fw / fh / (clip.videoWidth / clip.videoHeight)
        u.frame.value.set(Math.min(m, 1), Math.min(1 / m, 1))
      } else {
        u.crop.value.z = 0
        u.film.value = tex
      }
    }
    gl.clear()
    gl.render(lines, view)
    gl.render(world, view)
  }
  return { draw, size, change }
}
