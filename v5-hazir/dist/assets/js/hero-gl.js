/**
 * SUPPA CO — hero WebGL scene (vanilla Three.js, loaded on demand on capable desktops).
 *
 * Honest construction: there is no 3D meat model. The scene is a layered photographic
 * composition in real 3D space — the original product photograph on a plane, procedural
 * volumetric-looking smoke sheets in front of and behind it, and a sparse field of warm
 * embers — viewed through a perspective camera that responds to the pointer and to scroll.
 */
import * as THREE from '/assets/vendor/three.module.min.js';

// smoothstep() with edge0 > edge1 is undefined in GLSL (breaks on ANGLE/D3D) — use a safe variant.
const SST = 'float sst(float a, float b, float x){ return a < b ? smoothstep(a, b, x) : 1. - smoothstep(b, a, x); }\n';

const NOISE = /* glsl */ `
  vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
  vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}
  vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
  float snoise(vec2 v){
    const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
    vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx);
    vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
    vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod289(i);
    vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
    vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.); m=m*m; m=m*m;
    vec3 x=2.*fract(p*C.www)-1.; vec3 h=abs(x)-.5; vec3 ox=floor(x+.5); vec3 a0=x-ox;
    m*=1.79284291400159-.85373472095314*(a0*a0+h*h);
    vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw; return 130.*dot(m,g);
  }
  float fbm(vec2 p){ float f=0., a=.5; for(int i=0;i<5;i++){ f+=a*snoise(p); p=p*2.02+vec2(1.7,9.2); a*=.5; } return f; }
`;

