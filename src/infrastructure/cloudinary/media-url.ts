// src/infrastructure/cloudinary/media-url.ts

import { v2 as cloudinary } from "cloudinary";

const CLOUDINARY_NAME = process.env.CLOUDINARY_NAME;
const CLOUDINARY_KEY = process.env.CLOUDINARY_KEY;
const CLOUDINARY_SECRET = process.env.CLOUDINARY_SECRET;

interface ParsedMediaUrl {
  publicId: string;
  resourceType: "image" | "video" | "raw";
  format: string | null;
}

export function parseCloudinaryUrl(url: string): ParsedMediaUrl | null {
  try {
    const u = new URL(url);
    const segments = u.pathname.split("/").filter(Boolean);
    // res.cloudinary.com/<cloud>/<resource_type>/<type>/<version>/<public_id>.<ext>
    // resource_type possible : image | video | raw
    const resourceTypeIndex = segments.findIndex((s) => ["image", "video", "raw"].includes(s));
    if (resourceTypeIndex === -1) return null;

    const resourceType = segments[resourceTypeIndex] as ParsedMediaUrl["resourceType"];
    let rest = segments.slice(resourceTypeIndex + 1);

    // type (upload / private / authenticated) puis version v12345
    if (rest.length > 0 && /^(upload|private|authenticated)$/.test(rest[0] ?? "")) {
      rest = rest.slice(1);
    }
    if (rest.length > 0 && /^v\d+$/.test(rest[0] ?? "")) {
      rest = rest.slice(1);
    }

    const last = rest[rest.length - 1] ?? "";
    const dot = last.lastIndexOf(".");
    let publicId = rest.join("/");
    let format: string | null = null;
    if (dot > 0) {
      format = last.slice(dot + 1);
      publicId = [...rest.slice(0, -1), last.slice(0, dot)].join("/");
    }

    if (!publicId) return null;
    return { publicId, resourceType, format };
  } catch {
    return null;
  }
}

// Génère une URL Cloudinary signée (lecture authentifiée) pour un média.
// Renvoie l'URL d'origine si la signature échoue (repli non bloquant).
export function signMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;

  const parsed = parseCloudinaryUrl(url);
  if (!parsed) return url;

  if (!CLOUDINARY_NAME || !CLOUDINARY_KEY || !CLOUDINARY_SECRET) {
    return url;
  }

  try {
    cloudinary.config({
      cloud_name: CLOUDINARY_NAME,
      api_key: CLOUDINARY_KEY,
      api_secret: CLOUDINARY_SECRET,
    });

    return cloudinary.url(parsed.publicId, {
      resource_type: parsed.resourceType,
      sign_url: true,
      secure: true,
      format: parsed.format ?? undefined,
    });
  } catch {
    return url;
  }
}

// Vrai si un support multimédia est un flux vidéo/audio à sécuriser.
export function isMediaType(type: string | null | undefined): boolean {
  const t = (type || "").toUpperCase();
  return t === "VIDEO" || t === "AUDIO";
}
