import * as THREE from "three";

const PROFILE_THEMES = {
  fullstack: {
    colorA: new THREE.Color("#38bdf8"),
    colorB: new THREE.Color("#2563eb"),
    accent: new THREE.Color("#7dd3fc"),
    speed: 0.42
  },
  controller: {
    colorA: new THREE.Color("#34d399"),
    colorB: new THREE.Color("#0ea5e9"),
    accent: new THREE.Color("#6ee7b7"),
    speed: 0.3
  },
  creative: {
    colorA: new THREE.Color("#fb923c"),
    colorB: new THREE.Color("#d97706"),
    accent: new THREE.Color("#fde68a"),
    speed: 0.48
  }
};

const PROFILE_ORDER = ["fullstack", "controller", "creative"];

// Keyframes del recorrido 3D al hacer scroll (Three.js Journey — Scroll-Based Animation)
const DESKTOP_SCROLL_KEYS = [
  { t: 0.0, x: 1.98, y: 0.28, z: 0.0, s: 1.02, dim: 1.0, rotY: 0.0 },
  { t: 0.3, x: -2.25, y: -0.05, z: -0.75, s: 0.84, dim: 0.82, rotY: 1.15 },
  { t: 0.62, x: 2.35, y: 0.12, z: -1.55, s: 0.72, dim: 0.56, rotY: 2.3 },
  { t: 0.95, x: 1.85, y: -0.08, z: -0.35, s: 0.92, dim: 0.88, rotY: 3.35 }
];

const MOBILE_SCROLL_KEYS = [
  { t: 0.0, x: 0.25, y: 0.88, z: -1.05, s: 0.76, dim: 0.82, rotY: 0.0 },
  { t: 0.35, x: -0.4, y: 0.15, z: -1.5, s: 0.62, dim: 0.48, rotY: 1.0 },
  { t: 0.7, x: 0.45, y: -0.15, z: -1.85, s: 0.56, dim: 0.44, rotY: 2.0 },
  { t: 1.0, x: 0.0, y: 0.05, z: -1.25, s: 0.68, dim: 0.65, rotY: 2.9 }
];

function sampleScrollKeys(keys, progress) {
  const clamped = Math.min(Math.max(progress, 0), 1);
  if (clamped <= keys[0].t) return keys[0];
  const last = keys[keys.length - 1];
  if (clamped >= last.t) return last;

  for (let i = 0; i < keys.length - 1; i += 1) {
    const a = keys[i];
    const b = keys[i + 1];
    if (clamped >= a.t && clamped <= b.t) {
      const localT = (clamped - a.t) / Math.max(b.t - a.t, 0.0001);
      // Smoothstep para aceleración/desaceleración elegante
      const ease = localT * localT * (3 - 2 * localT);
      return {
        x: a.x + (b.x - a.x) * ease,
        y: a.y + (b.y - a.y) * ease,
        z: a.z + (b.z - a.z) * ease,
        s: a.s + (b.s - a.s) * ease,
        dim: a.dim + (b.dim - a.dim) * ease,
        rotY: a.rotY + (b.rotY - a.rotY) * ease
      };
    }
  }
  return last;
}

const CORE_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform float uHover;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vWave;

  void main() {
    vLocalPos = position;
    float wave =
      sin(position.x * 3.1 + uTime * 1.4) *
      cos(position.y * 2.8 - uTime * 1.1) *
      sin(position.z * 2.5 + uTime * 0.9);
    vWave = wave;

    float radialPulse = sin(length(position) * 5.0 - uTime * 3.2) * uPulse * 0.1;
    float displacement = wave * (0.036 + uHover * 0.042) + radialPulse;
    vec3 displaced = position + normal * displacement;

    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vNormalWorld = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - worldPosition.xyz);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const CORE_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform float uHover;
  uniform float uDim;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uAccent;
  varying vec3 vNormalWorld;
  varying vec3 vViewDir;
  varying vec3 vLocalPos;
  varying float vWave;

  void main() {
    vec3 n = normalize(vNormalWorld);
    vec3 v = normalize(vViewDir);
    float ndotv = clamp(dot(n, v), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.25);

    float mixBand = clamp(0.5 + 0.5 * sin(vLocalPos.y * 2.2 + vLocalPos.x * 1.4 + uTime * 0.8 + vWave), 0.0, 1.0);
    vec3 baseColor = mix(uColorA, uColorB, mixBand);

    float scanline = smoothstep(0.62, 0.98, sin(vLocalPos.y * 18.0 - uTime * 2.6));
    float coreGlow = pow(1.0 - ndotv, 1.1) * 0.48;

    vec3 color = baseColor * (0.48 + coreGlow);
    color += mix(baseColor, uAccent, 0.65) * fresnel * (1.52 + uHover * 0.38 + uPulse * 0.92);
    color += uAccent * scanline * (0.2 + uPulse * 0.28);

    float alpha = clamp((0.26 + fresnel * 0.78 + scanline * 0.1 + uPulse * 0.18) * uDim, 0.0, 0.96);
    gl_FragColor = vec4(color, alpha);
  }
