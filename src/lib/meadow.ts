// Procedural meadow background: red and ivory flowers swaying in a hazy, sunlit field.
//
// Two WebGL2 passes, no image assets:
//   1. scene: flowers, grass, haze and floating motes drawn as soft shapes into a
//      low-resolution buffer (depth of field = edge softness that grows away from focus)
//   2. post:  upscale with chunky pixels, plus chromatic aberration, bloom, scanlines,
//      aperture mask, film grain, colour grade and vignette
//
// The dark theme turns the same field into dusk, with the motes glowing like fireflies.

const VERT = /* glsl */ `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const SCENE = /* glsl */ `#version 300 es
precision highp float;
out vec4 outColor;
uniform vec2 uRes;
uniform float uTime;
uniform float uNight;

const int LAYERS = 6;
const float FOCUS = 0.6;     // which depth layer is in focus (0 far .. 1 near)
const float HORIZON = -0.02;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash12(i), hash12(i + vec2(1, 0)), f.x),
             mix(hash12(i + vec2(0, 1)), hash12(i + vec2(1, 1)), f.x), f.y);
}
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

// Gusts that roll slowly across the field.
float wind(float x, float t) {
  float w = noise(vec2(x * 0.9 - t * 0.32, t * 0.07)) * 2.0 - 1.0;
  w += 0.5 * (noise(vec2(x * 2.3 - t * 0.55, 3.7 + t * 0.11)) * 2.0 - 1.0);
  return w * 0.7 + 0.25;
}

vec3 sky(vec2 p, vec2 sun) {
  vec3 top = mix(vec3(0.58, 0.65, 0.55), vec3(0.11, 0.15, 0.15), uNight);
  vec3 hor = mix(vec3(0.82, 0.83, 0.72), vec3(0.34, 0.29, 0.25), uNight);
  vec3 c = mix(hor, top, smoothstep(-0.15, 0.55, p.y));
  float d = length((p - sun) * vec2(1.0, 1.25));
  vec3 sunC = mix(vec3(1.0, 0.95, 0.82), vec3(0.95, 0.60, 0.40), uNight);
  c += sunC * (0.20 * exp(-d * 2.4) + 0.20 * exp(-d * 7.0) + 0.18 * exp(-d * 25.0)) * mix(1.0, 0.6, uNight);
  return c;
}

vec4 over(vec4 L, vec3 c, float a) {
  return vec4(c * a + L.rgb * (1.0 - a), a + L.a * (1.0 - a));
}

