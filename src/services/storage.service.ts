import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export interface UploadResult {
  publicUrl: string;   // Cloudinary secure_url  — store this in the DB
  publicId:  string;   // Cloudinary public_id   — used for deletion
}

export class StorageService {

  // ── Upload ────────────────────────────────────────────────────
  uploadBuffer(
    buffer: Buffer,
    folder: string,          // e.g. 'covers/courses'
  ): Promise<UploadResult> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'image' },
        (error, result?: UploadApiResponse) => {
          if (error || !result) {
            return reject(error ?? new Error('Cloudinary upload failed'));
          }
          resolve({ publicUrl: result.secure_url, publicId: result.public_id });
        },
      );
      stream.end(buffer);
    });
  }

  // ── Delete ────────────────────────────────────────────────────
  // Accepts either the full Cloudinary URL or a raw public_id
  async deleteFile(urlOrPublicId: string): Promise<void> {
    try {
      const publicId = this.extractPublicId(urlOrPublicId);
      await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
    } catch {
      console.warn('[StorageService] Could not delete Cloudinary asset:', urlOrPublicId);
    }
  }

  // ── Helpers ───────────────────────────────────────────────────
  /**
   * Pulls the public_id out of a Cloudinary URL.
   *
   * URL shape:
   *   https://res.cloudinary.com/<cloud>/image/upload/v<n>/<folder/filename>.ext
   *
   * Returns: "covers/courses/filename"  (no extension)
   */
  private extractPublicId(urlOrId: string): string {
    if (!urlOrId.startsWith('http')) return urlOrId; // already a raw public_id

    const match = urlOrId.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z]+$/);
    if (!match) {
      console.warn('[StorageService] Could not parse public_id from URL:', urlOrId);
      return urlOrId;
    }
    return match[1]; // e.g. "covers/courses/1234-abc"
  }
}