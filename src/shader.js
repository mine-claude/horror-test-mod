// Generated from shader.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Realistic Volumetric Fog, Light-Interactive Atmospheric Scattering & 3D Field Flashlight Shader
// (ctx.render.pass, stage: 'replaceWorld'):
//   - DYNAMIC BREATHING FOG: rolls in, thickens into 3D world-space drifting banks/wisps, and naturally thins
//     out and clears in organic weather cycles (never a flat permanent grey wall!).
//   - REAL LIGHT INTERACTION:
//       * Warm torches, flickering streetlamps, fire & emissives bleed soft Mie light halos into surrounding mist
//         and pierce through fog banks realistically;
//       * Daylight / moonlight / Blood-Rain lightning illuminate fog banks directionally;
//       * Field Flashlight scatters real volumetric halogen Tyndall light through every 3D mist pocket along its beam!
//   - BRIGHT 3D FLASHLIGHT: reconstructs world-space pixel position AND 3D voxel normal (dFdx x dFdy) from the depth
//     buffer, lifting pitch-black night/cave textures cleanly up to ~44 blocks with crisp normal shading!
import { clamp } from './math.ts';
/**
 * Deterministic slow atmospheric fog cycle shared between the post-shader, 3D volumetric flashlight beam,
 * and unit tests: fog rolls in organically, lingers in drifting banks, and clears out into crisp air!
 */
