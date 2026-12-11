# Hollow Echo v5 (`hollow_echo` — "O Eco Oco")

Cinema-grade slow-burn psychological horror & mystery mod for MineClaude — full-screen physical 3D Field Camcorder (live in-LCD camera feed, Night Vision, 2.4x zoom, dripping blood, 3D glass hand-slap + smudged handprint, overwritten VHS bleed), 5 terrifying sculpted 3D creatures (including a 100% camera-only ghost & an uncanny Doppelgänger), Silent Hill fog + Blood Rain storm, rusted air-raid siren, 17 cinema 32 kHz HRTF WAVs, and 28 non-repeating horror events.

## What's Inside

1. **Handheld 3D Field Camcorder (`hollow_echo:camcorder`)**
   - Holding the sculpted 3D Camcorder automatically activates the Bodycam viewfinder (`REC`, curved lens, corner brackets, tactile walk-bob & turn-bank, battery readout); putting it away restores a clean screen (`B` toggles manual lens override).
   - **Night Vision (`F` or right-click while holding):** Outlast-style emerald/cyan low-light amplification with scanlines.
   - **Optical Zoom (hold `Z` while holding):** smooth `2.4x` zoom (`ZOOM 2.4x` HUD readout) for inspecting distant silhouettes.

2. **Four Terrifying Sculpted 3D Creatures**
   - **Hollow Listener (`hollow_echo:hollow_listener`):** articulated multi-bone rig (`spineMid`, splitting mask slats `slatL`/`slatR`, clawed wrists) with *Jacob's Ladder* head spasms, broken-joint spider-limp stalk, splitting-mask shriek, and horizontal insect-gallop hunt. Apparitions vanish instantly into cold mist (`burn(999)`) when stared at or approached.
   - **Rib Crawler (`hollow_echo:rib_crawler` — "Rastejador de Costelas"):** low 6-legged bone-and-obsidian arachnid ribcage with a hanging skull-pendulum and single staring white pinhole eye. Ambushes flat (`crouch`), rears up (`lunge`), frantic tripod `skitter`, and recoils from the Field Flashlight & Acoustic Wards.
   - **Lens Wraith (`hollow_echo:lens_wraith` — "Espectro da Lente"):** floating tattered dark shroud (6 asynchronous swaying strips, no legs) with a blank pale face split by a vertical void tear that rotates 180° upside-down and stretches open on `manifest`. Corrupts the Camcorder with VHS static; shining Night Vision or the Flashlight on it for `1.6s` banishes it into smoke and drops a Resonance Shard.
   - **Camera Phantom (`hollow_echo:camera_phantom` — "Fantasma da Câmera"):** **100% INVISIBLE to the naked eye** — materializes ONLY inside the 3D Camcorder's live LCD screen (flickering EVP ghost in normal mode, razor-sharp glowing phantom in Night Vision). Unhinges its jaw and approaches in choppy 6-FPS stop-motion horror frames when caught on camera; hold the lens on it to fill the in-LCD **EVP Capture Gauge** to 100% to exorcise it and unlock a shard/tape!
   - **The Other (`hollow_echo:doppelganger` — "O Outro"):** stands motionless in the fog disguised as a normal humanoid player until stared at or approached — then snaps its neck 80° sideways, opens a hollow black void face, stretches its arms 38% longer, and marches relentlessly toward you (*It Follows*).

3. **3D HRTF Audio & Soundscape (`tools/gen-eleven-sounds.mjs`, `src/soundscape.ts`)**
   - 22 sounds (19 effects + 3 ambient loops) generated with the ElevenLabs sound-effects model and converted to 32 kHz mono WAV at one loudness; the prompt behind each file is in `sounds/ELEVENLABS.json`. They are routed through `ctx.audio` with binaural 3D HRTF positioning, wall occlusion, cave acoustics, acoustic vacuum ducking, panic lowpass muffle, a rain bed for the Blood Rain, and a live 3D Monolith emitter.

4. **3D Peripheral Hallucinations & Eclipse Sky (`src/hallucinations.ts`, `src/client.ts`)**
   - **`olhos`:** three glowing cyan vertical slits watching from the dark that blink out the instant your crosshair or flashlight sweeps over them.
   - **`sombra`:** a tall gaunt dark 3D silhouette darting across the corner of your vision for 0.55s.
   - **Eclipse Sky:** darkens the overworld sky & stars during Blackout Fog Nights (`ctx.render.modifySky`).

5. **6 Sculpted 3D Blocks + 5 Sculpted 3D Items + 5 Dynamic World Structures**
   - **3D Items (`ctx.render.itemModel`):** Field Camcorder, Field Flashlight, Field Recorder, Resonance Shard, Expedition Tape.
   - **3D Blocks (`BlockType.model`):** Tall 3D Slatted Listening Monolith (`+ BlockEntityRenderer` floating rotating crystal core & orbiting stone shards), 3D Acoustic Ward Lantern (`+ halo`), 3D Blair-Witch Stone Cairn (`echo_cairn`), 3D Fractured Pillar, 3D Slim Snuffed Torch, Cold Ritual Ash.
   - **5 Dynamic Structures (`src/structures.ts`):** *Listening Site* (`monolito`), *Abandoned Camp* (`acampamento`), *Standalone Doorway* (`porta_nada`), *Trail Stone Cairn* (`cairn`), and *Wrong Tunnel* (`escavacao`).

## Commands & Hotkeys

- Hold **Field Camcorder** — Auto-activates Bodycam viewfinder (`REC` + lens); `F` / right-click toggles **Night Vision**; hold `Z` for **2.4x Optical Zoom**
- `F` — Toggle bright 3D-shaded Field Flashlight (or Night Vision while holding Camcorder)
- `B` — Manual Bodycam Lens + `REC` HUD override
- `V` — Toggle optional Bodycam Camera Mode
- `/eco kit` *(admin/creative)* — Receive all sculpted 3D items (including Camcorder) & blocks
- `/eco chuva [off]` — Toggle 3D Blood Rain storm with escalating horror sequence
- `/eco neblina <off|leve|normal|densa|extrema>` — Adjust 3D Silent Hill atmospheric fog density
- `/eco invocar [ouvinte|fantasma|outro|rastejador|espectro]` — Spawn any of the 5 horror creatures
- `/eco evento <mao|sirene|fundo|falso_susto|gaslight|vhs|outro|sangue|fantasma|vulto|olhos|sombra|rastejador|espectro|porta|batidas|falha|calafrio|sinal|espiada|aviso|cairn|escavacao|monolito|acampamento|porta_nada|breu|cacada>`
- `/eco fase <0|1|2|3>` — Set escalation phase
- `/eco fitas` / `/eco status`
