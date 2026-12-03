---
name: game-juice-vfx-and-audio
description: Screen shake, hit-stop, easing curves, particle bursts, and procedural WAV SFX for game feel.
suite: games
profiles: [kitsune]
---

# Game Juice, VFX & Procedural Audio

## High-Impact Feedback Loop
1. **Kinesthetics & Easing**: Animate UI popups, rewards, and camera FOV dynamically with `TweenService` (`Enum.EasingStyle.Back/Quad`) or smooth exponential damping (`dt`).
2. **Impact & Motion Cues**: Pair player interactions with `ParticleEmitter` bursts, `Trail` ribbons, brief hit-stop/camera recoil impulses, and color flashes.
3. **Synced Audio**: Generate matched procedural click/hit/coin/engine `.wav` clips using `fetch_free_assets(kind="sfx")` or WebAudio oscillators with clean ADSR envelopes.
4. **Performance**: Pool particle emitters and throttle continuous `RenderStepped` allocations.
