import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { CameraOff, ImageUp, RefreshCw, ScanLine, ShieldCheck } from "lucide-react";
import { decodePixels, decodeQrFile } from "@/lib/qr-payload";

const FRAME_WIDTH = 520;

const RAILS = ["GCash", "Maya", "InstaPay", "PESONet", "Banks"];

export default function QrScanner({ onResult, notice }) {
  const videoRef = useRef(null);
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  const [state, setState] = useState("starting");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let stream = null;
    let timer = null;
    let stopped = false;
    const canvas = document.createElement("canvas");

    const readFrame = () => {
      const video = videoRef.current;
      if (stopped || !video || video.readyState < 2 || !video.videoWidth) return;
      const height = Math.round((video.videoHeight / video.videoWidth) * FRAME_WIDTH) || FRAME_WIDTH;
      canvas.width = FRAME_WIDTH;
      canvas.height = height;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(video, 0, 0, FRAME_WIDTH, height);
      const value = decodePixels(context.getImageData(0, 0, FRAME_WIDTH, height));
      if (!value) return;
      stopped = true;
      if (timer) clearInterval(timer);
      timer = null;
      onResultRef.current(value);
    };

    async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setState("unavailable");
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } },
          audio: false,
        });
        if (stopped) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => {});
        }
        setState("scanning");
        timer = setInterval(readFrame, 240);
      } catch {
        setState("unavailable");
      }
    }

    start();

    return () => {
      stopped = true;
      if (timer) clearInterval(timer);
      if (stream) stream.getTracks().forEach((track) => track.stop());
    };
  }, [attempt]);

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const value = await decodeQrFile(file);
    if (value) onResult(value);
    else setState((current) => (current === "scanning" ? current : "unavailable"));
  };

  const scanning = state === "scanning";

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-[30px] bg-white shadow-[0_16px_40px_rgba(0,60,140,0.14)]">
        <div className="flex items-center justify-between px-4 pb-2 pt-4">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF3FF] text-[#007DFE]">
              <ScanLine className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[12.5px] font-semibold text-[#0F172A]">Scan to pay</p>
              <p className="text-[10.5px] text-[#8A9099]">Point at any QR Ph code</p>
            </div>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
              scanning ? "bg-[#E6F7EE] text-[#0E8A4F]" : "bg-[#F4F7FB] text-[#8A9099]"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${scanning ? "animate-pulse bg-[#0E8A4F]" : "bg-[#B3BAC3]"}`} />
            {scanning ? "Scanning" : "Camera off"}
          </span>
        </div>

        <div className="px-3.5 pb-3.5">
          <div className="relative aspect-square w-full overflow-hidden rounded-[24px] bg-gradient-to-b from-[#0C1E33] to-[#123A63]">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className={`h-full w-full object-cover transition-opacity duration-500 ${
                scanning ? "opacity-100" : "opacity-0"
              }`}
            />

            {!scanning ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-8 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-white ring-1 ring-white/20">
                  <CameraOff className="h-7 w-7" />
                </span>
                <p className="text-[13px] font-semibold text-white">
                  {state === "starting" ? "Starting camera…" : "Camera unavailable"}
                </p>
                <p className="text-[11px] leading-relaxed text-white/60">
                  Allow camera access, or upload a QR image from your gallery.
                </p>
              </div>
            ) : null}

            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="relative h-[66%] w-[66%]">
                <span className="absolute inset-0 rounded-[26px] shadow-[0_0_0_9999px_rgba(6,16,28,0.45)]" />
                <span className="absolute left-0 top-0 h-12 w-12 rounded-tl-[22px] border-l-[4px] border-t-[4px] border-[#4FA9FF]" />
                <span className="absolute right-0 top-0 h-12 w-12 rounded-tr-[22px] border-r-[4px] border-t-[4px] border-[#4FA9FF]" />
                <span className="absolute bottom-0 left-0 h-12 w-12 rounded-bl-[22px] border-b-[4px] border-l-[4px] border-[#4FA9FF]" />
                <span className="absolute bottom-0 right-0 h-12 w-12 rounded-br-[22px] border-b-[4px] border-r-[4px] border-[#4FA9FF]" />
                {scanning ? (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-x-3 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#7CC4FF] to-transparent shadow-[0_0_18px_rgba(79,169,255,0.9)]"
                    animate={{ top: ["8%", "90%", "8%"] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                  />
                ) : null}
              </div>
            </div>

            <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-[11px] font-medium text-white/70">
              Align the QR inside the frame
            </p>
          </div>

          {notice ? (
            <p className="mt-3 rounded-xl bg-[#FFF6E5] px-3 py-2 text-[11px] leading-relaxed text-[#B26B00]">{notice}</p>
          ) : null}

          <div className="mt-3 grid grid-cols-2 gap-2">
            <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[#007DFE] py-3 text-[12.5px] font-semibold text-white shadow-[0_8px_18px_rgba(0,125,254,0.28)]">
              <ImageUp className="h-4 w-4" /> Upload QR
              <input type="file" accept="image/*" className="hidden" onChange={onFile} />
            </label>
            <button
              type="button"
              onClick={() => {
                setState("starting");
                setAttempt((count) => count + 1);
              }}
              className="flex items-center justify-center gap-1.5 rounded-full border border-[#007DFE]/30 bg-[#F5F9FF] py-3 text-[12.5px] font-semibold text-[#007DFE]"
            >
              <RefreshCw className="h-4 w-4" /> Retry camera
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#007DFE]" />
          <p className="text-[11.5px] font-semibold text-[#0F172A]">Works with any QR Ph code</p>
        </div>
        <p className="mt-1 text-[11px] leading-relaxed text-[#8A9099]">
          You always confirm the amount before anything is sent.
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {RAILS.map((rail) => (
            <span key={rail} className="rounded-full bg-[#F4F7FB] px-2.5 py-1 text-[10px] font-semibold text-[#5B6472]">
              {rail}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}