`;

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uPulse;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    pos.y += sin(uTime * 0.45 + aPhase) * 0.14;
    pos.x += cos(uTime * 0.32 + aPhase * 1.3) * 0.09;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float distScale = 1.0 / max(-mvPosition.z, 1.0);
    gl_PointSize = (22.0 + uPulse * 14.0) * aScale * uPixelRatio * distScale;
    vAlpha = 0.24 + 0.42 * (0.5 + 0.5 * sin(uTime * 1.05 + aPhase));
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uDim;
  varying float vAlpha;

  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = pow(1.0 - dist * 2.0, 2.2);
    vec3 col = mix(uColorA, uColorB, dist * 1.4);
    gl_FragColor = vec4(col, glow * vAlpha * max(uDim, 0.55));
  }
`;

function createSatelliteNodes(radius, count, material) {
  const group = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.048, 12, 12);
  for (let i = 0; i < count; i += 1) {
    const angle = (i / count) * Math.PI * 2;
    const tilt = (i % 2 === 0 ? 1 : -1) * 0.42;
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle * 2) * tilt,
      Math.sin(angle) * radius
    );
    group.add(mesh);
  }
  return { group, geo };
}

function buildCoreVariant(mainGeo, wireGeo, coreMat, wireMat, extraRadius, nodeMat, nodeCount) {
  const group = new THREE.Group();
  const shell = new THREE.Mesh(mainGeo, coreMat);
  const wire = new THREE.LineSegments(wireGeo, wireMat);
  wire.scale.setScalar(1.06);
  group.add(shell, wire);

  const nodes = createSatelliteNodes(extraRadius, nodeCount, nodeMat);
  group.add(nodes.group);

  return { group, shell, wire, nodes };
}

// Nueva 3ª escultura (creative): Esfera Armónica + 3 aros giroscópicos + 16 barras de espectro audio
function buildHarmonicAudioCore(coreMat, wireMat, nodeMat) {
  const group = new THREE.Group();
  const dodecGeo = new THREE.DodecahedronGeometry(0.96, 2);
  const dodecEdges = new THREE.WireframeGeometry(new THREE.DodecahedronGeometry(1.08, 1));
  const shell = new THREE.Mesh(dodecGeo, coreMat);
  const wire = new THREE.LineSegments(dodecEdges, wireMat);
  group.add(shell, wire);

  // 3 aros giroscópicos concéntricos
  const gyroGeoA = new THREE.TorusGeometry(1.28, 0.013, 10, 96);
  const gyroGeoB = new THREE.TorusGeometry(1.48, 0.01, 10, 96);
  const gyroGeoC = new THREE.TorusGeometry(1.66, 0.008, 10, 96);
  const gyroMatA = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#fb923c"),
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const gyroMatB = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#fde68a"),
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const gyroA = new THREE.Mesh(gyroGeoA, gyroMatA);
  const gyroB = new THREE.Mesh(gyroGeoB, gyroMatB);
  const gyroC = new THREE.Mesh(gyroGeoC, gyroMatA);
  gyroA.rotation.set(Math.PI * 0.35, 0.2, 0);
  gyroB.rotation.set(-Math.PI * 0.25, Math.PI * 0.35, 0.4);
  gyroC.rotation.set(Math.PI * 0.55, -0.5, 0.2);
  group.add(gyroA, gyroB, gyroC);

  // 16 barras radiales de espectro de audio
  const eqGroup = new THREE.Group();
  const barGeo = new THREE.BoxGeometry(0.036, 0.26, 0.036);
  const bars = [];
  const barCount = 16;
  const eqRadius = 1.38;
  for (let i = 0; i < barCount; i += 1) {
    const angle = (i / barCount) * Math.PI * 2;
    const pivot = new THREE.Group();
    pivot.rotation.z = angle;
    const mesh = new THREE.Mesh(barGeo, nodeMat);
    mesh.position.y = eqRadius;
    pivot.add(mesh);
    eqGroup.add(pivot);
    bars.push({ mesh, phase: i * 0.55 });
  }
  eqGroup.rotation.x = 0.36;
  group.add(eqGroup);

  const nodes = createSatelliteNodes(1.76, 6, nodeMat);
  group.add(nodes.group);

  return {
    group,
    shell,
    wire,
    nodes,
    gyros: [gyroA, gyroB, gyroC],
    gyroGeos: [gyroGeoA, gyroGeoB, gyroGeoC],
    gyroMats: [gyroMatA, gyroMatB],
    eqGroup,
    bars,
    barGeo,
    dodecGeo,
    dodecEdges
  };
}

