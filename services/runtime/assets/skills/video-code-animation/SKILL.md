---
name: video-code-animation
description: Programmatic MP4 video generation in Python using Pillow, NumPy, OpenCV, and portable FFmpeg for motion graphics, titles, and code animations.
suite: video
profiles: [kitsune]
---

# Programmatic Video & Code Animation

## Pipeline
Create crisp programmatic `.mp4` videos without external cloud renderers using `render_video_script` (Python + `Pillow` + `OpenCV` + `NumPy` + portable `ffmpeg`):
- Use deterministic frame-by-frame rendering (`t = frame_idx / fps`) with smooth easing functions (`ease_out_cubic`, `ease_in_out_sine`) for kinetic typography, HUD callouts, animated charts, and syntax-highlighted code reveals.
- Keep resolution/FPS practical for fast local encoding (e.g., `1280x720` or `1920x1080` at `30 fps`, or compact `640x360` previews) and encode H.264 `yuv420p` (`-pix_fmt yuv420p -movflags +faststart`) so Windows Media Player, browsers, and HTML `<video>` play cleanly.

## Verification
- Confirm output `.mp4` exists, is non-empty (`ftyp` header present), and matches requested duration/dimensions.
- Optionally chain `fetch_free_assets(..., kind="sfx")` + `ffmpeg_process(operation="mux_audio", ...)` to add synthesized background audio or sound cues.
