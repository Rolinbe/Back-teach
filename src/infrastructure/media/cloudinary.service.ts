import { cloudinary } from "../storage/cloudinary.service.js";


export class CloudinaryService {

  static async uploadFile(
    filePath: string,
    folder: string,
    resourceType: "image" | "video" | "raw" | "auto"
  ): Promise<string> {

    const result = await cloudinary.uploader.upload(
      filePath,
      {
        folder,
        resource_type: resourceType,
      }
    );

    return result.secure_url;
  }

  static async deleteFile(publicId: string) {

    return cloudinary.uploader.destroy(publicId);
  }
}