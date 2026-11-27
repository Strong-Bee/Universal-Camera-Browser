export class CameraError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly originalError?: unknown
  ) {
    super(message);
    this.name = "CameraError";
  }
}

export function normalizeCameraError(error: unknown): CameraError {
  const name = error instanceof Error ? error.name : "UnknownError";
  const messages: Record<string, string> = {
    NotAllowedError: "Camera permission denied.",
    NotFoundError: "No camera device found.",
    NotReadableError: "Camera is unavailable or already in use.",
    OverconstrainedError: "Requested camera settings are unsupported.",
    SecurityError: "Camera access requires a secure context.",
    AbortError: "Camera operation was interrupted."
  };

  return new CameraError(
    messages[name] ?? "An unknown camera error occurred.",
    name,
    error
  );
}