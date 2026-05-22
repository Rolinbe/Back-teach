import sharp from "sharp";

export class ImageProcessor {

    static async optimize(
        buffer: Buffer
    ): Promise<Buffer> {

        return await sharp(buffer)

            .resize({
                width: 1280
            })

            .webp({
                quality: 80
            })

            .toBuffer();
    }
}