// One depth slice of the meadow: grass plus a row of flowers, premultiplied colour.
vec4 layer(vec2 p, float li, float k, vec2 sun, float t) {
  float s = mix(0.10, 1.25, pow(k, 1.7));
  float ground = HORIZON - mix(0.005, 0.62, pow(k, 1.4));
  float aa = 1.2 / uRes.y;
  float blur = max(k > FOCUS ? 0.10 * pow(k - FOCUS, 1.2) : 0.025 * (FOCUS - k), aa);
  vec4 L = vec4(0.0);

  float px = p.x + t * 0.006 * s + li * 3.17;  // slow drift; nearer layers move faster

  // Grass mass with a ragged, wind-shifted top edge.
  float gx = px / s;
  float gw = wind(px, t);
  float gh = s * (0.025 + 0.10 * pow(noise(vec2(gx * 34.0 + gw * 0.6, li)), 2.0)
                 + 0.05 * noise(vec2(gx * 8.0, li + 5.0)));
  float gTop = ground + gh;
  vec3 gc = mix(vec3(0.56, 0.63, 0.50), vec3(0.44, 0.52, 0.39), k);
  gc *= 0.82 + 0.25 * smoothstep(gTop - 0.12 * s, gTop, p.y);
  gc *= 0.9 + 0.1 * noise(vec2(gx * 140.0, p.y * 6.0 / s));
  L = over(L, gc, smoothstep(blur, -blur, p.y - gTop));

  float cw = 0.13 * s;
  float cell = floor(px / cw);
  for (int j = -2; j <= 2; j++) {
    float c = cell + float(j);
    vec2 id = vec2(c, li * 7.31);
    float h1 = hash12(id);
    if (h1 > 0.84) continue;
    float h2 = hash12(id + 0.5);
    float h3 = hash12(id + 1.7);
    float h4 = hash12(id + 2.9);

    float bx = (c + 0.15 + 0.7 * h2) * cw;
    float H = s * (0.18 + 0.44 * h3);
    float w = wind(bx, t + h4);
    float sx = w * 0.07 * H;
    vec2 head = vec2(bx + sx, ground + H);

    // Stem: a curve that bends further toward the tip.
    float ty = (p.y - ground) / H;
    if (ty > -0.2 && ty < 1.0) {
      float x = bx + sx * ty * ty;
      float slope = 2.0 * sx * ty / H;
      float sw = s * 0.0030 * (1.0 - 0.3 * ty);
      float d = (abs(px - x) - sw) / sqrt(1.0 + slope * slope);
      float a = smoothstep(blur, -blur, d) * min(1.0, (2.0 * sw + aa) / (2.0 * blur + aa) * 1.5);
      vec3 sc = mix(vec3(0.46, 0.54, 0.40), vec3(0.34, 0.42, 0.30), k) * (0.8 + 0.3 * ty);
      L = over(L, sc, a);
    }

    bool ivory = h4 < 0.34;
    float R = s * (ivory ? 0.026 + 0.022 * h2 : 0.034 + 0.034 * h3);
    vec2 q = rot((h2 - 0.5) * 0.8 + w * 0.2) * (vec2(px, p.y) - head);

    if (h1 > 0.72) {  // closed bud
      float a = smoothstep(blur, -blur, length(q * vec2(1.0, 0.6)) - 0.42 * R);
      vec3 bc = mix(vec3(0.36, 0.42, 0.28), vec3(0.45, 0.07, 0.09), smoothstep(-0.1 * R, 0.35 * R, q.y));
      L = over(L, bc, a);
      continue;
    }

    // Open flower: foreshortened disc of irregular petals.
    float tilt = mix(0.42, 1.0, h3);
    q.y /= tilt;
    q = rot(h1 * 6.2831 + w * 0.3) * q;
    float r = length(q) / R;
    float ang = atan(q.y, q.x);
    float n = ivory ? 8.0 + floor(h3 * 5.0) : 4.0 + floor(h2 * 2.0);
    float pet = ivory ? 0.42 + 0.58 * pow(abs(cos(ang * n * 0.5)), 0.8)
                      : 0.76 + 0.24 * pow(abs(cos(ang * n * 0.5)), 0.5);
    pet *= 1.0 + 0.09 * sin(ang * 3.0 + h4 * 20.0) + 0.05 * sin(ang * 7.0 + h1 * 30.0);
    float a = smoothstep(blur, -blur, (r - pet) * R * (0.55 + 0.45 * tilt));
    if (a <= 0.0) continue;

    vec3 pc;
    if (ivory) {
      pc = vec3(0.95, 0.91, 0.80) * (0.84 + 0.16 * smoothstep(0.2, 0.9, r));
      pc = mix(vec3(0.86, 0.64, 0.30), pc, smoothstep(0.18, 0.28, r));
    } else {
      pc = mix(vec3(0.30, 0.03, 0.05), vec3(0.62, 0.07, 0.10), smoothstep(0.1, 0.85, r));
      pc *= 0.92 + 0.08 * sin(ang * 38.0 + h2 * 9.0);
      pc = mix(vec3(0.07, 0.04, 0.05), pc, smoothstep(0.14, 0.24, r));
    }
    // Sunlight glowing through the petals, and a warm rim on the side facing the sun.
    vec2 hs = vec2(head.x - (px - p.x), head.y);
    float glow = exp(-length(sun - hs) * 1.6);
    pc += (ivory ? vec3(0.08, 0.07, 0.04) : vec3(0.40, 0.08, 0.05)) * glow * smoothstep(0.3, 1.0, r);
    vec2 qs = vec2(px, p.y) - head + 1e-5;
    float rim = smoothstep(pet - 0.35, pet, r) * max(dot(normalize(qs), normalize(sun - hs)), 0.0);
    pc += vec3(1.0, 0.93, 0.80) * rim * 0.30;
    L = over(L, pc, a);
  }
  L.rgb *= mix(vec3(1.0), vec3(0.46, 0.44, 0.52), uNight);
  return L;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  float t = uTime;
  vec2 sun = vec2(uRes.x / uRes.y * 0.22, mix(0.30, 0.03, uNight));
  vec3 col = sky(p, sun);
  vec3 haze = sky(vec2(p.x, HORIZON + 0.04), sun);

  // Distant hills melting into the haze.
  float hill = HORIZON + 0.03 * noise(vec2(p.x * 2.5 + 11.0, 0.0)) + 0.012 * noise(vec2(p.x * 11.0, 1.0));
  vec3 hc = mix(haze, vec3(0.50, 0.58, 0.46) * mix(1.0, 0.35, uNight), 0.3);
  col = mix(col, hc, smoothstep(0.008, -0.008, p.y - hill));

  // Faint shafts of diffused sunlight.
  vec2 sd = p - sun;
  float shaft = pow(noise(vec2(atan(sd.y, sd.x) * 9.0, t * 0.05)), 3.0) * exp(-length(sd) * 1.3);
  col += vec3(1.0, 0.94, 0.80) * shaft * 0.16 * (1.0 - uNight);

  for (int i = 0; i < LAYERS; i++) {
    float k = float(i) / float(LAYERS - 1);
    vec4 L = layer(p, float(i), k, sun, t);
    L.rgb = mix(L.rgb, haze * L.a, pow(1.0 - k, 1.6) * 0.7);  // atmospheric haze
    L.rgb *= mix(1.0, mix(0.9, 0.8, uNight), smoothstep(0.7, 1.0, k));           // foreground in soft shade
    col = L.rgb + col * (1.0 - L.a);
  }

  // Luminous motes drifting up through the air; near ones become soft bokeh discs.
  vec3 mote = mix(vec3(1.0, 0.93, 0.76), vec3(0.98, 0.86, 0.45), uNight);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float sc = mix(10.0, 3.2, fi * 0.5);
    vec2 q = p * sc - vec2(0.06, 0.035) * t * (1.0 + fi);
    q.x += 0.35 * sin(q.y * 0.8 + t * 0.25 + fi * 2.0);
    vec2 cell = floor(q);
    float h = hash12(cell + fi * 17.0);
    if (h < 0.5) continue;
    vec2 pos = 0.2 + 0.6 * hash22(cell + fi * 9.1) + 0.1 * vec2(sin(t * 0.6 + h * 30.0), cos(t * 0.45 + h * 20.0));
    float d = length(fract(q) - pos) / sc;
    float size = mix(0.0022, 0.012, fi * 0.5) * (0.6 + 0.8 * h);
    float core = exp(-d * d / (size * size));
    float g = fi > 1.5 ? smoothstep(size * 1.6, size * 1.2, d) * 0.35 + core * 0.4 : core;
    float tw = 0.55 + 0.45 * sin(t * (0.8 + 1.5 * h) + h * 40.0);
    col += mote * g * tw * mix(0.55, 0.95, uNight);
  }
  outColor = vec4(col, 1.0);
}`;

const POST = /* glsl */ `#version 300 es
precision highp float;
out vec4 outColor;
uniform sampler2D uScene;
uniform vec2 uLow;
uniform vec2 uOut;
uniform float uTime;
uniform float uNight;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Chunky low-res pixels with slightly softened edges.
vec3 low(vec2 uv) {
  vec2 px = uv * uLow - 0.5;
  vec2 f = smoothstep(0.2, 0.8, fract(px));
  return textureLod(uScene, (floor(px) + f + 0.5) / uLow, 0.0).rgb;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uOut;
  vec2 cc = uv - 0.5;
  uv = 0.5 + cc * (0.97 + 0.05 * dot(cc, cc));  // faint CRT curvature

  vec2 ca = cc * 0.008;  // chromatic aberration, stronger toward the edges
  vec3 c = vec3(low(uv + ca).r, low(uv).g, low(uv - ca).b);

  // Bloom from two rings of blurred taps, tinted warm like film halation.
  vec3 b = vec3(0.0);
  for (int k = 0; k < 8; k++) {
    float a = float(k) * 0.785398 + 0.39;
    vec2 o = vec2(cos(a), sin(a));
    b += textureLod(uScene, uv + o * 5.0 / uLow, 2.0).rgb;
    b += textureLod(uScene, uv + o * 12.0 / uLow, 3.5).rgb;
  }
  b /= 16.0;
  c += max(b - 0.66, 0.0) * vec3(1.0, 0.86, 0.74) * 1.2;
  c = mix(c, b, 0.14);

  // Faded, muted grade with lifted sage shadows.
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  c = mix(vec3(l), c, 0.82);
  c = c * 0.86 + vec3(0.06, 0.075, 0.06) * mix(1.0, 0.45, uNight);

  // CRT: scanlines on the low-res rows, aperture mask, slow rolling band.
  c *= 0.9 + 0.1 * (0.5 + 0.5 * cos(uv.y * uLow.y * 6.2831853));
  int m = int(mod(gl_FragCoord.x, 3.0));
  vec3 mask = m == 0 ? vec3(1.0, 0.94, 0.94) : m == 1 ? vec3(0.94, 1.0, 0.94) : vec3(0.94, 0.94, 1.0);
  c *= mask;
  float roll = fract(uv.y * 0.6 - uTime * 0.035);
  c *= 1.0 + 0.03 * smoothstep(0.0, 0.1, roll) * smoothstep(0.25, 0.1, roll);

  // Film grain and vignette.
  c += (hash12(gl_FragCoord.xy + fract(uTime * 7.13) * 391.0) - 0.5) * 0.07 * (0.4 + 0.6 * (1.0 - l));
  c *= mix(mix(0.74, 0.6, uNight), 1.0, smoothstep(0.85, 0.25, length(cc * vec2(1.0, 0.9))));
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

function compile(gl: WebGL2RenderingContext, fragment: string): WebGLProgram {
	const prog = gl.createProgram();
	for (const [type, src] of [
		[gl.VERTEX_SHADER, VERT],
		[gl.FRAGMENT_SHADER, fragment],
	] as const) {
		const sh = gl.createShader(type);
		if (!sh) throw new Error('could not create shader');
		gl.shaderSource(sh, src);
		gl.compileShader(sh);
		if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'compile failed');
		gl.attachShader(prog, sh);
	}
	gl.linkProgram(prog);
	if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link failed');
	return prog;
}

