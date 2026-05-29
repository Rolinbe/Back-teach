export interface UploadResult {
    url: string;
    publicId: string;
}

export interface MediaGateway {

    uploadImage(
        filepath: string
    ): Promise<UploadResult>;

    uploadPreview(
        filepath: string
    ): Promise<UploadResult>;
}