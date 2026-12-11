// Generated from flashlight-beam.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// 3D Volumetric Flashlight Light Beam & Illuminated Floating Dust Motes (ctx.render.pass, stage: 'beforeWorld'):
//   - Attaches dual nested custom-shader volumetric light cones (tight halogen core + soft atmospheric spill)
//     and 128 swirling 3D dust motes directly to the world scene anchored at the player's right-hand flashlight nozzle!
//   - Smooth Fresnel edge fade + animated drifting mist turbulence inside the cone -> zero hard polygon edges!
//   - Real 3D depth occlusion (`depthTest: true, depthWrite: false, AdditiveBlending`) against blocks, trees, cornstalks,
//     and creatures — AND automatically visible inside the 3D Camcorder LCD!
//   - Responds dynamically to the rolling fog weather cycle (`sampleFogWeatherCycle`), night darkness, and Blood Rain.
import { clamp, hash01 } from './math.ts';
import { sampleFogWeatherCycle } from './shader.ts';
export const BEAM_DUST_COUNT = 128;
export function computeBeamVisualIntensity(fogWave, night, bloodRain, flicker) {
    const f = clamp(flicker, 0, 1);
    if (f <= 0.01)
        return 0;
    // Subtle crisp shaft in clear daylight; vivid dramatic volumetric cone at night, in fog banks, or during Blood Rain!
    const medium = 0.24 + clamp(fogWave, 0, 1.5) * 0.46 + clamp(night, 0, 1) * 0.34 + clamp(bloodRain, 0, 1) * 0.22;
    return clamp(medium * f, 0, 1.35);
}
const CONE_VERT = /* glsl */ `
varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vWorldPos;
void main() {
  vUv = uv;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vec4 mv = viewMatrix * wp;
  vViewPos = -mv.xyz;
  vNormalView = normalize(normalMatrix * normal);
  gl_Position = projectionMatrix * mv;
}
`;
const CONE_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform float uOpacity;
uniform float uTime;
varying vec2 vUv;
varying vec3 vNormalView;
varying vec3 vViewPos;
varying vec3 vWorldPos;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

