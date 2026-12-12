// Runs entirely in the browser: the face models ship with the app and no frame ever leaves the device.
const SCRIPT_URL = "/vendor/face-api.min.js";
const MODEL_URL = "/models";

let scriptPromise = null;
let livenessPromise = null;
let recognitionPromise = null;

function loadScript() {
  if (typeof window === "undefined") return Promise.reject(new Error("Camera is not available here."));
  if (window.faceapi) return Promise.resolve(window.faceapi);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const el = document.createElement("script");
      el.src = SCRIPT_URL;
      el.async = true;
      el.onload = () => (window.faceapi ? resolve(window.faceapi) : reject(new Error("Face engine failed to start.")));
      el.onerror = () => {
        scriptPromise = null;
        reject(new Error("Face engine failed to start."));
      };
      document.body.appendChild(el);
    });
  }
  return scriptPromise;
}

/** Tiny face detector + 68-point landmarks: enough for the liveness challenge. */
export function loadLivenessModels() {
  if (!livenessPromise) {
    livenessPromise = loadScript()
      .then(async (faceapi) => {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        ]);
        return faceapi;
      })
      .catch((error) => {
        livenessPromise = null;
        throw error;
      });
  }
  return livenessPromise;
}

/** Adds the face recognition net, used to compare the ID portrait with the liveness selfie. */
export function loadRecognitionModel() {
  if (!recognitionPromise) {
    recognitionPromise = loadLivenessModels()
      .then(async (faceapi) => {
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
        return faceapi;
      })
      .catch((error) => {
        recognitionPromise = null;
        throw error;
      });
  }
  return recognitionPromise;
}

export function euclidean(a, b) {
  if (!a || !b || a.length !== b.length) return 1;
  let sum = 0;
  for (let i = 0; i < a.length; i += 1) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
}

/** Confidence shown to the borrower: distance 0 = 100%, distance 0.5 = 50% (the match threshold). */
export const matchScore = (distance) => Math.round(Math.max(0, Math.min(1, 1 - distance)) * 100);