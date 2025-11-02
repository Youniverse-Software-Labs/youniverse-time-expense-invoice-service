import 'reflect-metadata';
import { JsonController, Get, HttpCode, Param, Ctx } from 'routing-controllers';
import { Context } from 'koa';
import { PassThrough } from 'node:stream';
import { AuthorizedUser } from '#app/shared/authorization/plugins/koa/index.js';
import { UserRole } from '#app/shared/authorization/tool/index.js';
import { RoutingControllersError } from '#app/shared/error/plugins/routing-controllers/routing-controllers.error.js';
import { CommonError } from '#app/shared/error/index.js';
import { StorageType } from '#app/modules/document/document.enum.js';
import { getAwsS3Client } from '#app/shared/aws-s3/aws-s3.client.js';
import { dataSource } from '#app/configs/index.js';
import { DocumentRepository } from '#app/modules/document/document.repository.js';

@JsonController('/api/v1/pdf')
export class PdfDownloadController {
    /**
     * @swagger
     * /api/v1/pdf/download/{filename}:
     *   get:
     *     summary: Download PDF document
     *     description: Download a PDF document by filename. The document is retrieved from AWS S3 storage and returned as a stream.
     *     operationId: downloadPdf
     *     parameters:
     *       - in: path
     *         name: filename
     *         required: true
     *         description: The filename of the document to download
     *         schema:
     *           type: string
     *     responses:
     *       '200':
     *         description: Successfully retrieved the PDF document
     *         content:
     *           application/pdf:
     *             schema:
     *               type: string
     *               format: binary
     *       '404':
     *         description: Document not found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/responses/ServerError'
     *       '500':
     *         $ref: '#/components/responses/ServerError'
     *     security:
     *       - bearerAuth: []
     *     tags:
     *       - Document
     */
    @AuthorizedUser([UserRole.ADMIN])
    @HttpCode(200)
    @Get('/download/:filename')
    async create(@Param('filename') fileName: string, @Ctx() ctx: Context): Promise<Context> {
        const document = await dataSource.manager
            .withRepository(DocumentRepository)
            .findOne({ where: { fileName } });

        if (!document) {
            throw new RoutingControllersError(CommonError.NOT_FOUND, {
                resource: `Document ${fileName}`,
            });
        }
        if (document.storageType !== StorageType.AWS_S3) throw new Error(/**@todo: implement me */);

        const awsClient = getAwsS3Client();

        const file = await awsClient.download(document.storageKey);

        ctx.set('Content-Type', 'application/pdf');
        ctx.body = file.pipe(new PassThrough());

        return ctx;
    }
}
