import { supabase } from '@/lib/supabase';

export const MAX_IMAGE_BYTES = 240 * 1000;

async function decodeImage(file: File): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    return await new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Le fichier sélectionné n’est pas une image valide.'));
      image.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error('Impossible de compresser cette image.')),
      type,
      quality,
    );
  });
}

export async function compressImage(file: File, maxWidth = 1600): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('Sélectionnez un fichier image.');
  if (file.size > 20 * 1024 * 1024) throw new Error('L’image ne doit pas dépasser 20 Mo avant compression.');

  const image = await decodeImage(file);
  let width = image.naturalWidth || image.width;
  let height = image.naturalHeight || image.height;
  if (width > maxWidth) {
    height = Math.round(height * (maxWidth / width));
    width = maxWidth;
  }

  const outputType = 'image/webp';
  let result: Blob | null = null;

  for (let resizePass = 0; resizePass < 8; resizePass++) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('La compression d’image n’est pas disponible sur cet appareil.');
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    for (const quality of [0.86, 0.72, 0.58, 0.44, 0.32]) {
      result = await canvasToBlob(canvas, outputType, quality);
      if (result.size < MAX_IMAGE_BYTES) return result;
    }
    width = Math.round(width * 0.82);
    height = Math.round(height * 0.82);
  }

  throw new Error('Impossible de réduire cette image sous 240 Ko.');
}

export async function uploadCompressedImage(
  bucket: 'mosala-provider-photos' | 'mosala-sponsored-banners',
  folder: string,
  file: File,
  maxWidth = 1600,
) {
  if (!supabase) throw new Error('Supabase n’est pas configuré.');
  const compressed = await compressImage(file, maxWidth);
  if (compressed.size >= MAX_IMAGE_BYTES) throw new Error('L’image dépasse la limite de 240 Ko.');

  const path = `${folder}/${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage.from(bucket).upload(path, compressed, {
    contentType: 'image/webp',
    upsert: true,
    cacheControl: '3600',
  });
  if (error) throw new Error(error.message);

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
