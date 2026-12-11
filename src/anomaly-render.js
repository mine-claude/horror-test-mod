// Generated from anomaly-render.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Living 3D visual anomaly renderers (BlockEntityRenderer) for Hollow Echo's blocks:
//   - Listening Monolith (hollow_echo:resonance_monolith): above & inside the carved 3D stone obelisk floats a
//     breathing dark-obsidian & glowing cyan acoustic crystal core, two counter-rotating fractured stone rings,
//     four orbiting levitating shards, and a soft rising vertical light beam — accelerating & jittering eerily
//     when the player gets close!
//   - Acoustic Ward (hollow_echo:acoustic_ward): a soft warm golden floating ember & protective halo pulsing
//     gently inside the 3D iron/brass lantern cage.
import { BlockEntityRenderer } from '../mineclaude-sdk.js';
import { BLOCK } from './constants.ts';
const phaseOf = (pos) => (((pos.x * 73856093) ^ (pos.y * 19349663) ^ (pos.z * 83492791)) % 628) / 100;
export class MonolithAnomalyRenderer extends BlockEntityRenderer {
    maxDistance = 72;
    create(e) {
        const T = e.THREE;
        const track = (r) => e.track(r);
        const root = new T.Group();
        root.position.set(0.5, 1.95, 0.5);
        // Floating central fractured anomaly core (dark shell + glowing cold cyan heart)
        const heartMat = track(new T.MeshBasicMaterial({ color: 0xbef9ff }));
        const shellMat = track(new T.MeshBasicMaterial({ color: 0x16222c, wireframe: true }));
        const auraMat = track(new T.MeshBasicMaterial({
            color: 0x62e2ff, transparent: true, opacity: 0.22, depthWrite: false, blending: T.AdditiveBlending,
        }));
        const shardMat = track(new T.MeshLambertMaterial({ color: 0x8e98a2 }));
        const ringMat = track(new T.MeshBasicMaterial({ color: 0x7ae8ff, transparent: true, opacity: 0.65 }));
        const heart = new T.Mesh(track(new T.OctahedronGeometry(0.16, 0)), heartMat);
        const shell = new T.Mesh(track(new T.IcosahedronGeometry(0.27, 0)), shellMat);
        const aura = new T.Mesh(track(new T.SphereGeometry(0.42, 12, 10)), auraMat);
        root.add(heart, shell, aura);
        // Two counter-rotating tilted orbital rings
        const ringA = new T.Mesh(track(new T.TorusGeometry(0.46, 0.016, 6, 28)), ringMat);
        const ringB = new T.Mesh(track(new T.TorusGeometry(0.62, 0.012, 6, 32)), ringMat);
        ringA.rotation.x = Math.PI * 0.38;
        ringB.rotation.x = -Math.PI * 0.32;
        ringB.rotation.z = Math.PI * 0.25;
        root.add(ringA, ringB);
        // Four levitating orbiting stone splinters
        const shardGeo = track(new T.BoxGeometry(0.08, 0.22, 0.07));
        const shards = [0, 1, 2, 3].map(() => {
            const m = new T.Mesh(shardGeo, shardMat);
            root.add(m);
            return m;
        });
        // Subtle cold vertical anomaly beam connecting the obelisk shaft to the floating core
        const beamMat = track(new T.MeshBasicMaterial({
            color: 0x76e6ff, transparent: true, opacity: 0.16, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
        }));
        const beam = new T.Mesh(track(new T.CylinderGeometry(0.06, 0.16, 1.55, 8, 1, true)), beamMat);
        beam.position.set(0.5, 1.35, 0.5);
        e.group.add(root, beam);
        Object.assign(e.store, {
            root, heart, shell, aura, ringA, ringB, shards, beam,
            phase: phaseOf(e.pos),
            pos: e.pos,
        });
    }
    render(e, frame) {
        const st = e.store;
        if (!st.root)
            return;
        const t = frame.time + st.phase;
        // Proximity intensity: anomaly spins faster and jitters slightly when player walks close!
        const cam = frame.camera?.position;
        let prox = 0;
        if (cam) {
            const d = Math.hypot(cam.x - (st.pos.x + 0.5), cam.y - (st.pos.y + 1.6), cam.z - (st.pos.z + 0.5));
            prox = Math.max(0, Math.min(1, 1 - d / 14));
        }
        const speed = 1 + prox * 2.4;
        const jitter = prox > 0.25 ? Math.sin(t * 37) * 0.025 * prox : 0;
        st.root.position.set(0.5 + jitter, 1.98 + Math.sin(t * 1.8) * 0.11, 0.5 - jitter * 0.7);
        st.heart.rotation.set(t * 1.1 * speed, t * 1.7 * speed, 0);
        st.shell.rotation.set(-t * 0.7 * speed, t * 0.9 * speed, t * 0.4);
        st.ringA.rotation.y = t * 1.2 * speed;
        st.ringB.rotation.y = -t * 0.85 * speed;
        const pulse = 0.92 + Math.sin(t * (3.2 + prox * 6)) * (0.12 + prox * 0.1);
        st.aura.scale.setScalar(pulse);
        st.beam.scale.set(0.9 + Math.sin(t * 4) * 0.12, 1, 0.9 + Math.cos(t * 4) * 0.12);
        for (let i = 0; i < st.shards.length; i++) {
            const a = t * (0.9 + prox * 1.6) + (i * Math.PI) / 2;
            const r = 0.52 + Math.sin(t * 2.1 + i) * 0.08;
            st.shards[i].position.set(Math.cos(a) * r, Math.sin(t * 2.6 + i * 1.7) * 0.18, Math.sin(a) * r);
            st.shards[i].rotation.set(t * 1.4 + i, -a, Math.sin(t + i) * 0.4);
        }
    }
}
export class AcousticWardRenderer extends BlockEntityRenderer {
    maxDistance = 56;
    create(e) {
        const T = e.THREE;
        const track = (r) => e.track(r);
        const haloMat = track(new T.MeshBasicMaterial({
            color: 0xffc864, transparent: true, opacity: 0.18, depthWrite: false, blending: T.AdditiveBlending,
        }));
        const halo = new T.Mesh(track(new T.SphereGeometry(0.36, 10, 8)), haloMat);
        halo.position.set(0.5, 0.45, 0.5);
        e.group.add(halo);
        e.store.halo = halo;
        e.store.phase = phaseOf(e.pos);
    }
    render(e, frame) {
        const h = e.store.halo;
        if (!h)
            return;
        const t = frame.time + e.store.phase;
        h.scale.setScalar(0.92 + Math.sin(t * 2.6) * 0.1);
    }
}
// Procedurally animated Cursed Scarecrow: wind-swaying burlap strips + stitched sack-head that subtly turns to watch you!
export class ScarecrowRenderer extends BlockEntityRenderer {
    maxDistance = 64;
    create(e) {
        const T = e.THREE;
        const track = (r) => e.track(r);
        const sackMat = track(new T.MeshLambertMaterial({ color: 0x6b5a42 }));
        const ragMat = track(new T.MeshLambertMaterial({ color: 0x3b3024, side: T.DoubleSide }));
        const eyeMat = track(new T.MeshBasicMaterial({ color: 0xffe48a }));
        const stitchMat = track(new T.MeshBasicMaterial({ color: 0x161210 }));
        // Pivoting stitched burlap sack head on top of the wooden cross (y = 1.64)
        const head = new T.Group();
        head.position.set(0.5, 1.98, 0.5);
        const sack = new T.Mesh(track(new T.BoxGeometry(0.36, 0.40, 0.36)), sackMat);
        sack.position.y = 0.14;
        const topKnot = new T.Mesh(track(new T.BoxGeometry(0.16, 0.14, 0.16)), ragMat);
        topKnot.position.set(0.03, 0.38, -0.02);
        const eyeL = new T.Mesh(track(new T.BoxGeometry(0.055, 0.035, 0.02)), eyeMat);
        eyeL.position.set(-0.075, 0.16, 0.185);
        const eyeR = new T.Mesh(track(new T.BoxGeometry(0.055, 0.035, 0.02)), eyeMat);
        eyeR.position.set(0.075, 0.16, 0.185);
        const mouth = new T.Mesh(track(new T.BoxGeometry(0.16, 0.03, 0.02)), stitchMat);
        mouth.position.set(0, 0.04, 0.185);
        head.add(sack, topKnot, eyeL, eyeR, mouth);
        // 4 dangling tattered cloth strips hanging off the outstretched crossbar arms (swaying in the wind!)
        const strips = [];
        const stripGeo = track(new T.BoxGeometry(0.11, 0.52, 0.02));
        for (const sx of [-0.52, -0.22, 0.22, 0.52]) {
            const p = new T.Group();
            p.position.set(0.5 + sx, 1.48, 0.5);
            const m = new T.Mesh(stripGeo, ragMat);
            m.position.y = -0.26;
            p.add(m);
            e.group.add(p);
            strips.push(p);
        }
        e.group.add(head);
        Object.assign(e.store, { head, strips, eyeMat, phase: phaseOf(e.pos), pos: e.pos, curYaw: 0 });
    }
    render(e, frame) {
        const st = e.store;
        if (!st.head)
            return;
        const t = frame.time + st.phase;
        for (let i = 0; i < st.strips.length; i++) {
            const ph = t * 2.4 + i * 1.3;
            st.strips[i].rotation.x = Math.sin(ph) * 0.24 + Math.sin(ph * 2.7) * 0.08;
            st.strips[i].rotation.z = Math.cos(ph * 0.9) * 0.16;
        }
        const cam = frame.camera?.position;
        if (cam) {
            const dx = cam.x - (st.pos.x + 0.5);
            const dz = cam.z - (st.pos.z + 0.5);
            const dist = Math.hypot(dx, dz);
            if (dist < 22) {
                const targetYaw = Math.atan2(dx, dz);
                let diff = targetYaw - st.curYaw;
                while (diff > Math.PI)
                    diff -= Math.PI * 2;
                while (diff < -Math.PI)
                    diff += Math.PI * 2;
                st.curYaw += diff * Math.min(1, (frame.dt ?? 0.016) * 1.4);
            }
        }
        const twitch = Math.sin(t * 2.1) > 0.96 ? Math.sin(t * 68) * 0.32 : 0;
        st.head.rotation.set(Math.sin(t * 0.8) * 0.07, st.curYaw, 0.18 + Math.sin(t * 1.1) * 0.08 + twitch);
    }
}
// Procedurally animated Cursed Bone Totem: dangling bleached bone charms & hanging mini-skull swinging like wind chimes!
export class TotemRenderer extends BlockEntityRenderer {
    maxDistance = 60;
    create(e) {
        const T = e.THREE;
        const track = (r) => e.track(r);
        const boneMat = track(new T.MeshLambertMaterial({ color: 0xd8d0be }));
        const cordMat = track(new T.MeshBasicMaterial({ color: 0x3b1214 }));
        const charms = [];
        const cordGeo = track(new T.BoxGeometry(0.018, 0.26, 0.018));
        const boneGeo = track(new T.BoxGeometry(0.06, 0.20, 0.06));
        const skullGeo = track(new T.BoxGeometry(0.14, 0.15, 0.14));
        const offsets = [-0.36, 0.0, 0.36];
        for (let i = 0; i < offsets.length; i++) {
            const p = new T.Group();
            p.position.set(0.5 + offsets[i], 1.14 - i * 0.03, 0.5);
            const cord = new T.Mesh(cordGeo, cordMat);
            cord.position.y = -0.13;
            const charm = new T.Mesh(i === 1 ? skullGeo : boneGeo, boneMat);
            charm.position.y = -0.32;
            p.add(cord, charm);
            e.group.add(p);
            charms.push(p);
        }
        e.store.charms = charms;
        e.store.phase = phaseOf(e.pos);
    }
    render(e, frame) {
        const charms = e.store.charms;
        if (!charms)
            return;
        const t = frame.time + e.store.phase;
        for (let i = 0; i < charms.length; i++) {
            const ph = t * (1.8 + i * 0.35) + i * 1.9;
            charms[i].rotation.z = Math.sin(ph) * 0.22;
            charms[i].rotation.x = Math.cos(ph * 0.8) * 0.15;
            charms[i].rotation.y = Math.sin(ph * 0.5) * 0.45;
        }
    }
}
// Towering 5.45-block-tall Rusted Rural Streetlamp (~3x player height!):
//   - Slim tapering rusted iron pole rising seamlessly from y=1.0 to y=5.45 with bolted junction box & collar rings;
//   - Weathered wooden utility crossarm at y=4.45 with ceramic insulators + snapped dangling power wire swaying in wind;
//   - Curved 1.55-block cantilevered gooseneck arm overhanging the road + rusted reflector shade + sputtering amber bulb;
//   - Tall 4.9-block volumetric flickering sodium-amber light cone pouring onto the cracked asphalt below!
export class FlickeringLampRenderer extends BlockEntityRenderer {
    maxDistance = 88;
    create(e) {
        const T = e.THREE;
        const track = (r) => e.track(r);
        const ironMat = track(new T.MeshLambertMaterial({ color: 0x2c3035 }));
        const rustMat = track(new T.MeshLambertMaterial({ color: 0x4b2f26 }));
        const woodMat = track(new T.MeshLambertMaterial({ color: 0x3b2f24 }));
        const ceramicMat = track(new T.MeshLambertMaterial({ color: 0xb6b2a6 }));
        const wireMat = track(new T.MeshBasicMaterial({ color: 0x111316 }));
        const bulbMat = track(new T.MeshBasicMaterial({ color: 0xffd07a }));
        const haloMat = track(new T.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
            uniforms: {
                uColor: { value: new T.Color(1.0, 0.78, 0.40) },
                uOpacity: { value: 0.42 },
            },
            vertexShader: /* glsl */ `
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vV = normalize(-mv.xyz);
          vN = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }
      `,
            fragmentShader: /* glsl */ `
        precision highp float;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          float core = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 2.4);
          float a = core * uOpacity;
          if (a < 0.002) discard;
          gl_FragColor = vec4(uColor * a, a);
        }
      `,
        }));
        // Soft Fresnel + vertical-fade volumetric lamp cone: ZERO hard triangle edges and ZERO flat ground ring!
        const coneMat = track(new T.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: T.AdditiveBlending,
            side: T.DoubleSide,
            uniforms: {
                uColor: { value: new T.Color(1.0, 0.72, 0.32) },
                uOpacity: { value: 0.24 },
            },
            vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          vUv = uv;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vV = normalize(-mv.xyz);
          vN = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mv;
        }
      `,
            fragmentShader: /* glsl */ `
        precision highp float;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vN;
        varying vec3 vV;
        void main() {
          // vUv.y: 1.0 at lamp bulb -> 0.0 at ground
          float topFade = smoothstep(1.0, 0.90, vUv.y);
          float botFade = pow(clamp(vUv.y, 0.0, 1.0), 1.85);
          // Silky Fresnel rim falloff eliminates harsh geometric triangle silhouettes completely!
          float fresnel = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 2.35);
          float a = topFade * botFade * fresnel * uOpacity;
          if (a < 0.002) discard;
          gl_FragColor = vec4(uColor * a, a);
        }
      `,
        }));
        const root = new T.Group();
        root.position.set(0.5, 0, 0.5);
        // Tall tapered steel mast (y = 1.0 -> 5.45 blocks tall!)
        const lowerMast = new T.Mesh(track(new T.BoxGeometry(0.18, 2.2, 0.18)), ironMat);
        lowerMast.position.set(0, 2.08, 0);
        const upperMast = new T.Mesh(track(new T.BoxGeometry(0.14, 2.35, 0.14)), ironMat);
        upperMast.position.set(0, 4.28, 0);
        // Rusted collar rings & chest-height electrical junction box
        const collar1 = new T.Mesh(track(new T.BoxGeometry(0.24, 0.12, 0.24)), rustMat);
        collar1.position.set(0, 3.12, 0);
        const collar2 = new T.Mesh(track(new T.BoxGeometry(0.20, 0.10, 0.20)), rustMat);
        collar2.position.set(0, 5.38, 0);
        const jbox = new T.Mesh(track(new T.BoxGeometry(0.24, 0.34, 0.16)), rustMat);
        jbox.position.set(-0.14, 1.72, 0);
        // Rural wooden utility crossarm + diagonal braces + 4 ceramic insulators at y = 4.45
        const crossarm = new T.Mesh(track(new T.BoxGeometry(0.12, 0.14, 1.75)), woodMat);
        crossarm.position.set(-0.08, 4.42, 0);
        const brace1 = new T.Mesh(track(new T.BoxGeometry(0.05, 0.62, 0.05)), rustMat);
        brace1.position.set(-0.08, 4.16, -0.36);
        brace1.rotation.x = 0.68;
        const brace2 = new T.Mesh(track(new T.BoxGeometry(0.05, 0.62, 0.05)), rustMat);
        brace2.position.set(-0.08, 4.16, 0.36);
        brace2.rotation.x = -0.68;
        const insGeo = track(new T.BoxGeometry(0.08, 0.13, 0.08));
        for (const iz of [-0.74, -0.36, 0.36, 0.74]) {
            const ins = new T.Mesh(insGeo, ceramicMat);
            ins.position.set(-0.08, 4.55, iz);
            root.add(ins);
        }
        // Snapped dangling black power wire hanging off the utility crossarm (sways in the fog wind!)
        const wirePivot = new T.Group();
        wirePivot.position.set(-0.08, 4.48, 0.74);
        const wire1 = new T.Mesh(track(new T.BoxGeometry(0.028, 1.35, 0.028)), wireMat);
        wire1.position.set(0, -0.67, 0);
        wirePivot.add(wire1);
        // Overhanging curved gooseneck arm reaching 1.55 blocks out over the asphalt road!
        const armDiag = new T.Mesh(track(new T.BoxGeometry(0.88, 0.09, 0.09)), ironMat);
        armDiag.position.set(0.38, 5.26, 0);
        armDiag.rotation.z = 0.28;
        const armStrut = new T.Mesh(track(new T.BoxGeometry(0.75, 0.055, 0.055)), rustMat);
        armStrut.position.set(0.38, 4.94, 0);
        armStrut.rotation.z = 0.56;
        const armHoriz = new T.Mesh(track(new T.BoxGeometry(0.82, 0.085, 0.085)), ironMat);
        armHoriz.position.set(1.12, 5.36, 0);
        // Rusted vintage streetlamp reflector shade & glowing sodium-amber glass lamp head
        const shadeTop = new T.Mesh(track(new T.BoxGeometry(0.56, 0.10, 0.44)), rustMat);
        shadeTop.position.set(1.48, 5.26, 0);
        const shadeRim = new T.Mesh(track(new T.BoxGeometry(0.68, 0.07, 0.54)), rustMat);
        shadeRim.position.set(1.48, 5.18, 0);
        const bulb = new T.Mesh(track(new T.BoxGeometry(0.28, 0.24, 0.26)), bulbMat);
        bulb.position.set(1.48, 5.02, 0);
        // Soft glowing sodium halo + tall 4.9-block volumetric light cone pouring onto the asphalt road!
        const halo = new T.Mesh(track(new T.SphereGeometry(0.52, 12, 8)), haloMat);
        halo.position.set(1.48, 4.96, 0);
        const cone = new T.Mesh(track(new T.CylinderGeometry(0.24, 2.35, 4.9, 14, 1, true)), coneMat);
        cone.position.set(1.48, 2.52, 0);
        root.add(lowerMast, upperMast, collar1, collar2, jbox, crossarm, brace1, brace2, wirePivot, armDiag, armStrut, armHoriz, shadeTop, shadeRim, bulb, halo, cone);
        e.group.add(root);
        Object.assign(e.store, { halo, cone, bulbMat, haloMat, coneMat, wirePivot, phase: phaseOf(e.pos) });
    }
    render(e, frame) {
        const st = e.store;
        if (!st.halo)
            return;
        const t = frame.time + st.phase;
        // Sway snapped dangling power cable slowly in the fog wind
        if (st.wirePivot) {
            st.wirePivot.rotation.z = Math.sin(t * 1.45) * 0.14 + Math.sin(t * 3.1) * 0.04;
            st.wirePivot.rotation.x = Math.cos(t * 1.15) * 0.10;
        }
        // Erratic horror streetlamp sputter: steady warm sodium glow interrupted by sudden electrical dropouts!
        const cycle = (t * 0.45) % 1;
        let on = 1.0;
        if (cycle > 0.78 && cycle < 0.92) {
            on = Math.sin(t * 58) > 0.15 ? 0.88 : 0.06;
        }
        else if (cycle >= 0.92) {
            on = 0.06;
        }
        st.haloMat.uniforms.uOpacity.value = 0.48 * on;
        st.coneMat.uniforms.uOpacity.value = 0.26 * on;
        st.bulbMat.color.setRGB(on, 0.80 * on, 0.44 * on);
        st.halo.scale.setScalar(0.92 + on * 0.22);
        st.cone.rotation.z = Math.sin(t * 1.1) * 0.025;
    }
}
export function registerAnomalyRenderers(ctx) {
    if (!ctx.render?.blockEntity)
        return;
    ctx.render.blockEntity(BLOCK.monolith, new MonolithAnomalyRenderer());
    ctx.render.blockEntity(BLOCK.ward, new AcousticWardRenderer());
    ctx.render.blockEntity(BLOCK.scarecrow, new ScarecrowRenderer());
    ctx.render.blockEntity(BLOCK.totem, new TotemRenderer());
    ctx.render.blockEntity(BLOCK.flickeringLamp, new FlickeringLampRenderer());
}
