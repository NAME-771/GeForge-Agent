---
name: docker-ci-devops-deployer
description: Multi-stage Dockerfiles, GitHub Actions CI pipelines, PyInstaller bundling, and portable smoke tests.
suite: devops
profiles: [gemini_4_neon, gemini_4_hydrogen]
---

# Docker, CI/CD & Desktop Packaging

## Release Standards
1. **PyInstaller Desktop Builds**: Always pass `--add-data` for UI, skills, and assets; `--collect-data/--collect-binaries` for native binaries (`imageio_ffmpeg`); guard `sys.stdout is None` under `--windowed`.
2. **Portable Path Resolution**: Resolve bundled resources via `getattr(sys, "_MEIPASS", ...)` cleanly with zero hardcoded developer machine paths.
3. **Docker Hygiene**: Multi-stage builds, non-root runtime user, `.dockerignore` excluding `.git`, `.venv`, secrets, and cache directories.
4. **Release Smoke Gate**: Launch the packaged artifact in an isolated temp folder (`--smoke-test`) checking `/health`, UI assets, and exit code 0.
