"use client";

import { QRCodeSVG } from "qrcode.react";
import { Modal } from "@/components/ui";
import { qrPayload } from "@/lib/services/enrollments";
import { formatTime } from "@/lib/dates";
import type { AcademyClass, ClassEnrollment } from "@/lib/types";

/** El QR que el alumno le enseña al coach para que le marque asistencia */
export function EnrollmentQrModal({
  item,
  enrollment,
  onClose,
}: {
  item: AcademyClass;
  enrollment: ClassEnrollment;
  onClose: () => void;
}) {
  const day = new Date(item.starts_at).toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" });

  return (
    <Modal open onClose={onClose} title="Mi QR de asistencia">
      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <div>
          <p className="text-lg font-bold">{item.title}</p>
          <p className="text-sm text-zinc-500 first-letter:uppercase">
            {day} · {formatTime(item.starts_at)}
          </p>
        </div>

        {enrollment.checked_in_at ? (
          <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 ring-1 ring-green-200">
            ✓ Asistencia registrada a las {formatTime(enrollment.checked_in_at)}
          </p>
        ) : (
          <>
            {/* Fondo blanco con margen: el QR se lee mejor así */}
            <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
              <QRCodeSVG value={qrPayload(enrollment.id)} size={240} level="M" marginSize={1} />
            </div>
            <p className="max-w-xs text-sm text-zinc-500">
              Enséñale este código a tu coach al llegar a la clase. Sube el brillo de tu pantalla si no lo lee.
            </p>
          </>
        )}
      </div>
    </Modal>
  );
}