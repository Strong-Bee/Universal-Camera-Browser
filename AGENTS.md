# AGENTS.md - Universal Camera Browser

## Quick Commands

```bash
npm run typecheck   # TypeScript check (tsc --noEmit)
npm test            # Run tests (vitest)
npm run test:e2e    # Run Playwright E2E tests
npm run build       # Build dist/ (tsup: ESM + CJS + d.ts)
npm run dev         # Watch mode build
npm run prepublishOnly  # typecheck + test + build (CI gate)
```

## Project Structure

```
src/
  index.ts           # Main export: UniversalCamera class
  core/
    camera.ts        # CameraEngine - getUserMedia, stream lifecycle
    devices.ts       # getCameraDevices() enumeration
    permissions.ts   # getCameraPermissionState()
    events.ts        # CameraEvents (emit/on/off/clear)
  capture/
    photo.ts         # PhotoCapture - canvas-based photo
    video.ts         # VideoRecorder - MediaRecorder wrapper
  controls/
    camera-controls.ts  # Zoom, torch, focus (device-dependent)
  processing/
    image-processor.ts  # Image resize/crop
  errors/
    camera-error.ts  # CameraError class + normalizeCameraError()
  types/index.ts     # All public types
```

## Key Entry Points

- **UniversalCamera** (src/index.ts) - Main API, composes CameraEngine, PhotoCapture, VideoRecorder, ImageProcessor
- **CameraEngine** (src/core/camera.ts) - Low-level stream management, used internally

## Dev Server

```bash
npx http-server . -p 8080
# Access example at http://localhost:8080/examples/basic/index.html
# Camera requires HTTPS or localhost
```

## Testing

**Unit (Vitest/jsdom):**
- Tests in `tests/camera.test.ts` (2 tests)
- Only tests `CameraEngine` internals
- Run single test: `npx vitest run tests/camera.test.ts`

**E2E (Playwright):**
- Config: `playwright.config.ts`
- Tests in `e2e/camera.spec.ts`
- Runs against dev server (`http-server . -p 8080`)
- Camera tests skipped in CI (no permission) - set `CAMERA_TEST=1` for local
- Run: `npx playwright test` or `npm run test:e2e`

## Build Output

- `dist/index.js` (ESM)
- `dist/index.cjs` (CommonJS)
- `dist/index.d.ts` / `.d.cts` (types)

## Browser Requirements

- HTTPS or localhost
- `navigator.mediaDevices.getUserMedia` support
- Camera permission granted
- Works on: Chrome, Firefox, Safari, Edge (iOS Safari has quirks)

## Common Gotchas

1. **Camera API unavailable** - Check `navigator.mediaDevices?.getUserMedia` before calling (handled in CameraEngine)
2. **MediaRecorder mimeType** - Try `video/webm;codecs=vp9`, fallback to `video/webm`
3. **iOS Safari** - Requires user gesture to start camera, may not support torch/zoom
4. **destroy()** throws if recording active - stop recording first

## Example Usage (for manual testing)

```typescript
import { UniversalCamera } from '/dist/index.js';

const camera = new UniversalCamera();
await camera.start({ facingMode: 'user', width: 1920, height: 1080 }, videoEl);
const photo = await camera.capture({ type: 'image/jpeg', quality: 0.95 });
camera.startRecording({ videoBitsPerSecond: 2_500_000 });
const video = await camera.stopRecording();
camera.destroy();
```