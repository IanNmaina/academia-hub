type MediaAsset = { url: string; original_filename: string };

// Keep Lovable's CDN pointers by default; external hosts can serve exported media.
export function mediaUrl(asset: MediaAsset, base = import.meta.env["VITE_MEDIA_BASE_URL"] ?? "") {
  const normalized = base.trim().replace(/\/+$/, "");
  return normalized ? `${normalized}/${encodeURIComponent(asset.original_filename)}` : asset.url;
}
