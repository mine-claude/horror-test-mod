// Generated from blood-rain.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// 3D Falling Crimson Blood Rain Pass (ctx.render.pass, stage: 'beforeWorld'):
//   - Attaches a single zero-allocation THREE.LineSegments volume of slanted crimson rain streaks directly to
//     `f.scene` around `f.camera.position` (already in floating render-origin space!).
//   - Because it renders inside the main world scene, blood rain gets REAL 3D depth occlusion behind buildings,
//     trees, and cave ceilings, AND renders live inside the 3D Camcorder's LCD screen!
//   - Completely hidden (`visible = false`, 0 draw cost) whenever bloodRain <= 0.01.
import { clamp, hash01 } from './math.ts';
export const BLOOD_RAIN_STREAKS = 560;
export function sampleBloodStreak(index, time, spread = 24, height = 22) {
    const rx = (hash01(index * 17.3 + 1.1) - 0.5) * spread * 2;
    const rz = (hash01(index * 29.7 + 3.7) - 0.5) * spread * 2;
    const speed = 15.5 + hash01(index * 11.9 + 5.3) * 8.5;
    const yOff = hash01(index * 41.1 + 7.9) * height;
    const y = height * 0.55 - ((time * speed + yOff) % height);
    const len = 0.55 + hash01(index * 23.3) * 0.55;
    // Slight wind slant for dramatic stormy horror rain
    const windX = 0.14 * len;
    const windZ = -0.09 * len;
    return { x: rx, y, z: rz, len, windX, windZ };
}
export function registerBloodRainPass(ctx, getIntensity) {
    return ctx.render.pass('blood_rain', {
        stage: 'beforeWorld',
        priority: 12,
        enabled: true,
        setup(frame) {
            const { THREE, scene } = frame;
            const positions = new Float32Array(BLOOD_RAIN_STREAKS * 6);
            const colors = new Float32Array(BLOOD_RAIN_STREAKS * 6);
            // Rich deep crimson top -> slightly brighter wet-blood droplet tip at bottom
            for (let i = 0; i < BLOOD_RAIN_STREAKS; i++) {
                const shade = 0.72 + hash01(i * 13.1) * 0.35;
                const o = i * 6;
                // Top tail (darker dried crimson)
                colors[o + 0] = 0.42 * shade;
                colors[o + 1] = 0.025 * shade;
                colors[o + 2] = 0.030 * shade;
                // Bottom droplet head (vivid wet blood red)
                colors[o + 3] = 0.86 * shade;
                colors[o + 4] = 0.045 * shade;
                colors[o + 5] = 0.055 * shade;
            }
            const geo = new THREE.BufferGeometry();
            const posAttr = new THREE.BufferAttribute(positions, 3);
            geo.setAttribute('position', posAttr);
            geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            frame.track(geo);
            const mat = new THREE.LineBasicMaterial({
                vertexColors: true,
                transparent: true,
                opacity: 0.78,
                depthWrite: false,
            });
            frame.track(mat);
            const lines = new THREE.LineSegments(geo, mat);
            lines.frustumCulled = false;
            lines.visible = false;
            lines.renderOrder = 4;
            scene.add(lines);
            frame.track(() => { try {
                scene.remove(lines);
            }
            catch { /* */ } });
            return {
                render(f) {
                    const intensity = clamp(getIntensity() ?? 0, 0, 1);
                    if (intensity <= 0.01) {
                        lines.visible = false;
                        return;
                    }
                    lines.visible = true;
                    mat.opacity = clamp(0.18 + intensity * 0.68, 0, 0.88);
                    const cx = f.camera.position.x;
                    const cy = f.camera.position.y;
                    const cz = f.camera.position.z;
                    const t = f.time || 0;
                    const activeCount = Math.max(40, Math.floor(BLOOD_RAIN_STREAKS * (0.25 + intensity * 0.75)));
                    geo.setDrawRange(0, activeCount * 2);
                    for (let i = 0; i < activeCount; i++) {
                        const s = sampleBloodStreak(i, t, 22, 22);
                        const px = cx + s.x;
                        const py = cy + s.y;
                        const pz = cz + s.z;
                        const o = i * 6;
                        positions[o + 0] = px - s.windX;
                        positions[o + 1] = py + s.len;
                        positions[o + 2] = pz - s.windZ;
                        positions[o + 3] = px;
                        positions[o + 4] = py;
                        positions[o + 5] = pz;
                    }
                    posAttr.needsUpdate = true;
                },
            };
        },
    });
}
