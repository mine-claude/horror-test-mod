// Generated from hud.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Minimalist, contrast-first HUD for Hollow Echo:
//   - Hidden completely during calm normal play (zero clutter!);
//   - Optional REC timecode ONLY when the player explicitly toggles Bodycam Lens (B);
//   - Compact battery bar ONLY while holding the Field Flashlight;
//   - Compact acoustic signal meter ONLY while holding the Field Recorder;
//   - Ultra-brief eerie subliminal flash words ("NAO VIRE", "SILENCIO", "SEM SINAL") during shock spikes;
//   - Clean bottom tape card ONLY when the player manually plays an Expedition Tape.
import { ITEM } from './constants.ts';
import { countLogs, FIELD_LOGS } from './logs.ts';
import { clamp } from './math.ts';
export function formatTimecode(elapsedMs) {
    const totalSec = Math.max(0, Math.floor(elapsedMs / 1000));
    const h = Math.floor(totalSec / 3600) % 24;
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
export function registerHorrorHud(ctx, state) {
    if (!ctx.ui?.gui?.hud?.addAfter)
        return;
    const isVisible = () => {
        if (!state.horrorOn)
            return false;
        const hand = ctx.client?.playerState?.()?.hand?.name ?? null;
        return state.lensEnabled || state.holdingCamcorder || hand === ITEM.camcorder || hand === ITEM.flashlight || hand === ITEM.recorder || !!state.flash || !!state.clue;
    };
    ctx.ui.gui.hud.addAfter('crosshair', 'hollow_echo_bodycam', (c, f) => {
        if (!state.horrorOn)
            return;
        const px = f.hud?.layout?.px ?? 2;
        const now = performance.now();
        const hand = ctx.client?.playerState?.()?.hand?.name ?? null;
        const drawText = f.font?.drawText?.bind(f.font);
        if (!drawText)
            return;
        let y = 10 * px;
        const x = 10 * px;
        // 1) Lightweight 2D Bodycam Viewfinder HUD (only when manual B lens is ON without the full 3D Camcorder Rig raised!)
        const rigRaised = (state.camRaise ?? 0) > 0.25;
        const camActive = state.bodycamOn && !rigRaised && (state.holdingCamcorder || hand === ITEM.camcorder || state.lensEnabled);
        if (camActive) {
            const blink = Math.floor(now / 650) % 2 === 0;
            c.save();
            c.fillStyle = blink ? '#e03c3c' : '#641818';
            c.fillRect(x, y + px, 4 * px, 4 * px);
            // Crisp corner viewfinder brackets when using the Camcorder!
            if (state.holdingCamcorder || hand === ITEM.camcorder) {
                const cw = c.canvas?.width ?? 800, ch = c.canvas?.height ?? 600;
                const m = 8 * px, arm = 14 * px;
                c.fillStyle = state.nightVisionOn ? 'rgba(110,255,180,0.45)' : 'rgba(220,235,245,0.35)';
                c.fillRect(m, m, arm, px);
                c.fillRect(m, m, px, arm);
                c.fillRect(cw - m - arm, m, arm, px);
                c.fillRect(cw - m - px, m, px, arm);
                c.fillRect(m, ch - m - px, arm, px);
                c.fillRect(m, ch - m - arm, px, arm);
                c.fillRect(cw - m - arm, ch - m - px, arm, px);
                c.fillRect(cw - m - px, ch - m - arm, px, arm);
            }
            c.restore();
            const zoomTag = state.camZoom > 0.05 ? `  ${(1 + state.camZoom * 1.4).toFixed(1)}x` : '';
            const nvTag = state.nightVisionOn ? '  NV' : '';
            drawText(c, `REC  ${formatTimecode(now - state.startMs)}${nvTag}${zoomTag}`, x + 7 * px, y, {
                px,
                color: state.nightVisionOn ? '#98ffc8' : '#dce6ee',
            });
            y += 10 * px;
            // Camcorder battery bar & NV/Zoom controls hint when holding Camcorder
            if (state.holdingCamcorder || hand === ITEM.camcorder) {
                const bw = 42 * px, bh = 5 * px;
                const frac = clamp(state.camBattery, 0, 1);
                const fill = state.nightVisionOn ? '#7effb8' : frac > 0.4 ? '#cfe4f0' : '#ff5a52';
                c.save();
                c.fillStyle = 'rgba(10,14,18,0.75)';
                c.fillRect(x - px, y - px, bw + 2 * px, bh + 2 * px);
                c.fillStyle = '#252d36';
                c.fillRect(x, y, bw, bh);
                c.fillStyle = fill;
                c.fillRect(x, y, Math.round((bw * frac) / px) * px, bh);
                c.fillStyle = '#9aa8b4';
                c.fillRect(x + bw + px, y + px, 2 * px, 3 * px);
                c.restore();
                drawText(c, state.nightVisionOn ? 'NV ON [F]  ZOOM [Z]' : 'NV OFF [F]  ZOOM [Z]', x + bw + 6 * px, y - px, {
                    px,
                    color: state.nightVisionOn ? '#98ffc8' : '#8a96a2',
                });
                y += 10 * px;
            }
        }
        // 2) Field Flashlight battery bar (only while holding flashlight)
        if (hand === ITEM.flashlight) {
            const bw = 42 * px, bh = 5 * px;
            const frac = clamp(state.battery, 0, 1);
            const fill = frac > 0.45 ? '#e8f7ff' : frac > 0.16 ? '#ffd166' : '#ff5a52';
            c.save();
            c.fillStyle = 'rgba(10,14,18,0.75)';
            c.fillRect(x - px, y - px, bw + 2 * px, bh + 2 * px);
            c.fillStyle = '#252d36';
            c.fillRect(x, y, bw, bh);
            c.fillStyle = fill;
            c.fillRect(x, y, Math.round((bw * frac) / px) * px, bh);
            c.fillStyle = '#9aa8b4';
            c.fillRect(x + bw + px, y + px, 2 * px, 3 * px);
            c.restore();
            drawText(c, state.flashlightOn ? 'LUZ ON [F]' : 'LUZ OFF [F]', x + bw + 6 * px, y - px, {
                px,
                color: state.flashlightOn ? '#fff7dc' : '#8a96a2',
            });
            y += 10 * px;
        }
        // 3) Field Recorder acoustic signal meter (only while holding recorder)
        if (hand === ITEM.recorder) {
            const bw = 48 * px, bh = 4 * px;
            const sig = clamp(state.signal, 0, 1);
            c.save();
            c.fillStyle = 'rgba(10,14,18,0.8)';
            c.fillRect(x - px, y - px, bw + 2 * px, bh + 2 * px);
            c.fillStyle = '#18242c';
            c.fillRect(x, y, bw, bh);
            c.fillStyle = sig > 0.65 ? '#ff5a5a' : sig > 0.25 ? '#7ceeff' : '#4a8ea0';
            c.fillRect(x, y, Math.round((bw * sig) / px) * px, bh);
            c.restore();
            const label = state.anomalyDist >= 0 ? `SINAL ${state.anomalyDist.toFixed(0)}m` : 'SINAL SILENCIO';
            drawText(c, `${label}  FITAS ${countLogs(state.logsMask)}/${FIELD_LOGS.length}`, x + bw + 5 * px, y - px, {
                px,
                color: '#a8e8f8',
            });
        }
        // 4) Brief eerie subliminal screen warning flash (0.35s - 1.1s, cold pale text)
        if (state.flash) {
            if (now > state.flash.untilMs) {
                state.flash = null;
            }
            else {
                const w = c.canvas?.width ?? 800;
                const h = c.canvas?.height ?? 600;
                const remain = state.flash.untilMs - now;
                const alpha = clamp(remain / Math.max(150, state.flash.durMs * 0.55), 0, 0.88);
                const scale = px * 2;
                const approxW = state.flash.text.length * 6 * scale;
                const jx = (Math.sin(now * 0.07) * 2) * px;
                const jy = (Math.cos(now * 0.09) * 1.5) * px;
                c.save();
                c.globalAlpha = alpha;
                drawText(c, state.flash.text, Math.round((w - approxW) / 2 + jx), Math.round(h * 0.36 + jy), {
                    px: scale,
                    color: '#d4f2ff',
                });
                c.restore();
            }
        }
        // 5) Manual Expedition Tape playback card (only when player plays a tape)
        if (state.clue) {
            if (now > state.clue.untilMs) {
                state.clue = null;
            }
            else {
                const w = c.canvas?.width ?? 800;
                const h = c.canvas?.height ?? 600;
                const remain = state.clue.untilMs - now;
                const alpha = clamp(remain / 900, 0, 1);
                const boxW = Math.min(w - 24 * px, 240 * px);
                const boxH = 26 * px;
                const bx = Math.round((w - boxW) / 2);
                const by = Math.round(h - 76 * px);
                c.save();
                c.globalAlpha = alpha;
                c.fillStyle = 'rgba(10,15,20,0.84)';
                c.fillRect(bx, by, boxW, boxH);
                c.fillStyle = '#7ceeff';
                c.fillRect(bx, by, 2 * px, boxH);
                drawText(c, `[${state.clue.code}] ${state.clue.title} (${state.clue.index}/${state.clue.total})`, bx + 6 * px, by + 4 * px, {
                    px,
                    color: '#b8f4ff',
                });
                const snippet = state.clue.body.length > 56 ? state.clue.body.slice(0, 53) + '...' : state.clue.body;
                drawText(c, snippet, bx + 6 * px, by + 14 * px, { px, color: '#dce6ee' });
                c.restore();
            }
        }
    }, { animates: isVisible });
}
