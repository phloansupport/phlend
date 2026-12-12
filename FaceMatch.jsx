import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, RefreshCw, ScanFace, TriangleAlert } from "lucide-react";
import { euclidean, loadRecognitionModel, matchScore } from "@/lib/face-engine";

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });

export default function FaceMatch({ selfieDataUrl, idDataUrl, onResult, onRetakeSelfie, onRetakeId, onContinue }) {
  const [result, setResult] = useState({ status: "working" });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const faceapi = await loadRecognitionModel();
        const options = new faceapi.TinyFaceDetectorOptions({ inputSize: 512, scoreThreshold: 0.4 });
        const [selfie, idCard] = await Promise.all([loadImage(selfieDataUrl), loadImage(idDataUrl)]);

        const selfieFace = await faceapi.detectSingleFace(selfie, options).withFaceLandmarks().withFaceDescriptor();
        const idFace = await faceapi.detectSingleFace(idCard, options).withFaceLandmarks().withFaceDescriptor();
        if (cancelled) return;

        if (!selfieFace || !idFace) {
          setResult({ status: "no-face", missingSelfie: !selfieFace });
          onResult({ score: 0, matched: false });
          return;
        }

        const distance = euclidean(selfieFace.descriptor, idFace.descriptor);
        const score = matchScore(distance);
        const matched = distance <= 0.5;
        setResult({ status: matched ? "match" : "mismatch", score });
        onResult({ score, matched });
      } catch {
        if (!cancelled) setResult({ status: "error" });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selfieDataUrl, idDataUrl]);

  if (result.status === "working") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-[26px] bg-white px-6 py-12 shadow-[0_10px_30px_rgba(0,60,140,0.10)]">
        <Loader2 className="h-8 w-8 animate-spin text-[#007DFE]" />
        <p className="text-[13px] font-semibold text-[#0F172A]">Matching your selfie to your ID</p>
        <p className="text-center text-[11px] leading-relaxed text-[#8A9099]">
          Comparing faces on this device. This takes a few seconds.
        </p>
      </div>
    );
  }

  const matched = result.status === "match";
  const tone = matched ? "#0E8A4F" : "#C43B33";

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-[26px] bg-white shadow-[0_10px_30px_rgba(0,60,140,0.10)]">
        <div className="flex flex-col items-center gap-3 px-6 pb-5 pt-7">
          <div className="relative">
            <img
              src={selfieDataUrl}
              alt="Your liveness selfie"
              className="h-28 w-28 rounded-full object-cover ring-4 ring-[#EAF3FF]"
            />
            <span
              className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full text-white ring-4 ring-white"
              style={{ backgroundColor: tone }}
            >
              {matched ? <CheckCircle2 className="h-5 w-5" /> : <TriangleAlert className="h-5 w-5" />}
            </span>
          </div>

          <div className="text-center">
            <p className="text-[14px] font-semibold text-[#0F172A]">
              {matched ? "Identity verified" : result.status === "no-face" ? "Face not readable" : "Faces don't match"}
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#8A9099]">
              {matched
                ? "Your selfie matches the photo on your ID."
                : result.status === "no-face"
                  ? result.missingSelfie
                    ? "We could not find your face in the selfie. Retake it in a brighter place."
                    : "We could not find a face on your ID photo. Retake the front of your ID."
                  : "The selfie does not look like the photo on your ID. Retake it with your face clearly lit."}
            </p>
          </div>

          {matched || result.status === "mismatch" ? (
            <div className="w-full max-w-[240px]">
              <div className="flex items-center justify-between text-[10.5px] font-semibold text-[#8A9099]">
                <span>Match score</span>
                <span style={{ color: tone }}>{result.score}%</span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EEF2F6]">
                <div className="h-full rounded-full transition-all" style={{ width: `${result.score}%`, backgroundColor: tone }} />
              </div>
            </div>
          ) : null}
        </div>

        <div className="border-t border-[#EEF2F6] px-4 py-3">
          {matched ? (
            <button
              type="button"
              onClick={onContinue}
              className="w-full rounded-full bg-[#007DFE] py-3 text-[13px] font-semibold text-white shadow-[0_8px_18px_rgba(0,125,254,0.28)]"
            >
              Continue
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onRetakeSelfie}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#007DFE] py-3 text-[12px] font-semibold text-white"
              >
                <RefreshCw className="h-4 w-4" /> Retake selfie
              </button>
              <button
                type="button"
                onClick={onRetakeId}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white py-3 text-[12px] font-semibold text-[#5B6472]"
              >
                <ScanFace className="h-4 w-4" /> Retake ID
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}