// infrastructure/media/watermark.service.ts

import sharp from "sharp";

export class WatermarkService {

    static async apply(buffer: Buffer): Promise<Buffer> {

        const watermark = Buffer.from(`
            <svg width="200" height="50">
                <text x="10" y="30" font-size="20" fill="white" opacity="0.4">
                    TEACH
                </text>
            </svg>
        `);

        return sharp(buffer)
            .composite([
                {
                    input: watermark,
                    gravity: "southeast"
                }
            ])
            .toBuffer();
    }
}