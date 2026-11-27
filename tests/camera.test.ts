import { describe, it, expect, vi } from "vitest";
import { CameraEngine } from "../src/core/camera";

describe("CameraEngine", () => {
  it("rejects when MediaDevices API is unavailable", async () => {
    const engine = new CameraEngine();
    const original = Object.getOwnPropertyDescriptor(navigator, "mediaDevices");

    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: undefined
    });

    await expect(engine.start()).rejects.toThrow("Camera API is unavailable");

    if (original) Object.defineProperty(navigator, "mediaDevices", original);
    else Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: undefined });
  });

  it("stops all tracks and clears the stream", () => {
    const engine = new CameraEngine();
    const track = { stop: vi.fn(), readyState: "live", getSettings: () => ({}) };
    const stream = {
      getTracks: () => [track],
      getVideoTracks: () => [track]
    } as unknown as MediaStream;

    Object.defineProperty(engine, "stream", { value: stream, writable: true });
    engine.stop();

    expect(track.stop).toHaveBeenCalledOnce();
    expect(engine.getStream()).toBeNull();
  });
});