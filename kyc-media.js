import { base44 } from "@/api/base44Client";

/** Uploads a captured camera frame (data URL) to private storage and returns its file_uri. */
export async function uploadCapture(dataUrl, name) {
  const blob = await (await fetch(dataUrl)).blob();
  const file = new File([blob], `${name}.jpg`, { type: "image/jpeg" });
  const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
  return file_uri;
}

/** Grabs the current video frame as a JPEG data URL, capped at `maxWidth` pixels wide. */
export function grabFrame(video, maxWidth = 1280) {
  if (!video || video.readyState < 2 || !video.videoWidth) return "";
  const width = Math.min(video.videoWidth, maxWidth);
  const height = Math.round((video.videoHeight / video.videoWidth) * width);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.getContext("2d").drawImage(video, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.92);
}

/** Starts a camera stream and returns it, or null when the camera is unavailable. */
export async function openCamera(facingMode) {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) return null;
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: facingMode }, width: { ideal: 1280 } },
      audio: false,
    });
  } catch {
    return null;
  }
}

export function stopStream(stream) {
  if (stream) stream.getTracks().forEach((track) => track.stop());
}