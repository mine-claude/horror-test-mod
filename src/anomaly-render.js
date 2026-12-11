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
        head.position.set(0.5, 1.64, 0.5);
        const sack = new T.Mesh(track(new T.BoxGeometry(0.34, 0.38, 0.34)), sackMat);
        sack.position.y = 0.14;
        const topKnot = new T.Mesh(track(new T.BoxGeometry(0.16, 0.14, 0.16)), ragMat);
        topKnot.position.set(0.03, 0.36, -0.02);
        const eyeL = new T.Mesh(track(new T.BoxGeometry(0.055, 0.035, 0.02)), eyeMat);
        eyeL.position.set(-0.075, 0.16, 0.175);
        const eyeR = new T.Mesh(track(new T.BoxGeometry(0.055, 0.035, 0.02)), eyeMat);
        eyeR.position.set(0.075, 0.16, 0.175);
        const mouth = new T.Mesh(track(new T.BoxGeometry(0.16, 0.03, 0.02)), stitchMat);
        mouth.position.set(0, 0.04, 0.175);
        head.add(sack, topKnot, eyeL, eyeR, mouth);
        // 4 dangling tattered cloth strips hanging off the outstretched crossbar arms (swaying in the wind!)
        const strips = [];
        const stripGeo = track(new T.BoxGeometry(0.11, 0.48, 0.02));
        for (const sx of [-0.45, -0.18, 0.18, 0.45]) {
            const p = new T.Group();
            p.position.set(0.5 + sx, 1.22, 0.5);
            const m = new T.Mesh(stripGeo, ragMat);
            m.position.y = -0.24;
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
export function registerAnomalyRenderers(ctx) {
    if (!ctx.render?.blockEntity)
        return;
    ctx.render.blockEntity(BLOCK.monolith, new MonolithAnomalyRenderer());
    ctx.render.blockEntity(BLOCK.ward, new AcousticWardRenderer());
    ctx.render.blockEntity(BLOCK.scarecrow, new ScarecrowRenderer());
    ctx.render.blockEntity(BLOCK.totem, new TotemRenderer());
}
