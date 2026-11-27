import { UniversalCamera } from "../../src/index";

const camera = new UniversalCamera();
const video = document.querySelector<HTMLVideoElement>("#preview")!;
const result = document.querySelector<HTMLDivElement>("#result")!;

document.querySelector("#start")!.addEventListener("click", async () => {
  try {
    await camera.start({ facingMode: "environment", width: 1920, height: 1080 }, video);
  } catch (error) {
    console.error(error);
    alert(error instanceof Error ? error.message : "Camera failed.");
  }
});

document.querySelector("#capture")!.addEventListener("click", async () => {
  try {
    const blob = await camera.capture({ type: "image/jpeg", quality: 0.95 });
    const url = URL.createObjectURL(blob);
    const image = document.createElement("img");
    image.src = url;
    image.alt = "Captured photo";
    image.style.maxWidth = "100%";
    result.replaceChildren(image);
  } catch (error) {
    console.error(error);
  }
});

document.querySelector("#record")!.addEventListener("click", () => {
  camera.startRecording({ videoBitsPerSecond: 2_500_000 });
});

document.querySelector("#stop-recording")!.addEventListener("click", async () => {
  try {
    const blob = await camera.stopRecording();
    const url = URL.createObjectURL(blob);
    const recorded = document.createElement("video");
    recorded.src = url;
    recorded.controls = true;
    recorded.playsInline = true;
    recorded.style.maxWidth = "100%";
    result.append(recorded);
  } catch (error) {
    console.error(error);
  }
});

document.querySelector("#stop")!.addEventListener("click", () => camera.destroy());