export function initHero3D({ container, dragTarget, onInteract, onProfileCycle } = {}) {
  if (!container) return null;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
  } catch {
    return null;
  }

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const canvas = renderer.domElement;
  canvas.className = "scene-3d-canvas";
  canvas.setAttribute("role", "presentation");
  container.replaceChildren(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0.1, 6.4);

  const stageGroup = new THREE.Group();
  scene.add(stageGroup);

  const activeTheme = {
    colorA: PROFILE_THEMES.fullstack.colorA.clone(),
    colorB: PROFILE_THEMES.fullstack.colorB.clone(),
    accent: PROFILE_THEMES.fullstack.accent.clone(),
    speed: PROFILE_THEMES.fullstack.speed
  };

  let targetProfile = "fullstack";
  let pulseValue = 0;
  let hoverTarget = 0;
  let hoverValue = 0;
  let hasTrackedInteract = false;
  let scrollProgress = 0;
  let smoothedScroll = 0;
  let currentDim = 1.0;

  const coreMaterial = new THREE.ShaderMaterial({
    vertexShader: CORE_VERTEX_SHADER,
    fragmentShader: CORE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uHover: { value: 0 },
      uDim: { value: 1.0 },
      uColorA: { value: activeTheme.colorA },
      uColorB: { value: activeTheme.colorB },
      uAccent: { value: activeTheme.accent }
    }
  });

  const wireMaterial = new THREE.LineBasicMaterial({
    color: activeTheme.accent.clone(),
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const nodeMaterial = new THREE.MeshBasicMaterial({
    color: activeTheme.accent.clone(),
    transparent: true,
    opacity: 0.88
  });

  // 1) Full-Stack: icosaedro arquitectónico
  const icoGeo = new THREE.IcosahedronGeometry(1.16, 3);
  const icoEdges = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(1.22, 1));
  const fullstackCore = buildCoreVariant(icoGeo, icoEdges, coreMaterial, wireMaterial, 1.54, nodeMaterial, 8);

  // 2) Controller / Datos: octaedro cristalino preciso
  const octaGeo = new THREE.OctahedronGeometry(1.16, 2);
  const octaEdges = new THREE.WireframeGeometry(new THREE.OctahedronGeometry(1.26, 0));
  const controllerCore = buildCoreVariant(octaGeo, octaEdges, coreMaterial, wireMaterial, 1.5, nodeMaterial, 6);
  controllerCore.group.scale.setScalar(0.001);

  // 3) 3D / Audio: Esfera Armónica con aros giroscópicos + ecualizador radial
  const creativeCore = buildHarmonicAudioCore(coreMaterial, wireMaterial, nodeMaterial);
  creativeCore.group.scale.setScalar(0.001);

  const cores = {
    fullstack: fullstackCore,
    controller: controllerCore,
    creative: creativeCore
  };
  const coreScales = {
    fullstack: 1,
    controller: 0.001,
    creative: 0.001
  };

  stageGroup.add(fullstackCore.group, controllerCore.group, creativeCore.group);

  // Anillos orbitales globales (telemetría)
  const ringMatA = new THREE.MeshBasicMaterial({
    color: activeTheme.colorA.clone(),
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const ringMatB = new THREE.MeshBasicMaterial({
    color: activeTheme.accent.clone(),
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const ringGeoA = new THREE.TorusGeometry(1.9, 0.013, 12, 120);
  const ringGeoB = new THREE.TorusGeometry(2.3, 0.008, 12, 120);
  const ringA = new THREE.Mesh(ringGeoA, ringMatA);
  ringA.rotation.set(Math.PI * 0.38, 0.3, 0);
  const ringB = new THREE.Mesh(ringGeoB, ringMatB);
  ringB.rotation.set(-Math.PI * 0.28, -0.45, 0.25);
  stageGroup.add(ringA, ringB);

  // Corredor de partículas en profundidad para acompañar todo el scroll
  const particleCount = 460;
  const positions = new Float32Array(particleCount * 3);
  const scales = new Float32Array(particleCount);
  const phases = new Float32Array(particleCount);

  for (let i = 0; i < particleCount; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 12.5;
    positions[i * 3 + 1] = -9.0 + Math.random() * 13.5;
    positions[i * 3 + 2] = -4.8 + Math.random() * 5.8;
    scales[i] = 0.42 + Math.random() * 1.1;
    phases[i] = Math.random() * Math.PI * 2;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute("aScale", new THREE.BufferAttribute(scales, 1));
  particleGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));

  const particleMat = new THREE.ShaderMaterial({
    vertexShader: PARTICLE_VERTEX_SHADER,
    fragmentShader: PARTICLE_FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: pixelRatio },
      uPulse: { value: 0 },
      uDim: { value: 1.0 },
      uColorA: { value: activeTheme.colorA },
      uColorB: { value: activeTheme.colorB }
    }
  });

  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  let viewportWidth = window.innerWidth || 1280;

  function updateScrollTarget() {
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    scrollProgress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
  }

  function applyLayout() {
    const rect = container.getBoundingClientRect();
    const width = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);
    viewportWidth = width;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    updateScrollTarget();
  }

  applyLayout();

  // Interactividad: parallax global + drag/clic en el área del viewport 3D del Hero
  const pointer = { x: 0, y: 0 };
  const smoothedPointer = { x: 0, y: 0 };
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragDistance = 0;
  let dragRotY = 0;
  let dragRotX = 0;
  let targetDragRotY = 0;
  let targetDragRotX = 0;

  function notifyInteract() {
    if (!hasTrackedInteract) {
      hasTrackedInteract = true;
      onInteract?.();
    }
  }

  function onGlobalPointerMove(ev) {
    pointer.x = (ev.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    pointer.y = -(ev.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;
    if (isDragging) {
      const dx = ev.clientX - dragStartX;
      const dy = ev.clientY - dragStartY;
      dragDistance += Math.abs(dx) + Math.abs(dy);
      dragStartX = ev.clientX;
      dragStartY = ev.clientY;
      targetDragRotY += dx * 0.0085;
      targetDragRotX = Math.max(-0.7, Math.min(0.7, targetDragRotX + dy * 0.006));
    }
  }

  function onDragPointerEnter() {
    hoverTarget = 1;
  }

  function onDragPointerLeave() {
    hoverTarget = 0;
  }

  function onDragPointerDown(ev) {
    if (ev.button !== 0 && ev.pointerType === "mouse") return;
    isDragging = true;
    dragStartX = ev.clientX;
    dragStartY = ev.clientY;
    dragDistance = 0;
  }

  function onWindowPointerUp() {
    if (!isDragging) return;
    isDragging = false;
    if (dragDistance < 8) {
      pulseValue = 1.0;
      notifyInteract();
      const idx = PROFILE_ORDER.indexOf(targetProfile);
      const nextProfile = PROFILE_ORDER[(idx + 1) % PROFILE_ORDER.length];
      onProfileCycle?.(nextProfile);
    } else {
      notifyInteract();
    }
  }

  window.addEventListener("pointermove", onGlobalPointerMove, { passive: true });
  window.addEventListener("pointerup", onWindowPointerUp, { passive: true });
  window.addEventListener("scroll", updateScrollTarget, { passive: true });

  const activeDragEl = dragTarget || null;
  if (activeDragEl) {
    activeDragEl.addEventListener("pointerdown", onDragPointerDown, { passive: true });
    activeDragEl.addEventListener("pointerenter", onDragPointerEnter, { passive: true });
    activeDragEl.addEventListener("pointerleave", onDragPointerLeave, { passive: true });
  }

  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;
  let isUserPaused = prefersReducedMotion;
  let isDestroyed = false;

  function renderFrame(dt, snapScroll = false) {
    const theme = PROFILE_THEMES[targetProfile] || PROFILE_THEMES.fullstack;
    const colorLerp = Math.min(dt * 4.0, 1);

    activeTheme.colorA.lerp(theme.colorA, colorLerp);
    activeTheme.colorB.lerp(theme.colorB, colorLerp);
    activeTheme.accent.lerp(theme.accent, colorLerp);
    activeTheme.speed += (theme.speed - activeTheme.speed) * colorLerp;

    const scrollDamp = snapScroll ? 1 : Math.min(dt * 5.2, 1);
    smoothedScroll += (scrollProgress - smoothedScroll) * scrollDamp;

    const keys = viewportWidth >= 980 ? DESKTOP_SCROLL_KEYS : MOBILE_SCROLL_KEYS;
    const pose = sampleScrollKeys(keys, smoothedScroll);
    currentDim += (pose.dim - currentDim) * scrollDamp;

    wireMaterial.color.copy(activeTheme.accent);
    wireMaterial.opacity = 0.48 * currentDim;
    nodeMaterial.color.copy(activeTheme.accent);
    nodeMaterial.opacity = 0.88 * currentDim;
    ringMatA.color.copy(activeTheme.colorA);
    ringMatA.opacity = 0.46 * currentDim;
    ringMatB.color.copy(activeTheme.accent);
    ringMatB.opacity = 0.28 * currentDim;

    pulseValue = Math.max(0, pulseValue - dt * 1.45);
    hoverValue += (hoverTarget - hoverValue) * Math.min(dt * 5.0, 1);

    elapsed += dt * (isUserPaused ? 0 : 1);

    coreMaterial.uniforms.uTime.value = elapsed;
    coreMaterial.uniforms.uPulse.value = pulseValue;
    coreMaterial.uniforms.uHover.value = hoverValue;
    coreMaterial.uniforms.uDim.value = currentDim;
    particleMat.uniforms.uTime.value = elapsed;
    particleMat.uniforms.uPulse.value = pulseValue;
    particleMat.uniforms.uDim.value = currentDim;

    // Transición suave entre las 3 esculturas
    for (const key of PROFILE_ORDER) {
      const goal = key === targetProfile ? 1 + pulseValue * 0.08 : 0.001;
      coreScales[key] += (goal - coreScales[key]) * Math.min(dt * 6.0, 1);
      const item = cores[key];
      item.group.scale.setScalar(Math.max(coreScales[key], 0.001));
      item.group.visible = coreScales[key] > 0.015;
      item.group.rotation.y += dt * activeTheme.speed * (isUserPaused ? 0 : 1);
      item.group.rotation.x += dt * activeTheme.speed * 0.34 * (isUserPaused ? 0 : 1);
      item.nodes.group.rotation.y -= dt * 0.45 * (isUserPaused ? 0 : 1);
    }

    // Animación armónica exclusiva de la 3ª escultura (3D / Audio)
    if (creativeCore.group.visible) {
      creativeCore.gyros[0].rotation.y += dt * 0.52 * (isUserPaused ? 0 : 1);
      creativeCore.gyros[1].rotation.x -= dt * 0.4 * (isUserPaused ? 0 : 1);
      creativeCore.gyros[2].rotation.z += dt * 0.32 * (isUserPaused ? 0 : 1);
      creativeCore.gyroMats[0].opacity = 0.72 * currentDim;
      creativeCore.gyroMats[1].opacity = 0.48 * currentDim;
      creativeCore.eqGroup.rotation.z -= dt * 0.24 * (isUserPaused ? 0 : 1);
      for (const bar of creativeCore.bars) {
        const amp = 0.55 + 0.95 * (0.5 + 0.5 * Math.sin(elapsed * 2.8 + bar.phase));
        bar.mesh.scale.y = amp + pulseValue * 0.65;
      }
    }

    ringA.rotation.z += dt * 0.24 * (isUserPaused ? 0 : 1);
    ringB.rotation.z -= dt * 0.16 * (isUserPaused ? 0 : 1);

    // Recorrido espacial de la cámara y partículas con el scroll
    camera.position.y = 0.1 - smoothedScroll * 2.6;
    particles.rotation.y = elapsed * 0.03 + smoothedScroll * 0.45;
    particles.position.y = -smoothedScroll * 2.4;

    const damp = Math.min(dt * 4.5, 1);
    smoothedPointer.x += (pointer.x - smoothedPointer.x) * damp;
    smoothedPointer.y += (pointer.y - smoothedPointer.y) * damp;
    dragRotY += (targetDragRotY - dragRotY) * damp;
    dragRotX += (targetDragRotX - dragRotX) * damp;

    stageGroup.position.set(
      pose.x + smoothedPointer.x * 0.14,
      camera.position.y + pose.y + smoothedPointer.y * 0.08,
      pose.z
    );
    stageGroup.scale.setScalar(pose.s);
    stageGroup.rotation.y = pose.rotY + dragRotY + smoothedPointer.x * 0.22;
    stageGroup.rotation.x = dragRotX - smoothedPointer.y * 0.14;

    renderer.render(scene, camera);
  }

  function tick(now) {
    if (isDestroyed) return;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    renderFrame(dt);

    if (!isUserPaused && !document.hidden) {
      rafId = window.requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  }

  function ensureLoop() {
    if (isDestroyed || isUserPaused || document.hidden || rafId) return;
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(tick);
  }

  renderFrame(0.016, true);
  ensureLoop();

  const onResize = () => {
    applyLayout();
    renderFrame(0.016, true);
  };
  window.addEventListener("resize", onResize, { passive: true });

  const onVisibility = () => {
    if (document.hidden && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      ensureLoop();
    }
  };
  document.addEventListener("visibilitychange", onVisibility);

  function setProfile(key) {
    if (!PROFILE_THEMES[key] || key === targetProfile) return;
    targetProfile = key;
    pulseValue = 0.72;
    if (isUserPaused) {
      for (let i = 0; i < 16; i += 1) renderFrame(0.05);
    } else {
      ensureLoop();
    }
  }

  function pulse() {
    pulseValue = 1.0;
    if (isUserPaused) {
      renderFrame(0.03);
    } else {
      ensureLoop();
    }
  }

  function togglePause() {
    isUserPaused = !isUserPaused;
    if (isUserPaused && rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    } else {
      ensureLoop();
    }
    return isUserPaused;
  }

  function destroy() {
    isDestroyed = true;
    if (rafId) window.cancelAnimationFrame(rafId);
    window.removeEventListener("resize", onResize);
    window.removeEventListener("scroll", updateScrollTarget);
    window.removeEventListener("pointermove", onGlobalPointerMove);
    window.removeEventListener("pointerup", onWindowPointerUp);
    document.removeEventListener("visibilitychange", onVisibility);
    if (activeDragEl) {
      activeDragEl.removeEventListener("pointerdown", onDragPointerDown);
      activeDragEl.removeEventListener("pointerenter", onDragPointerEnter);
      activeDragEl.removeEventListener("pointerleave", onDragPointerLeave);
    }

    icoGeo.dispose();
    icoEdges.dispose();
    octaGeo.dispose();
    octaEdges.dispose();
    creativeCore.dodecGeo.dispose();
    creativeCore.dodecEdges.dispose();
    creativeCore.barGeo.dispose();
    creativeCore.gyroGeos.forEach((g) => g.dispose());
    creativeCore.gyroMats.forEach((m) => m.dispose());
    ringGeoA.dispose();
    ringGeoB.dispose();
    particleGeo.dispose();
    fullstackCore.nodes.geo.dispose();
    controllerCore.nodes.geo.dispose();
    creativeCore.nodes.geo.dispose();
    coreMaterial.dispose();
    wireMaterial.dispose();
    nodeMaterial.dispose();
    ringMatA.dispose();
    ringMatB.dispose();
    particleMat.dispose();
    renderer.dispose();
  }

  return {
    setProfile,
    pulse,
    togglePause,
    isPaused: () => isUserPaused,
    destroy
  };
}
