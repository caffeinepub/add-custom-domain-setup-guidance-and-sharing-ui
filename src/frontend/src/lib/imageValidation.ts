const ALLOWED_IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'image/webp',
];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB in bytes

export function validateImageFile(file: File): string | null {
  // Check file type
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return 'Invalid file type. Please upload a PNG, JPG, GIF, or WebP image.';
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return `File size exceeds the maximum limit of ${MAX_FILE_SIZE / 1024 / 1024}MB. Please choose a smaller image.`;
  }

  return null;
}

export { ALLOWED_IMAGE_TYPES, MAX_FILE_SIZE };
