import * as T from 'three'
// Each construction is a single edge buffer. Angled arcs, visible axes and
// orthographic measurements echo the subject of the corresponding section.
export function buildStudies(mat) {
  const pi = Math.PI,
    tau = 2 * pi
  const studies = []
  let points
  const line = (a, b) => points.push(...a, ...b)
  const path = (...p) => {
    for (let j = 1; j < p.length; j++) line(p[j - 1], p[j])
  }
  function circle(x, y, z, r, ry = r, start = 0, arc = tau, n = 35, turn = 0) {
    const p = []
    for (let i = 0; i <= n; i++) {
      const a = start + (i * arc) / n
      p.push([x + r * Math.cos(a), y + ry * Math.sin(a) * Math.cos(turn), z + ry * Math.sin(a) * Math.sin(turn)])
    }
    path(...p)
  }
  function lens(x, y, z, r, depth, facets = 12) {
    for (let f of [0, depth]) circle(x, y, z + f, r)
    for (let j = 0; j < facets; j++) {
      const a = (j / facets) * tau,
        u = x + r * Math.cos(a),
        v = y + r * Math.sin(a)
      line([u, v, z], [u, v, z + depth])
    }
  }
  function block(x, y, z, w, h, d) {
    const q = [
      [x - w / 2, y - h / 2],
      [x + w / 2, y - h / 2],
      [x + w / 2, y + h / 2],
      [x - w / 2, y + h / 2],
    ]
    for (let i = 0; i < 4; i++) {
      line([...q[i], z], [...q[i], z + d])
      for (let f of [z, z + d]) line([...q[i], f], [...q[(i + 1) % 4], f])
    }
  }
  function camera() {
    block(0, 0, -0.38, 1.83, 1.07, 0.55)
    block(-0.66, 0, 0.17, 0.37, 1.1, 0.23)
    block(-0.7, 0.602, -0.26, 0.18, 0.146, 0.21)
    block(0.23, 0.656, -0.34, 0.59, 0.28, 0.46)
    block(0.23, 0.654, -0.365, 0.28, 0.18, 0.019)
    block(0.7, 0.329, 0.178, 0.24, 0.118, 0.04)
    lens(0.12, 0, 0.17, 0.474, 0.21)
    lens(0.12, 0, 0.38, 0.423, 0.37, 19)
    for (let u of [0.43, 0.63, 0.69]) circle(0.12, 0, u, 0.424)
    circle(0.12, 0, 0.75, 0.35)
    circle(0.12, 0, 0.75, 0.218)
    block(-0.07, -0.01, -0.396, 1.19, 0.78, 0.02)
    for (let k = 0; k < 4; k++) circle(0.72, 0.31 - k * 0.187, -0.4, 0.053)
  }
  function drone() {
    block(0, 0, -0.13, 0.45, 0.67, 0.26)
    lens(0, 0.25, 0.13, 0.115, 0.16)
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        const x = i * 0.692,
          y = j * 0.683
        line([i * 0.17, j * 0.31, -0.07], [x, y, 0])
        line([i * 0.21, j * 0.22, 0.08], [x, y, 0])
        lens(x, y, -0.08, 0.087, 0.22, 6)
        circle(x, y, 0.14, 0.39)
        for (let k of [-1, 1]) circle(x + k * 0.178, y, 0.147, 0.165, 0.053)
      }
  }
  function shutter() {
    lens(0, 0, -0.28, 0.83, 0.56, 16)
    circle(0, 0, 0.28, 0.764)
    circle(0, 0, 0.28, 0.61)
    for (let i = 0; i < 12; i++) {
      let a = (i * tau) / 12
      line(
        [0.61 * Math.cos(a), 0.61 * Math.sin(a), 0.28],
        [0.34 * Math.cos(a + 1.25), 0.34 * Math.sin(a + 1.25), 0.28],
      )
      let k = a + 0.22
      circle(0.704 * Math.cos(k), 0.704 * Math.sin(k), 0.282, 0.028, 0.028, 0, tau, 10)
    }
    circle(0, 0, 0.28, 0.34)
  }
  function pad() {
    const out = [
      [-0.57, 0.49],
      [0.57, 0.49],
      [0.7, 0.433],
      [0.806, 0.305],
      [0.99, -0.41],
      [0.94, -0.545],
      [0.81, -0.6],
      [0.67, -0.57],
      [0.37, -0.2],
      [-0.37, -0.2],
      [-0.67, -0.57],
      [-0.81, -0.6],
      [-0.94, -0.545],
      [-0.99, -0.41],
      [-0.806, 0.305],
      [-0.7, 0.433],
    ]
    for (let [j, p] of out.entries()) {
      const n = out[(j + 1) % out.length]
      for (let z of [-0.18, 0.18]) line([...p, z], [...n, z])
      line([...p, -0.18], [...p, 0.18])
    }
    for (let i of [-1, 1]) {
      block(i * 0.493, 0.49, -0.08, 0.36, 0.128, 0.16)
      lens(i * 0.307, -0.042, 0.18, 0.14, 0.1, 7)
      circle(i * 0.307, -0.042, 0.28, 0.093)
    }
    for (let j = 0; j < 4; j++)
      lens(0.55 + 0.132 * Math.cos((j * pi) / 2), 0.205 + 0.132 * Math.sin((j * pi) / 2), 0.18, 0.061, 0.046, 5)
    block(-0.542, 0.183, 0.18, 0.12, 0.357, 0.061)
    block(-0.542, 0.183, 0.18, 0.357, 0.12, 0.061)
  }
  function sphere() {
    for (let i = 1; i < 8; i++) {
      let a = (pi * i) / 8
      circle(0, 0.87 * Math.cos(a), 0, 0.87 * Math.sin(a), 0.87 * Math.sin(a), 0, tau, 26, pi * 0.5)
    }
    for (let i = 0; i < 6; i++) circle(0, 0, 0, 0.87, 0.87, 0, tau, 32, (i * pi) / 6)
    circle(0, 0, 0, 1.26, 1.26, 0, tau, 50, 0.3)
    circle(0, 0, 0, 1.32, 1.32, 0, tau, 50, 0.32)
  }
  function film() {
    for (let j = -1; j <= 1; j++) {
      block(j * 0.65, 0, 0.08 * j, 0.63, 0.99, 0.08)
      block(j * 0.65, 0, 0.16 + 0.08 * j, 0.55, 0.687, 0.0)
      for (let s of [-1, 1])
        for (let k = -1; k <= 1; k++) block(j * 0.65 + 0.193 * k, 0.418 * s, 0.18 + 0.08 * j, 0.087, 0.063, 0)
    }
  }
  for (let fn of [camera, pad, sphere, film, drone, shutter]) {
    points = []
    fn()
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    const o = new T.LineSegments(g, mat)
    o.frustumCulled = false
    studies.push(o)
  }
  return studies
}
