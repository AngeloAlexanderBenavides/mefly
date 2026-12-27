import { IS_WEB } from '../lib/platform';
import { supabase } from '../lib/supabase';

export async function dataUrlToBlob(
  dataUrl: string
): Promise<{ blob: Blob; contentType: string; ext: string } | null> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) return null;
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
  if (!match) return null;
  const contentType = match[1].toLowerCase();
  const base64 = match[2];
  const ext = contentType.includes('webp')
    ? 'webp'
    : contentType.includes('png')
      ? 'png'
      : 'jpg';
  try {
    if (IS_WEB && typeof atob === 'function') {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return { blob: new Blob([bytes], { type: contentType }), contentType, ext };
    }
    const resp = await fetch(dataUrl);
    const blob = await resp.blob();
    return { blob, contentType, ext };
  } catch {
    return null;
  }
}

export async function createWardrobeSignedUrl(
  storagePath: string | null | undefined,
  expiresInSec = 3600
): Promise<string | null> {
  if (!supabase || !storagePath) return null;
  const { data } = await supabase.storage
    .from('wardrobe')
    .createSignedUrl(storagePath, expiresInSec);
  return data?.signedUrl ?? null;
}

export async function uploadCutoutForUser(
  userId: string,
  cutoutDataUrl: string | null | undefined,
  idx: number
): Promise<string | null> {
  if (!supabase || !cutoutDataUrl || !cutoutDataUrl.startsWith('data:image/')) return null;
  const parsed = await dataUrlToBlob(cutoutDataUrl);
  if (!parsed) return null;
  const rand = Math.random().toString(36).slice(2, 7);
  const path = `${userId}/garments/${Date.now()}-${idx}-${rand}.${parsed.ext}`;
  const { error } = await supabase.storage
    .from('wardrobe')
    .upload(path, parsed.blob, { contentType: parsed.contentType, upsert: false });
  return error ? null : path;
}

export async function uploadAvatarForUser(
  userId: string,
  dataUrlOrUri: string
): Promise<{ path: string; signedUrl: string | null } | null> {
  if (!supabase || !dataUrlOrUri) return null;
  let blob: Blob | null = null;
  let contentType = 'image/jpeg';
  if (dataUrlOrUri.startsWith('data:image/')) {
    const parsed = await dataUrlToBlob(dataUrlOrUri);
    if (!parsed) return null;
    blob = parsed.blob;
    contentType = parsed.contentType;
  } else {
    try {
      const resp = await fetch(dataUrlOrUri);
      blob = await resp.blob();
      if (blob.type && blob.type.startsWith('image/')) {
        contentType = blob.type;
      }
    } catch {
      return null;
    }
  }
  const path = `${userId}/avatar.jpg`;
  const { error } = await supabase.storage
    .from('wardrobe')
    .upload(path, blob, { contentType, upsert: true });
  if (error) return null;
  const baseSigned = await createWardrobeSignedUrl(path, 3600);
  const signedUrl = baseSigned ? `${baseSigned}&v=${Date.now()}` : null;
  return { path, signedUrl };
}

export async function removeWardrobeFile(storagePath: string): Promise<void> {
  if (!supabase || !storagePath) return;
  await supabase.storage.from('wardrobe').remove([storagePath]);
}
