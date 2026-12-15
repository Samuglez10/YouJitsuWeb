"use client";

import { useState } from "react";
import { BeltSelector } from "@/components/Belt";
import { ErrorBanner, errorText, ImagePicker, Modal, Spinner } from "@/components/ui";
import { maxDegrees, toBelt, type BeltRank } from "@/lib/belts";
import { uploadPhoto, updateProfile } from "@/lib/services/profile";
import { toJpeg } from "@/lib/services/storage";
import { DISCIPLINE_OPTIONS, type UserProfile } from "@/lib/types";

/**
 * Patrón para todos los modales con formulario: el padre solo lo monta cuando
 * está abierto ({show && <EditProfileModal …/>}), así cada vez empieza con los
 * datos actuales, igual que el init(profile:) de EditProfileView.
 */
export function EditProfileModal({
  profile,
  onClose,
  onSaved,
}: {
  profile: UserProfile;
  onClose: () => void;
  onSaved: (p: UserProfile) => void;
}) {
  const initialBelt = toBelt(profile.belt);
  const [fullName, setFullName] = useState(profile.full_name);
  const [userName, setUserName] = useState(profile.user_name);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [discipline, setDiscipline] = useState(profile.discipline ?? DISCIPLINE_OPTIONS[0]);
  const [belt, setBelt] = useState<BeltRank>(initialBelt);
  const [degrees, setDegrees] = useState(Math.min(profile.degrees, maxDegrees(initialBelt)));
  const [photo, setPhoto] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSave = fullName.trim() !== "" && userName.trim() !== "" && !saving;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      let photo_url = profile.photo_url;
      if (photo) photo_url = await uploadPhoto(profile.id, await toJpeg(photo, 0.6, 800));
      const update = {
        full_name: fullName.trim(),
        user_name: userName.trim().toLowerCase(),
        bio,
        discipline,
        belt,
        degrees,
        photo_url,
      };
      await updateProfile(profile.id, update);
      onSaved({ ...profile, ...update });
    } catch (err) {
      setError(errorText(err));
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Editar perfil"
      actions={
        <button type="submit" form="edit-profile" className="btn-primary" disabled={!canSave}>
          {saving ? <Spinner className="size-4" /> : "Guardar"}
        </button>
      }
    >
      <form id="edit-profile" onSubmit={save} className="flex flex-col gap-4">
        <ErrorBanner message={error} onClose={() => setError(null)} />

        <div className="flex justify-center py-2">
          <ImagePicker currentUrl={profile.photo_url} onPick={setPhoto} disabled={saving} />
        </div>

        <p className="section-title -mb-2">Datos</p>
        <div className="card flex flex-col divide-y divide-black/5">
          <input
            className="bg-transparent px-4 py-3 outline-none"
            placeholder="Nombre"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <input
            className="bg-transparent px-4 py-3 outline-none"
            placeholder="Usuario"
            autoCapitalize="none"
            autoCorrect="off"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
          />
          <textarea
            className="resize-none bg-transparent px-4 py-3 outline-none"
            rows={3}
            placeholder="Bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>

        <p className="section-title -mb-2">Entrenamiento</p>
        <label className="card flex items-center justify-between px-4 py-3">
          Disciplina
          <select
            className="bg-transparent text-zinc-600 outline-none"
            value={discipline}
            onChange={(e) => setDiscipline(e.target.value)}
          >
            {DISCIPLINE_OPTIONS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>

        <BeltSelector
          belt={belt}
          degrees={degrees}
          onChange={(b, d) => {
            setBelt(b);
            setDegrees(d);
          }}
        />
      </form>
    </Modal>
  );
}
