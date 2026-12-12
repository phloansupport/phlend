import { useEffect, useRef, useState } from "react";
import { Plus, Upload } from "lucide-react";
import { decodePixels, decodeQrFile } from "@/lib/qr-payload";

const FRAME_WIDTH = 520;

function Frame({ children }) {
  return (
    <span className="relative flex h-12 w-12 items-center justify-center transition-opacity group-hover:opacity-80">
      <span className="absolute left-0 top-0 h-3.5 w-3.5 border-l border-t border-white" />
      <span className="absolute right-0 top-0 h-3.5 w-3.5 border-r border-t border-white" />
      <span className="absolute bottom-0 left-0 h-3.5 w-3.5 border-b border-l border-white" />
      <span className="absolute bottom-0 right-0 h-3.5 w-3.5 border-b border-r border-white" />
      {children}
    </span>
  );
}

export default function QrScanScreen({ onResult, onGenerate, notice }) {
  const videoRef = useRef(null);
  const onResultRef = useRef(onResult);
  onResultRef.current = onResult;

  const [cameraState, setCameraState] = useState("starting");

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
        setCameraState("unavailable");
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
        setCameraState("scanning");
        timer = setInterval(readFrame, 240);
      } catch {
        setCameraState("unavailable");
      }
    }

    start();

    return () => {
      stopped = true;
      if (timer) clearInterval(timer);
      if (stream) stream.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const onFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const value = await decodeQrFile(file);
    if (value) onResult(value);
  };

  return (
    <div className="relative overflow-hidden">
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="absolute inset-0 h-full w-full object-cover"
      />

      <div className="relative">
        <div className="relative aspect-square w-full">
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="relative h-[58%] w-[58%]">
              <span className="absolute left-0 top-0 h-11 w-11 border-l-[6px] border-t-[6px] border-[#1873E8]" />
              <span className="absolute right-0 top-0 h-11 w-11 border-r-[6px] border-t-[6px] border-[#1873E8]" />
              <span className="absolute bottom-0 left-0 h-11 w-11 border-b-[6px] border-l-[6px] border-[#1873E8]" />
              <span className="absolute bottom-0 right-0 h-11 w-11 border-b-[6px] border-r-[6px] border-[#1873E8]" />
            </div>
          </div>

          {cameraState === "unavailable" ? (
            <div className="absolute inset-0 flex items-end justify-center pb-4">
              <p className="rounded-full bg-black/70 px-3 py-1.5 text-[11px] text-white/80">
                Camera unavailable. Allow access, or upload a QR image.
              </p>
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-4 px-6 pt-7">
          <button
            type="button"
            onClick={onGenerate}
            className="group flex flex-col items-center gap-3 text-white"
          >
            <Frame>
              <Plus className="h-5 w-5" strokeWidth={1.5} />
            </Frame>
            <span className="text-[12px] font-medium tracking-[0.01em]">Generate QR</span>
          </button>
          <label className="group flex cursor-pointer flex-col items-center gap-3 text-white">
            <Frame>
              <Upload className="h-5 w-5" strokeWidth={1.5} />
            </Frame>
            <span className="text-[12px] font-medium tracking-[0.01em]">Upload QR</span>
            <input type="file" accept="image/*" className="hidden" onChange={onFile} />
          </label>
        </div>

        {notice ? (
          <p className="mx-5 mt-3 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2 text-[11px] text-[#B45309]">
            {notice}
          </p>
        ) : null}

        <div className="h-8" />
      </div>
    </div>
  );
}