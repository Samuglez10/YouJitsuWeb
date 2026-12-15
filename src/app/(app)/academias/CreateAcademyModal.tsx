"use client";

import { useState } from "react";
import { ErrorBanner, errorText, ImagePicker, Modal, Spinner } from "@/components/ui";
import { createAcademy, uploadLogo } from "@/lib/services/academies";
import { toJpeg } from "@/lib/services/storage";

export function CreateAcademyModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSave = name.trim().length >= 3 && !saving;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      // 1. Crear la academia (el trigger te hace admin)
      const academy = await createAcademy({
        name: name.trim(),
        description: description.trim(),
        city: city.trim() || null,
      });
      // 2. Subir la foto (necesita el id de la academia)
      if (photo) await uploadLogo(academy.id, await toJpeg(photo));
      onCreated();
    } catch (err) {
      setError(errorText(err));
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Nueva academia"
      actions={
        <button type="submit" form="new-academy" className="btn-primary" disabled={!canSave}>
          {saving ? <Spinner className="size-4" /> : "Crear"}
        </button>
      }
    >
      <form id="new-academy" onSubmit={save} className="flex flex-col gap-4">
        <ErrorBanner message={error} onClose={() => setError(null)} />

        <div className="flex flex-col items-center gap-2 py-2">
          <ImagePicker shape="rounded" size={96} onPick={setPhoto} disabled={saving} />
          <p className="text-xs text-zinc-500">Toca para elegir la foto de la academia</p>
        </div>

        <p className="section-title -mb-2">Academia</p>
        <div className="card flex flex-col divide-y divide-black/5">
          <input className="bg-transparent px-4 py-3 outline-none" placeholder="Nombre" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          <input className="bg-transparent px-4 py-3 outline-none" placeholder="Ciudad" value={city} onChange={(e) => setCity(e.target.value)} />
          <textarea
            className="resize-none bg-transparent px-4 py-3 outline-none"
            rows={4}
            placeholder="Descripción"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <p className="px-1 text-sm text-zinc-500">
          Al crearla serás el administrador. Cuando alguien siga a tu academia, podrás hacerlo coach.
        </p>
      </form>
    </Modal>
  );
}
