const ALLOWED_PHOTO_MIME_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export function isAllowedPhotoMimeType(mimeType: string): boolean {
  return mimeType in ALLOWED_PHOTO_MIME_TYPES;
}

export function extensionFromPhotoMimeType(mimeType: string): string {
  const extension = ALLOWED_PHOTO_MIME_TYPES[mimeType];
  if (!extension) {
    throw new Error(`Unsupported photo mime type: ${mimeType}`);
  }
  return extension;
}
