"use client";

import jsQR from "jsqr";
import { useEffect, useRef, useState } from "react";
import { parseQr } from "@/lib/services/enrollments";

export type ScanFeedback = { kind: "ok" | "already" | "error"; text: string };

/**
 * Abre la cámara y lee códigos QR. Por cada QR de YouJitsu llama a `onScan` con el
 * id de la inscripción y muestra lo que responda. No repite el mismo código
 * por unos segundos para no marcarlo dos veces.
 * La cámara solo funciona en https o en localhost.
 */
export function QrScanner({ onScan }: { onScan: (enrollmentId: string) => Promise<ScanFeedback> }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onScanRef = useRef(onScan);
  const [feedback, setFeedback] = useState<ScanFeedback | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);
    useEffect(() => {
    let stopped = false;
    let stream: MediaStream | null = null;
    let raf = 0;
    let busy = false;
    let last = { code: "", at: 0 };
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    async function handle(code: string) {
      busy = true;
      let result: ScanFeedback;
      try {
        result = await onScanRef.current(code);
      } catch (e) {
        result = { kind: "error", text: e instanceof Error ? e.message : "No se pudo registrar" };
      }
      if (stopped) return;
      setFeedback(result);
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setFeedback(null), 2500);
      busy = false;
    }
    
        function tick() {
      raf = requestAnimationFrame(tick);
      const video = videoRef.current;
      if (!video || !ctx || busy || video.readyState < video.HAVE_ENOUGH_DATA) return;

      // Se reduce la imagen para que leer sea rápido en celulares
      const scale = Math.min(1, 640 / video.videoWidth);
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const found = jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });
      if (!found) return;

      const now = Date.now();
      if (found.data === last.code && now - last.at < 4000) return;
      last = { code: found.data, at: now };

      const id = parseQr(found.data);
      if (!id) {
        setFeedback({ kind: "error", text: "Ese QR no es de YouJitsu" });
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => setFeedback(null), 2500);
        return;
      }
      void handle(id);
    }

        async function start() {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Este navegador no permite usar la cámara (hace falta https o localhost).");
        return;
      }
      try {
        const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } } });
        if (stopped) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        const video = videoRef.current;
        if (!video) return;
        video.srcObject = s;
        await video.play();
        raf = requestAnimationFrame(tick);
      } catch {
        setCameraError("No pude abrir la cámara. Revisa que le diste permiso al navegador.");
      }
    }

    void start();
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      clearTimeout(hideTimer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);
    if (cameraError) {
    return <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200">{cameraError}</p>;
  }

  const color =
    feedback?.kind === "ok"
      ? "bg-green-600"
      : feedback?.kind === "already"
        ? "bg-amber-500"
        : "bg-red-600";

  return (
    <div className="relative overflow-hidden rounded-2xl bg-black">
      {/* muted + playsInline: sin esto iOS no deja reproducir el video */}
      <video ref={videoRef} muted playsInline className="aspect-square w-full object-cover" />
      <div className="pointer-events-none absolute inset-[18%] rounded-3xl border-2 border-white/70" />
      {feedback && (
        <p role="status" className={`absolute inset-x-3 bottom-3 rounded-xl px-4 py-3 text-center text-sm font-semibold text-white ${color}`}>
          {feedback.text}
        </p>
      )}
    </div>
  );
}