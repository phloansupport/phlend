// Live quality scoring for the ID capture preview. Nothing is uploaded: frames are read in a small
// offscreen canvas only to tell the borrower whether the shot is clear, blurry, dark or shaky.

const WIDTH = 220;

const CLEAR = { code: "clear", label: "Clear", tone: "good", hint: "Hold still, we are capturing" };

export function createFrameAnalyzer() {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  let previous = null;

  return (video) => {
    if (!video || video.readyState < 2 || !video.videoWidth) {
      return { code: "wait", label: "Starting camera", tone: "muted", hint: "Allow camera access to continue" };
    }

    const width = WIDTH;
    const height = Math.round((video.videoHeight / video.videoWidth) * width) || width;
    canvas.width = width;
    canvas.height = height;
    context.drawImage(video, 0, 0, width, height);

    const { data } = context.getImageData(0, 0, width, height);
    const total = width * height;
    const gray = new Uint8ClampedArray(total);
    let sum = 0;
    let glare = 0;
    for (let i = 0, p = 0; p < total; i += 4, p += 1) {
      const luma = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
      gray[p] = luma;
      sum += luma;
      if (luma > 244) glare += 1;
    }
    const brightness = sum / total;
    const glareRatio = glare / total;

    let lapTotal = 0;
    let lapCount = 0;
    for (let y = 1; y < height - 1; y += 2) {
      for (let x = 1; x < width - 1; x += 2) {
        const i = y * width + x;
        const value = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - width] - gray[i + width];
        lapTotal += Math.abs(value);
        lapCount += 1;
      }
    }
    const sharpness = lapCount ? lapTotal / lapCount : 0;

    let motion = 0;
    if (previous && previous.length === total) {
      let diff = 0;
      for (let i = 0; i < total; i += 4) diff += Math.abs(gray[i] - previous[i]);
      motion = diff / (total / 4);
    }
    previous = gray;

    if (brightness < 58) {
      return { code: "dark", label: "Too dark", tone: "warn", hint: "Move to a brighter place" };
    }
    if (glareRatio > 0.09) {
      return { code: "glare", label: "Glare", tone: "warn", hint: "Tilt the card away from the light" };
    }
    if (brightness > 226) {
      return { code: "bright", label: "Too bright", tone: "warn", hint: "Avoid direct light on the card" };
    }
    if (sharpness < 9) {
      return { code: "blurry", label: "Blurry", tone: "warn", hint: "Hold the card flat and closer" };
    }
    if (sharpness < 15) {
      return { code: "soft", label: "Almost clear", tone: "warn", hint: "Steady the card inside the frame" };
    }
    if (motion > 11) {
      return { code: "shaky", label: "Hold steady", tone: "warn", hint: "Keep the card still for a moment" };
    }
    return CLEAR;
  };
}