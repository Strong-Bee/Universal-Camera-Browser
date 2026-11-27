export async function getCameraPermissionState(): Promise<PermissionState | "unsupported"> {
  if (typeof navigator === "undefined" || !navigator.permissions?.query) {
    return "unsupported";
  }

  try {
    const result = await navigator.permissions.query({
      name: "camera" as PermissionName
    });
    return result.state;
  } catch {
    return "unsupported";
  }
}