void main() {
  // vUv.y: 0.0 at flashlight lens nozzle -> 1.0 at far cone end
  float along = vUv.y;
  float nearFade = smoothstep(0.0, 0.09, along);
  float farFade = pow(clamp(1.0 - along, 0.0, 1.0), 1.65);

  // Silky volumetric Fresnel edge falloff: brightest through beam center, fading smoothly to zero at silhouette edges!
  vec3 n = normalize(vNormalView);
  vec3 v = normalize(vViewPos);
  float fresnel = pow(clamp(abs(dot(n, v)), 0.0, 1.0), 1.85);

  // World-space drifting mist wisps visibly rolling THROUGH the light cone!
  float w1 = noise2(vWorldPos.xz * 0.32 + vec2(uTime * 0.22, -uTime * 0.15) + vWorldPos.y * 0.22);
  float w2 = noise2(vWorldPos.xy * 0.58 - vec2(uTime * 0.18, uTime * 0.29) + vWorldPos.z * 0.35);
  float mistMod = 0.62 + 0.58 * (w1 * 0.65 + w2 * 0.35);

  float alpha = nearFade * farFade * fresnel * mistMod * uOpacity;
  if (alpha < 0.002) discard;
  gl_FragColor = vec4(uColor * alpha, alpha);
}
`;
const DUST_VERT = /* glsl */ `
attribute float aScale;
attribute float aPhase;
uniform float uTime;
uniform float uOpacity;
varying float vAlpha;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float dist = max(0.5, -mv.z);
  float twinkle = 0.45 + 0.55 * sin(uTime * 2.6 + aPhase * 6.283);
  float nearFade = smoothstep(0.6, 2.2, dist);
  float farFade = 1.0 - smoothstep(9.0, 18.0, dist);
  vAlpha = twinkle * nearFade * farFade * uOpacity;
  gl_PointSize = clamp((aScale * 34.0) / dist, 1.5, 9.0);
  gl_Position = projectionMatrix * mv;
}
`;
const DUST_FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColor;
varying float vAlpha;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float r = length(c);
  if (r > 0.5) discard;
  float soft = pow(clamp(1.0 - r * 2.0, 0.0, 1.0), 2.1);
  float a = soft * vAlpha;
  gl_FragColor = vec4(uColor * a, a);
}
`;
/** Builds an open-ended frustum cone oriented along -Z (y=0 at nozzle -> y=1 at far end). */
function buildConeGeometry(THREE, nearR, farR, length, segments = 24) {
    const geo = new THREE.CylinderGeometry(nearR, farR, length, segments, 1, true);
    // Rotate so top (nearR) sits at z = 0 and bottom (farR) extends to z = -length
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0, -length * 0.5);
    // Flip UV.y so 0 = nozzle, 1 = far end
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
        uv.setY(i, 1 - uv.getY(i));
    }
    uv.needsUpdate = true;
    return geo;
}
export function registerFlashlightBeamPass(ctx, source) {
    return ctx.render.pass('flashlight_beam', {
        stage: 'beforeWorld',
        priority: 14,
        enabled: true,
        setup(frame) {
            const { THREE, scene } = frame;
            const root = new THREE.Group();
            root.visible = false;
            root.frustumCulled = false;
            // 1) Tight inner halogen core beam
            const coreGeo = buildConeGeometry(THREE, 0.075, 1.85, 19.0, 24);
            const coreMat = new THREE.ShaderMaterial({
                vertexShader: CONE_VERT,
                fragmentShader: CONE_FRAG,
                transparent: true,
                depthTest: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide,
                uniforms: {
                    uColor: { value: new THREE.Color(1.0, 0.94, 0.78) },
                    uOpacity: { value: 0.16 },
                    uTime: { value: 0 },
                },
            });
            const coreMesh = new THREE.Mesh(coreGeo, coreMat);
            coreMesh.frustumCulled = false;
            coreMesh.renderOrder = 5;
            frame.track(coreGeo);
            frame.track(coreMat);
            root.add(coreMesh);
            // 2) Wide soft outer atmospheric spill cone
            const spillGeo = buildConeGeometry(THREE, 0.14, 3.85, 22.0, 24);
            const spillMat = new THREE.ShaderMaterial({
                vertexShader: CONE_VERT,
                fragmentShader: CONE_FRAG,
                transparent: true,
                depthTest: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide,
                uniforms: {
                    uColor: { value: new THREE.Color(0.86, 0.90, 0.88) },
                    uOpacity: { value: 0.085 },
                    uTime: { value: 0 },
                },
            });
            const spillMesh = new THREE.Mesh(spillGeo, spillMat);
            spillMesh.frustumCulled = false;
            spillMesh.renderOrder = 5;
            frame.track(spillGeo);
            frame.track(spillMat);
            root.add(spillMesh);
            // 3) 128 illuminated floating 3D dust motes drifting inside the flashlight cone!
            const dustPos = new Float32Array(BEAM_DUST_COUNT * 3);
            const dustScale = new Float32Array(BEAM_DUST_COUNT);
            const dustPhase = new Float32Array(BEAM_DUST_COUNT);
            const seeds = Array.from({ length: BEAM_DUST_COUNT }, (_, i) => ({
                zFrac: 0.08 + hash01(i * 19.7 + 1.3) * 0.92,
                angle: hash01(i * 31.3 + 2.7) * Math.PI * 2,
                radFrac: Math.sqrt(hash01(i * 43.1 + 4.1)),
                driftX: (hash01(i * 57.9 + 5.9) - 0.5) * 0.45,
                driftY: (hash01(i * 71.3 + 7.1) - 0.5) * 0.35,
                speed: 0.45 + hash01(i * 83.7 + 9.3) * 0.95,
            }));
            for (let i = 0; i < BEAM_DUST_COUNT; i++) {
                dustScale[i] = 0.55 + hash01(i * 13.7 + 3.1) * 0.95;
                dustPhase[i] = hash01(i * 29.1 + 6.7);
            }
            const dustGeo = new THREE.BufferGeometry();
            const dustPosAttr = new THREE.BufferAttribute(dustPos, 3);
            dustGeo.setAttribute('position', dustPosAttr);
            dustGeo.setAttribute('aScale', new THREE.BufferAttribute(dustScale, 1));
            dustGeo.setAttribute('aPhase', new THREE.BufferAttribute(dustPhase, 1));
            frame.track(dustGeo);
            const dustMat = new THREE.ShaderMaterial({
                vertexShader: DUST_VERT,
                fragmentShader: DUST_FRAG,
                transparent: true,
                depthTest: true,
                depthWrite: false,
                blending: THREE.AdditiveBlending,
                uniforms: {
                    uColor: { value: new THREE.Color(1.0, 0.95, 0.82) },
                    uTime: { value: 0 },
                    uOpacity: { value: 0.45 },
                },
            });
            frame.track(dustMat);
            const dustPoints = new THREE.Points(dustGeo, dustMat);
            dustPoints.frustumCulled = false;
            dustPoints.renderOrder = 6;
            root.add(dustPoints);
            scene.add(root);
            frame.track(() => { try {
                scene.remove(root);
            }
            catch { /* */ } });
            const right = new THREE.Vector3();
            const up = new THREE.Vector3();
            const forward = new THREE.Vector3();
            const aimTarget = new THREE.Vector3();
            const origin = new THREE.Vector3();
            return {
                render(f) {
                    if (!source.enabled() || !source.flashlightOn()) {
                        root.visible = false;
                        return;
                    }
                    const t = f.time || 0;
                    let flicker = source.beamFlicker();
                    if (source.battery() < 0.16 && flicker > 0.1) {
                        const rnd = hash01(Math.floor(t * 20) * 17.3 + 5.3);
                        flicker *= rnd > 0.22 ? 1 : 0.25 + rnd * 2.4;
                    }
                    if (flicker <= 0.01) {
                        root.visible = false;
                        return;
                    }
                    const dl = ctx.client?.daylight?.() ?? 1;
                    const night = clamp(1 - (dl - 0.18) / (0.72 - 0.18), 0, 1);
                    const br = source.bloodRain();
                    const storm = clamp(br * 0.75 + source.blackout() * 0.8 + source.dread() * 0.55, 0, 1);
                    const fogWave = sampleFogWeatherCycle(t, source.fogDensity(), night, storm);
                    const vis = computeBeamVisualIntensity(fogWave, night, br, flicker);
                    if (vis <= 0.01) {
                        root.visible = false;
                        return;
                    }
                    root.visible = true;
                    // Anchor cleanly to right-hand flashlight nozzle (converging naturally on crosshair 18 blocks ahead!)
                    const me = f.camera.matrixWorld.elements;
                    right.set(me[0], me[1], me[2]).normalize();
                    up.set(me[4], me[5], me[6]).normalize();
                    f.camera.getWorldDirection(forward);
                    const third = !!source.isThirdPerson?.();
                    const sideOff = third ? 0.18 : 0.27;
                    const downOff = third ? -0.14 : -0.21;
                    const fwdOff = third ? 0.65 : 0.34;
                    origin.copy(f.camera.position)
                        .addScaledVector(right, sideOff)
                        .addScaledVector(up, downOff)
                        .addScaledVector(forward, fwdOff);
                    root.position.copy(origin);
                    // Point cone's -Z axis directly at aim point 18 blocks down the player's gaze
                    aimTarget.copy(f.camera.position).addScaledVector(forward, 18.0);
                    // lookAt aligns +Z toward target -> flip aim point behind origin so -Z points forward!
                    root.lookAt(origin.x * 2 - aimTarget.x, origin.y * 2 - aimTarget.y, origin.z * 2 - aimTarget.z);
                    // Update cone uniforms (slightly warm-crimson shifted in Blood Rain)
                    const rShift = br * 0.28;
                    coreMat.uniforms.uColor.value.setRGB(1.0, 0.94 - rShift * 0.35, 0.78 - rShift * 0.42);
                    coreMat.uniforms.uOpacity.value = clamp(0.115 * vis, 0, 0.22);
                    coreMat.uniforms.uTime.value = t;
                    spillMat.uniforms.uColor.value.setRGB(0.88 + rShift * 0.1, 0.91 - rShift * 0.35, 0.88 - rShift * 0.45);
                    spillMat.uniforms.uOpacity.value = clamp(0.062 * vis, 0, 0.13);
                    spillMat.uniforms.uTime.value = t;
                    // Animate gentle swirling 3D dust motes inside the cone
                    for (let i = 0; i < BEAM_DUST_COUNT; i++) {
                        const s = seeds[i];
                        const dist = 1.2 + s.zFrac * 15.0;
                        const maxR = 0.12 + (dist / 19.0) * 1.65;
                        const r = s.radFrac * maxR;
                        const ang = s.angle + t * s.speed * 0.28;
                        const o = i * 3;
                        dustPos[o + 0] = Math.cos(ang) * r + Math.sin(t * 0.7 + i) * s.driftX * 0.28;
                        dustPos[o + 1] = Math.sin(ang) * r + Math.cos(t * 0.6 + i * 1.3) * s.driftY * 0.25;
                        dustPos[o + 2] = -dist;
                    }
                    dustPosAttr.needsUpdate = true;
                    dustMat.uniforms.uTime.value = t;
                    dustMat.uniforms.uOpacity.value = clamp(0.42 * vis, 0, 0.68);
                },
            };
        },
    });
}
