---
name: video-ffmpeg-studio
description: Edit, trim, resize, concatenate, overlay subtitles, and mux audio tracks on local videos using GeForge's portable FFmpeg pipeline.
suite: video
profiles: [kitsune]
---

# Video FFmpeg Studio

## Supported Operations (`ffmpeg_process`)
Use `ffmpeg_process` (backed by portable `imageio-ffmpeg` -> `_MEIPASS` -> system `PATH` with `CREATE_NO_WINDOW`) for reliable video post-production:
- **Trim / Cut**: `start_time` + `duration` / `end_time` with accurate re-encoding or fast stream copy.
- **Resize / Scale**: Preserve aspect ratio (`scale=W:-2`) and enforce even dimensions (`yuv420p`) for universal H.264 compatibility.
- **Concatenate**: Merge multiple clips with matching resolution/SAR/audio sample rate.
- **Mux Audio**: Combine `.mp4` video with `.wav`/`.mp3` narration or synthesized SFX (`-c:v copy -c:a aac -shortest`).
- **Subtitles / Text Burn-in**: Overlay `.srt` captions or clean title banners.

## Guardrails
- Always write outputs to a distinct path (never overwrite an open input file in place).
- Verify the resulting `.mp4` file exists and has non-zero size before reporting completion.