export function initHeroGL(canvas, { photoUrl, getScroll = () => 0, onReady = () => {} }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x080808, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  const BASE_Z = 10;
  camera.position.set(0, 0, BASE_Z + 1.6); // intro dolly starts further back

  const uniforms = { uTime: { value: 0 }, uMouse: { value: new THREE.Vector2() }, uScroll: { value: 0 } };

  // ── Background: warm light pool ────────────────────────────
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 34),
    new THREE.ShaderMaterial({
      uniforms,
      depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: SST + /* glsl */ `
        uniform vec2 uMouse; uniform float uScroll; varying vec2 vUv;
        void main(){
          vec2 c = vec2(.64 + uMouse.x*.02, .52 + uMouse.y*.02);
          float d = distance(vUv*vec2(1.75,1.), c*vec2(1.75,1.));
          vec3 warm = vec3(.58,.39,.10);
          vec3 col = vec3(.031) + warm * .30 * sst(.55, 0., d) * (1. - uScroll*.6);
          gl_FragColor = vec4(col, 1.);
        }`,
    }),
  );
  bg.position.z = -8;
  scene.add(bg);

  // ── Product photograph plane ───────────────────────────────
  const photoMat = new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uTex: { value: null }, uLight: { value: new THREE.Vector2(.6, .55) } },
    transparent: true,
    depthWrite: false,
    vertexShader: SST + /* glsl */ `
      uniform float uTime; varying vec2 vUv;
      void main(){ vUv=uv; vec3 p=position; p.z += sin(uTime*.25)*.04; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: SST + /* glsl */ `
      uniform sampler2D uTex; uniform vec2 uLight; uniform float uScroll; uniform float uTime; varying vec2 vUv;
      void main(){
        vec4 tex = texture2D(uTex, vUv);
        vec3 col = tex.rgb;
        col = (col - .5) * 1.1 + .5;                                   // contrast
        float l = sst(.55, 0., distance(vUv*vec2(.56,1.), uLight*vec2(.56,1.)));
        col *= .9 + .3*l;                                           // moving key light
        col += vec3(.10,.055,.01) * l * .55;                          // warm spill
        vec2 q = (vUv - vec2(.52,.5)) * vec2(.95, 1.0);
        float mask = sst(.66, .34, length(q));                 // feather into black
        mask *= sst(0., .12, vUv.y) * sst(1., .82, vUv.y);
        col *= 1. - uScroll*.45;
        gl_FragColor = vec4(col, mask);
      }`,
  });
  const photo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), photoMat);
  scene.add(photo);

  // ── Smoke sheets (procedural, additive) ────────────────────
  const smokeMat = (seed, strength, scale) => new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uSeed: { value: seed }, uStrength: { value: strength }, uScale: { value: scale } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: SST + NOISE + /* glsl */ `
      uniform float uTime, uSeed, uStrength, uScale, uScroll; uniform vec2 uMouse; varying vec2 vUv;
      void main(){
        vec2 p = vUv * vec2(2.4, 1.4) * uScale;
        float t = uTime * .045;
        p += vec2(uSeed, -t*1.6) + uMouse * .12;
        vec2 w = vec2(fbm(p + vec2(t, 0.)), fbm(p + vec2(5.2, 1.3) - t));
        float n = fbm(p + 1.6*w);
        float d = sst(.05, .9, n*.5 + .5);
        d = pow(d, 2.6);
        float edge = sst(0., .25, vUv.x) * sst(1., .7, vUv.x) * sst(0., .35, vUv.y) * sst(1., .55, vUv.y);
        float a = d * edge * uStrength * (1. + uScroll*1.6);
        vec3 col = mix(vec3(.55,.50,.46), vec3(.95,.78,.52), sst(.3, .9, w.x*.5+.5));
        gl_FragColor = vec4(col * a, a);
      }`,
  });
  const smokeLayers = [
    { z: -3, s: 0.10, sc: 1.0, seed: 1.3 },
    { z: 0.8, s: 0.055, sc: 1.4, seed: 7.9 },
    { z: 3.2, s: 0.035, sc: 0.8, seed: 3.1 },
  ].map((o) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), smokeMat(o.seed, o.s, o.sc));
    m.position.z = o.z;
    m.userData = o;
    scene.add(m);
    return m;
  });

  // ── Embers / dust ──────────────────────────────────────────
  const COUNT = 260;
  const pos = new Float32Array(COUNT * 3), rnd = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 16;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    rnd[i] = Math.random();
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 1));
  const embers = new THREE.Points(pGeo, new THREE.ShaderMaterial({
    uniforms: { ...uniforms, uPR: { value: renderer.getPixelRatio() } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: SST + /* glsl */ `
      uniform float uTime, uPR; attribute float aRnd; varying float vA; varying float vHot;
      void main(){
        vec3 p = position;
        float speed = .08 + aRnd*.18;
        p.y = mod(p.y + 4.5 + uTime*speed, 9.) - 4.5;
        p.x += sin(uTime*.3 + aRnd*20.) * .35 * aRnd;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        vHot = step(.86, aRnd);
        gl_PointSize = (1.2 + aRnd*2.4 + vHot*1.5) * uPR * (10. / -mv.z);
        vA = (.25 + .75*abs(sin(uTime*(.6+aRnd) + aRnd*30.))) * sst(4.5, 2.5, abs(p.y)) * (.35 + vHot*.65);
      }`,
    fragmentShader: SST + /* glsl */ `
      varying float vA; varying float vHot;
      void main(){
        float d = length(gl_PointCoord - .5);
        float a = sst(.5, 0., d) * vA;
        vec3 col = mix(vec3(.9,.82,.7), vec3(1.,.6,.18), vHot);
        gl_FragColor = vec4(col * a, a);
      }`,
  }));
  scene.add(embers);

  // ── Layout: match the DOM composition (photo on the right) ─
  let W = 1, H = 1;
  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    const vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * BASE_Z;
    const vw = vh * camera.aspect;
    const pw = vw * 0.56, ph = pw / 0.558;
    photo.scale.set(pw, ph, 1);
    photo.position.set(vw / 2 - vw * 0.02 - pw / 2, -vh * 0.03, 0);
    smokeLayers.forEach((m) => {
      const k = (BASE_Z - m.position.z) / BASE_Z;
      m.scale.set(vw * k * 1.25, vh * k * 1.25, 1);
      m.position.x = vw * 0.12 * k;
    });
  }
  layout();
  window.addEventListener('resize', layout);

  // ── Input ──────────────────────────────────────────────────
  const target = new THREE.Vector2(), mouse = new THREE.Vector2();
  const hero = canvas.closest('[data-hero]') || canvas.parentElement;
  hero.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    target.set((e.clientX - r.left) / r.width - 0.5, -((e.clientY - r.top) / r.height - 0.5));
  });

  // ── Loop (paused when hidden or off-screen) ────────────────
  let visible = true, running = false, raf = 0, last = performance.now(), intro = 0, readySent = false;
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; loop(); }, { threshold: 0 });
  io.observe(canvas);
  document.addEventListener('visibilitychange', loop);

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    uniforms.uTime.value += dt;
    mouse.lerp(target, 0.045);
    uniforms.uMouse.value.copy(mouse);
    const s = getScroll();
    uniforms.uScroll.value = s;
    intro = Math.min(1, intro + dt / 2.6);
    const ease = 1 - Math.pow(1 - intro, 3);
    camera.position.x = mouse.x * 0.55;
    camera.position.y = mouse.y * 0.32 - s * 0.6;
    camera.position.z = BASE_Z + 1.6 * (1 - ease) - s * 2.4;   // intro dolly + scroll push-in
    camera.lookAt(0, -s * 0.4, 0);
    photoMat.uniforms.uLight.value.set(0.55 + mouse.x * 0.5, 0.55 + mouse.y * 0.4);
    renderer.render(scene, camera);
    if (!readySent && photoMat.uniforms.uTex.value) { readySent = true; onReady(); }
    loop();
  }
  function loop() {
    running = visible && !document.hidden;
    if (running && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  new THREE.TextureLoader().load(photoUrl, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    photoMat.uniforms.uTex.value = tex;
    loop();
  });

  return {
    destroy() {
      cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', layout);
      renderer.dispose();
    },
  };
}