export function sampleFogWeatherCycle(timeS, baseDensity = 1, night = 0, storm = 0) {
    const dens = Math.max(0, baseDensity);
    if (dens <= 0.005)
        return 0;
    // Two slow incommensurate waves (~70s and ~118s) so mist rolls in, pauses, thickens, and clears naturally
    const w1 = 0.5 + 0.5 * Math.sin(timeS * 0.068 + 0.6);
    const w2 = 0.5 + 0.5 * Math.sin(timeS * 0.037 + 2.4);
    const rawWave = w1 * 0.62 + w2 * 0.38;
    // Shaped curve: crisp clear intervals (~0.12) rising smoothly into rich drifting mist (~0.95)
    const smoothWave = rawWave * rawWave * (3 - 2 * rawWave);
    const floor = clamp(0.08 + night * 0.22 + storm * 0.48, 0, 0.85);
    const waveAmt = floor + (1 - floor) * smoothWave;
    return clamp(waveAmt * dens, 0, 1.85);
}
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
uniform float uDread, uBlackout, uBloodRain, uLightning, uFogDensity, uFogWave, uGlitch, uFlashlight, uNightVision, uBattery, uBodycam, uBeamFlicker, uPeripheralDim;
uniform mat4 invProjection, cameraWorld;
uniform vec3 camPos, camForward, camRight, camUp;
varying vec2 vUv;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// Interleaved gradient noise for clean band-free volumetric dithering
float ign(vec2 px) {
  vec3 magic = vec3(0.06711056, 0.00583715, 52.9829189);
  return fract(magic.z * fract(dot(px, magic.xy)));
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
  v += 0.58 * valueNoise2D(p);
  v += 0.30 * valueNoise2D(p * 2.07 + vec2(17.3, -9.1));
  v += 0.12 * valueNoise2D(p * 4.31 + vec2(-11.7, 23.4));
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

// Evaluates patchy, drifting 3D world-space fog density at world point p
float sampleFog3D(vec3 p, float t, float night, float storm) {
  // Large drifting weather banks (patchy: some pockets thick, nearby clearings open!)
  vec2 windSlow = vec2(t * 0.28, -t * 0.19);
  vec2 windWisp = vec2(-t * 0.52, t * 0.36);
  float banks = mistFbm(p.xz * 0.026 + windSlow * 0.075);
  float wisps = valueNoise2D(p.xz * 0.095 + windWisp * 0.11 + vec2(p.y * 0.13, -p.y * 0.09));

  // Threshold macro banks so mist forms organic drifting clouds & tendrils rather than a flat wall
  float bankMask = smoothstep(0.24 - storm * 0.16, 0.78, banks);
  float wispDetail = mix(0.62, 1.38, wisps);

  // Height stratification: richer low-lying valley/ground mist that clears softly above treetops
  float relH = p.y - (camPos.y - 2.6);
  float lowStrata = exp(-max(0.0, relH) * mix(0.155, 0.085, storm));
  float ambientFloor = 0.14 + night * 0.12 + storm * 0.28;

  return (ambientFloor + bankMask * lowStrata * 1.15) * wispDetail;
}

// Samples soft volumetric Mie glow from nearby emissive lights (torches, streetlamps, fires, glowing eyes)
vec3 sampleLightHalo(vec2 uv, float spreadPx) {
  vec2 texel = spreadPx / max(resolution, vec2(1.0));
  vec3 acc = vec3(0.0);
  // 8-tap rotated golden-angle halo kernel
  vec2 dirs[8];
  dirs[0] = vec2(1.0, 0.0);
  dirs[1] = vec2(-1.0, 0.0);
  dirs[2] = vec2(0.0, 1.0);
  dirs[3] = vec2(0.0, -1.0);
  dirs[4] = vec2(0.707, 0.707) * 1.85;
  dirs[5] = vec2(-0.707, 0.707) * 1.85;
  dirs[6] = vec2(0.707, -0.707) * 1.85;
  dirs[7] = vec2(-0.707, -0.707) * 1.85;

  for (int i = 0; i < 8; i++) {
    vec2 suv = clamp(uv + dirs[i] * texel, vec2(0.002), vec2(0.998));
    float sRaw = texture2D(tDepth, suv).x;
    if (sRaw >= 0.99985) continue; // never bleed bright sky into foreground terrain
    vec3 sc = texture2D(tColor, suv).rgb;
    float luma = dot(sc, vec3(0.299, 0.587, 0.114));
    // Emphasize warm light sources (torches/lamps/fire) and bright emissives
    float warmth = clamp((sc.r - sc.b) * 1.4, 0.0, 1.0);
    float bright = smoothstep(0.46 - warmth * 0.14, 0.96, luma);
    float w = i < 4 ? 0.16 : 0.09;
    acc += sc * bright * (1.0 + warmth * 0.75) * w;
  }
  return acc;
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

  vec3 wpRay = worldPosAt(sampleUv, isSky ? 0.995 : rawDepth);
  vec3 rayDir = normalize(wpRay - camPos);

  float tension = clamp(max(uDread, uBlackout * 0.85), 0.0, 1.0);
  float night = 1.0 - smoothstep(0.18, 0.72, daylight);
  float storm = clamp(uBloodRain * 0.75 + uBlackout * 0.8 + uDread * 0.55, 0.0, 1.0);

  // Darken gently only during genuine dread or Blackout Fog
  float darkness = clamp(uBlackout * 0.58 + uDread * 0.34 * (0.4 + 0.6 * night), 0.0, 0.68);
  vec3 baseColor = color;
  color *= (1.0 - darkness * (isSky ? 0.68 : 0.62));

  // ---- REAL 3D-SHADED BRIGHT FIELD FLASHLIGHT (SURFACE SPOTLIGHT) ----
  float flicker = uBeamFlicker;
  if (uFlashlight > 0.01 && uBattery < 0.16 && flicker > 0.1) {
    float f = hash12(vec2(floor(time * 20.0), 5.3));
    flicker *= (f > 0.22 ? 1.0 : 0.25 + f * 2.4);
  }
  float lightOn = uFlashlight * flicker;
  vec3 beamOrigin = camPos + camRight * 0.24 - camUp * 0.18 + camForward * 0.28;
  vec3 beamDir = normalize(camForward - camRight * 0.012 + camUp * 0.007);

  float beam = 0.0;
  if (lightOn > 0.01 && !isSky && d < 46.0) {
    vec3 wp = wpRay;
    // Reconstruct 3D voxel face normal via depth derivatives for crisp face shading!
    vec3 nrm = normalize(cross(dFdx(wp), dFdy(wp)));
    vec3 toPix = wp - beamOrigin;
    float dist = length(toPix);
    vec3 dir = toPix / max(0.001, dist);
    float align = dot(dir, beamDir);
    float ndl = 0.48 + 0.52 * abs(dot(nrm, dir));

    // Wide smooth peripheral spill + bright focused halogen core hotspot
    float spill = smoothstep(0.70, 0.90, align);
    float spot = smoothstep(0.92, 0.988, align);
    // A hand torch falls off fast: full strength at arm's length, about 70% at 10 blocks, under a third at 30. With a
    // slow falloff the whole cone sits at full strength and the far, already misty ground is lifted into a pale disc.
    float rangeFade = 1.0 - smoothstep(26.0, 40.0, dist);
    float atten = rangeFade / (1.0 + 0.02 * dist + 0.0018 * dist * dist);
    beam = (spill * 0.35 + spot * 0.65) * atten * ndl * lightOn;

    // The beam has to behave like light: it multiplies what the surface already shows, by ONE gain for the whole
    // area, so a dark plank next to a pale stone stays darker than it, as under the sun. The gain comes from how lit
    // the surroundings already are (luma averaged over neighbours at a similar depth), never from the pixel's own luma:
    // that would push every pixel to the same brightness and wash the scene out to a flat pale grey.
    const vec3 LUMA = vec3(0.299, 0.587, 0.114);
    float areaLuma = dot(baseColor, LUMA);
    float areaWeight = 1.0;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 2.39996;
      vec2 tapUv = sampleUv + vec2(cos(a), sin(a)) * (6.0 + float(i) * 3.5) / resolution;
      float sameSurface = 1.0 - smoothstep(0.08, 0.25, abs(linearDepth(tapUv) - d) / max(1.0, d));
      areaLuma += dot(texture2D(tColor, tapUv).rgb, LUMA) * sameSurface;
      areaWeight += sameSurface;
    }
    areaLuma = max(0.004, areaLuma / areaWeight);
    float liftGain = clamp(0.38 / areaLuma, 1.0, 16.0);
    vec3 lifted = baseColor * liftGain;
    // soft shoulder: a pale surface in the hotspot rolls off toward white, it does not clip to it
    lifted /= 1.0 + max(0.0, dot(lifted, LUMA) - 0.72) * 0.9;
    vec3 halogen = vec3(1.04, 0.97, 0.86);
    float mixAmt = clamp(beam * 3.0, 0.0, 0.94);
    color = mix(color, lifted * halogen, mixAmt);
  }

  // ---- CAMCORDER NIGHT VISION MODE (Outlast-style emerald/cyan infrared amplification) ----
  if (uNightVision > 0.01) {
    float nvLuma = dot(baseColor, vec3(0.299, 0.587, 0.114));
    float nvBoost = pow(clamp(nvLuma * 6.8 + 0.035, 0.0, 1.35), 0.72);
    float nvDistFade = isSky ? 0.55 : (1.0 - smoothstep(18.0, 52.0, d) * 0.42);
    float scanline = 0.93 + 0.07 * sin(gl_FragCoord.y * 2.4 + time * 12.0);
    vec3 nvColor = vec3(0.26, 0.96, 0.56) * nvBoost * nvDistFade * scanline;
    nvColor += vec3(0.55, 1.0, 0.80) * max(nvLuma - 0.35, 0.0) * 1.1;
    color = mix(color, nvColor, clamp(uNightVision * uBeamFlicker, 0.0, 0.96));
  }

  // ---- REALISTIC 3D RAYMARCHED DYNAMIC FOG + LIGHT SCATTERING (APPEARS, DRIFTS, CLEARS!) ----
  float fogEff = max(0.0, uFogWave);
  if (fogEff > 0.01 || lightOn > 0.01) {
    // 1) Dynamic fog palette driven by daylight, directional sun/moon Mie scatter, and Blood Rain lightning
    vec3 sunDir = normalize(vec3(0.45, mix(0.24, 0.55, daylight), -0.78));
    float sunAlign = max(0.0, dot(rayDir, sunDir));
    float mieSun = pow(sunAlign, 5.0);

    vec3 dayCool = vec3(0.54, 0.61, 0.68);
    vec3 daySunTint = vec3(0.92, 0.85, 0.72);
    vec3 dayFog = mix(dayCool, daySunTint, mieSun * 0.48 * daylight);
    vec3 duskFog = vec3(0.18, 0.22, 0.29);
    vec3 moonFog = mix(vec3(0.028, 0.042, 0.062), vec3(0.075, 0.105, 0.145), pow(sunAlign, 4.0) * 0.65);

    vec3 fogColor = mix(dayFog, duskFog, smoothstep(0.0, 0.55, night + tension * 0.3));
    fogColor = mix(fogColor, moonFog, clamp(night * 0.88 + uBlackout * 0.85, 0.0, 1.0));

    if (uBloodRain > 0.01) {
      vec3 bloodMist = mix(vec3(0.22, 0.032, 0.036), vec3(0.085, 0.014, 0.018), night * 0.75);
      bloodMist += vec3(0.62, 0.18, 0.16) * clamp(uLightning, 0.0, 1.0);
      fogColor = mix(fogColor, bloodMist, clamp(uBloodRain * 0.92, 0.0, 0.95));
    }
    if (uNightVision > 0.01) {
      vec3 nvMist = vec3(0.035, 0.18, 0.10);
      fogColor = mix(fogColor, nvMist, clamp(uNightVision * uBeamFlicker, 0.0, 0.95));
    }

    // 2) 8-step jittered 3D world-space raymarch for patchy volumetric mist + flashlight Tyndall cone!
    float marchMax = isSky ? 52.0 : min(d, 56.0);
    float marchStart = 1.4;
    float jitter = ign(gl_FragCoord.xy + fract(time * 7.13) * 19.0);
    float opticalDepth = 0.0;
    float beamScatter = 0.0;
    float stepLen = max(0.0, (marchMax - marchStart) / 8.0);

    if (stepLen > 0.02) {
      // Base extinction scales dynamically with the breathing weather wave (uFogWave) + night/storm!
      float sigma = (0.014 + night * 0.010 + storm * 0.022) * fogEff;

      for (int i = 0; i < 8; i++) {
        float t = marchStart + (float(i) + jitter) * stepLen;
        vec3 p = camPos + rayDir * t;

        // World-space patchy fog density at this 3D voxel coordinate
        float localDens = fogEff > 0.01 ? sampleFog3D(p, time, night, storm) : 0.0;
        float dTau = localDens * sigma * stepLen;
        float trans = exp(-opticalDepth);
        opticalDepth += dTau;

        // Volumetric Flashlight Tyndall Scattering inside the 3D beam cone!
        if (lightOn > 0.01 && t < 34.0) {
          vec3 bp = p - beamOrigin;
          float bDist = length(bp);
          vec3 bDir = bp / max(0.001, bDist);
          float bAlign = dot(bDir, beamDir);
          // Smooth inner & outer volumetric beam cone
          float cone = smoothstep(0.84, 0.975, bAlign) * 0.55 + smoothstep(0.955, 0.996, bAlign) * 0.95;
          if (cone > 0.001) {
            float bAtten = (1.0 - smoothstep(16.0, 34.0, bDist)) / (1.0 + 0.14 * bDist + 0.016 * bDist * bDist);
            // Dust + mist concentration inside beam: visible even in calm night air, dramatic inside fog banks!
            float mote = 0.72 + 0.56 * valueNoise2D(p.xz * 0.85 + vec2(p.y * 0.65 - time * 0.35, time * 0.24));
            float medium = (0.12 + night * 0.14 + localDens * fogEff * 0.95) * mote;
            beamScatter += cone * bAtten * medium * trans * stepLen * lightOn;
          }
        }
      }
    }

    // Beer-Lambert fog transmittance: smooth natural depth fade that NEVER looks like a flat cutout wall!
    float fogFactor = clamp(1.0 - exp(-opticalDepth), 0.0, clamp(0.86 + storm * 0.10, 0.0, 0.95));

    if (!isSky) {
      // 3) LIGHT INTERACTION WITH WORLD LIGHTS (Torches, Streetlamps, Fire, Glowing Blocks):
      //    Bright warm pixels punch further through mist AND cast soft volumetric halos around themselves!
      float pixLuma = dot(baseColor, vec3(0.299, 0.587, 0.114));
      float pixWarmth = clamp((baseColor.r - baseColor.b) * 1.5, 0.0, 1.0);
      float emissivePunch = smoothstep(0.44, 0.96, pixLuma) * (0.38 + pixWarmth * 0.34);

      // Flashlight beam also clears contrast along lit surfaces so lit structures remain sharp & readable!
      float clearAmt = clamp(beam * 1.7 + emissivePunch, 0.0, 0.85);
      float finalFog = fogFactor * (1.0 - clearAmt);
      color = mix(color, fogColor, finalFog);

      // Soft multi-tap volumetric light halo bleeding from nearby torches / streetlamps into the fog!
      if (fogEff > 0.06 && uNightVision < 0.3) {
        float haloSpread = mix(6.0, 15.0, clamp(fogFactor * 1.2, 0.0, 1.0));
        vec3 halo = sampleLightHalo(sampleUv, haloSpread);
        float haloStrength = clamp(0.22 + fogFactor * 0.95 + night * 0.35, 0.0, 1.25) * clamp(fogEff, 0.0, 1.2);
        color += halo * haloStrength * 0.52;
      }
    } else {
      // Sky horizon blending + Blood Rain overcast crimson lightning clouds
      if (uBloodRain > 0.01) {
        vec3 crimsonSky = mix(vec3(0.22, 0.025, 0.03), vec3(0.08, 0.01, 0.014), night * 0.7);
        float flash = clamp(uLightning * 1.15 + pow(max(0.0, sin(time * 0.9) * sin(time * 3.7) * sin(time * 11.3)), 14.0) * 0.45, 0.0, 1.25);
        crimsonSky += vec3(0.68, 0.16, 0.16) * flash;
        color = mix(color, crimsonSky, clamp(uBloodRain * 0.82, 0.0, 0.88));
      }
      // Patchy misty horizon band (never covers the whole upper sky when fog is thin!)
      float horizonHeight = 0.08 + fogEff * 0.18 + storm * 0.18;
      float horizon = 1.0 - smoothstep(-0.04, horizonHeight, max(0.0, rayDir.y));
      float skyMist = clamp(horizon * fogFactor * 1.12, 0.0, 0.92);
      color = mix(color, fogColor, skyMist);
    }

    // 4) Add volumetric halogen Tyndall beam light accumulated through the 3D fog/dust cone!
    if (beamScatter > 0.001) {
      vec3 beamTint = uNightVision > 0.3 ? vec3(0.35, 0.98, 0.62) : vec3(1.00, 0.92, 0.76);
      // Slight warm-amber tint when blood rain or thick dust is present
      beamTint = mix(beamTint, vec3(0.95, 0.65, 0.55), uBloodRain * 0.38);
      color += beamTint * clamp(beamScatter * 0.16, 0.0, 0.24);
    }
  }

  // Subtle eerie crimson rim wash + brief lightning exposure flash during Blood Rain
  if (uBloodRain > 0.02 && uNightVision < 0.2) {
    color = mix(color, color * vec3(1.16, 0.76, 0.76), clamp(uBloodRain * 0.45, 0.0, 0.5));
    if (uLightning > 0.02) {
      color += vec3(0.26, 0.06, 0.06) * clamp(uLightning, 0.0, 1.0);
    }
  }

  // Clean natural colors when calm; cold desaturation kicks in smoothly with dread/blackout
  if (tension > 0.02) {
    float luma = dot(color, vec3(0.299, 0.587, 0.114));
    float desat = clamp(tension * 0.45, 0.0, 0.58);
    color = mix(color, vec3(luma), desat);
    color *= mix(vec3(1.0), vec3(0.86, 0.93, 1.04), clamp(tension * 0.72, 0.0, 1.0));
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
                    uFogWave: { value: 0.5 },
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
                    camRight: { value: new THREE.Vector3(1, 0, 0) },
                    camUp: { value: new THREE.Vector3(0, 1, 0) },
                },
            });
            frame.track(material);
            const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
            frame.track(quad.geometry);
            const post = new THREE.Scene();
            post.add(quad);
            const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
            const forward = new THREE.Vector3();
            const right = new THREE.Vector3();
            const up = new THREE.Vector3();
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
                    const dl = ctx.client?.daylight?.() ?? 1;
                    const night = clamp(1 - (dl - 0.18) / (0.72 - 0.18), 0, 1);
                    const dread = source.dread();
                    const blackout = source.blackout();
                    const bloodRain = source.bloodRain ? source.bloodRain() : 0;
                    const fogDens = source.fogDensity ? source.fogDensity() : 1;
                    const storm = clamp(bloodRain * 0.75 + blackout * 0.8 + dread * 0.55, 0, 1);
                    u.near.value = f.camera.near;
                    u.far.value = f.camera.far;
                    u.daylight.value = dl;
                    u.time.value = f.time;
                    u.uDread.value = dread;
                    u.uBlackout.value = blackout;
                    u.uBloodRain.value = bloodRain;
                    u.uLightning.value = source.lightning ? source.lightning() : 0;
                    u.uFogDensity.value = fogDens;
                    u.uFogWave.value = sampleFogWeatherCycle(f.time || 0, fogDens, night, storm);
                    u.uFlashlight.value = source.flashlight();
                    u.uBattery.value = source.battery();
                    u.uBeamFlicker.value = source.beamFlicker();
                    u.invProjection.value.copy(f.camera.projectionMatrixInverse);
                    u.cameraWorld.value.copy(f.camera.matrixWorld);
                    u.camPos.value.setFromMatrixPosition(f.camera.matrixWorld);
                    f.camera.getWorldDirection(forward);
                    u.camForward.value.copy(forward);
                    // Extract camera world right & up basis axes from matrixWorld for exact hand-offset beam origin!
                    const me = f.camera.matrixWorld.elements;
                    right.set(me[0], me[1], me[2]).normalize();
                    up.set(me[4], me[5], me[6]).normalize();
                    u.camRight.value.copy(right);
                    u.camUp.value.copy(up);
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
