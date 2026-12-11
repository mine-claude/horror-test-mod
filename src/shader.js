// Generated from shader.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Contrast-first Horror Post-Processing & Real 3D-Shaded Flashlight Shader (ctx.render.pass, stage: 'replaceWorld').
//   - CONTRAST: when calm (dread ~0, no blackout, bodycam lens off), the world stays 100% clean and natural;
//     when dread rises or a Blackout Fog Night hits, cold mist rolls in, colors drain, and tension closes around you!
//   - BRIGHT 3D FLASHLIGHT: reconstructs world-space pixel position AND surface normal (dFdx x dFdy) from the depth
//     buffer, lifting even pitch-black cave/night textures into crisp, legible, normal-shaded halogen illumination
//     with a wide peripheral spill cone + bright center hotspot up to ~38 blocks!
//   - FLASHLIGHT FAILURE: supports real electrical flicker / temporary blackout pulse during interference events.
const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;
const FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 resolution;
uniform float near, far, daylight, time;
uniform float uDread, uBlackout, uBloodRain, uLightning, uFogDensity, uGlitch, uFlashlight, uNightVision, uBattery, uBodycam, uBeamFlicker, uPeripheralDim;
uniform mat4 invProjection, cameraWorld;
uniform vec3 camPos, camForward;
varying vec2 vUv;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float valueNoise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float mistFbm(vec2 p) {
  float v = 0.0;
  v += 0.62 * valueNoise2D(p);
  v += 0.38 * valueNoise2D(p * 2.13 + vec2(17.3, -9.1));
  return v;
}

float linearDepth(vec2 uv) {
  float z = texture2D(tDepth, uv).x * 2.0 - 1.0;
  return (2.0 * near * far) / max(0.0001, (far + near - z * (far - near)));
}

vec3 worldPosAt(vec2 uv, float rawDepth) {
  vec4 ndc = vec4(uv * 2.0 - 1.0, rawDepth * 2.0 - 1.0, 1.0);
  vec4 view = invProjection * ndc;
  view /= view.w;
  return (cameraWorld * view).xyz;
}

