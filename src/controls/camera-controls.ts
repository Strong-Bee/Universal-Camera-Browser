export class CameraControls {
  constructor(private readonly stream: MediaStream) {}

  private getTrack(): MediaStreamTrack {
    const track = this.stream.getVideoTracks()[0];
    if (!track) throw new Error("No active video track.");
    return track;
  }

  getCapabilities(): MediaTrackCapabilities {
    const track = this.getTrack();
    if (!("getCapabilities" in track)) throw new Error("Track capabilities are unsupported.");
    return track.getCapabilities();
  }

  getSettings(): MediaTrackSettings {
    return this.getTrack().getSettings();
  }

  async apply(settings: MediaTrackConstraintSet): Promise<void> {
    await this.getTrack().applyConstraints({ advanced: [settings] });
  }

  async setZoom(value: number): Promise<void> {
    const capabilities = this.getCapabilities() as MediaTrackCapabilities & {
      zoom?: { min: number; max: number };
    };
    const zoom = capabilities.zoom;
    if (!zoom) throw new Error("Zoom is unsupported by this browser/device.");
    if (value < zoom.min || value > zoom.max) {
      throw new RangeError(`Zoom must be between ${zoom.min} and ${zoom.max}.`);
    }
    await this.apply({ zoom: value } as MediaTrackConstraintSet);
  }

  async setTorch(enabled: boolean): Promise<void> {
    const capabilities = this.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
    if (typeof capabilities.torch !== "boolean") {
      throw new Error("Torch is unsupported by this browser/device.");
    }
    await this.apply({ torch: enabled } as MediaTrackConstraintSet);
  }
}