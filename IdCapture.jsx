import { useEffect, useRef, useState } from "react";
import { Camera, ChevronLeft, ImageUp, Loader2, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { createFrameAnalyzer } from "@/lib/id-scan";
import { grabFrame, openCamera, stopStream, uploadCapture } from "@/lib/kyc-media";
import { idTypeLabel } from "@/lib/kyc";

const TONE = {
  good: "bg-[#E6F7EE] text-[#0E8A4F]",
  warn: "bg-[#FFF6E5] text-[#B26B00]",
  muted: "bg-white/90 text-[#5B6472]",
  error: "bg-[#FDECEA] text-[#C43B33]",
};

const DOT = { good: "bg-[#0E8A4F]", warn: "bg-[#F5A623]", muted: "bg-[#B3BAC3]", error: "bg-[#E0574D]" };

const fileToDataUrl = (file, maxWidth = 1600) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const scale = Math.min(1, maxWidth / image.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.9));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });

export default function IdCapture({ side, idType, onCapture, onBack }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const analyzerRef = useRef(null);
  const stableRef = useRef(0);
  const busyRef = useRef(false);
  const fileRef = useRef(null);

  const [status, setStatus] = useState({
    code: "wait",
    label: "Starting camera",
    tone: "muted",
    hint: "Allow camera access to continue",
  });
  const [attempt, setAttempt] = useState(0);
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const cameraFailed = status.code === "error";

  const capture = () => {
    const dataUrl = grabFrame(videoRef.current);
    if (!dataUrl) return;
    stopStream(streamRef.current);
    streamRef.current = null;
    setPreview(dataUrl);
  };

  useEffect(() => {
    if (preview) return undefined;
    let cancelled = false;
    let timer = null;
    analyzerRef.current = createFrameAnalyzer();
    stableRef.current = 0;
    busyRef.current = false;

    (async () => {
      const stream = await openCamera("environment");
      if (cancelled) {
        stopStream(stream);
        return;
      }
      if (!stream) {
        setStatus({ code: "error", label: "Camera unavailable", tone: "error", hint: "Upload a photo of your ID instead" });
        return;
      }
      streamRef.current = stream;
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play().catch(() => {});
      }
      timer = setInterval(() => {
        const result = analyzerRef.current?.(videoRef.current);
        if (!result) return;
        setStatus(result);
        if (result.code === "clear") {
          stableRef.current += 1;
          if (stableRef.current >= 3 && !busyRef.current) {
            busyRef.current = true;
            capture();
          }
        } else {
          stableRef.current = 0;
        }
      }, 400);
    })();

    return () => {
      cancelled = true;
      if (timer) clearInterval(timer);
      stopStream(streamRef.current);
      streamRef.current = null;
    };
  }, [attempt, preview]);

  const confirm = async () => {
    setSaving(true);
    setError("");
    try {
      const uri = await uploadCapture(preview, `${idType}-${side}`);
      onCapture(uri, preview);
    } catch {
      setError("We could not save this photo. Please try again.");
      setSaving(false);
    }
  };

  const retake = () => {
    setPreview("");
    setError("");
    setStatus({ code: "wait", label: "Starting camera", tone: "muted", hint: "" });
    setAttempt((count) => count + 1);
  };

  const upload = async (file) => {
    if (!file) return;
    setError("");
    try {
      stopStream(streamRef.current);
      streamRef.current = null;
      setPreview(await fileToDataUrl(file));
    } catch {
      setError("We could not read that photo. Try another one.");
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 px-1">
        <button
          type="button"
          onClick={onBack}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#5B6472] shadow-[0_2px_8px_rgba(15,23,42,0.08)]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div>
          <p className="text-[12px] font-semibold text-[#0F172A]">Scan the {side} of your ID</p>
          <p className="text-[11px] text-[#8A9099]">{idTypeLabel(idType)}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[28px] bg-white p-3 shadow-[0_10px_30px_rgba(0,60,140,0.10)]">
        <div className="relative aspect-[1.58] w-full overflow-hidden rounded-[20px] bg-[#0B1B2B]">
          {preview ? (
            <img src={preview} alt={`${side} of your ID`} className="h-full w-full object-cover" />
          ) : (
            <>
              <video ref={videoRef} playsInline muted autoPlay className="h-full w-full object-cover" />

              <div className="pointer-events-none absolute inset-0">
                <div className="absolute inset-x-5 inset-y-6 rounded-2xl border border-white/20 shadow-[0_0_0_9999px_rgba(8,20,33,0.45)]">
                  <span className="absolute -left-[2px] -top-[2px] h-9 w-9 rounded-tl-2xl border-l-[3px] border-t-[3px] border-[#4FA9FF]" />
                  <span className="absolute -right-[2px] -top-[2px] h-9 w-9 rounded-tr-2xl border-r-[3px] border-t-[3px] border-[#4FA9FF]" />
                  <span className="absolute -bottom-[2px] -left-[2px] h-9 w-9 rounded-bl-2xl border-b-[3px] border-l-[3px] border-[#4FA9FF]" />
                  <span className="absolute -bottom-[2px] -right-[2px] h-9 w-9 rounded-br-2xl border-b-[3px] border-r-[3px] border-[#4FA9FF]" />
                  {!cameraFailed ? (
                    <motion.span
                      className="absolute inset-x-4 h-[2px] rounded-full bg-[#4FA9FF]/80 shadow-[0_0_14px_rgba(79,169,255,0.9)]"
                      initial={{ top: "14%" }}
                      animate={{ top: ["14%", "86%", "14%"] }}
                      transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                    />
                  ) : null}
                </div>
              </div>

              <span
                className={`absolute left-4 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold ${
                  TONE[status.tone] ?? TONE.muted
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${DOT[status.tone] ?? DOT.muted}`} />
                {status.label}
              </span>

              <p className="absolute inset-x-0 bottom-3 text-center text-[10.5px] font-medium text-white/85">
                {cameraFailed ? "No camera? Upload a photo from your phone" : `Place the ${side} of your ID inside the frame`}
              </p>
            </>
          )}
        </div>

        {preview ? (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={retake}
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white py-3 text-[12.5px] font-semibold text-[#5B6472] disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" /> Retake
            </button>
            <button
              type="button"
              onClick={confirm}
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#007DFE] py-3 text-[12.5px] font-semibold text-white shadow-[0_8px_18px_rgba(0,125,254,0.28)] disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {saving ? "Saving" : "Use this photo"}
            </button>
          </div>
        ) : (
          <div className="mt-3 space-y-2">
            {!cameraFailed ? (
              <button
                type="button"
                onClick={capture}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#007DFE] py-3 text-[12.5px] font-semibold text-white shadow-[0_8px_18px_rgba(0,125,254,0.28)]"
              >
                <Camera className="h-4 w-4" /> Capture now
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full py-3 text-[12.5px] font-semibold ${
                cameraFailed
                  ? "bg-[#007DFE] text-white shadow-[0_8px_18px_rgba(0,125,254,0.28)]"
                  : "border border-[#E2E8F0] bg-white text-[#5B6472]"
              }`}
            >
              <ImageUp className="h-4 w-4" /> Upload a photo instead
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                upload(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
          </div>
        )}

        <p className="mt-2 px-1 text-center text-[10.5px] leading-relaxed text-[#8A9099]">
          {preview
            ? "Check that the photo is sharp and all four corners are visible."
            : status.hint || "We capture automatically once the shot is clear."}
        </p>
        {error ? <p className="mt-2 rounded-xl bg-[#FDECEA] px-3 py-2 text-[11px] text-[#C43B33]">{error}</p> : null}
      </div>
    </div>
  );
}