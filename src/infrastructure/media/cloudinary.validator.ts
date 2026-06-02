// src/infrastructure/media/cloudinary.validator.ts

export class CloudinaryValidator {

  // ─────────────────────────────────────────────
  // EXTENSIONS AUTORISÉES
  // ─────────────────────────────────────────────

  private static readonly IMAGE_EXT = [
    "jpg",
    "jpeg",
    "png",
    "webp",
    "svg"
  ];

  private static readonly VIDEO_EXT = [
    "mp4",
    "webm",
    "mov",
    "ogg"
  ];

  private static readonly PDF_EXT = [
    "pdf"
  ];

  private static readonly DOCUMENT_EXT = [
    "pdf",
    "ppt",
    "pptx",
    "odp"
  ];

  private static readonly AUDIO_EXT = [
    "mp3",
    "wav",
    "ogg",
    "m4a",
    "aac"
  ];

  // ─────────────────────────────────────────────
  // CLOUDINARY VALIDATION
  // ─────────────────────────────────────────────

  private static isCloudinaryUrl(
    url: string
  ): boolean {

    return /^https:\/\/res\.cloudinary\.com\//.test(url);
  }

  private static assertCloudinary(
    url: string
  ): void {

    if (!this.isCloudinaryUrl(url)) {
      throw new Error(
        "Le fichier doit provenir de Cloudinary"
      );
    }
  }

  // ─────────────────────────────────────────────
  // EXTRACTION EXTENSION
  // ─────────────────────────────────────────────

  private static getExtension(
    url: string
  ): string {

    const cleanUrl =
      url.split("?")[0];

    const parts =
      cleanUrl?.split(".");

    return (
      parts?.pop()?.toLowerCase() ?? ""
    );
  }

  // ─────────────────────────────────────────────
  // MIME TYPE
  // ─────────────────────────────────────────────

  private static async getMime(
    url: string
  ): Promise<string> {

    const response = await fetch(url, {
      method: "HEAD"
    });

    if (!response.ok) {
      throw new Error(
        "Impossible de vérifier le fichier Cloudinary"
      );
    }

    const mime =
      response.headers.get(
        "content-type"
      );

    if (!mime) {
      throw new Error(
        "MIME type introuvable"
      );
    }

    return mime.toLowerCase();
  }

  // ─────────────────────────────────────────────
  // VALIDATION GÉNÉRIQUE
  // ─────────────────────────────────────────────

  private static async validate(
    url: string,
    allowedExt: string[],
    mimePrefix: string
  ): Promise<string> {

    this.assertCloudinary(url);

    const extension =
      this.getExtension(url);

    if (
      extension &&
      !allowedExt.includes(extension)
    ) {
      throw new Error(
        `Extension non autorisée : ${extension}`
      );
    }

    const mime =
      await this.getMime(url);

    if (
      !mime.startsWith(mimePrefix)
    ) {
      throw new Error(
        `Type MIME invalide : ${mime}`
      );
    }

    return url;
  }

  // ─────────────────────────────────────────────
  // IMAGE
  // ─────────────────────────────────────────────

  public static async validateImage(
    url: string | null | undefined
  ): Promise<string | null> {

    if (!url) {
      return null;
    }

    return this.validate(
      url,
      this.IMAGE_EXT,
      "image/"
    );
  }

  // ─────────────────────────────────────────────
  // VIDEO
  // ─────────────────────────────────────────────

  public static async validateVideo(
    url: string | null | undefined
  ): Promise<string | null> {

    if (!url) {
      return null;
    }

    return this.validate(
      url,
      this.VIDEO_EXT,
      "video/"
    );
  }

  // ─────────────────────────────────────────────
  // PDF
  // ─────────────────────────────────────────────

  public static async validatePdf(
    url: string | null | undefined
  ): Promise<string | null> {

    if (!url) {
      return null;
    }

    return this.validate(
      url,
      this.PDF_EXT,
      "application/pdf"
    );
  }

  // ─────────────────────────────────────────────
  // AUDIO
  // ─────────────────────────────────────────────

  public static async validateAudio(
    url: string | null | undefined
  ): Promise<string | null> {

    if (!url) {
      return null;
    }

    return this.validate(
      url,
      this.AUDIO_EXT,
      "audio/"
    );
  }

  // ─────────────────────────────────────────────
  // DOCUMENTS / SLIDES
  // ─────────────────────────────────────────────

  public static async validateDocument(
    url: string | null | undefined
  ): Promise<string | null> {

    if (!url) {
      return null;
    }

    this.assertCloudinary(url);

    const extension =
      this.getExtension(url);

    if (
      extension &&
      !this.DOCUMENT_EXT.includes(
        extension
      )
    ) {
      throw new Error(
        "Format de document non autorisé"
      );
    }

    return url;
  }

  // ─────────────────────────────────────────────
  // SUPPORT SELON TYPE
  // ─────────────────────────────────────────────

  public static async validateSupport(
    type: string,
    url: string | null | undefined
  ): Promise<string | null> {

    if (!url) {
      return null;
    }

    switch (type) {

      case "VIDEO":
        return this.validateVideo(url);

      case "PDF":
        return this.validatePdf(url);

      case "AUDIO":
        return this.validateAudio(url);

      case "SLIDES":
        return this.validateDocument(url);

      case "TEXTE":
      case "EXERCICE_PRATIQUE":
        return url;

      default:
        throw new Error(
          "Type de support non supporté"
        );
    }
  }
}