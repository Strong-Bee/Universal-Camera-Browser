import type { PhotoOptions } from "../types";

export class PhotoCapture {
  async capture(video: HTMLVideoElement, options: PhotoOptions = {}): Promise<Blob> {
    if (!video.videoWidth || !video.videoHeight) {
      throw new Error("Video is not ready. Wait until metadata and frames are available.");
    }

    const width = options.width ?? video.videoWidth;
    const height = options.height ?? video.videoHeight;
    if (width <= 0 || height <= 0) throw new RangeError("Photo dimensions must be positive.");

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D context is unavailable.");

    if (options.mirror) {
      context.translate(width, 0);
      context.scale(-1, 1);
    }
    context.drawImage(video, 0, 0, width, height);

    const type = options.type ?? "image/jpeg";
    const quality = options.quality ?? 0.92;
    if (quality < 0 || quality > 1) throw new RangeError("Quality must be between 0 and 1.");

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Photo encoding failed."));
      }, type, quality);
    });
  }
}