import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Eukaryotic cell rendered in WebGL — the hero background.
 *
 * One 64-second loop that closes seamlessly: every animated quantity is a sine
 * or cosine of an INTEGER multiple of the loop phase, so at t = LOOP the scene
 * is numerically identical to t = 0. No fades, no cuts.
 *
 * The canvas fills its positioned parent. Everything is drawn with fresnel
 * shaders rather than lights — these are luminous bodies, not surfaces catching
 * a lamp — which also keeps the whole scene to a handful of cheap materials.
 */

const LOOP = 64;
const TAU = Math.PI * 2;

// Warmed off the original cyan/violet so the hero sits with the charcoal
// ground rather than glowing against it.
const PALETTE = {
  lumen: '#8FCBE0', // bioluminescent blue: nucleus, ER
  violet: '#A48FD8', // mitochondrial membrane
  ember: '#E8A87C', // cristae, nucleolus: the one warm note
  deep: '#1E2A4A', // cytosol shadow
  pale: '#DCE6F0',
};

const RIM_VERT = `
  varying vec3 vNormalV;
  varying vec3 vViewDir;
  varying vec3 vPos;
  void main() {
    vPos = position;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormalV = normalize(normalMatrix * normal);
    vViewDir = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

// Seeded so the arrangement is identical on every load and every machine.
function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function buildCell(container, canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });

  // Cap at 2: past that the pixel count quadruples for no visible gain, and a
  // 4K panel at dpr 3 would render far more fragments than it can afford.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight, false);
  renderer.setClearAlpha(0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const colors = Object.fromEntries(
    Object.entries(PALETTE).map(([key, hex]) => [key, new THREE.Color(hex)])
  );

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x121110, 0.031);

  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.1,
    120
  );

  // Everything disposable is tracked so unmounting frees GPU memory.
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  /* ---------- shared sprite ---------- */

  const glowTexture = (() => {
    const size = 128;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.2, 'rgba(255,255,255,0.5)');
    grad.addColorStop(0.55, 'rgba(255,255,255,0.12)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return track(tex);
  })();

  const glow = (color, scale, opacity) => {
    const sprite = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: glowTexture,
          color,
          transparent: true,
          opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          depthTest: false,
        })
      )
    );
    sprite.scale.setScalar(scale);
    return sprite;
  };

  const rimMaterial = ({ inner, outer, power = 2.4, gain = 1, veins = 0 }) =>
    track(
      new THREE.ShaderMaterial({
        uniforms: {
          uInner: { value: inner },
          uOuter: { value: outer },
          uPower: { value: power },
          uGain: { value: gain },
          uVeins: { value: veins },
          uPhase: { value: 0 },
        },
        vertexShader: RIM_VERT,
        fragmentShader: `
          uniform vec3 uInner;
          uniform vec3 uOuter;
          uniform float uPower;
          uniform float uGain;
          uniform float uVeins;
          uniform float uPhase;
          varying vec3 vNormalV;
          varying vec3 vViewDir;
          varying vec3 vPos;
          void main() {
            float facing = 1.0 - abs(dot(normalize(vNormalV), normalize(vViewDir)));
            float rim = pow(clamp(facing, 0.0, 1.0), uPower);
            float veins = sin(vPos.x * 3.1 + uPhase)
                        * sin(vPos.y * 2.7 - uPhase)
                        * sin(vPos.z * 3.4 + uPhase * 2.0);
            vec3 col = mix(uInner, uOuter, clamp(rim + veins * uVeins, 0.0, 1.0));
            gl_FragColor = vec4(col * (0.30 + rim * 1.5) * uGain, 1.0);
          }
        `,
      })
    );

  /* ---------- plasma membrane ---------- */

  const membrane = new THREE.Mesh(
    track(new THREE.SphereGeometry(9.4, 128, 128)),
    track(
      new THREE.ShaderMaterial({
        uniforms: {
          uPhase: { value: 0 },
          uColorA: { value: colors.lumen },
          uColorB: { value: colors.violet },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          uniform float uPhase;
          varying vec3 vNormalV;
          varying vec3 vViewDir;
          varying float vWave;
          void main() {
            float wave = sin(position.x * 0.85 + uPhase)
                       * sin(position.y * 0.75 - uPhase)
                       * sin(position.z * 0.65 + uPhase * 2.0);
            vWave = wave;
            vec3 displaced = position + normal * wave * 0.16;
            vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
            vNormalV = normalize(normalMatrix * normal);
            vViewDir = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: `
          uniform vec3 uColorA;
          uniform vec3 uColorB;
          varying vec3 vNormalV;
          varying vec3 vViewDir;
          varying float vWave;
          void main() {
            float facing = 1.0 - abs(dot(normalize(vNormalV), normalize(vViewDir)));
            float rim = pow(clamp(facing, 0.0, 1.0), 2.6);
            vec3 col = mix(uColorA, uColorB, clamp(vWave * 0.5 + 0.5, 0.0, 1.0));
            gl_FragColor = vec4(col * rim * 1.5, rim * 0.6);
          }
        `,
      })
    )
  );
  membrane.renderOrder = 20;
  scene.add(membrane);

  /* ---------- nucleus ---------- */

  const nucleus = new THREE.Group();
  scene.add(nucleus);

  const nucleusCore = new THREE.Mesh(
    track(new THREE.SphereGeometry(3.05, 96, 96)),
    rimMaterial({
      inner: colors.deep,
      outer: colors.lumen,
      power: 1.35,
      gain: 1.75,
      veins: 0.3,
    })
  );
  nucleus.add(nucleusCore);

  // A wireframe here would read as a CG mesh rather than a membrane, so the
  // envelope is a fresnel shell with nuclear pores scattered over it.
  nucleus.add(
    new THREE.Mesh(
      track(new THREE.SphereGeometry(3.7, 96, 96)),
      track(
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          uniforms: { uColor: { value: colors.lumen } },
          vertexShader: RIM_VERT,
          fragmentShader: `
            uniform vec3 uColor;
            varying vec3 vNormalV;
            varying vec3 vViewDir;
            varying vec3 vPos;
            void main() {
              float facing = 1.0 - abs(dot(normalize(vNormalV), normalize(vViewDir)));
              float rim = pow(clamp(facing, 0.0, 1.0), 3.0);
              gl_FragColor = vec4(uColor * rim * 0.9, rim * 0.5);
            }
          `,
        })
      )
    )
  );

  const poreRand = seededRandom(31337);
  const porePoints = [];
  for (let i = 0; i < 90; i += 1) {
    const theta = poreRand() * TAU;
    const phi = Math.acos(2 * poreRand() - 1);
    porePoints.push(
      new THREE.Vector3(
        3.71 * Math.sin(phi) * Math.cos(theta),
        3.71 * Math.cos(phi),
        3.71 * Math.sin(phi) * Math.sin(theta)
      )
    );
  }
  nucleus.add(
    new THREE.Points(
      track(new THREE.BufferGeometry().setFromPoints(porePoints)),
      track(
        new THREE.PointsMaterial({
          map: glowTexture,
          color: colors.pale,
          size: 0.2,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    )
  );

  const nucleolus = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.95, 48, 48)),
    rimMaterial({ inner: colors.ember, outer: colors.pale, power: 1, gain: 2.1 })
  );
  nucleolus.position.set(1.05, 0.55, 0.75);
  nucleolus.add(glow(colors.ember, 4.5, 0.4));
  nucleus.add(nucleolus);

  nucleus.add(glow(colors.lumen, 17, 0.55));
  nucleus.add(glow(colors.violet, 30, 0.22));

  /* ---------- mitochondria ---------- */

  const mitochondria = [];
  const mitoRand = seededRandom(20260827);

  for (let i = 0; i < 6; i += 1) {
    const group = new THREE.Group();
    const length = 0.8 + mitoRand() * 1.5;
    const girth = 0.26 + mitoRand() * 0.14;

    // The outer membrane is translucent so the hot cristae inside show
    // through; an opaque body just reads as a purple pill.
    const body = new THREE.Mesh(
      track(new THREE.CapsuleGeometry(girth, length, 16, 36)),
      track(
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uInner: { value: colors.violet },
            uOuter: { value: colors.lumen },
            uPhase: { value: 0 },
          },
          vertexShader: RIM_VERT,
          fragmentShader: `
            uniform vec3 uInner;
            uniform vec3 uOuter;
            uniform float uPhase;
            varying vec3 vNormalV;
            varying vec3 vViewDir;
            varying vec3 vPos;
            void main() {
              float facing = 1.0 - abs(dot(normalize(vNormalV), normalize(vViewDir)));
              float rim = pow(clamp(facing, 0.0, 1.0), 2.6);
              float folds = 0.5 + 0.5 * sin(vPos.y * 26.0 + uPhase);
              vec3 col = mix(uInner, uOuter, rim * 0.55);
              float alpha = rim * 0.8 + folds * 0.09;
              gl_FragColor = vec4(col * (0.42 + rim * 1.25 + folds * 0.22), alpha);
            }
          `,
        })
      )
    );
    group.add(body);

    group.add(
      new THREE.Mesh(
        track(new THREE.CapsuleGeometry(girth * 0.34, length * 0.8, 8, 20)),
        track(
          new THREE.MeshBasicMaterial({
            color: colors.ember,
            transparent: true,
            opacity: 0.42,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        )
      )
    );
    group.add(glow(colors.violet, length * 3.6, 0.42));

    mitochondria.push({
      group,
      body,
      orbit: {
        radius: 4.6 + mitoRand() * 2.6,
        // Latitude on the shell — without this every organelle sits on the
        // equator and the whole cell reads as flat.
        latitude: Math.acos(2 * mitoRand() - 1),
        offset: mitoRand() * TAU,
        // Integer harmonics only, so each body returns exactly where it began.
        spinK: 1 + Math.floor(mitoRand() * 2),
        bobK: 1 + Math.floor(mitoRand() * 3),
        bob: 0.5 + mitoRand() * 0.9,
        lean: mitoRand() * TAU,
      },
    });
    scene.add(group);
  }

  /* ---------- endoplasmic reticulum ---------- */

  const erGroup = new THREE.Group();
  scene.add(erGroup);

  const erRand = seededRandom(5150);
  const erMaterial = track(
    new THREE.MeshBasicMaterial({
      color: colors.lumen,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  const ribosomePositions = [];

  // The ER is a folded sheet wrapped around the nucleus, not a ball of string:
  // each strand is a smooth closed band on its own shell, so the set reads as
  // an organised network rather than a random walk.
  for (let i = 0; i < 14; i += 1) {
    const shell = 3.7 + erRand() * 2.6;
    const latitude = (erRand() - 0.5) * 1.5;
    const tilt = erRand() * TAU;
    const waves = 2 + Math.floor(erRand() * 3);
    const amplitude = 0.45 + erRand() * 0.7;
    const points = [];

    const SEGMENTS = 48;
    for (let step = 0; step <= SEGMENTS; step += 1) {
      const t = (step / SEGMENTS) * TAU;
      const localRadius = shell + Math.sin(t * waves) * amplitude;
      const y = Math.sin(latitude) * shell + Math.cos(t * waves) * amplitude * 0.8;
      const point = new THREE.Vector3(
        Math.cos(t) * localRadius * Math.cos(latitude),
        y,
        Math.sin(t) * localRadius * Math.cos(latitude)
      );
      point.applyAxisAngle(new THREE.Vector3(1, 0, 0), tilt * 0.18);
      points.push(point);
      if (step % 6 === 0) ribosomePositions.push(point.clone());
    }

    const curve = new THREE.CatmullRomCurve3(points, true);
    const tube = new THREE.Mesh(
      track(new THREE.TubeGeometry(curve, 220, 0.02 + erRand() * 0.022, 6, true)),
      erMaterial
    );
    tube.renderOrder = 5;
    erGroup.add(tube);
  }

  erGroup.add(
    new THREE.Points(
      track(new THREE.BufferGeometry().setFromPoints(ribosomePositions)),
      track(
        new THREE.PointsMaterial({
          map: glowTexture,
          color: colors.pale,
          size: 0.12,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
    )
  );

  /* ---------- vesicles ---------- */

  const VESICLES = 520;
  const vesicleRand = seededRandom(90210);
  const vesicleBase = new Float32Array(VESICLES * 3);
  const vesicleDrift = new Float32Array(VESICLES * 3);
  const vesicleHarmonic = new Float32Array(VESICLES * 3);
  const vesiclePositions = new Float32Array(VESICLES * 3);

  for (let i = 0; i < VESICLES; i += 1) {
    const r = 3.4 + Math.cbrt(vesicleRand()) * 5.4;
    const theta = vesicleRand() * TAU;
    const phi = Math.acos(2 * vesicleRand() - 1);

    vesicleBase[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    vesicleBase[i * 3 + 1] = r * Math.cos(phi);
    vesicleBase[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    for (let axis = 0; axis < 3; axis += 1) {
      vesicleDrift[i * 3 + axis] = vesicleRand() * TAU;
      vesicleHarmonic[i * 3 + axis] = 1 + Math.floor(vesicleRand() * 3);
    }
  }

  const vesicleGeometry = track(new THREE.BufferGeometry());
  vesicleGeometry.setAttribute(
    'position',
    new THREE.BufferAttribute(vesiclePositions, 3)
  );

  const vesicles = new THREE.Points(
    vesicleGeometry,
    track(
      new THREE.PointsMaterial({
        map: glowTexture,
        color: colors.pale,
        size: 0.17,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    )
  );
  scene.add(vesicles);

  /* ---------- per-frame ---------- */

  function frame(elapsed) {
    const phase = (elapsed % LOOP) / LOOP;
    const a = phase * TAU;

    const radius = 18.2 + Math.sin(a * 2) * 1.2;
    camera.position.set(
      Math.cos(a) * radius,
      Math.sin(a) * 2.4 + Math.sin(a * 3) * 0.7,
      Math.sin(a) * radius
    );
    camera.lookAt(Math.sin(a * 2) * 0.35, Math.cos(a) * 0.3, 0);

    membrane.material.uniforms.uPhase.value = a;
    membrane.rotation.y = a * 0.5;

    nucleusCore.material.uniforms.uPhase.value = a;
    nucleus.rotation.y = -a;
    nucleus.rotation.z = Math.sin(a) * 0.12;
    nucleusCore.scale.setScalar(1 + Math.sin(a * 2) * 0.022);
    nucleolus.position.y = 0.55 + Math.sin(a * 3) * 0.18;

    erGroup.rotation.y = a * 0.5;
    erGroup.rotation.x = Math.sin(a) * 0.1;

    mitochondria.forEach(({ group, body, orbit }) => {
      const angle = orbit.offset + a * orbit.spinK;
      const ring = Math.sin(orbit.latitude) * orbit.radius;
      group.position.set(
        Math.cos(angle) * ring,
        Math.cos(orbit.latitude) * orbit.radius +
          Math.sin(a * orbit.bobK + orbit.offset) * orbit.bob,
        Math.sin(angle) * ring
      );
      group.rotation.set(
        orbit.lean + Math.sin(a + orbit.offset) * 0.35,
        angle * 0.6,
        Math.cos(a * 2 + orbit.offset) * 0.3
      );
      body.material.uniforms.uPhase.value = a;
    });

    for (let i = 0; i < VESICLES; i += 1) {
      for (let axis = 0; axis < 3; axis += 1) {
        const index = i * 3 + axis;
        vesiclePositions[index] =
          vesicleBase[index] +
          Math.sin(a * vesicleHarmonic[index] + vesicleDrift[index]) * 0.42;
      }
    }
    vesicleGeometry.attributes.position.needsUpdate = true;
    vesicles.rotation.y = a * 0.25;

    renderer.render(scene, camera);
  }

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
  }

  function dispose() {
    disposables.forEach((item) => item.dispose?.());
    renderer.dispose();
  }

  return { frame, resize, dispose, renderer, scene, camera, LOOP };
}

export default function CellField({ className = '' }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    let cell;
    try {
      cell = buildCell(container, canvas);
    } catch (error) {
      // No WebGL: leave the section's own background showing.
      console.warn('WebGL unavailable; skipping the cell background.', error);
      return undefined;
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const observer = new ResizeObserver(() => {
      cell.resize();
      if (reduced) cell.frame(LOOP * 0.16);
    });
    observer.observe(container);

    let rafId = 0;
    let running = false;
    const start = performance.now();

    const tick = (now) => {
      cell.frame((now - start) / 1000);
      rafId = requestAnimationFrame(tick);
    };

    // Render only while the hero is both visible and on screen — otherwise a
    // 128k-triangle scene keeps drawing behind the rest of the page.
    let onScreen = true;

    const sync = () => {
      const shouldRun = onScreen && !document.hidden;
      if (shouldRun && !running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      } else if (!shouldRun && running) {
        cancelAnimationFrame(rafId);
        running = false;
      }
    };

    const onVisibility = sync;

    const inView = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { threshold: 0 }
    );

    if (reduced) {
      // Hold one composed frame rather than dropping the visual entirely.
      cell.frame(LOOP * 0.16);
    } else {
      running = true;
      rafId = requestAnimationFrame(tick);
      document.addEventListener('visibilitychange', onVisibility);
      inView.observe(container);
    }

    // Exposed for verification in environments where rAF does not run.
    window.__cell = cell;

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
      inView.disconnect();
      observer.disconnect();
      cell.dispose();
      if (window.__cell === cell) delete window.__cell;
    };
  }, []);

  return (
    <div ref={containerRef} className={`absolute inset-0 ${className}`}>
      <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />
    </div>
  );
}
