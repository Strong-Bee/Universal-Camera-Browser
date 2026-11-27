export type CameraFacingMode = "user" | "environment" | "left" | "right";

export interface CameraOptions {
  deviceId?: string;
  facingMode?: CameraFacingMode;
  width?: number;
  height?: number;
  frameRate?: number;
  audio?: boolean;
}

export interface PhotoOptions {
  quality?: number;
  type?: "image/jpeg" | "image/png" | "image/webp";
  width?: number;
  height?: number;
  mirror?: boolean;
}

export interface VideoOptions {
  mimeType?: string;
  videoBitsPerSecond?: number;
  audioBitsPerSecond?: number;
}

export interface CameraDevice {
  deviceId: string;
  label: string;
  kind: MediaDeviceKind;
}

export interface CameraState {
  active: boolean;
  recording: boolean;
  deviceId?: string;
  facingMode?: string;
  width?: number;
  height?: number;
  frameRate?: number;
}

export type CameraEvent =
  | "started"
  | "stopped"
  | "devicechanged"
  | "recordingstarted"
  | "recordingstopped"
  | "error";

export interface CameraEventMap {
  started: MediaStream;
  stopped: undefined;
  devicechanged: MediaDeviceInfo[];
  recordingstarted: undefined;
  recordingstopped: Blob;
  error: Error;
}

export type CameraEventListener<K extends CameraEvent> =
  (payload: CameraEventMap[K]) => void;
