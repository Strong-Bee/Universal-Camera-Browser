import type { CameraOptions, CameraState } from "../types";
import { normalizeCameraError } from "../errors/camera-error";
import { CameraEvents } from "./events";

export class CameraEngine {
  private stream: MediaStream | null = null;
  private video: HTMLVideoElement | null = null;
  readonly events = new CameraEvents();

  async start(options: CameraOptions = {}, video?: HTMLVideoElement): Promise<MediaStream> {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      throw new Error("Camera API is unavailable. Use HTTPS or localhost in a supported browser.");
    }

    this.stop();

    const videoConstraints: MediaTrackConstraints = {
      ...(options.deviceId ? { deviceId: { exact: options.deviceId } } : {}),
      ...(options.facingMode ? { facingMode: options.facingMode } : {}),
      ...(options.width ? { width: { ideal: options.width } } : {}),
      ...(options.height ? { height: { ideal: options.height } } : {}),
      ...(options.frameRate ? { frameRate: { ideal: options.frameRate } } : {})
    };

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: options.audio ?? false,
        video: videoConstraints
      });

      this.stream = stream;
      this.video = video ?? null;

      if (this.video) {
        this.video.srcObject = stream;
        this.video.muted = true;
        this.video.playsInline = true;
        await this.video.play();
      }

      this.events.emit("started", stream);
      return stream;
    } catch (error) {
      this.stream?.getTracks().forEach((track) => track.stop());
      this.stream = null;
      this.video = null;
      const normalized = normalizeCameraError(error);
      this.events.emit("error", normalized);
      throw normalized;
    }
  }

  stop(): void {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }

    if (this.video) {
      this.video.pause();
      this.video.srcObject = null;
      this.video = null;
    }

    this.events.emit("stopped", undefined);
  }

  getStream(): MediaStream | null {
    return this.stream;
  }

  getVideo(): HTMLVideoElement | null {
    return this.video;
  }

  getState(): CameraState {
    const track = this.stream?.getVideoTracks()[0];
    const settings = track?.getSettings();

    return {
      active: track?.readyState === "live",
      recording: false,
      deviceId: settings?.deviceId,
      facingMode: settings?.facingMode,
      width: settings?.width,
      height: settings?.height,
      frameRate: settings?.frameRate
    };
  }

  switchCamera(facingMode: "user" | "environment", video?: HTMLVideoElement): Promise<MediaStream> {
    return this.start({ facingMode }, video);
  }

  getCapabilities(): MediaTrackCapabilities | null {
    const track = this.stream?.getVideoTracks()[0];
    return track && "getCapabilities" in track ? track.getCapabilities() : null;
  }

  getSettings(): MediaTrackSettings | null {
    return this.stream?.getVideoTracks()[0]?.getSettings() ?? null;
  }
}