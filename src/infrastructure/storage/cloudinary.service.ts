// src/infrastructure/storage/cloudinary.service.ts
import { v2 as cloudinary, UploadApiResponse, UploadApiOptions } from "cloudinary";
import { Readable } from "stream";

const cloudName = process.env.CLOUDINARY_NAME;
const apiKey = process.env.CLOUDINARY_KEY;
const apiSecret = process.env.CLOUDINARY_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary env variables missing");
}

cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
});

// Fonction pour uploader un buffer
export const uploadBuffer = (
    buffer: Buffer,
    options: UploadApiOptions = {}
): Promise<UploadApiResponse> => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: "teach_platform",
                use_filename: true,
                unique_filename: true,
                ...options,
            },
            (error, result) => {
                if (error) reject(error);
                else resolve(result as UploadApiResponse);
            }
        );
        
        const readableStream = new Readable();
        readableStream.push(buffer);
        readableStream.push(null);
        readableStream.pipe(uploadStream);
    });
};

export { cloudinary };