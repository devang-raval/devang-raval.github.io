// The data cloud, used at the top and the bottom of the page.
//
// Points are loans, coloured by grade. Each grade has a few dense patches, some
// loose streams and some scatter, and the whole thing turns slowly in 3D.

const GRADE_COLOURS = THEME.grades;   // A to G

const hexToRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

function makeRandom(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}

// grades: a number from 0 to 6 for every point. Gives back x, y, z and a size for each, and the lines between the big ones
function makeCloud(grades, seed) {
  const rnd = makeRandom(seed), bell = () => (rnd() + rnd() + rnd() + rnd() - 2) * 0.86;
  const patches = GRADE_COLOURS.map((c, g) => Array.from({ length: g < 4 ? 4 : 3 }, () => {
    const turn = rnd() * 6.283, far = 0.25 + rnd() * 0.75;
    return [Math.cos(turn) * far * 1.02, (rnd() - 0.5) * 1.05 * (1.15 - far * 0.6), Math.sin(turn) * far * 0.85, 0.1 + rnd() * 0.13];
  }));
  const streams = GRADE_COLOURS.map(() => [rnd() * 6.283, rnd() * 6.283, 0.55 + rnd() * 0.6, 1 + Math.floor(rnd() * 2), 0.25 + rnd() * 0.35]);
  const spots = new Float32Array(grades.length * 4), big = [];
  for (let i = 0; i < grades.length; i++) {
    const g = grades[i], kind = rnd();
    let x, y, z, size = 0.6 + rnd() * rnd() * 1.3;
    if (kind < 0.5) {
      const p = patches[g][Math.floor(rnd() * patches[g].length)];
      x = p[0] + bell() * p[3]; y = p[1] + bell() * p[3]; z = p[2] + bell() * p[3];
      if (big.length < 170 && rnd() < 0.05) { size = 2.6 + rnd() * 2.2; big.push(i); }
    } else if (kind < 0.8) {
      const [a, b, wide, waves, tall] = streams[g], u = rnd() * 6.283;
      x = Math.cos(u + a) * wide * 1.15 + bell() * 0.05; z = Math.sin(u + a) * wide + bell() * 0.05; y = Math.sin(u * waves + b) * tall + bell() * 0.045;
    } else {
      const turn = rnd() * 6.283, up = rnd() * 2 - 1, far = Math.cbrt(rnd()) * 1.25, flat = Math.sqrt(1 - up * up);
      x = Math.cos(turn) * flat * far * 1.1; y = up * far * 0.72; z = Math.sin(turn) * flat * far; size *= 0.7;
    }
    spots.set([x, y, z, size], i * 4);
  }
  const at = (i, k) => spots[i * 4 + k], lines = [];
  for (const i of big) {
    big.map(j => [Math.hypot(at(i, 0) - at(j, 0), at(i, 1) - at(j, 1), at(i, 2) - at(j, 2)), j]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([d, j]) => { if (d < 0.6) lines.push(i, j); });
  }
  return { spots, lines: new Uint16Array(lines) };
}

// Shared by every program that places something in the cloud
const CLOUD_SHADER = `
  precision highp float;
  uniform vec2 uRes, uMouse, uLean; uniform float uTime, uRatio, uOpen;
  vec3 inCloud(vec3 q, vec3 seed, vec3 box) {      // box: centre x, centre y, scale. Gives x, y and how near it is
    float r = length(q.xz), a = uTime * .1 + .6 * sin(uTime * .13) * (1. - r) + uLean.x;
    q *= 1. + (1. - uOpen) * (.6 + seed.x * 2.4);
    q += .02 * vec3(sin(uTime * .9 + seed.x * 40.), cos(uTime * .7 + seed.y * 40.), sin(uTime * .8 + seed.z * 40.));
    q.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.xz;
    float b = .32 + uLean.y; q.yz = mat2(cos(b), -sin(b), sin(b), cos(b)) * q.yz;
    float near = 1. / (1. - q.z * .3);
    vec2 p = box.xy + vec2(q.x, -q.y) * box.z * near, d = p - uMouse;
    float f = length(d);
    p += d / max(f, 1.) * pow(max(0., 1. - f / (box.z * .55)), 2.) * box.z * .3;
    return vec3(p, near);
  }
  vec4 onScreen(vec2 p) { return vec4(p / uRes * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`;

// A small wrapper so the drawing code reads clearly
function program(gl, vertex, fragment) {
  const id = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(shader));
    gl.attachShader(id, shader);
  }
  gl.linkProgram(id);
  const places = {}, slots = {};
  return {
    use() { gl.useProgram(id); },
    set(name, ...v) { places[name] ??= gl.getUniformLocation(id, name); gl["uniform" + v.length + "f"](places[name], ...v); },
    feed(name, data, size, type = gl.FLOAT) {
      const slot = slots[name] ??= gl.getAttribLocation(id, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, data); gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, size, type, type === gl.UNSIGNED_BYTE, 0, 0);
    }
  };
}
function buffer(gl, data, kind = gl.ARRAY_BUFFER) {
  const b = gl.createBuffer();
  gl.bindBuffer(kind, b); gl.bufferData(kind, data, gl.STATIC_DRAW);
  return b;
}

// Deep background with two soft patches of colour
function backdrop(gl) {
  const p = program(gl, "attribute vec2 aAt; varying vec2 vAt; void main() { vAt = aAt * .5 + .5; gl_Position = vec4(aAt, 0., 1.); }", `
    precision mediump float; varying vec2 vAt; uniform vec3 uTop, uLow, uGlowA, uGlowB; uniform vec4 uSpots; uniform float uWide;
    void main() {
      vec2 k = vec2(uWide, 1.);
      float a = max(0., 1. - length((vAt - uSpots.xy) * k) / .85), b = max(0., 1. - length((vAt - uSpots.zw) * k) / .8);
      vec3 c = mix(uLow, uTop, vAt.y) + uGlowA * a * a * .5 + uGlowB * b * b * .5;
      float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) - .5;
      gl_FragColor = vec4(c + grain / 160., 1.);
    }`);
  const corners = buffer(gl, new Float32Array([-1, -1, 3, -1, -1, 3]));
  return (top, low, glowA, glowB, spots, wide) => {
    p.use(); p.feed("aAt", corners, 2);
    p.set("uTop", ...top); p.set("uLow", ...low); p.set("uGlowA", ...glowA); p.set("uGlowB", ...glowB); p.set("uSpots", ...spots); p.set("uWide", wide);
    gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.BLEND);
  };
}

const POINT_SHADER = `
  precision mediump float; varying vec4 vC; varying float vGlow; uniform float uLine;
  void main() {
    if (uLine > 0.) { gl_FragColor = vec4(vC.rgb * vC.a, 0.) * uLine; return; }
    float d = length(gl_PointCoord - .5), flat_ = smoothstep(.5, .4, d), soft = smoothstep(.5, .08, d), a = vC.a * mix(flat_, soft, vGlow);
    if (a <= .004) discard;
    gl_FragColor = vec4(vC.rgb * a, a * (1. - vGlow * .5));     // points light each other up inside the cloud
  }`;