const FPS = 30; // the motion is slow; 30 fps is plenty and halves the GPU cost
const MAX_PIXELS = 2_400_000; // cap on the output canvas size

export function startMeadow(canvas: HTMLCanvasElement): void {
	const gl = canvas.getContext('webgl2', {
		alpha: false,
		antialias: false,
		depth: false,
		stencil: false,
		powerPreference: 'low-power',
	});
	if (!gl) return; // the CSS gradient behind the canvas stays as the fallback

	let scene: WebGLProgram;
	let post: WebGLProgram;
	try {
		scene = compile(gl, SCENE);
		post = compile(gl, POST);
	} catch (err) {
		console.warn('Meadow background disabled:', err);
		return;
	}

	const su = {
		res: gl.getUniformLocation(scene, 'uRes'),
		time: gl.getUniformLocation(scene, 'uTime'),
		night: gl.getUniformLocation(scene, 'uNight'),
	};
	const pu = {
		scene: gl.getUniformLocation(post, 'uScene'),
		low: gl.getUniformLocation(post, 'uLow'),
		out: gl.getUniformLocation(post, 'uOut'),
		time: gl.getUniformLocation(post, 'uTime'),
		night: gl.getUniformLocation(post, 'uNight'),
	};

	gl.bindVertexArray(gl.createVertexArray());
	const tex = gl.createTexture();
	const fbo = gl.createFramebuffer();
	let lowW = 1;
	let lowH = 1;
	let sizeDirty = true;

	const resize = () => {
		const w = canvas.clientWidth;
		const h = canvas.clientHeight;
		if (!w || !h) return;
		let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
		if (w * h * dpr * dpr > MAX_PIXELS) dpr = Math.sqrt(MAX_PIXELS / (w * h));
		canvas.width = Math.round(w * dpr);
		canvas.height = Math.round(h * dpr);

		// The scene itself is rendered small on purpose: ~240 rows, like an old screen.
		lowH = Math.round(Math.min(300, Math.max(180, h / 3.4)));
		lowW = Math.max(1, Math.round((lowH * w) / h));
		gl.bindTexture(gl.TEXTURE_2D, tex);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, lowW, lowH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
		gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
	};

	const isDark = () => document.documentElement.dataset.theme === 'dark';
	let night = isDark() ? 1 : 0;

	const draw = (time: number) => {
		if (sizeDirty) {
			resize();
			sizeDirty = false;
		}
		gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
		gl.viewport(0, 0, lowW, lowH);
		gl.useProgram(scene);
		gl.uniform2f(su.res, lowW, lowH);
		gl.uniform1f(su.time, time);
		gl.uniform1f(su.night, night);
		gl.drawArrays(gl.TRIANGLES, 0, 3);

		gl.bindTexture(gl.TEXTURE_2D, tex);
		gl.generateMipmap(gl.TEXTURE_2D);

		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
		gl.viewport(0, 0, canvas.width, canvas.height);
		gl.useProgram(post);
		gl.activeTexture(gl.TEXTURE0);
		gl.uniform1i(pu.scene, 0);
		gl.uniform2f(pu.low, lowW, lowH);
		gl.uniform2f(pu.out, canvas.width, canvas.height);
		gl.uniform1f(pu.time, time);
		gl.uniform1f(pu.night, night);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		canvas.classList.add('is-live');
	};

	const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
	const start = performance.now();
	let raf = 0;
	let last = 0;

	const frame = (now: number) => {
		raf = requestAnimationFrame(frame);
		const dt = now - last;
		if (dt < 1000 / FPS - 2) return;
		last = now;
		night += ((isDark() ? 1 : 0) - night) * Math.min(1, (dt / 1000) * 2.5); // ease between themes
		draw((now - start) / 1000 + 30);
	};

	const still = () => {
		night = isDark() ? 1 : 0;
		draw(42);
	};

	const run = () => {
		cancelAnimationFrame(raf);
		if (reduceMotion.matches) still();
		else if (!document.hidden) raf = requestAnimationFrame(frame);
	};

	window.addEventListener('resize', () => {
		sizeDirty = true;
		if (reduceMotion.matches) still();
	});
	document.addEventListener('visibilitychange', run);
	reduceMotion.addEventListener('change', run);
	new MutationObserver(() => {
		if (reduceMotion.matches) still();
	}).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
	canvas.addEventListener('webglcontextlost', (e) => {
		e.preventDefault();
		cancelAnimationFrame(raf);
		canvas.classList.remove('is-live');
	});

	run();
}
