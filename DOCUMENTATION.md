# Universal Camera Browser - Documentation

A lightweight TypeScript SDK for accessing cameras in modern web browsers.

## Installation

```bash
npm install @strong-bee/universal-camera-browser
```

## Requirements

- **HTTPS or localhost** - `getUserMedia()` requires a secure context
- **User-granted camera permission** - Browser will prompt user
- **Browser support** - MediaDevices API (Chrome 53+, Firefox 36+, Safari 11+, Edge 79+)
- **Camera hardware** - Physical or virtual camera

## Quick Start

```typescript
import { UniversalCamera } from "@strong-bee/universal-camera-browser";

const camera = new UniversalCamera();
const video = document.querySelector("video")!;

// Start camera with options
await camera.start({
  facingMode: "environment",  // "user" for front, "environment" for back
  width: 1920,
  height: 1080,
  frameRate: 30
}, video);

// Capture a photo
const photo = await camera.capture({
  type: "image/jpeg",
  quality: 0.95
});

// Upload the Blob as needed
console.log(photo); // Blob

// Clean up
camera.destroy();
```

## API Reference

### UniversalCamera

Main entry point for the SDK.

#### `start(options?: CameraOptions, video?: HTMLVideoElement): Promise<MediaStream>`

Starts the camera stream.

```typescript
interface CameraOptions {
  deviceId?: string;        // Specific device ID from getDevices()
  facingMode?: "user" | "environment";  // Front or back camera
  width?: number;           // Ideal width
  height?: number;          // Ideal height
  frameRate?: number;       // Ideal frame rate
  audio?: boolean;          // Include audio track (default: false)
}
```

#### `stop(): void`

Stops all camera tracks and clears the stream.

#### `getStream(): MediaStream | null`

Returns the current MediaStream or null if not started.

#### `getState(): CameraState`

Returns current camera state.

```typescript
interface CameraState {
  active: boolean;
  recording: boolean;
  deviceId?: string;
  facingMode?: string;
  width?: number;
  height?: number;
  frameRate?: number;
}
```

#### `getDevices(): Promise<MediaDeviceInfo[]>`

Enumerates available camera devices.

```typescript
const devices = await camera.getDevices();
devices.forEach(d => console.log(d.deviceId, d.label, d.kind)); // kind === "videoinput"
```

#### `getPermissionState(): Promise<PermissionState>`

Returns camera permission state: `"granted" | "denied" | "prompt"`.

#### `switchCamera(facingMode: "user" | "environment", video?: HTMLVideoElement): Promise<MediaStream>`

Switches between front/back camera.

#### `capture(options?: PhotoOptions): Promise<Blob>`

Captures a photo from the video stream.

```typescript
interface PhotoOptions {
  type?: string;    // MIME type: "image/jpeg", "image/png", "image/webp" (default: "image/png")
  quality?: number; // 0-1 for JPEG/WebP quality (default: 0.92)
}
```

#### `startRecording(options?: VideoOptions): void`

Starts video recording.

```typescript
interface VideoOptions {
  mimeType?: string;           // e.g., "video/webm;codecs=vp9"
  videoBitsPerSecond?: number; // Target bitrate
}
```

#### `pauseRecording(): void`

Pauses recording (if supported by browser).

#### `resumeRecording(): void`

Resumes paused recording.

#### `stopRecording(): Promise<Blob>`

Stops recording and returns the video Blob.

#### `getRecordingState(): "inactive" | "recording" | "paused"`

Returns current recording state.

#### `getControls(): CameraControls`

Returns camera controls for zoom, torch, focus (device-dependent).

```typescript
const controls = camera.getControls();
const caps = controls.getCapabilities();

if (caps.zoom?.max) {
  await controls.setZoom(2.0);
}
if (caps.torch) {
  await controls.setTorch(true);
}
```

#### `resizeImage(source: Blob, width: number, height: number): Promise<Blob>`

Resizes an image Blob using Canvas.

#### `on<K extends CameraEvent>(event: K, listener: CameraEventListener<K>): () => void`

Subscribes to camera events.

```typescript
const off = camera.on("started", (stream) => console.log("Camera started"));
const offError = camera.on("error", (error) => console.error(error));

// Unsubscribe
off();
offError();
```

**Events:** `"started" | "stopped" | "error" | "devicechange"`

#### `destroy(): void`

Stops camera, clears event listeners, and cleans up. Throws if recording is active.

---

### CameraEngine (Low-level)

Direct access to camera stream management.

```typescript
import { CameraEngine } from "@strong-bee/universal-camera-browser";

const engine = new CameraEngine();
const stream = await engine.start({ facingMode: "user" }, videoElement);
engine.stop();
```

---

### CameraControls

Device-specific camera controls.

```typescript
const controls = camera.getControls();

// Get capabilities
const caps = controls.getCapabilities();
// { zoom: { min: 1, max: 5, step: 0.1 }, torch: true, focusMode: ["auto", "manual"] }

// Zoom
await controls.setZoom(2.0);
const zoom = controls.getZoom();

// Torch (flashlight)
await controls.setTorch(true);

// Focus
await controls.setFocusMode("manual");
await controls.setFocusDistance(0.5); // 0-1
```

---

### PhotoCapture

