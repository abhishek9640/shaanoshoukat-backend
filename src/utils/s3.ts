import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import config from '../config';
import crypto from 'crypto';

const s3Client = new S3Client({
    region: config.aws.region,
    credentials: {
        accessKeyId: config.aws.accessKeyId,
        secretAccessKey: config.aws.secretAccessKey,
    },
});

const bucketName = config.aws.bucketName;

export const uploadToS3 = async (
    file: Express.Multer.File,
    folder: string = 'products'
): Promise<string> => {
    const ext = file.originalname.split('.').pop() || 'jpg';
    const key = `${folder}/${crypto.randomUUID()}.${ext}`;

    await s3Client.send(
        new PutObjectCommand({
            Bucket: bucketName,
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
        })
    );

    return `https://${bucketName}.s3.${config.aws.region}.amazonaws.com/${key}`;
};

export const deleteFromS3 = async (url: string): Promise<void> => {
    try {
        const key = url.split('.amazonaws.com/')[1];
        if (!key) return;

        await s3Client.send(
            new DeleteObjectCommand({
                Bucket: bucketName,
                Key: key,
            })
        );
    } catch (error) {
        console.error('S3 delete error:', error);
    }
};
