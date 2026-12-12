import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ImageUp, Loader2, RefreshCw, TimerOff } from "lucide-react";
import { loadLivenessModels } from "@/lib/face-engine";
import { grabFrame, openCamera, stopStream, uploadCapture } from "@/lib/kyc-media";

const STEPS = ["turn", "other", "straight"];
const SESSION_SECONDS = 30;
const ARC = 2 * Math.PI * 48;

/** Where the nose sits between the eyes: left, right, or facing the camera. */
function headPose(landmarks) {
  const leftEye = landmarks.getLeftEye()[0].x;
  const rightEye = landmarks.getRightEye()[0].x;
  const eyeDistance = Math.abs(rightEye - leftEye) || 1;
  const nose = landmarks.getNose()[4].x;
  return {
    left: nose < leftEye || Math.abs(leftEye - nose) < eyeDistance * 0.25,
    right: nose > rightEye || Math.abs(rightEye - nose) < eyeDistance * 0.25,
    straight: Math.abs(nose - (leftEye + rightEye) / 2) < eyeDistance * 0.18,
  };
}

export default function LivenessCapture({ onDone, onBack }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  const [stage, setStage] = useState(0);
  const [secondSide, setSecondSide] = useState("right");
  const [hint, setHint] = useState("Center your face inside the circle");
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [finishing, setFinishing] = useState(false);
  const [expired, setExpired] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(SESSION_SECONDS);

  useEffect(() => {
    let cancelled = false;
    let timer = null;
    let countdown = null;

    setExpired(false);
    setSecondsLeft(SESSION_SECONDS);

    (async () => {
      try {
        const faceapi = await loadLivenessModels();
        if (cancelled) return;

        const stream = await openCamera("user");
        if (cancelled) {
          stopStream(stream);
          return;
        }
        if (!stream) {
          setError("We need camera access for the liveness check.");
          return;
        }
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play().catch(() => {});
        }

        let step = 0;
        let firstSide = null;
        let busy = false;
        // Every attempt gets its own 30 second window, like any other
        // liveness check: once it runs out the session has to start over.
        const deadline = Date.now() + SESSION_SECONDS * 1000;

        countdown = setInterval(() => {
          if (busy) return;
          const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
          setSecondsLeft(left);
        }, 250);

        const expire = () => {
          stopStream(stream);
          streamRef.current = null;
          setSecondsLeft(0);
          setExpired(true);
        };

        const finish = async () => {
          setFinishing(true);
          setHint("Great — saving your selfie");
          const dataUrl = grabFrame(video);
          stopStream(stream);
          streamRef.current = null;
          try {
            const uri = await uploadCapture(dataUrl, "liveness-selfie");
            if (!cancelled) onDoneRef.current(uri, dataUrl);
          } catch {
            if (!cancelled) {
              setError("We could not save your selfie. Please retry.");
              setFinishing(false);
            }
          }
        };

        const loop = async () => {
          if (cancelled) return;
          if (busy) return;
          if (Date.now() >= deadline) {
            expire();
            return;
          }
          try {
            const detection = await faceapi
              .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
              .withFaceLandmarks();
            if (cancelled) return;

            if (!detection) {
              setHint("Move closer and keep your face inside the circle");
            } else {
              // Head turns only, exactly as the reference checker does it: a
              // side is one clear turn, and the last step needs a steady face.
              const pose = headPose(detection.landmarks);
              const side = pose.left && !pose.right ? "left" : pose.right && !pose.left ? "right" : null;
              const facing =
                pose.straight && !pose.left && !pose.right && detection.detection.score > 0.8;

              if (step === 0 && side) {
                firstSide = side;
                step = 1;
                setStage(1);
                setSecondSide(side === "left" ? "right" : "left");
                setHint("Slowly, then come back to the center");
              } else if (step === 1 && side && side !== firstSide) {
                step = 2;
                setStage(2);
                setHint("Hold still for a moment");
              } else if (step === 2 && facing) {
                busy = true;
                finish();
                return;
              }
            }
          } catch {
            // a dropped frame is normal; keep the loop alive
          }
          timer = setTimeout(loop, 100);
        };

        loop();
      } catch {
        if (!cancelled) setError("The liveness check could not start. Check your connection and retry.");
      }
    })();

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      if (countdown) clearInterval(countdown);
      stopStream(streamRef.current);
      streamRef.current = null;
    };
  }, [attempt]);

  const uploadSelfie = async (file) => {
    if (!file) return;
    setError("");
    setFinishing(true);
    setHint("Saving your selfie");
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => resolve(String(reader.result));
        reader.readAsDataURL(file);
      });
      const uri = await uploadCapture(dataUrl, "uploaded-selfie");
      onDoneRef.current(uri, dataUrl);
    } catch {
      setError("We could not save that photo. Try another one.");
      setFinishing(false);
    }
  };

  const retry = () => {
    setError("");
    setStage(0);
    setSecondSide("right");
    setHint("Center your face inside the circle");
    setFinishing(false);
    setExpired(false);
    setSecondsLeft(SESSION_SECONDS);
    setAttempt((count) => count + 1);
  };

  const headline = finishing
    ? "Saving your selfie"
    : stage === 0
      ? "Turn your head to the left"
      : stage === 1
        ? `Now turn to your ${secondSide}`
        : "Look straight at the camera";

  const urgent = !expired && secondsLeft <= 10;

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="relative overflow-hidden rounded-[32px] bg-[radial-gradient(circle_at_50%_-10%,#0C3F7A_0%,#062544_52%,#03101F_100%)] px-4 pb-6 pt-4 shadow-[0_26px_60px_rgba(3,16,31,0.45)]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-white">Liveness check</p>
            <p className="text-[11px] text-white/50">A quick check that you are here in person</p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-semibold tabular-nums ${
              expired
                ? "bg-[#FF5A5A]/20 text-[#FFB4B4]"
                : urgent
                  ? "bg-[#FFB020]/20 text-[#FFD79A]"
                  : "bg-white/10 text-white/80"
            }`}
          >
            {expired ? "Expired" : `0:${String(secondsLeft).padStart(2, "0")}`}
          </span>
        </div>

        <div className="relative mx-auto mt-7 aspect-square w-[74%]">
          <span className="absolute -inset-5 rounded-full bg-[#2E9BFF]/25 blur-2xl" />
          <span className="absolute -inset-2 animate-pulse rounded-full bg-[#3AA6FF]/20 blur-xl" />
          <span className="absolute -inset-[3px] animate-spin rounded-full bg-[conic-gradient(from_0deg,rgba(79,169,255,0)_0deg,rgba(150,215,255,0.95)_80deg,rgba(79,169,255,0)_190deg,rgba(79,169,255,0.85)_290deg,rgba(79,169,255,0)_360deg)] [animation-duration:3.6s]" />

          <div className="absolute inset-0 overflow-hidden rounded-full bg-[#04121F] ring-2 ring-[#9BD6FF]/70">
            <video ref={videoRef} playsInline muted autoPlay className="h-full w-full object-cover" />
            <span className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_70px_rgba(3,16,31,0.9)]" />
          </div>

          <svg
            viewBox="0 0 100 100"
            className="pointer-events-none absolute -inset-[9px] h-[calc(100%+18px)] w-[calc(100%+18px)] -rotate-90"
          >
            <circle cx="50" cy="50" r="48" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1.4" />
            <circle
              cx="50"
              cy="50"
              r="48"
              fill="none"
              stroke={urgent ? "#FFC46B" : "#8ED3FF"}
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeDasharray={ARC}
              strokeDashoffset={ARC * (1 - secondsLeft / SESSION_SECONDS)}
              className="transition-all duration-300 ease-linear"
              style={{ filter: "drop-shadow(0 0 6px rgba(142,211,255,0.85))" }}
            />
          </svg>

          {finishing ? (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-full bg-[#03101F]/70 text-white backdrop-blur-sm">
              <Loader2 className="h-7 w-7 animate-spin" />
              <p className="text-[11.5px] font-semibold">Capturing selfie</p>
            </div>
          ) : null}

          {expired ? (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-full bg-[#03101F]/90 px-6 text-center backdrop-blur">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#FF5A5A]/15 text-[#FF9A9A]">
                <TimerOff className="h-5 w-5" />
              </span>
              <p className="mt-2.5 text-[14px] font-semibold text-white">Session expired</p>
              <p className="mt-1 text-[10.5px] leading-relaxed text-white/55">
                The 30 second check ran out. Start again to continue.
              </p>
            </div>
          ) : null}
        </div>

        <div className="mt-6 text-center">
          <p className="text-[17px] font-semibold leading-snug text-white">
            {expired ? "Session expired" : headline}
          </p>
          <p className="mt-1.5 px-3 text-[11.5px] leading-relaxed text-white/55">
            {expired ? "Nothing was saved. You can run the check again." : hint}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5">
          {STEPS.map((key, i) => (
            <span
              key={key}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                expired
                  ? "w-3 bg-white/20"
                  : i < stage
                    ? "w-6 bg-[#4FA9FF]"
                    : i === stage
                      ? "w-8 bg-white shadow-[0_0_12px_rgba(150,215,255,0.95)]"
                      : "w-3 bg-white/25"
              }`}
            />
          ))}
        </div>

        {expired ? (
          <button
            type="button"
            onClick={retry}
            className="mt-5 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#007DFE] py-3 text-[12.5px] font-semibold text-white shadow-[0_10px_26px_rgba(0,125,254,0.45)]"
          >
            <RefreshCw className="h-4 w-4" /> Start again
          </button>
        ) : (
          <p className="mt-4 px-2 text-center text-[10.5px] leading-relaxed text-white/35">
            Hold your phone at eye level and follow each prompt. Nothing is saved until the check finishes.
          </p>
        )}
      </div>

      {error ? (
        <div className="mt-3 rounded-2xl bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.05)]">
          <p className="rounded-xl bg-[#FDECEA] px-3 py-2 text-[11px] leading-relaxed text-[#C43B33]">{error}</p>
          <button
            type="button"
            onClick={retry}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#007DFE] py-3 text-[12.5px] font-semibold text-white"
          >
            <RefreshCw className="h-4 w-4" /> Try again
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white py-3 text-[12.5px] font-semibold text-[#5B6472]"
          >
            <ImageUp className="h-4 w-4" /> Upload a selfie instead
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              uploadSelfie(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </div>
      ) : null}
    </div>
  );
}