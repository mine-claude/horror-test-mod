// Generated from main.ts by "sdk check"/"sdk build": edit the .ts, not this file.
// @ts-check
// Hollow Echo main entrypoint (runs on both server and browser so IDs, modifiers, channels, attachments, and mobs match).
import { MOB } from './constants.ts';
import { declareAttachments, declareChannels } from './channels.ts';
import { registerModifiers } from './modifiers.ts';
import { registerContent } from './content.ts';
import { createHorrorRuntime } from './system.ts';
import { HollowListener } from './echo-mob.ts';
import { RibCrawler } from './crawler-mob.ts';
import { LensWraith } from './wraith-mob.ts';
import { CameraPhantom } from './phantom-mob.ts';
import { Doppelganger } from './doppelganger-mob.ts';
import { OmenVulture } from './vulture-mob.ts';
import { TreePeeker } from './peeker-mob.ts';
export default function register(ctx) {
    registerModifiers(ctx);
    const channels = declareChannels(ctx);
    const attach = declareAttachments(ctx);
    registerContent(ctx);
    const runtime = ctx.side === 'server' ? createHorrorRuntime(ctx, channels, attach) : null;
    const env = runtime ?? {
        ctx,
        isFlashlightLit: () => false,
        isHoldingCamcorder: () => false,
        isNightVisionOn: () => false,
        isNearWard: () => false,
        snuffTorchNear: () => false,
        silentUnlockLog: () => false,
        sendJolt: () => { },
        sendFlash: () => { },
        sendCameraScare: () => { },
        onPhantomHint: () => { },
        onPhantomCaptured: () => { },
        reportEvp: () => { },
        reportListener: () => { },
        reportThreat: () => { },
    };
    ctx.mobs.register(MOB.listenerPath, new HollowListener({
        ctx,
        isFlashlightLit: env.isFlashlightLit,
        isNearWard: env.isNearWard,
        snuffTorchNear: env.snuffTorchNear,
        onFlashlightRepel: (p) => env.silentUnlockLog?.(p, 'flashlight_repel'),
        sendJolt: env.sendJolt,
        sendFlash: env.sendFlash,
        reportListener: env.reportListener,
    }));
    ctx.mobs.register(MOB.crawlerPath, new RibCrawler({
        ctx,
        isFlashlightLit: env.isFlashlightLit,
        isNearWard: env.isNearWard,
        sendJolt: env.sendJolt,
        reportThreat: env.reportThreat,
    }));
    ctx.mobs.register(MOB.wraithPath, new LensWraith({
        ctx,
        isFlashlightLit: env.isFlashlightLit,
        isNightVisionOn: env.isNightVisionOn,
        isNearWard: env.isNearWard,
        sendJolt: env.sendJolt,
        sendFlash: env.sendFlash,
        reportThreat: env.reportThreat,
    }));
    ctx.mobs.register(MOB.phantomPath, new CameraPhantom({
        ctx,
        isHoldingCamcorder: env.isHoldingCamcorder,
        isNightVisionOn: env.isNightVisionOn,
        isNearWard: env.isNearWard,
        sendJolt: env.sendJolt,
        sendFlash: env.sendFlash,
        onUnseenHint: env.onPhantomHint,
        onCaptured: env.onPhantomCaptured,
        reportEvp: env.reportEvp,
        reportThreat: env.reportThreat,
    }));
    ctx.mobs.register(MOB.doppelgangerPath, new Doppelganger({
        ctx,
        isFlashlightLit: env.isFlashlightLit,
        isNightVisionOn: env.isNightVisionOn,
        isNearWard: env.isNearWard,
        sendJolt: env.sendJolt,
        sendCameraScare: env.sendCameraScare,
        reportThreat: env.reportThreat,
    }));
    ctx.mobs.register(MOB.vulturePath, new OmenVulture({ ctx }));
    ctx.mobs.register(MOB.peekerPath, new TreePeeker({
        ctx,
        isFlashlightLit: env.isFlashlightLit,
        isNearWard: env.isNearWard,
        sendJolt: env.sendJolt,
        reportThreat: env.reportThreat,
    }));
    if (runtime) {
        runtime.registerServerHooks();
    }
}