void main() {
  vec2 centered = vUv - 0.5;
  float r2 = dot(centered, centered);
  vec2 uv = vUv;
  if (uBodycam > 0.5) {
    uv = 0.5 + centered * (1.0 + 0.085 * r2);
  }
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.008, 0.01, 0.014, 1.0);
    return;
  }

  // Brief horizontal tear + chromatic aberration ONLY during real glitch/shriek spikes
  float tear = 0.0;
  if (uGlitch > 0.03) {
    float band = floor(uv.y * 44.0 + floor(time * 26.0));
    float rnd = hash12(vec2(band, floor(time * 32.0)));
    if (rnd > 0.70) tear = (rnd - 0.70) * 0.075 * uGlitch * (rnd > 0.85 ? 1.0 : -1.0);
  }
  vec2 sampleUv = clamp(vec2(uv.x + tear, uv.y), 0.001, 0.999);
  float ca = (0.0008 * uDread + 0.006 * uGlitch) * (0.35 + r2 * 2.0);
  vec3 color;
  color.r = texture2D(tColor, clamp(sampleUv + vec2(ca, 0.0), 0.001, 0.999)).r;
  color.g = texture2D(tColor, sampleUv).g;
  color.b = texture2D(tColor, clamp(sampleUv - vec2(ca, 0.0), 0.001, 0.999)).b;

  float rawDepth = texture2D(tDepth, sampleUv).x;
  float d = linearDepth(sampleUv);
  bool isSky = rawDepth >= 0.99985;

  // Tension intensity: ZERO when calm -> sharp contrast when dread or Blackout Fog hits!
  float tension = clamp(max(uDread, uBlackout * 0.85), 0.0, 1.0);
  float night = 1.0 - smoothstep(0.18, 0.72, daylight);

  // Darken slightly only during genuine dread or Blackout Fog (never muddy when calm)
  float darkness = clamp(uBlackout * 0.62 + uDread * 0.36 * (0.4 + 0.6 * night), 0.0, 0.72);
  vec3 baseColor = color;
  if (!isSky) {
    color *= (1.0 - darkness * 0.65);
  } else {
    color *= (1.0 - darkness * 0.70);
  }

  // ---- REAL 3D-SHADED BRIGHT FIELD FLASHLIGHT ----
  float beam = 0.0;
  float hazeGlow = 0.0;
  if (uFlashlight > 0.01) {
    float flicker = uBeamFlicker;
    if (uBattery < 0.16 && flicker > 0.1) {
      float f = hash12(vec2(floor(time * 20.0), 5.3));
      flicker *= (f > 0.22 ? 1.0 : 0.25 + f * 2.4);
    }
    if (!isSky && d < 42.0 && flicker > 0.01) {
      vec3 wp = worldPosAt(sampleUv, rawDepth);
      // Reconstruct geometric 3D voxel face normal via depth derivatives for crisp face shading!
      vec3 nrm = normalize(cross(dFdx(wp), dFdy(wp)));
      vec3 toPix = wp - camPos;
      float dist = length(toPix);
      vec3 dir = toPix / max(0.001, dist);
      float align = dot(dir, normalize(camForward));
      float ndl = 0.52 + 0.48 * abs(dot(nrm, dir));

      // Wide comfortable peripheral spill (~46 deg) + punchy focused center beam
      float spill = smoothstep(0.69, 0.89, align);
      float spot = smoothstep(0.90, 0.985, align);
      float rangeFade = 1.0 - smoothstep(26.0, 42.0, dist);
      float atten = rangeFade / (1.0 + 0.015 * dist + 0.0013 * dist * dist);
      beam = (spill * 0.78 + spot * 1.25) * atten * ndl * uFlashlight * flicker;

      // Lift pitch-black cave/night textures cleanly while preserving block colors & details
      float lumaRaw = max(0.004, dot(baseColor, vec3(0.299, 0.587, 0.114)));
      float liftGain = clamp(0.46 / lumaRaw, 1.0, 11.0);
      vec3 lifted = baseColor * liftGain;
      vec3 halogen = vec3(1.04, 0.98, 0.86);
      float mixAmt = clamp(beam * 1.15, 0.0, 0.94);
      color = mix(color, lifted * halogen, mixAmt);
      color += halogen * beam * 0.14;
    }
    // Gentle volumetric dust glow only when fog/tension is present
    float centerBeam = smoothstep(0.45, 0.02, length(centered));
    hazeGlow = centerBeam * 0.04 * (0.2 + tension * 0.85) * uFlashlight * flicker;
  }

  // ---- CAMCORDER NIGHT VISION MODE (Outlast-style emerald/cyan infrared amplification!) ----
  if (uNightVision > 0.01) {
    float nvLuma = dot(baseColor, vec3(0.299, 0.587, 0.114));
    // Amplify dark cave/night textures cleanly while keeping bright glows popping
    float nvBoost = pow(clamp(nvLuma * 6.8 + 0.035, 0.0, 1.35), 0.72);
    float nvDistFade = isSky ? 0.55 : (1.0 - smoothstep(18.0, 52.0, d) * 0.42);
    float scanline = 0.93 + 0.07 * sin(gl_FragCoord.y * 2.4 + time * 12.0);
    vec3 nvColor = vec3(0.26, 0.96, 0.56) * nvBoost * nvDistFade * scanline;
    // Slight hot highlight bloom on bright areas (like Monster slits & Monoliths!)
    nvColor += vec3(0.55, 1.0, 0.80) * max(nvLuma - 0.35, 0.0) * 1.1;
    color = mix(color, nvColor, clamp(uNightVision * uBeamFlicker, 0.0, 0.96));
  }

  // ---- ATMOSPHERIC SILENT-HILL HORROR FOG + DRIFTING 3D GROUND MIST ----
  float fogDens = max(0.0, uFogDensity);
  if (fogDens > 0.01) {
    // Reconstruct view ray direction & world pos for true world-space drifting ground mist + horizon blend!
    vec3 wpFog = worldPosAt(sampleUv, isSky ? 0.995 : rawDepth);
    vec3 rayDir = normalize(wpFog - camPos);

    // Fog color adapts smoothly: haunting pale grey-blue Silent Hill mist by day -> cold dark charcoal-slate at night/blackout
    vec3 dayMist = vec3(0.44, 0.50, 0.55);
    vec3 duskMist = vec3(0.14, 0.19, 0.24);
    vec3 nightMist = vec3(0.024, 0.034, 0.046);
    vec3 fogColor = mix(dayMist, duskMist, smoothstep(0.0, 0.55, night + tension * 0.35));
    fogColor = mix(fogColor, nightMist, clamp(night * 0.85 + uBlackout * 0.85, 0.0, 1.0));
    // Blood Rain transforms the mist and horizon into oppressive dark crimson!
    if (uBloodRain > 0.01) {
      vec3 bloodMist = mix(vec3(0.24, 0.028, 0.032), vec3(0.10, 0.012, 0.015), night * 0.75);
      // Synced crimson lightning flash briefly illuminates the mist & reveals dark silhouettes!
      bloodMist += vec3(0.55, 0.14, 0.14) * clamp(uLightning, 0.0, 1.0);
      fogColor = mix(fogColor, bloodMist, clamp(uBloodRain * 0.92, 0.0, 0.95));
    }
    // Night Vision tints distant mist into eerie dark infrared emerald
    if (uNightVision > 0.01) {
      vec3 nvMist = vec3(0.035, 0.17, 0.095);
      fogColor = mix(fogColor, nvMist, clamp(uNightVision * uBeamFlicker, 0.0, 0.95));
    }

    if (!isSky) {
      // Base distance fog: gentle distant mist by day, thick creeping fog at night, suffocating during dread/blackout/blood rain
      float storm = clamp(uBloodRain * 0.72 + tension * 0.65, 0.0, 1.0);
      float baseStart = mix(22.0, 7.5, clamp(night * 0.8 + storm, 0.0, 1.0));
      float baseEnd = mix(78.0, 30.0, clamp(night * 0.8 + storm, 0.0, 1.0));
      float fogStart = mix(baseStart, 3.2, clamp(uBlackout * 0.9 + uDread * 0.65, 0.0, 1.0)) / max(0.45, fogDens);
      float fogEnd = mix(baseEnd, 15.5, clamp(uBlackout * 0.9 + uDread * 0.65, 0.0, 1.0)) / max(0.45, fogDens);

      float distFog = smoothstep(fogStart, fogEnd, d);

      // Animated 3D world-space rolling ground mist wisps hugging terrain around feet & trees!
      float drift = mistFbm(wpFog.xz * 0.075 + vec2(time * 0.065, -time * 0.042));
      float lowBand = smoothstep(camPos.y + 5.5, camPos.y - 2.5, wpFog.y);
      float nearFade = smoothstep(2.2, 11.0, d);
      float groundWisps = drift * lowBand * nearFade * (0.28 + night * 0.24 + storm * 0.28) * min(1.4, fogDens);

      float maxCap = clamp(0.76 + night * 0.16 + storm * 0.10 + (fogDens - 1.0) * 0.16, 0.0, 0.97);
      float fogFactor = clamp(distFog * maxCap + groundWisps, 0.0, maxCap);

      // Bright flashlight beam punches a clear halogen corridor through the mist!
      fogFactor *= (1.0 - clamp(beam * 0.70, 0.0, 0.84));
      color = mix(color, fogColor, fogFactor);
    } else {
      // Seamless misty horizon blend + blood-crimson overcast sky during Blood Rain!
      if (uBloodRain > 0.01) {
        vec3 crimsonSky = mix(vec3(0.22, 0.025, 0.03), vec3(0.08, 0.01, 0.014), night * 0.7);
        // Synced dramatic crimson-white storm lightning + subtle ambient cloud flicker
        float flash = clamp(uLightning * 1.15 + pow(max(0.0, sin(time * 0.9) * sin(time * 3.7) * sin(time * 11.3)), 14.0) * 0.45, 0.0, 1.25);
        crimsonSky += vec3(0.68, 0.16, 0.16) * flash;
        color = mix(color, crimsonSky, clamp(uBloodRain * 0.82, 0.0, 0.88));
      }
      float horizon = 1.0 - smoothstep(-0.04, 0.28 + tension * 0.18 + uBloodRain * 0.22 + (fogDens - 1.0) * 0.14, max(0.0, rayDir.y));
      float skyFog = clamp(horizon * (0.68 + night * 0.18 + tension * 0.14 + uBloodRain * 0.16) * min(1.3, fogDens), 0.0, 0.96);
      color = mix(color, fogColor, skyFog);
    }
  }
  // Subtle eerie crimson rim wash + brief lightning exposure flash during Blood Rain
  if (uBloodRain > 0.02 && uNightVision < 0.2) {
    color = mix(color, color * vec3(1.16, 0.76, 0.76), clamp(uBloodRain * 0.45, 0.0, 0.5));
    if (uLightning > 0.02) {
      color += vec3(0.26, 0.06, 0.06) * clamp(uLightning, 0.0, 1.0);
    }
  }
  color += vec3(0.84, 0.90, 0.95) * hazeGlow;

  // Clean natural colors when calm; cold desaturation kicks in smoothly with dread/blackout
  if (tension > 0.02) {
    float luma = dot(color, vec3(0.299, 0.587, 0.114));
    float desat = clamp(tension * 0.48, 0.0, 0.62);
    color = mix(color, vec3(luma), desat);
    color *= mix(vec3(1.0), vec3(0.86, 0.93, 1.04), clamp(tension * 0.75, 0.0, 1.0));
  }

  // Subtle bodycam lens rim when calm, tightening dramatically with dread heartbeat pulse
  float pulse = uDread > 0.35 ? (0.5 + 0.5 * sin(time * (4.2 + uDread * 5.0))) * (uDread - 0.35) * 0.4 : 0.0;
  float vig = uBodycam * 0.24 + tension * 0.88 + pulse;
  if (vig > 0.01) {
    color *= clamp(1.0 - r2 * vig, 0.08, 1.0);
  }

  // Darken real-eye peripheral background behind the raised physical 3D camcorder bezel
  if (uPeripheralDim > 0.01) {
    color *= mix(1.0, 0.32, clamp(uPeripheralDim, 0.0, 1.0));
  }

  // Ultra-fine film grain on bodycam lens, intensifying on dread/glitch
  float grainAmt = uBodycam * 0.014 + tension * 0.028 + uGlitch * 0.085;
  if (grainAmt > 0.002) {
    float grain = (hash12(gl_FragCoord.xy + vec2(fract(time * 13.7) * 512.0, fract(time * 7.3) * 512.0)) - 0.5) * grainAmt;
    color += grain;
  }

  gl_FragColor = vec4(pow(clamp(color, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}
`;
export function registerHorrorShader(ctx, source) {
    let sharedCamFeedTex = null;
    const pass = ctx.render.pass('horror_post', {
        stage: 'replaceWorld',
        priority: 20,
        enabled: true,
        setup(frame) {
            const { THREE, renderer } = frame;
            const size = new THREE.Vector2();
            const target = new THREE.WebGLRenderTarget(1, 1, {
                depthTexture: new THREE.DepthTexture(1, 1),
                samples: 0,
            });
            frame.track(target);
            const camFeedTarget = new THREE.WebGLRenderTarget(2, 2, {
                minFilter: THREE.LinearFilter,
                magFilter: THREE.LinearFilter,
                depthBuffer: false,
                stencilBuffer: false,
                samples: 0,
            });
            frame.track(camFeedTarget);
            sharedCamFeedTex = camFeedTarget.texture;
            frame.track(() => { sharedCamFeedTex = null; });
            const material = new THREE.ShaderMaterial({
                vertexShader: VERTEX,
                fragmentShader: FRAGMENT,
                depthTest: false,
                depthWrite: false,
                uniforms: {
                    tColor: { value: target.texture },
                    tDepth: { value: target.depthTexture },
                    resolution: { value: new THREE.Vector2(1, 1) },
                    near: { value: 0.1 },
                    far: { value: 300 },
                    daylight: { value: 1 },
                    time: { value: 0 },
                    uDread: { value: 0 },
                    uBlackout: { value: 0 },
                    uBloodRain: { value: 0 },
                    uLightning: { value: 0 },
                    uFogDensity: { value: 1 },
                    uGlitch: { value: 0 },
                    uFlashlight: { value: 0 },
                    uNightVision: { value: 0 },
                    uBattery: { value: 1 },
                    uBodycam: { value: 0 },
                    uBeamFlicker: { value: 1 },
                    uPeripheralDim: { value: 0 },
                    invProjection: { value: new THREE.Matrix4() },
                    cameraWorld: { value: new THREE.Matrix4() },
                    camPos: { value: new THREE.Vector3() },
                    camForward: { value: new THREE.Vector3(0, 0, -1) },
                },
            });
            frame.track(material);
            const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
            frame.track(quad.geometry);
            const post = new THREE.Scene();
            post.add(quad);
            const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
            const forward = new THREE.Vector3();
            return {
                render(f) {
                    if (!source.enabled()) {
                        f.renderDefault();
                        return;
                    }
                    renderer.getDrawingBufferSize(size);
                    if (size.x < 1 || size.y < 1) {
                        f.renderDefault();
                        return;
                    }
                    if (target.width !== size.x || target.height !== size.y) {
                        target.setSize(size.x, size.y);
                    }
                    const before = renderer.getRenderTarget();
                    renderer.setRenderTarget(target);
                    renderer.clear();
                    f.renderDefault();
                    const u = material.uniforms;
                    u.near.value = f.camera.near;
                    u.far.value = f.camera.far;
                    u.daylight.value = ctx.client?.daylight?.() ?? 1;
                    u.time.value = f.time;
                    u.uDread.value = source.dread();
                    u.uBlackout.value = source.blackout();
                    u.uBloodRain.value = source.bloodRain ? source.bloodRain() : 0;
                    u.uLightning.value = source.lightning ? source.lightning() : 0;
                    u.uFogDensity.value = source.fogDensity ? source.fogDensity() : 1;
                    u.uFlashlight.value = source.flashlight();
                    u.uBattery.value = source.battery();
                    u.uBeamFlicker.value = source.beamFlicker();
                    u.invProjection.value.copy(f.camera.projectionMatrixInverse);
                    u.cameraWorld.value.copy(f.camera.matrixWorld);
                    u.camPos.value.setFromMatrixPosition(f.camera.matrixWorld);
                    f.camera.getWorldDirection(forward);
                    u.camForward.value.copy(forward);
                    const camRaise = Math.max(0, Math.min(1, source.camcorderRaise?.() ?? 0));
                    const glitch = source.glitch();
                    const nv = source.nightVision();
                    if (camRaise > 0.005) {
                        // 1) Render live camera optics feed (with Night Vision, lens curve & VHS glitch) into camFeedTarget
                        const scale = Math.min(1, 1280 / size.x, 720 / size.y);
                        const cw = Math.max(2, Math.round(size.x * scale));
                        const ch = Math.max(2, Math.round(size.y * scale));
                        if (camFeedTarget.width !== cw || camFeedTarget.height !== ch) {
                            camFeedTarget.setSize(cw, ch);
                        }
                        u.resolution.value.set(cw, ch);
                        u.uBodycam.value = 1;
                        u.uNightVision.value = nv;
                        u.uGlitch.value = glitch;
                        u.uPeripheralDim.value = 0;
                        renderer.setRenderTarget(camFeedTarget);
                        renderer.render(post, flat);
                        // 2) Render real-eye peripheral background behind the 3D camcorder bezel (no NV green outside camera!)
                        u.resolution.value.copy(size);
                        u.uBodycam.value = 0;
                        u.uNightVision.value = 0;
                        u.uGlitch.value = glitch * 0.15;
                        u.uPeripheralDim.value = camRaise * 0.65;
                        renderer.setRenderTarget(before);
                        renderer.render(post, flat);
                        return;
                    }
                    // Standard single-pass render when camcorder is put away
                    u.resolution.value.copy(size);
                    u.uBodycam.value = source.bodycamLens() ? 1 : 0;
                    u.uNightVision.value = nv;
                    u.uGlitch.value = glitch;
                    u.uPeripheralDim.value = 0;
                    renderer.setRenderTarget(before);
                    renderer.render(post, flat);
                },
            };
        },
    });
    return { pass, getCamFeedTexture: () => sharedCamFeedTex };
}
