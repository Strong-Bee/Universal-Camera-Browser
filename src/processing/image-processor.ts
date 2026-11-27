export class ImageProcessor {
  async resize(
    source: Blob,
    width: number,
    height: number,
    type = "image/jpeg",
    quality = 0.9
  ): Promise<Blob> {
    if (width <= 0 || height <= 0) throw new RangeError("Dimensions must be positive.");
    const bitmap = await createImageBitmap(source);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas context unavailable.");
      context.drawImage(bitmap, 0, 0, width, height);
      return this.toBlob(canvas, type, quality);
    } finally {
      bitmap.close();
    }
  }

  async crop(source: Blob, x: number, y: number, width: number, height: number): Promise<Blob> {
    const bitmap = await createImageBitmap(source);
    try {
      if (x < 0 || y < 0 || width <= 0 || height <= 0 ||
          x + width > bitmap.width || y + height > bitmap.height) {
        throw new RangeError("Crop area is outside the image.");
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas context unavailable.");
      context.drawImage(bitmap, x, y, width, height, 0, 0, width, height);
      return this.toBlob(canvas, "image/jpeg", 0.92);
    } finally {
      bitmap.close();
    }
  }

  private toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Image encoding failed.")), type, quality);
    });
  }
}