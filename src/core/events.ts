import type { CameraEvent, CameraEventListener, CameraEventMap } from "../types";

export class CameraEvents {
  private listeners = new Map<CameraEvent, Set<(payload: never) => void>>();

  on<K extends CameraEvent>(event: K, listener: CameraEventListener<K>): () => void {
    const bucket = this.listeners.get(event) ?? new Set();
    bucket.add(listener as (payload: never) => void);
    this.listeners.set(event, bucket);
    return () => this.off(event, listener);
  }

  off<K extends CameraEvent>(event: K, listener: CameraEventListener<K>): void {
    this.listeners.get(event)?.delete(listener as (payload: never) => void);
  }

  emit<K extends CameraEvent>(event: K, payload: CameraEventMap[K]): void {
    this.listeners.get(event)?.forEach((listener) => listener(payload as never));
  }

  clear(): void {
    this.listeners.clear();
  }
}