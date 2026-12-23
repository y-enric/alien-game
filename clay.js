/* 클레이 빚기: 둥근 덩어리들을 녹여 붙여 한 장의 표면으로 만든다 (smooth SDF + surface nets) */
const CLAY = (() => {
  const lin = c => new THREE.Color(c).convertSRGBToLinear();

  /* 3D 값 노이즈 */
  const hash = (x, y, z) => { let h = x * 374761393 + y * 668265263 + z * 1274126177; h = (h ^ (h >>> 13)) * 1103515245; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  function noise(x, y, z){
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), f = v => v * v * (3 - 2 * v), fx = f(x - ix), fy = f(y - iy), fz = f(z - iz);
    const m = (a, b, t) => a + (b - a) * t, h = (i, j, k) => hash(ix + i, iy + j, iz + k);
    return m(m(m(h(0,0,0), h(1,0,0), fx), m(h(0,1,0), h(1,1,0), fx), fy), m(m(h(0,0,1), h(1,0,1), fx), m(h(0,1,1), h(1,1,1), fx), fy), fz) * 2 - 1;
  }

  /* 덩어리: ell(중심, 반지름3) / cap(시작, 끝, 굵기시작, 굵기끝). o: {k: 녹는 정도, cut: 파내기, c: 색} */
  const ell = (c, r, o = {}) => ({t: 0, c, r, k: o.k ?? .12, cut: !!o.cut, col: o.c});
  const cap = (a, b, ra, rb, o = {}) => ({t: 1, a, b, ra, rb, k: o.k ?? .1, cut: !!o.cut, col: o.c});
  function dist(p, x, y, z){
    if (p.t === 0){
      const dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2], r = p.r;
      const k0 = Math.hypot(dx / r[0], dy / r[1], dz / r[2]), k1 = Math.hypot(dx / (r[0] * r[0]), dy / (r[1] * r[1]), dz / (r[2] * r[2]));
      return k1 ? k0 * (k0 - 1) / k1 : -Math.min(r[0], r[1], r[2]);
    }
    const ax = x - p.a[0], ay = y - p.a[1], az = z - p.a[2], bx = p.b[0] - p.a[0], by = p.b[1] - p.a[1], bz = p.b[2] - p.a[2];
    const h = Math.max(0, Math.min(1, (ax * bx + ay * by + az * bz) / (bx * bx + by * by + bz * bz || 1)));
    return Math.hypot(ax - bx * h, ay - by * h, az - bz * h) - (p.ra + (p.rb - p.ra) * h);
  }
  function field(parts, x, y, z){
    let d = 1e9;
    for (let i = 0; i < parts.length; i++){
      const p = parts[i], v = dist(p, x, y, z), k = p.k;
      if (p.cut){ const h = Math.max(0, k - Math.abs(d + v)) / k; d = Math.max(d, -v) + h * h * k * .25; }
      else { const h = Math.max(0, k - Math.abs(d - v)) / k; d = Math.min(d, v) - h * h * k * .25; }
    }
    return d;
  }
  function bounds(parts){
    const lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9];
    parts.filter(p => !p.cut).forEach(p => {
      for (let i = 0; i < 3; i++){
        const a = p.t === 0 ? p.c[i] - p.r[i] : Math.min(p.a[i] - p.ra, p.b[i] - p.rb), b = p.t === 0 ? p.c[i] + p.r[i] : Math.max(p.a[i] + p.ra, p.b[i] + p.rb);
        lo[i] = Math.min(lo[i], a); hi[i] = Math.max(hi[i], b);
      }
    });
    return [lo.map(v => v - .15), hi.map(v => v + .15)];
  }

  /* o: {color, cell: 격자 크기, lump: 울퉁불퉁 세기, mottle: 색 얼룩} */
  function geometry(parts, o){
    const s = (o.cell || .035) * (Math.min(innerWidth, innerHeight) < 600 ? 1.45 : 1.18), [lo, hi] = bounds(parts);
    const nx = Math.ceil((hi[0] - lo[0]) / s) + 1, ny = Math.ceil((hi[1] - lo[1]) / s) + 1, nz = Math.ceil((hi[2] - lo[2]) / s) + 1;
    const val = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
    // 4칸 블록 단위로 표면에서 먼 곳은 건너뛴다
    const B = 4, reach = s * B * 1.8;
    for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B){
      const c = field(parts, lo[0] + (i + B / 2) * s, lo[1] + (j + B / 2) * s, lo[2] + (k + B / 2) * s), far = Math.abs(c) > reach;
      for (let z = k; z < Math.min(nz, k + B); z++) for (let y = j; y < Math.min(ny, j + B); y++) for (let x = i; x < Math.min(nx, i + B); x++)
        val[at(x, y, z)] = far ? c : field(parts, lo[0] + x * s, lo[1] + y * s, lo[2] + z * s);
    }
    const vid = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
    const corners = [[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]];
    const edges = [[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++){
      const v = corners.map(c => val[at(i + c[0], j + c[1], k + c[2])]);
      let neg = 0; for (let n = 0; n < 8; n++) if (v[n] < 0) neg++;
      if (neg === 0 || neg === 8) continue;
      let x = 0, y = 0, z = 0, c = 0;
      for (const [a, b] of edges){
        if ((v[a] < 0) === (v[b] < 0)) continue;
        const t = v[a] / (v[a] - v[b]);
        x += corners[a][0] + (corners[b][0] - corners[a][0]) * t; y += corners[a][1] + (corners[b][1] - corners[a][1]) * t; z += corners[a][2] + (corners[b][2] - corners[a][2]) * t; c++;
      }
      vid[at(i, j, k)] = pos.length / 3;
      pos.push(lo[0] + (i + x / c) * s, lo[1] + (j + y / c) * s, lo[2] + (k + z / c) * s);
    }
    const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c); };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++){
      const a = val[at(i, j, k)] < 0;
      if (i < nx - 1 && a !== (val[at(i + 1, j, k)] < 0)) quad(vid[at(i, j - 1, k - 1)], vid[at(i, j, k - 1)], vid[at(i, j - 1, k)], vid[at(i, j, k)], !a);
      if (a !== (val[at(i, j + 1, k)] < 0)) quad(vid[at(i - 1, j, k - 1)], vid[at(i - 1, j, k)], vid[at(i, j, k - 1)], vid[at(i, j, k)], !a);
      if (a !== (val[at(i, j, k + 1)] < 0)) quad(vid[at(i - 1, j - 1, k)], vid[at(i, j - 1, k)], vid[at(i - 1, j, k)], vid[at(i, j, k)], !a);
    }
    // 색 섞기 + 울퉁불퉁
    const base = lin(o.color), cols = new Float32Array(pos.length), colored = parts.filter(p => p.col !== undefined && !p.cut).map(p => [p, lin(p.col)]);
    const e = .01, lump = o.lump ?? .025, mottle = o.mottle ?? .22, tmp = new THREE.Color();
    for (let n = 0; n < pos.length; n += 3){
      const x = pos[n], y = pos[n + 1], z = pos[n + 2];
      tmp.copy(base);
      for (const [p, col] of colored){ const d = dist(p, x, y, z); if (d < .06) tmp.lerp(col, Math.max(0, Math.min(1, (.06 - d) / .07))); }
      const m = noise(x * 3.1, y * 3.1, z * 3.1) * .6 + noise(x * 9, y * 9, z * 9) * .4;
      tmp.multiplyScalar(1 + m * mottle);
      cols[n] = tmp.r; cols[n + 1] = tmp.g; cols[n + 2] = tmp.b;
      let gx = field(parts, x + e, y, z) - field(parts, x - e, y, z), gy = field(parts, x, y + e, z) - field(parts, x, y - e, z), gz = field(parts, x, y, z + e) - field(parts, x, y, z - e);
      const len = Math.hypot(gx, gy, gz) || 1;
      const h = (noise(x * 4.5 + 9, y * 4.5, z * 4.5) + .45 * noise(x * 11, y * 11 + 3, z * 11)) * lump;
      pos[n] = x + gx / len * h; pos[n + 1] = y + gy / len * h; pos[n + 2] = z + gz / len * h;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  }

  /* 찰흙 재질: 지문 자국과 손으로 문지른 결을 셰이더에서 새긴다 */
  function material(opts = {}){
    const m = new THREE.MeshStandardMaterial(Object.assign({roughness: .66, metalness: 0}, opts));
    const bump = opts.bumpAmount ?? 1; delete m.bumpAmount;
    m.onBeforeCompile = sh => {
      sh.uniforms.clayBump = {value: bump};
      sh.vertexShader = 'varying vec3 vClay;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvClay = position;');
      sh.fragmentShader = `varying vec3 vClay; uniform float clayBump;
float ch(vec3 p){ p=fract(p*.3183099+vec3(.1,.2,.3)); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float cn(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z); }
float clayH(vec3 p){
  float smear = cn(p*7.) * .014 + cn(p*17.) * .005;                                   // 손으로 누른 자국
  vec3 cell = floor(p/.55), mid = (cell + .25 + .5*vec3(ch(cell+1.7), ch(cell+5.1), ch(cell+9.3))) * .55;
  vec3 off = (p - mid) * vec3(1., .75, 1.);
  float d = length(off) + cn(p*9.)*.025;                            // 군데군데 찍힌 지문
  float print = sin(d*135.) * .0021 * (1. - smoothstep(.1,.19,d)) * step(.45, ch(cell+3.3));
  float grain = cn(p*34.) * .0022;
  return smear + print + grain;
}
` + sh.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float h = clayH(vClay) * clayBump; vec3 sp = -vViewPosition, sx = dFdx(sp), sy = dFdy(sp);
  vec3 r1 = cross(sy, normal), r2 = cross(normal, sx); float det = dot(sx, r1);
  vec3 grad = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
  normal = normalize(abs(det) * normal - grad); }`);
    };
    return m;
  }

  function sculpt(parts, o){
    const mesh = new THREE.Mesh(geometry(parts, o), material({vertexColors: true, roughness: o.rough ?? .66, bumpAmount: o.bump}));
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
  /* 바깥에서 중심 쪽으로 훑어 표면 위의 점을 찾는다 (혹 붙이기용) */
  function surface(parts, from, dir){
    const l = Math.hypot(...dir), d = dir.map(v => v / l);
    for (let r = 2.5; r > 0; r -= .015){ const p = [from[0] + d[0] * r, from[1] + d[1] * r, from[2] + d[2] * r]; if (field(parts, ...p) < 0) return p; }
    return null;
  }
  return {ell, cap, sculpt, material, lin, noise, surface};
})();
