// Generated from camcorder-rig.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Full-Screen Physical 3D Handheld Camcorder Rig (ctx.render.pass, stage: 'afterFrame'):
//   - When holding the Field Camcorder (hollow_echo:camcorder) in first-person, lifts a detailed sculpted 3D physical
//     camcorder chassis right up in front of the player's eyes covering the viewport with real 3D recessed bevels,
//     textured matte polymer casing, side swivel hinge, ribbed rubber right-hand grip, tactile glowing physical
//     buttons (IR-NV, W/T ZOOM rocker, REC, PWR), metallic screws, and pulsing 3D glass LEDs with real point lights!
//   - Renders the LIVE real-time camera feed (tFeed from shader.ts — with Night Vision IR, optical zoom, and VHS
//     interference ONLY inside the LCD!) directly onto the camcorder's own recessed 3D LCD glass screen, composited
//     with a crisp in-LCD camcorder OSD (REC timecode w/ frames, battery meter, stereo audio VU bars, zoom bar,
//     autofocus brackets that glitch to "AF: ERR" near entities) and dynamic angled glass specular reflections!
import { countLogs, FIELD_LOGS } from './logs.ts';
import { clamp } from './math.ts';
import { formatTimecode } from './hud.ts';
import { twitchPulse } from './echo-model.ts';
export function computeCamcorderLayout(aspect, fovDeg = 42, dist = 1.5) {
    const safeAspect = clamp(Number.isFinite(aspect) && aspect > 0 ? aspect : 16 / 9, 0.6, 3.5);
    const visH = 2 * dist * Math.tan(((fovDeg * Math.PI) / 180) / 2);
    const visW = visH * safeAspect;
    const outerW = visW * 0.985;
    const outerH = visH * 0.965;
    // Symmetrical bezel thicknesses keep the recessed LCD dead-centered on the crosshair (scrX = 0, scrY = 0)!
    const topB = visH * 0.068;
    const botB = visH * 0.068;
    const sideB = Math.min(visH * 0.102, outerW * 0.12);
    const leftB = sideB;
    const rightB = sideB;
    const scrW = Math.max(0.2, outerW - leftB - rightB);
    const scrH = Math.max(0.2, outerH - topB - botB);
    const scrX = 0;
    const scrY = 0;
    return { visW, visH, outerW, outerH, topB, botB, leftB, rightB, scrW, scrH, scrX, scrY };
}
export function createCamcorderPhysics() {
    return { raise: 0, swayX: 0, swayY: 0, rollZ: 0, powerOn: 0 };
}
export function stepCamcorderPhysics(phys, input) {
    const dt = clamp(input.dt || 0.016, 0.001, 0.1);
    const targetRaise = input.holding ? 1 : 0;
    const speed = input.holding ? 8.5 : 10.5;
    phys.raise += (targetRaise - phys.raise) * Math.min(1, dt * speed);
    if (Math.abs(phys.raise - targetRaise) < 0.002)
        phys.raise = targetRaise;
    if (phys.raise > 0.25 && input.holding) {
        phys.powerOn = Math.min(1, phys.powerOn + dt * 5.2);
    }
    else {
        phys.powerOn = Math.max(0, phys.powerOn - dt * 8.0);
    }
    // Spring-damped hand inertia lagging behind mouse look & walking gait
    const targetSwayX = clamp(-input.yawDelta * 0.55, -0.055, 0.055);
    const targetSwayY = clamp(input.pitchDelta * 0.45, -0.04, 0.04);
    const targetRoll = clamp(-input.yawDelta * 0.35 + input.joltRoll * 0.85, -0.07, 0.07);
    const damp = Math.min(1, dt * 11);
    phys.swayX += (targetSwayX - phys.swayX) * damp;
    phys.swayY += (targetSwayY - phys.swayY) * damp;
    phys.rollZ += (targetRoll - phys.rollZ) * damp;
    // Ease-out cubic raise curve
    const r = clamp(phys.raise, 0, 1);
    const ease = 1 - Math.pow(1 - r, 3);
    const walkAmt = clamp(input.walkSpeed / 4.3, 0, 1.2);
    const bobX = Math.sin(input.stepPhase) * 0.008 * walkAmt + Math.sin(input.time * 1.3) * 0.0018;
    const bobY = Math.abs(Math.cos(input.stepPhase)) * -0.009 * walkAmt + Math.cos(input.time * 1.1) * 0.0018;
    const posX = phys.swayX * 0.42 + bobX;
    const posY = (1 - ease) * -0.92 + phys.swayY * 0.36 + bobY + input.joltPitch * 0.05;
    // Pull camcorder slightly closer to the player's eyes during optical zoom!
    const posZ = (1 - ease) * -0.35 + clamp(input.zoom, 0, 1) * 0.095;
    const rotX = (1 - ease) * 0.58 + phys.swayY * 0.8 + input.joltPitch * 0.45;
    const rotY = (1 - ease) * -0.22 + phys.swayX * 0.95;
    const rotZ = phys.rollZ + Math.sin(input.stepPhase) * 0.007 * walkAmt;
    return { ease, posX, posY, posZ, rotX, rotY, rotZ };
}
const LCD_VERT = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;
const LCD_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tFeed;
uniform sampler2D tOsd;
uniform float time;
uniform float uNightVision;
uniform float uGlitch;
uniform float uBloodRain;
uniform float uHandprint;
uniform vec2 uHandprintPos;
uniform float uVhsBleed;
uniform float uPowerOn;
uniform vec2 uTilt;
varying vec2 vUv;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Smudged 5-finger palm & claw-drag handprint left on the Camcorder glass after a 3D hand slap!
float handprintMask(vec2 uv, vec2 center) {
  vec2 p = (uv - center) * vec2(1.65, 1.0);
  // Palm oval smudge
  float palm = smoothstep(0.14, 0.05, length(vec2(p.x * 1.1, (p.y + 0.06) * 1.15)));
  // 4 elongated finger smudges + thumb + vertical claw-drag smear downward
  float fingers = 0.0;
  for (int i = 0; i < 4; i++) {
    float fi = float(i) - 1.5;
    vec2 fPos = vec2(fi * 0.048, 0.095 - abs(fi) * 0.016);
    float tip = smoothstep(0.036, 0.012, length(vec2((p.x - fPos.x) * 1.9, (p.y - fPos.y) * 0.65)));
    float streak = smoothstep(0.018, 0.005, abs(p.x - fPos.x))
                 * smoothstep(-0.22, 0.02, p.y) * smoothstep(fPos.y + 0.03, fPos.y - 0.02, p.y) * 0.55;
    fingers = max(fingers, max(tip, streak));
  }
  float thumb = smoothstep(0.038, 0.012, length(vec2((p.x + 0.115) * 1.5, (p.y + 0.025) * 1.15)));
  return clamp(max(max(palm * 0.85, fingers), thumb), 0.0, 1.0);
}

