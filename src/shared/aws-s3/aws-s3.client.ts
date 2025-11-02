import 'dotenv/config';
import { S3Client, DeleteObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
import { Upload } from '@aws-sdk/lib-storage';
import { nanoid } from 'nanoid';
import { Readable } from 'node:stream';
import { appConfig } from '#app/configs/index.js';
import { StorageType } from '#app/modules/document/document.enum.js';

class AwsS3Client {
    private client: S3Client;

    constructor() {
        this.client = new S3Client();
    }

    async upload(stream: Readable, mime_type: string, encoding: string) {
        const storageKey = this.createUploadstorage_key();

        const upload = new Upload({
            client: this.client,
            params: {
                Bucket: appConfig.aws.s3.bucketName,
                Key: storageKey,
                Body: stream,
                ContentType: mime_type,
                ContentEncoding: encoding,
            },
        });

        stream.on('error', () => {
            stream.destroy();
            upload.abort();
        });

        await upload.done();
        return { storageKey, storageType: StorageType.AWS_S3 };
    }

    createUploadstorage_key() {
        const folder = 'generated_docs/';
        const randomIdAppendix = nanoid(10);
        const timestampAppendix = new Date().getTime();
        return folder + randomIdAppendix + timestampAppendix;
    }

    async download(storageKey: string) {
        const logCtx = {
            fn: 'download',
            ctx: { storageKey },
        };
        console.log(logCtx, 'start');

        const getObjectCommand = new GetObjectCommand({
            Bucket: appConfig.aws.s3.bucketName,
            Key: storageKey,
        });

        const result = await this.client.send(getObjectCommand);

        if (!result.Body) {
            throw new Error(`File not found: ${storageKey}`);
        }

        console.log(logCtx, 'success');
        return result.Body as Readable;
    }

    async delete(storageKey: string) {
        const logCtx = {
            fn: 'delete',
            ctx: { storageKey },
        };
        console.log(logCtx, 'start');

        const deleteObjectCommand = new DeleteObjectCommand({
            Bucket: appConfig.aws.s3.bucketName,
            Key: storageKey,
        });

        const result = await this.client.send(deleteObjectCommand);

        console.log(logCtx, 'success');
        return result;
    }

    destroy() {
        this.client.destroy();
    }
}

let awsS3Client: AwsS3Client;

export function getAwsS3Client(): AwsS3Client {
    if (!awsS3Client) awsS3Client = new AwsS3Client();
    return awsS3Client;
}
