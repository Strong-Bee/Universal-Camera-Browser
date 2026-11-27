import { CameraEngine } from "./core/camera";
import { getCameraDevices } from "./core/devices";
import { getCameraPermissionState } from "./core/permissions";
import { PhotoCapture } from "./capture/photo";
import { VideoRecorder } from "./capture/video";
import { CameraControls } from "./controls/camera-controls";
import { ImageProcessor } from "./processing/image-processor";
import type { CameraOptions, PhotoOptions, VideoOptions, CameraEvent, CameraEventListener, CameraEventMap } from "./types";

export class UniversalCamera {
  private readonly camera = new CameraEngine();
  private readonly photo = new PhotoCapture();
  private readonly recorder = new VideoRecorder();
  private readonly processor = new ImageProcessor();

  start(options: CameraOptions = {}, video?: HTMLVideoElement): Promise<MediaStream> {
    return this.camera.start(options, video);
  }

  stop(): void {
    this.camera.stop();
  }

  getStream(): MediaStream | null {
    return this.camera.getStream();
  }

  getState() {
    return { ...this.camera.getState(), recording: this.recorder.getState() !== "inactive" };
  }

  getDevices() {
    return getCameraDevices();
  }

  getPermissionState() {
    return getCameraPermissionState();
  }

  switchCamera(facingMode: "user" | "environment", video?: HTMLVideoElement) {
    return this.camera.switchCamera(facingMode, video);
  }

  capture(options: PhotoOptions = {}): Promise<Blob> {
    const video = this.camera.getVideo();
    if (!video) return Promise.reject(new Error("No video preview attached."));
    return this.photo.capture(video, options);
  }

  startRecording(options: VideoOptions = {}): void {
    const stream = this.camera.getStream();
    if (!stream) throw new Error("Camera is not active.");
    this.recorder.start(stream, options);
  }

  pauseRecording(): void { this.recorder.pause(); }
  resumeRecording(): void { this.recorder.resume(); }
  stopRecording(): Promise<Blob> { return this.recorder.stop(); }
  getRecordingState() { return this.recorder.getState(); }

  getControls(): CameraControls {
    const stream = this.camera.getStream();
    if (!stream) throw new Error("Camera is not active.");
    return new CameraControls(stream);
  }

  resizeImage(source: Blob, width: number, height: number) {
    return this.processor.resize(source, width, height);
  }

  on<K extends CameraEvent>(event: K, listener: CameraEventListener<K>): () => void {
    return this.camera.events.on(event, listener);
  }

  off<K extends CameraEvent>(event: K, listener: CameraEventListener<K>): void {
    this.camera.events.off(event, listener);
  }

  destroy(): void {
    if (this.recorder.getState() !== "inactive") {
      throw new Error("Stop and await the active recording before destroying the camera.");
    }
    this.camera.stop();
    this.camera.events.clear();
  }
}

export { CameraError } from "./errors/camera-error";
export { CameraEngine } from "./core/camera";
export { CameraControls } from "./controls/camera-controls";
export { PhotoCapture } from "./capture/photo";
export { VideoRecorder } from "./capture/video";
export { ImageProcessor } from "./processing/image-processor";
export { getCameraDevices } from "./core/devices";
export { getCameraPermissionState } from "./core/permissions";
export type * from "./types";