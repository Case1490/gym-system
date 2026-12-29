import { describe, expect, it } from 'vitest';

import { extensionFromPhotoMimeType, isAllowedPhotoMimeType } from './member-photo';

describe('member-photo', () => {
  it('allows jpeg, png and webp', () => {
    expect(isAllowedPhotoMimeType('image/jpeg')).toBe(true);
    expect(isAllowedPhotoMimeType('image/png')).toBe(true);
    expect(isAllowedPhotoMimeType('image/webp')).toBe(true);
  });

  it('rejects other mime types', () => {
    expect(isAllowedPhotoMimeType('application/pdf')).toBe(false);
    expect(isAllowedPhotoMimeType('image/gif')).toBe(false);
  });

  it('maps mime type to file extension', () => {
    expect(extensionFromPhotoMimeType('image/jpeg')).toBe('jpg');
    expect(extensionFromPhotoMimeType('image/png')).toBe('png');
    expect(extensionFromPhotoMimeType('image/webp')).toBe('webp');
  });
});
