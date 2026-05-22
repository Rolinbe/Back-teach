import sharp from "sharp";

export class WatermarkService {

    static async apply(
        buffer: Buffer
    ) {

        const watermark =
            Buffer.from(`
                <svg>
                    <text
                     x="20"
                     y="40"
                     font-size="40"
                     fill="white"
                     opacity="0.4">
                     TEACH
                    </text>
                </svg>
            `);

        return await sharp(buffer)

            .composite([
                {
                    input: watermark,
                    gravity: "southeast"
                }
            ])

            .toBuffer();
    }
}