Direct photo capture utility.

```typescript
import { PhotoCapture } from "@strong-bee/universal-camera-browser";

const photo = new PhotoCapture();
const blob = await photo.capture(videoElement, { type: "image/jpeg", quality: 0.9 });
```

---

### VideoRecorder

Direct video recording utility.

```typescript
import { VideoRecorder } from "@strong-bee/universal-camera-browser";

const recorder = new VideoRecorder();
recorder.start(stream, { mimeType: "video/webm;codecs=vp9" });
// ... later
const blob = await recorder.stop();
```

---

### ImageProcessor

Image processing utilities.

```typescript
import { ImageProcessor } from "@strong-bee/universal-camera-browser";

const processor = new ImageProcessor();
const resized = await processor.resize(sourceBlob, 800, 600);
const cropped = await processor.crop(sourceBlob, { x: 100, y: 100, width: 400, height: 300 });
```

---

### Utilities

```typescript
import { getCameraDevices, getCameraPermissionState } from "@strong-bee/universal-camera-browser";

const devices = await getCameraDevices();
const permission = await getCameraPermissionState();
```

---

## CameraError

Custom error class for camera-related errors.

```typescript
import { CameraError } from "@strong-bee/universal-camera-browser";

try {
  await camera.start();
} catch (error) {
  if (error instanceof CameraError) {
    console.log(error.code); // "NOT_FOUND" | "NOT_ALLOWED" | "NOT_READABLE" | "OVERCONSTRAINED" | "UNKNOWN"
    console.log(error.message);
  }
}
```

---

## Complete Example

```html
<!DOCTYPE html>
<html>
<head>
  <title>Camera Demo</title>
</head>
<body>
  <video id="preview" autoplay playsinline muted></video>
  <button id="start">Start Camera</button>
  <button id="capture" disabled>Capture Photo</button>
  <button id="record" disabled>Start Recording</button>
  <button id="stop-recording" disabled>Stop Recording</button>
  <button id="stop" disabled>Stop Camera</button>
  <div id="results"></div>

  <script type="module">
    import { UniversalCamera } from '/dist/index.js';

    const camera = new UniversalCamera();
    const video = document.getElementById('preview');
    const results = document.getElementById('results');

    document.getElementById('start').onclick = async () => {
      try {
        await camera.start({ facingMode: 'user', width: 1280, height: 720 }, video);
        document.getElementById('start').disabled = true;
        document.getElementById('capture').disabled = false;
        document.getElementById('record').disabled = false;
        document.getElementById('stop').disabled = false;
      } catch (err) {
        alert(err.message);
      }
    };

    document.getElementById('capture').onclick = async () => {
      const blob = await camera.capture({ type: 'image/jpeg', quality: 0.9 });
      const url = URL.createObjectURL(blob);
      const img = document.createElement('img');
      img.src = url;
      img.style.maxWidth = '200px';
      results.appendChild(img);
    };

    document.getElementById('record').onclick = () => {
      camera.startRecording({ videoBitsPerSecond: 2_500_000 });
      document.getElementById('record').disabled = true;
      document.getElementById('stop-recording').disabled = false;
    };

    document.getElementById('stop-recording').onclick = async () => {
      const blob = await camera.stopRecording();
      const url = URL.createObjectURL(blob);
      const vid = document.createElement('video');
      vid.src = url;
      vid.controls = true;
      vid.style.maxWidth = '300px';
      results.appendChild(vid);
      document.getElementById('record').disabled = false;
      document.getElementById('stop-recording').disabled = true;
    };

    document.getElementById('stop').onclick = () => {
      camera.destroy();
      document.getElementById('start').disabled = false;
      document.getElementById('capture').disabled = true;
      document.getElementById('record').disabled = true;
      document.getElementById('stop').disabled = true;
      document.getElementById('stop-recording').disabled = true;
    };
  </script>
</body>
</html>
```

---

## Browser Compatibility

| Feature | Chrome | Firefox | Safari | Edge |
|---------|--------|---------|--------|------|
| getUserMedia | 53+ | 36+ | 11+ | 79+ |
| MediaRecorder | 49+ | 25+ | 14+ | 79+ |
| ImageCapture | 59+ | No | No | 79+ |
| Zoom/Torch | 59+* | No | No | 79+* |

*Device-dependent. Check capabilities at runtime.

---

## Common Issues

### "Camera API is unavailable"
- Use HTTPS or localhost
- Check browser supports MediaDevices API
- Verify not in a sandboxed iframe without `allow="camera"`

### "Permission denied"
- User must grant camera permission
- Check browser settings for site permissions
- On iOS Safari, requires user gesture (button click) to start

### Recording not working
- Try different mimeTypes: `"video/webm;codecs=vp9"`, `"video/webm"`, `"video/mp4"`
- Some browsers don't support all codecs

### iOS Safari quirks
- Must start camera from user gesture (click handler)
- `playsinline` attribute required on `<video>`
- Torch/zoom not supported
- May need `webkit-playsinline` for older versions

---

## Development

```bash
# Install dependencies
npm install

# Type check
npm run typecheck

# Run unit tests
npm test

# Run E2E tests
npm run test:e2e

# Build
npm run build

# Watch mode
npm run dev
```

---

## License

MIT