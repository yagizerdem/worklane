import "server-only";
import { AppError } from "@auxiliary/errors";
import type { ProfileImage } from "@models/user-model";

const allowedImageTypes = ["image/png", "image/jpeg", "image/webp"];
const maxImageSize = 2 * 1024 * 1024;

export async function readImageUpload(
  request: Request,
  field: string,
): Promise<ProfileImage> {
  const image = (await request.formData()).get(field);
  if (!(image instanceof File) || image.size === 0) {
    throw AppError.badRequest("Validation failed", {
      [field]: "Choose an image to upload",
    });
  }
  if (!allowedImageTypes.includes(image.type)) {
    throw AppError.badRequest("Validation failed", {
      [field]: "Use a PNG, JPEG or WebP image",
    });
  }
  if (image.size > maxImageSize) {
    throw AppError.badRequest("Validation failed", {
      [field]: "Image must be 2 MB or smaller",
    });
  }

  return {
    data: Buffer.from(await image.arrayBuffer()),
    contentType: image.type,
  };
}

export function toImageResponse(image: ProfileImage): Response {
  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.contentType,
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
