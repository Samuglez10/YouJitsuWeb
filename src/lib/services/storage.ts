import { supabase } from "@/lib/supabase/client";

/**
 * Convierte cualquier imagen a JPEG más ligero antes de subirla
 * (como hacías con jpegData(compressionQuality:) en Swift).
 */
export async function toJpeg(file: File, quality = 0.7, maxSize = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff"; // los PNG con transparencia quedan con fondo blanco
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("No se pudo leer la imagen"))), "image/jpeg", quality),
  );
}

/** Sube un JPEG a un bucket y regresa su URL pública */
export async function uploadJpeg(
  bucket: string,
  path: string,
  data: Blob,
  { upsert = false, bustCache = false } = {},
): Promise<string> {
  const { error } = await supabase()
    .storage.from(bucket)
    .upload(path, data, { contentType: "image/jpeg", upsert });
  if (error) throw error;
  const url = supabase().storage.from(bucket).getPublicUrl(path).data.publicUrl;
  // ?v= evita que el navegador muestre la foto vieja guardada en caché
  return bustCache ? `${url}?v=${Date.now()}` : url;
}

/** URL pública de Storage → ruta dentro del bucket (o null si no es de ese bucket) */
export function storagePathFromUrl(url: string, bucket: string): string | null {
  const marker = `/object/public/${bucket}/`;
  const i = url.indexOf(marker);
  if (i === -1) return null;
  return decodeURIComponent(url.slice(i + marker.length).split("?")[0]);
}
