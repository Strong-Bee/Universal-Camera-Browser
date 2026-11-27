import type { VideoOptions } from "../types";

export class VideoRecorder {
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];

  start(stream: MediaStream, options: VideoOptions = {}): void {
    if (typeof MediaRecorder === "undefined") throw new Error("MediaRecorder is unsupported.");
    if (this.recorder && this.recorder.state !== "inactive") {
      throw new Error("Recording is already active.");
    }

    const supported = options.mimeType && MediaRecorder.isTypeSupported(options.mimeType)
      ? options.mimeType
      : [
          "video/webm;codecs=vp9",
          "video/webm;codecs=vp8",
          "video/webm",
          "video/mp4"
        ].find((type) => MediaRecorder.isTypeSupported(type));

    if (!supported) throw new Error("No supported recording MIME type found.");

    this.chunks = [];
    this.recorder = new MediaRecorder(stream, {
      mimeType: supported,
      ...(options.videoBitsPerSecond ? { videoBitsPerSecond: options.videoBitsPerSecond } : {}),
      ...(options.audioBitsPerSecond ? { audioBitsPerSecond: options.audioBitsPerSecond } : {})
    });

    this.recorder.ondataavailable = (event) => {
      if (event.data.size > 0) this.chunks.push(event.data);
    };
    this.recorder.start();
  }

  pause(): void {
    if (this.recorder?.state === "recording") this.recorder.pause();
  }

  resume(): void {
    if (this.recorder?.state === "paused") this.recorder.resume();
  }

  stop(): Promise<Blob> {
    const recorder = this.recorder;
    if (!recorder || recorder.state === "inactive") {
      return Promise.reject(new Error("No active recording."));
    }

    return new Promise((resolve, reject) => {
      recorder.onerror = (event) => reject(event);
      recorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: recorder.mimeType });
        this.chunks = [];
        this.recorder = null;
        resolve(blob);
      };
      recorder.stop();
    });
  }

  getState(): RecordingState | "inactive" {
    return this.recorder?.state ?? "inactive";
  }
}