// Animated viscous crimson blood droplets sliding down the Camcorder's glass LCD during Blood Rain!
vec2 bloodGlassDrops(vec2 uv, float t) {
  vec2 grid = vec2(18.0, 4.5);
  vec2 st = uv * grid;
  float colId = floor(st.x);
  float rnd = hash12(vec2(colId, 11.7));
  float speed = 0.22 + rnd * 0.34;
  float yShift = st.y + t * speed + rnd * 6.0;
  vec2 cell = vec2(fract(st.x) - 0.5, fract(yShift) - 0.5);
  // Only ~55% of columns carry a drip at a given row so it feels organic, never uniform
  float active = step(0.45, hash12(vec2(colId, floor(yShift))));
  // Viscous droplet head
  float headDist = length(vec2(cell.x * 2.1, (cell.y + 0.12) * 3.8));
  float head = smoothstep(0.38, 0.16, headDist) * active;
  // Thin wet crimson trail behind the sliding droplet
  float trail = smoothstep(0.11, 0.03, abs(cell.x)) * smoothstep(-0.12, 0.02, cell.y) * smoothstep(0.50, 0.0, cell.y) * active * 0.55;
  return vec2(clamp(head + trail, 0.0, 1.0), head);
}

void main() {
  vec2 uv = vUv;

  // Brief LCD power-on vertical sweep when lifting the camcorder to your eyes
  if (uPowerOn < 0.99) {
    float band = max(0.015, uPowerOn);
    if (abs(uv.y - 0.5) > band * 0.52) {
      gl_FragColor = vec4(0.015, 0.022, 0.024, 1.0);
      return;
    }
  }

  // Subtle VHS tracking bar & horizontal tape tear ONLY inside the LCD glass during glitch/Wraith spikes
  float tracking = 0.0;
  if (uGlitch > 0.04) {
    float barY = fract(time * 0.65);
    float distBar = abs(uv.y - barY);
    if (distBar < 0.075) {
      tracking = (1.0 - distBar / 0.075) * uGlitch;
      uv.x += sin(uv.y * 140.0 + time * 45.0) * 0.022 * tracking;
    }
    float row = floor(uv.y * 52.0 + floor(time * 28.0));
    float r = hash12(vec2(row, floor(time * 36.0)));
    if (r > 0.78) {
      uv.x += (r - 0.78) * 0.14 * uGlitch * (r > 0.89 ? 1.0 : -1.0);
    }
  }

  vec2 suv = clamp(uv, 0.002, 0.998);
  float split = 0.0007 + uGlitch * 0.0075 + tracking * 0.008;
  vec3 feed;
  feed.r = texture2D(tFeed, clamp(suv + vec2(split, 0.0), 0.001, 0.999)).r;
  feed.g = texture2D(tFeed, suv).g;
  feed.b = texture2D(tFeed, clamp(suv - vec2(split, 0.0), 0.001, 0.999)).b;

  // Faint VHS static snow on tracking bar & high glitch
  if (uGlitch > 0.08) {
    float snow = hash12(floor(uv * vec2(320.0, 180.0)) + vec2(fract(time * 19.3) * 100.0));
    float snowAmt = clamp(tracking * 0.55 + max(0.0, uGlitch - 0.35) * 0.35, 0.0, 0.65);
    feed = mix(feed, vec3(snow * (uNightVision > 0.5 ? 0.55 : 0.9), snow, snow * 0.85), snowAmt);
  }

  // Crisp subtle LCD scanline & subpixel micro-texture (preserves full gameplay clarity!)
  float scan = 0.965 + 0.035 * sin(uv.y * 340.0 * 3.14159);
  float subpx = 0.985 + 0.015 * sin(uv.x * 640.0 * 3.14159);
  feed *= scan * subpx;

  // Composite crisp in-LCD Camcorder OSD texture on top of live feed
  vec4 osd = texture2D(tOsd, vUv);
  vec3 col = mix(feed, osd.rgb, osd.a * 0.95);

  // Analog Horror overwritten VHS tape bleed (brief inverted/blue corrupted tape interrupt!)
  if (uVhsBleed > 0.02) {
    float scanBar = 0.85 + 0.15 * sin(vUv.y * 220.0 + time * 40.0);
    float staticSnow = hash12(floor(vUv * vec2(260.0, 140.0)) + vec2(fract(time * 29.0) * 100.0));
    vec3 tapeBlue = vec3(0.03, 0.08, 0.24) * scanBar + vec3(staticSnow * 0.16);
    vec3 negFeed = (vec3(1.0) - feed) * vec3(0.45, 0.55, 0.85);
    vec3 vhsBg = mix(tapeBlue, negFeed, 0.35);
    col = mix(col, mix(vhsBg, osd.rgb, osd.a), clamp(uVhsBleed * 0.92, 0.0, 0.96));
  }

  // Lingering smudged 5-finger bloody/grimy handprint left on the Camcorder glass!
  if (uHandprint > 0.01) {
    float hp = handprintMask(vUv, uHandprintPos) * clamp(uHandprint, 0.0, 1.0);
    vec3 grime = uBloodRain > 0.2 ? vec3(0.26, 0.015, 0.02) : vec3(0.07, 0.03, 0.035);
    col = mix(col, grime, hp * 0.68);
  }

  // Viscous crimson blood droplets trickling down the outer glass of the Camcorder LCD during Blood Rain!
  if (uBloodRain > 0.02) {
    vec2 drops = bloodGlassDrops(vUv, time);
    float dropAmt = drops.x * clamp(uBloodRain, 0.0, 1.0);
    vec3 bloodCol = mix(vec3(0.32, 0.015, 0.02), vec3(0.52, 0.04, 0.05), drops.y);
    col = mix(col, bloodCol, dropAmt * 0.72);
    // Tiny wet specular glint on each droplet head
    col += vec3(0.85, 0.35, 0.35) * drops.y * uBloodRain * 0.22;
  }

  // Subtle diagonal glass specular reflection & micro-scratches reacting to 3D hand sway!
  vec2 reflUv = vUv + uTilt * 1.4;
  float sheenBand = smoothstep(0.32, 0.50, reflUv.x * 0.72 + reflUv.y * 0.45)
                  * (1.0 - smoothstep(0.50, 0.68, reflUv.x * 0.72 + reflUv.y * 0.45));
  float cornerSheen = smoothstep(0.65, 1.0, vUv.x * 0.6 + vUv.y * 0.55) * 0.045;
  col += vec3(0.75, 0.88, 0.94) * (sheenBand * 0.042 + cornerSheen);

  // Faint glass micro-scratch near top-right corner for found-footage authenticity
  float scDist = abs((vUv.y - 0.82) - (vUv.x - 0.76) * 0.55);
  float scratch = (1.0 - smoothstep(0.0, 0.0022, scDist))
                * smoothstep(0.70, 0.74, vUv.x) * (1.0 - smoothstep(0.84, 0.88, vUv.x));
  col += vec3(0.45, 0.55, 0.60) * scratch * 0.14;

  // Recessed 3D bezel inner ambient occlusion shadow around the 4 LCD borders
  float ex = min(vUv.x, 1.0 - vUv.x);
  float ey = min(vUv.y, 1.0 - vUv.y);
  float edgeAO = smoothstep(0.0, 0.032, ex) * smoothstep(0.0, 0.042, ey);
  col *= mix(0.42, 1.0, edgeAO);

  // Subtle LCD glass backlight tint at edge when power-on sweeps
  if (uPowerOn < 0.95) {
    col += vec3(0.25, 0.95, 0.65) * (1.0 - uPowerOn) * 0.35;
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
function makePolymerTexture(THREE) {
    if (typeof document === 'undefined')
        return null;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const g = c.getContext('2d');
    if (!g)
        return null;
    g.fillStyle = '#1b2026';
    g.fillRect(0, 0, 256, 256);
    // Fine molded camera polymer micro-grain
    let s = 1337;
    const rand = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let i = 0; i < 6500; i++) {
        const x = (rand() * 256) | 0;
        const y = (rand() * 256) | 0;
        const v = 20 + ((rand() * 22) | 0);
        g.fillStyle = `rgb(${v},${v + 3},${v + 7})`;
        g.fillRect(x, y, 2, 2);
    }
    // Faint worn metallic edge micro-scratches
    g.strokeStyle = 'rgba(130, 150, 170, 0.09)';
    g.lineWidth = 1;
    for (let i = 0; i < 18; i++) {
        const x = rand() * 240, y = rand() * 240;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + (rand() - 0.5) * 34, y + (rand() - 0.5) * 10);
        g.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
function makeTopPlateTexture(THREE) {
    if (typeof document === 'undefined')
        return null;
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 96;
    const g = c.getContext('2d');
    if (!g)
        return null;
    g.fillStyle = '#181d23';
    g.fillRect(0, 0, 1024, 96);
    // Brushed dark aluminum center badge
    const grad = g.createLinearGradient(0, 16, 0, 80);
    grad.addColorStop(0, '#2a323b');
    grad.addColorStop(0.5, '#1e242c');
    grad.addColorStop(1, '#14181e');
    g.fillStyle = grad;
    g.fillRect(280, 18, 464, 60);
    g.strokeStyle = 'rgba(160, 185, 205, 0.22)';
    g.lineWidth = 2;
    g.strokeRect(281, 19, 462, 58);
    // Stereo microphone grille perforations on left & right of badge
    g.fillStyle = '#090c10';
    for (const baseX of [120, 795]) {
        for (let r = 0; r < 3; r++) {
            for (let col = 0; col < 10; col++) {
                g.beginPath();
                g.arc(baseX + col * 11, 32 + r * 15, 3.2, 0, Math.PI * 2);
                g.fill();
            }
        }
    }
    // Crisp silkscreen model text
    g.fillStyle = '#a8bac9';
    g.font = 'bold 26px monospace';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('MZ-00  //  DIGITAL FIELD CAM', 512, 49);
    g.fillStyle = '#6b7b89';
    g.font = 'bold 16px monospace';
    g.textAlign = 'left';
    g.fillText('STEREO MIC', 120, 83);
    g.textAlign = 'right';
    g.fillText('IR NIGHTSHOT', 906, 83);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
function makeBottomPlateTexture(THREE) {
    if (typeof document === 'undefined')
        return null;
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 96;
    const g = c.getContext('2d');
    if (!g)
        return null;
    g.fillStyle = '#171b21';
    g.fillRect(0, 0, 1024, 96);
    g.fillStyle = '#6d7c8a';
    g.font = 'bold 20px monospace';
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.fillText('EXPEDICAO PONTO ZERO', 36, 48);
    g.textAlign = 'right';
    g.fillText('OPTICAL 2.4x  ·  24mm f/1.8', 988, 48);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
function makeRightGripTexture(THREE) {
    if (typeof document === 'undefined')
        return null;
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 768;
    const g = c.getContext('2d');
    if (!g)
        return null;
    g.fillStyle = '#191e24';
    g.fillRect(0, 0, 256, 768);
    // Rubberized textured palm grip strip on outer right edge
    g.fillStyle = '#111519';
    g.fillRect(156, 70, 86, 628);
    for (let y = 84; y < 688; y += 14) {
        g.fillStyle = '#20262e';
        g.fillRect(164, y, 70, 5);
    }
    // Silkscreen labels beside tactile 3D buttons
    g.fillStyle = '#9aaab8';
    g.font = 'bold 22px monospace';
    g.textAlign = 'center';
    g.fillText('IR / NV', 82, 165);
    g.fillText('T  ZOOM  W', 82, 345);
    g.fillStyle = '#e05858';
    g.fillText('● REC', 82, 525);
    g.fillStyle = '#7b8a97';
    g.fillText('PWR', 82, 650);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}
export function registerCamcorderRigPass(ctx, source) {
    const phys = createCamcorderPhysics();
    return ctx.render.pass('camcorder_rig', {
        stage: 'afterFrame',
        priority: 30,
        enabled: true,
        setup(frame) {
            const { THREE, renderer } = frame;
            const rigScene = new THREE.Scene();
            const rigCam = new THREE.PerspectiveCamera(42, 16 / 9, 0.05, 10);
            rigCam.position.set(0, 0, 1.5);
            rigCam.lookAt(0, 0, 0);
            // Dedicated crisp studio + eerie backlight rig lighting
            const hemi = new THREE.HemisphereLight(0xb8d0e4, 0x1a2028, 0.95);
            rigScene.add(hemi);
            const key = new THREE.DirectionalLight(0xdce8f4, 1.1);
            key.position.set(0.6, 1.2, 2.0);
            rigScene.add(key);
            const rim = new THREE.DirectionalLight(0x527a96, 0.55);
            rim.position.set(-1.3, -0.5, 1.2);
            rigScene.add(rim);
            // Dynamic LCD bounce light (casts emerald glow onto 3D inner bevel walls when Night Vision is ON!)
            const lcdLight = new THREE.PointLight(0x42ffa0, 0.65, 1.8);
            lcdLight.position.set(0, 0, 0.22);
            rigScene.add(lcdLight);
            // Dynamic red REC LED light illuminating the top bezel plastic
            const recLight = new THREE.PointLight(0xff2424, 0.35, 0.45);
            rigScene.add(recLight);
            // Procedural canvas textures
            const polyTex = makePolymerTexture(THREE);
            const topTex = makeTopPlateTexture(THREE);
            const botTex = makeBottomPlateTexture(THREE);
            const rightTex = makeRightGripTexture(THREE);
            if (polyTex)
                frame.track(polyTex);
            if (topTex)
                frame.track(topTex);
            if (botTex)
                frame.track(botTex);
            if (rightTex)
                frame.track(rightTex);
            // Dynamic In-LCD OSD CanvasTexture (drawn cleanly at ~15 Hz!)
            const osdCanvas = typeof document !== 'undefined' ? document.createElement('canvas') : null;
            let osdCtx = null;
            let osdTex = null;
            if (osdCanvas) {
                osdCanvas.width = 640;
                osdCanvas.height = 360;
                osdCtx = osdCanvas.getContext('2d');
                osdTex = new THREE.CanvasTexture(osdCanvas);
                osdTex.minFilter = THREE.LinearFilter;
                osdTex.magFilter = THREE.LinearFilter;
                osdTex.colorSpace = THREE.SRGBColorSpace;
                frame.track(osdTex);
            }
            // Shared PBR materials
            const bodyMat = new THREE.MeshStandardMaterial({
                color: 0x262d36,
                map: polyTex,
                roughness: 0.68,
                metalness: 0.18,
            });
            const metalMat = new THREE.MeshStandardMaterial({
                color: 0x4b5663,
                roughness: 0.36,
                metalness: 0.72,
            });
            const darkBevelMat = new THREE.MeshStandardMaterial({
                color: 0x101419,
                roughness: 0.42,
                metalness: 0.35,
            });
            const rubberMat = new THREE.MeshStandardMaterial({
                color: 0x14181d,
                roughness: 0.92,
                metalness: 0.04,
            });
            const topPlateMat = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                map: topTex,
                roughness: 0.55,
                metalness: 0.25,
            });
            const botPlateMat = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                map: botTex,
                roughness: 0.60,
                metalness: 0.20,
            });
            const rightPlateMat = new THREE.MeshStandardMaterial({
                color: 0xffffff,
                map: rightTex,
                roughness: 0.72,
                metalness: 0.14,
            });
            const recLedMat = new THREE.MeshBasicMaterial({ color: 0xff2828 });
            const nvLedMat = new THREE.MeshBasicMaterial({ color: 0x1a3828 });
            const pwrLedMat = new THREE.MeshBasicMaterial({ color: 0x45e880 });
            const nvBtnMat = new THREE.MeshStandardMaterial({ color: 0x28343d, emissive: 0x062014, roughness: 0.4, metalness: 0.3 });
            const zoomBtnMat = new THREE.MeshStandardMaterial({ color: 0x303842, emissive: 0x000000, roughness: 0.38, metalness: 0.4 });
            const recBtnMat = new THREE.MeshStandardMaterial({ color: 0x8e2424, emissive: 0x280606, roughness: 0.35, metalness: 0.25 });
            for (const m of [bodyMat, metalMat, darkBevelMat, rubberMat, topPlateMat, botPlateMat, rightPlateMat, recLedMat, nvLedMat, pwrLedMat, nvBtnMat, zoomBtnMat, recBtnMat]) {
                frame.track(m);
            }
            const lcdMat = new THREE.ShaderMaterial({
                vertexShader: LCD_VERT,
                fragmentShader: LCD_FRAG,
                uniforms: {
                    tFeed: { value: null },
                    tOsd: { value: osdTex },
                    time: { value: 0 },
                    uNightVision: { value: 0 },
                    uGlitch: { value: 0 },
                    uBloodRain: { value: 0 },
                    uHandprint: { value: 0 },
                    uHandprintPos: { value: new THREE.Vector2(0.5, 0.52) },
                    uVhsBleed: { value: 0 },
                    uPowerOn: { value: 1 },
                    uTilt: { value: new THREE.Vector2(0, 0) },
                },
            });
            frame.track(lcdMat);
            const root = new THREE.Group();
            rigScene.add(root);
            // ---- SCULPTED 3D PALE GAUNT HORROR HAND THAT SLAPS & CLAWS THE CAMERA GLASS! ----
            const handSkinMat = new THREE.MeshStandardMaterial({ color: 0x9aa4a8, roughness: 0.72, metalness: 0.05 });
            const handGrimeMat = new THREE.MeshStandardMaterial({ color: 0x261518, roughness: 0.85, metalness: 0.04 });
            frame.track(handSkinMat);
            frame.track(handGrimeMat);
            const scareHand = new THREE.Group();
            scareHand.visible = false;
            rigScene.add(scareHand);
            const handGeos = [];
            const hBox = (w, h, d, mat, x = 0, y = 0, z = 0) => {
                const g = new THREE.BoxGeometry(w, h, d);
                handGeos.push(g);
                const m = new THREE.Mesh(g, mat);
                m.position.set(x, y, z);
                return m;
            };
            frame.track(() => { for (const g of handGeos) {
                try {
                    g.dispose();
                }
                catch { /* */ }
            } });
            // Gaunt bony forearm & palm
            scareHand.add(hBox(0.11, 0.55, 0.06, handSkinMat, 0, -0.34, -0.02));
            scareHand.add(hBox(0.22, 0.24, 0.055, handSkinMat, 0, 0.02, 0));
            scareHand.add(hBox(0.16, 0.16, 0.062, handGrimeMat, 0, 0.03, 0.005));
            // 4 articulated crooked elongated fingers + opposable thumb
            const handFingers = [];
            for (let i = 0; i < 4; i++) {
                const fi = i - 1.5;
                const len1 = 0.145 - Math.abs(fi) * 0.015;
                const len2 = 0.13 - Math.abs(fi) * 0.012;
                const base = new THREE.Group();
                base.position.set(fi * 0.056, 0.135 - Math.abs(fi) * 0.01, 0);
                base.add(hBox(0.032, len1, 0.032, handSkinMat, 0, len1 * 0.5, 0));
                const mid = new THREE.Group();
                mid.position.set(0, len1, 0);
                mid.add(hBox(0.026, len2, 0.026, handSkinMat, 0, len2 * 0.5, 0));
                // Dark stained sharp nail tip
                mid.add(hBox(0.020, 0.042, 0.014, handGrimeMat, 0, len2 + 0.016, 0.004));
                base.add(mid);
                scareHand.add(base);
                handFingers.push({ base, mid, spread: fi * 0.15 });
            }
            // Thumb on inner side
            const thumbBase = new THREE.Group();
            thumbBase.position.set(-0.115, -0.02, 0.01);
            thumbBase.add(hBox(0.036, 0.11, 0.034, handSkinMat, 0, 0.055, 0));
            const thumbMid = new THREE.Group();
            thumbMid.position.set(0, 0.11, 0);
            thumbMid.add(hBox(0.028, 0.095, 0.028, handSkinMat, 0, 0.048, 0));
            thumbMid.add(hBox(0.022, 0.034, 0.014, handGrimeMat, 0, 0.105, 0.004));
            thumbBase.add(thumbMid);
            scareHand.add(thumbBase);
            // Track dynamic geometry so we can rebuild cleanly when viewport aspect ratio changes
            let builtAspect = -1;
            let dynamicGeos = [];
            let nvBtnMesh = null;
            let zoomRockerMesh = null;
            let recLedMesh = null;
            let layoutCache = computeCamcorderLayout(16 / 9);
            const trackDyn = (g) => { dynamicGeos.push(g); return g; };
            frame.track(() => {
                for (const g of dynamicGeos) {
                    try {
                        g.dispose();
                    }
                    catch { /* */ }
                }
                dynamicGeos = [];
            });
            function rebuildRig(aspect) {
                while (root.children.length > 0)
                    root.remove(root.children[0]);
                for (const g of dynamicGeos) {
                    try {
                        g.dispose();
                    }
                    catch { /* */ }
                }
                dynamicGeos = [];
                const L = computeCamcorderLayout(aspect, 42, 1.5);
                layoutCache = L;
                builtAspect = aspect;
                const chassisD = 0.085;
                const recessD = 0.052;
                const halfW = L.outerW * 0.5;
                const halfH = L.outerH * 0.5;
                const addBox = (w, h, d, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
                    const m = new THREE.Mesh(trackDyn(new THREE.BoxGeometry(w, h, d)), mat);
                    m.position.set(x, y, z);
                    if (rx || ry || rz)
                        m.rotation.set(rx, ry, rz);
                    root.add(m);
                    return m;
                };
                // ---- 1) MAIN 4-SIDED SCULPTED 3D CAMCORDER CHASSIS ----
                // Top chassis bar + silkscreen faceplate
                addBox(L.outerW, L.topB, chassisD, bodyMat, 0, halfH - L.topB * 0.5, -chassisD * 0.5);
                addBox(L.outerW * 0.96, L.topB * 0.84, 0.004, topPlateMat, 0, halfH - L.topB * 0.5, 0.002);
                // Bottom chin bar + silkscreen faceplate
                addBox(L.outerW, L.botB, chassisD, bodyMat, 0, -halfH + L.botB * 0.5, -chassisD * 0.5);
                addBox(L.outerW * 0.96, L.botB * 0.80, 0.004, botPlateMat, 0, -halfH + L.botB * 0.5, 0.002);
                // Left bezel bar
                const midH = L.outerH - L.topB - L.botB;
                addBox(L.leftB, midH, chassisD, bodyMat, -halfW + L.leftB * 0.5, L.scrY, -chassisD * 0.5);
                // Right ergonomic grip chassis + printed tactile control faceplate
                addBox(L.rightB, midH, chassisD * 1.15, bodyMat, halfW - L.rightB * 0.5, L.scrY, -chassisD * 0.45);
                addBox(L.rightB * 0.92, midH * 0.94, 0.004, rightPlateMat, halfW - L.rightB * 0.5, L.scrY, 0.008);
                // ---- 2) METALLIC CHAMFER TRIM & 4 DEEP RECESSED 3D INNER BEZEL WALLS ----
                const trimT = 0.009;
                addBox(L.scrW + trimT * 2, trimT, 0.012, metalMat, L.scrX, L.scrY + L.scrH * 0.5 + trimT * 0.4, 0.003);
                addBox(L.scrW + trimT * 2, trimT, 0.012, metalMat, L.scrX, L.scrY - L.scrH * 0.5 - trimT * 0.4, 0.003);
                addBox(trimT, L.scrH, 0.012, metalMat, L.scrX - L.scrW * 0.5 - trimT * 0.4, L.scrY, 0.003);
                addBox(trimT, L.scrH, 0.012, metalMat, L.scrX + L.scrW * 0.5 + trimT * 0.4, L.scrY, 0.003);
                // Deep 3D cavity walls sloping back to the recessed LCD glass
                addBox(L.scrW + 0.01, 0.014, recessD, darkBevelMat, L.scrX, L.scrY + L.scrH * 0.5 + 0.004, -recessD * 0.5);
                addBox(L.scrW + 0.01, 0.014, recessD, darkBevelMat, L.scrX, L.scrY - L.scrH * 0.5 - 0.004, -recessD * 0.5);
                addBox(0.014, L.scrH + 0.01, recessD, darkBevelMat, L.scrX - L.scrW * 0.5 - 0.004, L.scrY, -recessD * 0.5);
                addBox(0.014, L.scrH + 0.01, recessD, darkBevelMat, L.scrX + L.scrW * 0.5 + 0.004, L.scrY, -recessD * 0.5);
                // ---- 3) LIVE RECESSED 3D LCD GLASS SCREEN ----
                const lcdMesh = new THREE.Mesh(trackDyn(new THREE.PlaneGeometry(L.scrW, L.scrH)), lcdMat);
                lcdMesh.position.set(L.scrX, L.scrY, -recessD + 0.004);
                root.add(lcdMesh);
                // ---- 4) LEFT-SIDE 3D ARTICULATED FLIP-SCREEN SWIVEL HINGE ----
                const hingeCyl = new THREE.Mesh(trackDyn(new THREE.CylinderGeometry(0.018, 0.018, L.scrH * 0.42, 12)), metalMat);
                hingeCyl.position.set(-halfW + L.leftB * 0.38, L.scrY, 0.012);
                root.add(hingeCyl);
                for (const hy of [-0.14, -0.07, 0.07, 0.14]) {
                    const ring = new THREE.Mesh(trackDyn(new THREE.CylinderGeometry(0.021, 0.021, 0.014, 12)), darkBevelMat);
                    ring.position.set(-halfW + L.leftB * 0.38, L.scrY + hy * L.scrH, 0.012);
                    root.add(ring);
                }
                // Rubberized AV/MIC port flap on lower left bezel
                addBox(L.leftB * 0.45, L.scrH * 0.16, 0.012, rubberMat, -halfW + L.leftB * 0.45, L.scrY - L.scrH * 0.34, 0.006);
                // ---- 5) PHYSICAL 3D TOP LEDS (BLINKING RED REC DOME + EMERALD IR-NV DOME) ----
                const ledGeo = trackDyn(new THREE.SphereGeometry(0.011, 10, 8));
                recLedMesh = new THREE.Mesh(ledGeo, recLedMat);
                recLedMesh.position.set(-L.outerW * 0.36, halfH - L.topB * 0.46, 0.010);
                root.add(recLedMesh);
                // Tiny chrome collar around REC LED
                const recCollar = new THREE.Mesh(trackDyn(new THREE.CylinderGeometry(0.014, 0.015, 0.008, 12)), metalMat);
                recCollar.rotation.x = Math.PI / 2;
                recCollar.position.set(-L.outerW * 0.36, halfH - L.topB * 0.46, 0.005);
                root.add(recCollar);
                const nvLedMesh = new THREE.Mesh(ledGeo, nvLedMat);
                nvLedMesh.position.set(L.outerW * 0.36, halfH - L.topB * 0.46, 0.010);
                root.add(nvLedMesh);
                const nvCollar = new THREE.Mesh(trackDyn(new THREE.CylinderGeometry(0.014, 0.015, 0.008, 12)), metalMat);
                nvCollar.rotation.x = Math.PI / 2;
                nvCollar.position.set(L.outerW * 0.36, halfH - L.topB * 0.46, 0.005);
                root.add(nvCollar);
                // ---- 6) RIGHT-SIDE 3D TACTILE BUTTONS & RUBBER GRIP RIDGES ----
                const bx = halfW - L.rightB * 0.64;
                // IR/NV tactile button (depresses & glows when Night Vision is active)
                nvBtnMesh = addBox(L.rightB * 0.38, 0.042, 0.022, nvBtnMat, bx, L.scrY + L.scrH * 0.28, 0.016);
                // W / T Optical Zoom Rocker Switch (tilts when holding Z)
                zoomRockerMesh = addBox(L.rightB * 0.36, 0.092, 0.024, zoomBtnMat, bx, L.scrY + L.scrH * 0.03, 0.017);
                // Recessed red circular REC button
                const recBtn = new THREE.Mesh(trackDyn(new THREE.CylinderGeometry(0.021, 0.023, 0.018, 14)), recBtnMat);
                recBtn.rotation.x = Math.PI / 2;
                recBtn.position.set(bx, L.scrY - L.scrH * 0.21, 0.015);
                root.add(recBtn);
                // Power status LED
                const pwrLed = new THREE.Mesh(trackDyn(new THREE.SphereGeometry(0.007, 8, 6)), pwrLedMat);
                pwrLed.position.set(bx, L.scrY - L.scrH * 0.36, 0.014);
                root.add(pwrLed);
                // Molded ergonomic rubber thumb/finger ribs along far right outer grip
                for (let i = 0; i < 9; i++) {
                    const ry = L.scrY + (i - 4) * (L.scrH * 0.095);
                    addBox(L.rightB * 0.22, 0.014, 0.018, rubberMat, halfW - L.rightB * 0.16, ry, 0.012);
                }
                // ---- 7) 4 METALLIC CORNER PHILLIPS SCREW HEADS ----
                const screwGeo = trackDyn(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 8));
                const corners = [
                    [-halfW + 0.022, halfH - 0.022],
                    [halfW - 0.022, halfH - 0.022],
                    [-halfW + 0.022, -halfH + 0.022],
                    [halfW - 0.022, -halfH + 0.022],
                ];
                for (const [cx, cy] of corners) {
                    const sc = new THREE.Mesh(screwGeo, metalMat);
                    sc.rotation.x = Math.PI / 2;
                    sc.position.set(cx, cy, 0.005);
                    root.add(sc);
                }
            }
            let lastOsdMs = -1000;
            function drawOsd(nowMs, timeS) {
                if (!osdCtx || !osdTex)
                    return;
                const g = osdCtx;
                const w = 640, h = 360;
                g.clearRect(0, 0, w, h);
                const nv = source.nightVision();
                const batt = clamp(source.camBattery(), 0, 1);
                const zoom = clamp(source.camZoom(), 0, 1);
                const dread = clamp(source.dread(), 0, 1);
                const glitch = clamp(source.glitch(), 0, 1);
                const sig = clamp(source.signal(), 0, 1);
                const anomDist = source.anomalyDist();
                const evpDetected = !!source.evpDetected?.();
                const evpProgress = clamp(source.evpProgress?.() ?? 0, 0, 1);
                const logsCount = countLogs(source.logsMask());
                const ink = nv ? '#a8ffd0' : '#e2edf5';
                const dim = nv ? 'rgba(130, 255, 190, 0.55)' : 'rgba(205, 224, 238, 0.55)';
                const blink = Math.floor(nowMs / 650) % 2 === 0;
                // 1) Crisp autofocus corner framing brackets inside LCD
                const m = 18, arm = 24;
                g.strokeStyle = nv ? 'rgba(120,255,185,0.48)' : 'rgba(225,238,248,0.38)';
                g.lineWidth = 2;
                g.beginPath();
                g.moveTo(m, m + arm);
                g.lineTo(m, m);
                g.lineTo(m + arm, m);
                g.moveTo(w - m - arm, m);
                g.lineTo(w - m, m);
                g.lineTo(w - m, m + arm);
                g.moveTo(m, h - m - arm);
                g.lineTo(m, h - m);
                g.lineTo(m + arm, h - m);
                g.moveTo(w - m - arm, h - m);
                g.lineTo(w - m, h - m);
                g.lineTo(w - m, h - m - arm);
                g.stroke();
                // Center autofocus reticle (locks cyan/red when Camera Phantom EVP is in lens!)
                const interference = evpDetected || glitch > 0.22 || (anomDist > 0 && anomDist < 16);
                const cx = w * 0.5, cy = h * 0.5;
                const fw = (evpProgress > 0.02 ? 42 : 36) - zoom * 10;
                const fh = (evpProgress > 0.02 ? 32 : 26) - zoom * 7;
                g.strokeStyle = evpProgress > 0.02
                    ? '#6effd0'
                    : interference
                        ? (Math.floor(nowMs / 180) % 2 === 0 ? 'rgba(255,80,72,0.88)' : 'rgba(255,185,70,0.48)')
                        : (nv ? 'rgba(120,255,185,0.36)' : 'rgba(225,238,248,0.28)');
                g.lineWidth = evpProgress > 0.02 ? 2.4 : 1.5;
                g.beginPath();
                g.moveTo(cx - fw, cy - fh + 9);
                g.lineTo(cx - fw, cy - fh);
                g.lineTo(cx - fw + 11, cy - fh);
                g.moveTo(cx + fw - 11, cy - fh);
                g.lineTo(cx + fw, cy - fh);
                g.lineTo(cx + fw, cy - fh + 9);
                g.moveTo(cx - fw, cy + fh - 9);
                g.lineTo(cx - fw, cy + fh);
                g.lineTo(cx - fw + 11, cy + fh);
                g.moveTo(cx + fw - 11, cy + fh);
                g.lineTo(cx + fw, cy + fh);
                g.lineTo(cx + fw, cy + fh - 9);
                g.stroke();
                if (evpProgress > 0.02) {
                    // Live Fatal-Frame EVP Capture Gauge directly inside the Camcorder LCD!
                    const pct = Math.round(evpProgress * 100);
                    const capW = 148, capH = 8;
                    g.fillStyle = 'rgba(8, 22, 24, 0.78)';
                    g.fillRect(cx - capW * 0.5 - 3, cy + fh + 10, capW + 6, capH + 6);
                    g.fillStyle = 'rgba(110, 255, 208, 0.22)';
                    g.fillRect(cx - capW * 0.5, cy + fh + 13, capW, capH);
                    g.fillStyle = evpProgress > 0.72 ? '#ff6a5c' : '#6effd0';
                    g.fillRect(cx - capW * 0.5, cy + fh + 13, Math.round(capW * evpProgress), capH);
                    g.fillStyle = evpProgress > 0.72 ? '#ff988e' : '#a8ffe2';
                    g.font = 'bold 12px monospace';
                    g.textAlign = 'center';
                    g.fillText(`CAPTURANDO EVP  ${pct}%`, cx, cy + fh + 34);
                }
                else if (evpDetected) {
                    g.fillStyle = 'rgba(255, 92, 82, 0.95)';
                    g.font = 'bold 12px monospace';
                    g.textAlign = 'center';
                    g.fillText('EVP DETECTADO // MANTENHA NA LENTE', cx, cy + fh + 16);
                }
                else if (interference) {
                    g.fillStyle = 'rgba(255, 88, 78, 0.92)';
                    g.font = 'bold 12px monospace';
                    g.textAlign = 'center';
                    g.fillText(glitch > 0.35 ? 'SIGNAL CORRUPTED' : 'AF: ERR // ANOMALY', cx, cy + fh + 16);
                }
                // 2) Top-left: REC blinking dot + SP + live HH:MM:SS:FF timecode
                g.fillStyle = blink ? '#ff3434' : 'rgba(140, 26, 26, 0.65)';
                g.beginPath();
                g.arc(36, 36, 6, 0, Math.PI * 2);
                g.fill();
                const elapsed = Math.max(0, nowMs - source.startMs());
                const frames = String(Math.floor((elapsed % 1000) / 33.33)).padStart(2, '0');
                g.fillStyle = ink;
                g.font = 'bold 17px monospace';
                g.textAlign = 'left';
                g.textBaseline = 'middle';
                g.fillText(`REC   ${formatTimecode(elapsed)}:${frames}`, 50, 36);
                g.fillStyle = dim;
                g.font = 'bold 12px monospace';
                g.fillText(`SP  ·  TAPE MZ-0${Math.min(7, logsCount + 1)}  (${logsCount}/${FIELD_LOGS.length})`, 30, 58);
                // 3) Top-right: Battery gauge + IR NIGHTSHOT badge
                const bx = w - 92, by = 27, bw = 54, bh = 18;
                g.strokeStyle = batt < 0.18 && blink ? '#ff4a42' : ink;
                g.lineWidth = 2;
                g.strokeRect(bx, by, bw, bh);
                g.fillStyle = g.strokeStyle;
                g.fillRect(bx + bw + 2, by + 5, 4, 8);
                const segs = Math.round(batt * 5);
                for (let i = 0; i < 5; i++) {
                    g.fillStyle = i < segs
                        ? (batt < 0.18 ? '#ff4a42' : nv ? '#78ffb8' : '#d8eaf5')
                        : 'rgba(120, 140, 155, 0.22)';
                    g.fillRect(bx + 3 + i * 10, by + 3, 7, bh - 6);
                }
                g.fillStyle = batt < 0.18 ? '#ff5e54' : ink;
                g.font = 'bold 13px monospace';
                g.textAlign = 'right';
                g.fillText(`${Math.round(batt * 100)}%`, bx - 8, by + 9);
                // Night Vision badge
                g.fillStyle = nv ? 'rgba(20, 95, 58, 0.72)' : 'rgba(18, 26, 34, 0.55)';
                g.fillRect(w - 134, 52, 104, 20);
                g.strokeStyle = nv ? '#6effb4' : 'rgba(160,180,195,0.35)';
                g.lineWidth = 1;
                g.strokeRect(w - 134, 52, 104, 20);
                g.fillStyle = nv ? '#a8ffd0' : '#8a9aa8';
                g.font = 'bold 12px monospace';
                g.textAlign = 'center';
                g.fillText(nv ? 'IR NIGHTSHOT' : 'IR-NV  OFF', w - 82, 62);
                // 4) Bottom-left: Live Stereo Audio VU Meter (reacts to dread, signal & glitches!)
                const vuX = 30, vuY = h - 46;
                g.fillStyle = dim;
                g.font = 'bold 11px monospace';
                g.textAlign = 'left';
                g.fillText('MIC', vuX, vuY - 4);
                const energy = clamp(0.14 + dread * 0.55 + sig * 0.35 + glitch * 0.65, 0.08, 1);
                for (let ch = 0; ch < 2; ch++) {
                    const jitter = 0.55 + 0.45 * Math.sin(timeS * (13 + ch * 5.7) + ch * 2.1);
                    const lvl = clamp(energy * jitter, 0.05, 1);
                    const bars = Math.round(lvl * 12);
                    g.fillStyle = dim;
                    g.fillText(ch === 0 ? 'L' : 'R', vuX, vuY + 11 + ch * 12);
                    for (let b = 0; b < 12; b++) {
                        const lit = b < bars;
                        g.fillStyle = !lit
                            ? 'rgba(130, 150, 165, 0.18)'
                            : b >= 10 ? '#ff4c44' : b >= 7 ? '#ffd052' : (nv ? '#6effb4' : '#a8d8f0');
                        g.fillRect(vuX + 14 + b * 8, vuY + 7 + ch * 12, 6, 7);
                    }
                }
                // 5) Bottom-right: Optical Zoom slider & compact control hints
                const zx = w - 186, zy = h - 44;
                const zoomMult = (1 + zoom * 1.4).toFixed(1);
                g.fillStyle = ink;
                g.font = 'bold 13px monospace';
                g.textAlign = 'right';
                g.fillText(`ZOOM ${zoomMult}x`, w - 28, zy);
                g.fillStyle = dim;
                g.font = 'bold 11px monospace';
                g.textAlign = 'left';
                g.fillText('W', zx, zy + 16);
                g.textAlign = 'right';
                g.fillText('T', w - 28, zy + 16);
                const barX = zx + 14, barW = 128;
                g.fillStyle = 'rgba(180, 200, 215, 0.25)';
                g.fillRect(barX, zy + 14, barW, 4);
                g.fillStyle = nv ? '#78ffb8' : '#d8ecf8';
                g.fillRect(barX, zy + 14, Math.max(4, barW * zoom), 4);
                g.fillRect(barX + barW * zoom - 2, zy + 10, 4, 12);
                g.fillStyle = dim;
                g.font = 'bold 11px monospace';
                g.textAlign = 'center';
                g.fillText('[F] VISAO NOTURNA   ·   [Z] ZOOM', w * 0.5, h - 22);
                // 6) Analog Horror Overwritten VHS Tape Bleed caption!
                const vhs = source.vhsBleed?.();
                if (vhs?.active && vhs.intensity > 0.05) {
                    g.fillStyle = 'rgba(220, 238, 255, 0.96)';
                    g.font = 'bold 26px monospace';
                    g.textAlign = 'center';
                    g.fillText(vhs.text || 'NAO OLHE PARA CIMA', w * 0.5, h * 0.44);
                    g.fillStyle = 'rgba(255, 92, 86, 0.92)';
                    g.font = 'bold 14px monospace';
                    g.fillText('FITA SOBRESCRITA  //  CH-04  //  03:17:04', w * 0.5, h * 0.55);
                }
                osdTex.needsUpdate = true;
            }
            const size = new THREE.Vector2();
            return {
                render(f) {
                    const enabled = source.enabled();
                    const wantHold = enabled && source.holdingCamcorder() && !source.isThirdPerson();
                    const pose = stepCamcorderPhysics(phys, {
                        holding: wantHold,
                        dt: f.dt,
                        time: f.time,
                        yawDelta: source.yawDelta(),
                        pitchDelta: source.pitchDelta(),
                        walkSpeed: source.walkSpeed(),
                        stepPhase: source.stepPhase(),
                        zoom: source.camZoom(),
                        joltPitch: source.joltPitch(),
                        joltRoll: source.joltRoll(),
                    });
                    source.onRaiseUpdate?.(phys.raise);
                    const handSt = source.handScare?.();
                    const vhsSt = source.vhsBleed?.();
                    const showRig = enabled && phys.raise > 0.005;
                    const showHand = enabled && !!handSt?.active;
                    if (!showRig && !showHand)
                        return;
                    const feedTex = source.getCamFeedTexture();
                    if (showRig && !feedTex)
                        return;
                    renderer.getDrawingBufferSize(size);
                    if (size.x < 1 || size.y < 1)
                        return;
                    const aspect = size.x / size.y;
                    if (Math.abs(aspect - builtAspect) > 0.01) {
                        rigCam.aspect = aspect;
                        rigCam.updateProjectionMatrix();
                        rebuildRig(aspect);
                    }
                    root.visible = showRig;
                    // Update dynamic OSD canvas at ~16 Hz (or immediately during VHS bleed!)
                    const nowMs = typeof performance !== 'undefined' ? performance.now() : f.time * 1000;
                    if (showRig && (nowMs - lastOsdMs >= 60 || vhsSt?.active)) {
                        lastOsdMs = nowMs;
                        drawOsd(nowMs, f.time);
                    }
                    // Animate physical 3D LEDs, buttons & dynamic bezel lighting!
                    const nv = source.nightVision();
                    const zoom = clamp(source.camZoom(), 0, 1);
                    const glitch = clamp(source.glitch(), 0, 1);
                    const batt = clamp(source.camBattery(), 0, 1);
                    const blink = Math.floor(nowMs / 650) % 2 === 0;
                    recLedMat.color.setHex(blink ? 0xff2828 : 0x450b0b);
                    nvLedMat.color.setHex(nv ? 0x44ff9e : 0x162b22);
                    pwrLedMat.color.setHex(batt < 0.18 ? (blink ? 0xff3b30 : 0x42100e) : 0x45e880);
                    if (nvBtnMesh) {
                        nvBtnMesh.position.z = nv ? 0.011 : 0.016;
                        nvBtnMat.emissive.setHex(nv ? 0x105532 : 0x04120c);
                    }
                    if (zoomRockerMesh) {
                        zoomRockerMesh.rotation.x = -zoom * 0.22;
                        zoomBtnMat.emissive.setHex(zoom > 0.05 ? 0x143040 : 0x000000);
                    }
                    if (recLedMesh) {
                        recLight.position.set(recLedMesh.position.x + pose.posX, recLedMesh.position.y + pose.posY, recLedMesh.position.z + pose.posZ + 0.04);
                        recLight.intensity = blink ? 0.45 : 0.04;
                    }
                    // LCD screen casts real emerald backlight onto the 3D plastic inner bezel walls!
                    lcdLight.position.set(layoutCache.scrX + pose.posX, layoutCache.scrY + pose.posY, 0.24);
                    if (nv) {
                        lcdLight.color.setHex(0x46ffa4);
                        lcdLight.intensity = 0.85 + Math.sin(f.time * 18) * 0.06 * (0.2 + glitch);
                    }
                    else {
                        lcdLight.color.setHex(0x88b4cc);
                        lcdLight.intensity = 0.32 + glitch * 0.25;
                    }
                    // Update LCD live feed shader uniforms
                    lcdMat.uniforms.tFeed.value = feedTex;
                    lcdMat.uniforms.time.value = f.time;
                    lcdMat.uniforms.uNightVision.value = nv ? 1 : 0;
                    lcdMat.uniforms.uGlitch.value = glitch;
                    lcdMat.uniforms.uBloodRain.value = clamp(source.bloodRain?.() ?? 0, 0, 1);
                    lcdMat.uniforms.uHandprint.value = clamp(handSt?.printFade ?? 0, 0, 1);
                    lcdMat.uniforms.uHandprintPos.value.set(handSt?.printX ?? 0.5, handSt?.printY ?? 0.52);
                    lcdMat.uniforms.uVhsBleed.value = vhsSt?.active ? clamp(vhsSt.intensity, 0, 1) : 0;
                    lcdMat.uniforms.uPowerOn.value = phys.powerOn;
                    lcdMat.uniforms.uTilt.value.set(phys.swayX, phys.swayY);
                    // Animate 3D Horror Hand slapping & clawing downward across the glass!
                    scareHand.visible = showHand;
                    if (showHand && handSt) {
                        const u = clamp(handSt.elapsedS / Math.max(0.4, handSt.durS), 0, 1);
                        const sideSign = handSt.side < 0 ? -1 : 1;
                        const slapIn = Math.min(1, u / 0.08);
                        const dragU = clamp((u - 0.32) / 0.68, 0, 1);
                        const dragEase = dragU * dragU;
                        const tw = twitchPulse(f.time, 1.8, 0.7);
                        const baseX = sideSign * (showRig ? 0.22 : 0.34);
                        const hx = baseX + Math.sin(u * 26) * 0.012 * (1 - dragEase) + tw * 0.025;
                        const hy = (1 - slapIn) * -0.45 + 0.02 - dragEase * 0.88;
                        const hz = (showRig ? 0.04 : 0.34) - (1 - slapIn) * 0.55;
                        scareHand.position.set(hx + (showRig ? pose.posX : 0), hy + (showRig ? pose.posY : 0), hz + (showRig ? pose.posZ : 0));
                        scareHand.scale.set(sideSign * 1.15, 1.15, 1.15);
                        scareHand.rotation.set(-0.08 + dragEase * 0.22 + (1 - slapIn) * 0.65, sideSign * -0.12, sideSign * (-0.16 - dragEase * 0.14) + tw * 0.12);
                        // Fingers splay flat on impact, twitch, then curl sharply into claws as they drag down the glass!
                        const curl = dragU * 0.85;
                        for (let i = 0; i < handFingers.length; i++) {
                            const fn = handFingers[i];
                            const fTw = Math.sin(f.time * (22 + i * 7)) * 0.08 * (1 - dragEase);
                            fn.base.rotation.set(curl * 0.55 + fTw, 0, -fn.spread * (1.2 - dragU * 0.5));
                            fn.mid.rotation.set(curl * 0.95 + Math.abs(fTw), 0, 0);
                        }
                        thumbBase.rotation.set(curl * 0.4, 0, 0.55);
                        thumbMid.rotation.set(curl * 0.7, 0, 0);
                    }
                    // Apply smooth 3D raise, hand inertia, walk bob & zoom pull-in
                    root.position.set(pose.posX, pose.posY, pose.posZ);
                    root.rotation.set(pose.rotX, pose.rotY, pose.rotZ);
                    // Draw 3D Camcorder Rig & 3D Scare Hand cleanly over world + hand
                    renderer.autoClear = false;
                    renderer.clearDepth();
                    renderer.render(rigScene, rigCam);
                },
            };
        },
    });
}
