export function storagePathFromMediaUrl(rawUrl: string, bucket: string): string | null {
  try {
    const url = new URL(rawUrl);
    const supabaseUrl = process.env.SUPABASE_URL;
    if (supabaseUrl) {
      const configured = new URL(supabaseUrl);
      if (url.origin !== configured.origin) return null;
    }
    const markers = [
      `/storage/v1/object/public/${bucket}/`,
      `/storage/v1/object/sign/${bucket}/`,
      `/storage/v1/object/authenticated/${bucket}/`,
    ];
    for (const marker of markers) {
      const markerIndex = url.pathname.indexOf(marker);
      if (markerIndex >= 0) {
        const path = url.pathname.slice(markerIndex + marker.length);
        return path ? decodeURIComponent(path) : null;
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function proxiedStorageUrl(rawUrl: string | null, bucket: 'avatars' | 'gift-assets'): string | null {
  if (!rawUrl) return null;
  if (rawUrl.startsWith('/objects/')) {
    return `/api/messenger/media/objects/${rawUrl.slice('/objects/'.length)}`;
  }
  const path = storagePathFromMediaUrl(rawUrl, bucket);
  if (!path) return rawUrl;
  const encodedPath = path.split('/').map(segment => encodeURIComponent(segment)).join('/');
  return `/api/messenger/media/${bucket}/${encodedPath}`;
}
