// Generated from channels.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Typed network channels and persistent synced player attachments for Hollow Echo v3.
// Adds binaural 3D HRTF `sfx3d`, peripheral 3D `hallucination`, and nearest monolith coordinates for 3D emitters.
import { ALL_LOGS_MASK } from './logs.ts';
export function declareChannels(ctx) {
    return {
        // Periodic horror HUD, soundscape & shader telemetry pushed from server -> client
        state: ctx.net.channel('state', {
            version: 3,
            direction: 'toClient',
            maxBytes: 640,
            schema: {
                horrorOn: 'boolean',
                bodycamOn: 'boolean',
                dread: { type: 'number', min: 0, max: 1 },
                blackout: { type: 'number', min: 0, max: 1 },
                bloodRain: { type: 'number', min: 0, max: 1, optional: true },
                fogDensity: { type: 'number', min: 0, max: 2, optional: true },
                beamFlicker: { type: 'number', min: 0, max: 1 },
                phase: { type: 'integer', min: 0, max: 3 },
                flashlightOn: 'boolean',
                nightVisionOn: 'boolean',
                battery: { type: 'number', min: 0, max: 1 },
                camBattery: { type: 'number', min: 0, max: 1 },
                signal: { type: 'number', min: 0, max: 1 },
                anomalyDist: { type: 'number', min: -1, max: 256 },
                anomalyKind: { type: 'string', maxLength: 24 },
                stared: 'boolean',
                evpDetected: 'boolean',
                evpProgress: { type: 'number', min: 0, max: 1 },
                logsMask: { type: 'integer', min: 0, max: ALL_LOGS_MASK },
                monoX: { type: 'number', optional: true },
                monoY: { type: 'number', optional: true },
                monoZ: { type: 'number', optional: true },
            },
        }),
        // Binaural 3D HRTF positional horror sound routed through client ctx.audio (with cave reverb & wall occlusion!)
        sfx3d: ctx.net.channel('sfx3d', {
            version: 1,
            direction: 'toClient',
            maxBytes: 256,
            schema: {
                sound: { type: 'string', maxLength: 32 },
                x: { type: 'number', optional: true },
                y: { type: 'number', optional: true },
                z: { type: 'number', optional: true },
                radius: { type: 'number', min: 1, max: 128, optional: true },
                volume: { type: 'number', min: 0, max: 1, optional: true },
                rate: { type: 'number', min: 0.25, max: 4, optional: true },
                duckMs: { type: 'integer', min: 0, max: 4000, optional: true },
                muffleMs: { type: 'integer', min: 0, max: 6000, optional: true },
            },
        }),
        // Purely visual client-side 3D peripheral hallucinations ("eyes" watching slits / "shadow" dart)
        hallucination: ctx.net.channel('hallucination', {
            version: 1,
            direction: 'toClient',
            maxBytes: 128,
            schema: {
                kind: { type: 'string', values: ['eyes', 'shadow'] },
                side: { type: 'integer', min: -1, max: 1 },
            },
        }),
        // Visceral screen/camera scares: 3D hand slapping & clawing the glass, or overwritten analog VHS tape bleed!
        cameraScare: ctx.net.channel('camera_scare', {
            version: 1,
            direction: 'toClient',
            maxBytes: 192,
            schema: {
                kind: { type: 'string', values: ['hand_slap', 'vhs_bleed'] },
                side: { type: 'integer', min: -1, max: 1 },
                ms: { type: 'integer', min: 200, max: 4000 },
                text: { type: 'string', maxLength: 40, optional: true },
            },
        }),
        // Instant scare / camera jolt / glitch pulse pushed from server -> client
        jolt: ctx.net.channel('jolt', {
            version: 1,
            direction: 'toClient',
            maxBytes: 256,
            schema: {
                intensity: { type: 'number', min: 0, max: 1.5 },
                ms: { type: 'integer', min: 50, max: 4000 },
                glitch: { type: 'number', min: 0, max: 1 },
                sound: { type: 'string', maxLength: 32, optional: true },
            },
        }),
        // Ultra-brief eerie subliminal HUD flash pushed from server -> client
        flash: ctx.net.channel('flash', {
            version: 1,
            direction: 'toClient',
            maxBytes: 128,
            schema: {
                text: { type: 'string', maxLength: 32 },
                ms: { type: 'integer', min: 150, max: 2000 },
            },
        }),
        // Manual tape playback card pushed from server -> client
        clue: ctx.net.channel('clue', {
            version: 1,
            direction: 'toClient',
            maxBytes: 512,
            schema: {
                index: { type: 'integer', min: 1, max: 7 },
                total: { type: 'integer', min: 1, max: 7 },
                code: { type: 'string', maxLength: 16 },
                title: { type: 'string', maxLength: 48 },
                body: { type: 'string', maxLength: 240 },
            },
        }),
        // Client hotkey (F) request to toggle the held Field Flashlight
        toggleLight: ctx.net.channel('toggle_light', {
            version: 1,
            direction: 'toServer',
            rate: 6,
            maxBytes: 64,
            schema: { toggle: 'boolean' },
        }),
    };
}
export function declareAttachments(ctx) {
    return {
        logs: ctx.attachments.register('logs', {
            default: 0,
            persistent: true,
            sync: 'owner',
            schema: { type: 'integer', min: 0, max: ALL_LOGS_MASK },
        }),
        exposure: ctx.attachments.register('exposure', {
            default: 0,
            persistent: true,
            sync: 'owner',
            schema: { type: 'integer', min: 0, max: 10000 },
        }),
        flashlightOn: ctx.attachments.register('flashlight_on', {
            default: false,
            persistent: false,
            sync: 'owner',
            schema: 'boolean',
        }),
        nightVisionOn: ctx.attachments.register('night_vision_on', {
            default: false,
            persistent: false,
            sync: 'owner',
            schema: 'boolean',
        }),
    };
}
