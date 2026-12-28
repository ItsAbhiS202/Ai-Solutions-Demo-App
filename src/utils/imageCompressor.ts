export interface CompressedImageResult {
  dataUrl: string;
  mimeType: string;
  sizeBytes: number;
}

/**
 * Compresses an uploaded image in the browser via Canvas so demo attachments
 * stay well inside IndexedDB storage budgets.
 */
export function compressImageFile(
  file: File,
  maxDimension = 1200,
  quality = 0.78
): Promise<CompressedImageResult> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const src = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image format.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const mimeType = 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, quality);
        const approxBytes = Math.round((dataUrl.length * 3) / 4);
        resolve({ dataUrl, mimeType, sizeBytes: approxBytes });
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}
