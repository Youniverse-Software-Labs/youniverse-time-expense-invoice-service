import { JsonController, Delete, HttpCode, Param, Ctx } from 'routing-controllers';
import { Context } from 'koa';
import { UserRole } from '#app/shared/authorization/tool/authorization.user.role.js';
import { AuthorizedUser } from '#app/shared/authorization/plugins/koa/index.js';
import { RoutingControllersError } from '#app/shared/error/plugins/routing-controllers/index.js';
import { CommonError } from '#app/shared/error/index.js';
import { getAwsS3Client } from '#app/shared/aws-s3/aws-s3.client.js';
import { StorageType } from '#app/modules/document/document.enum.js';
import { dataSource } from '#app/configs/index.js';
import { DocumentRepository } from '#app/modules/document/document.repository.js';
import { toDocumentResponse, DocumentResponse } from './response/index.js';

@JsonController('/api/v1/pdf')
export class DeleteDocumentController {
    /**
     * @swagger
     * /api/v1/pdf/delete/{id}:
     *   delete:
     *     summary: Delete a document
     *     description: Deletes a document by its ID. If the document is stored in AWS S3, it will also be deleted from the S3 storage.
     *     operationId: deleteDocument
     *     parameters:
     *       - name: id
     *         in: path
     *         required: true
     *         description: The ID of the document to delete
     *         schema:
     *           type: string
     *     responses:
     *       '200':
     *         description: Document successfully deleted
     *       '404':
     *         description: Document not found
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/responses/ServerError'
     *       '500':
     *         description: Server error
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/responses/ServerError'
     *     security:
     *       - bearerAuth: []
     *     tags:
     *       - Document
     */
    @AuthorizedUser([UserRole.ADMIN])
    @HttpCode(200)
    @Delete('/delete/:id')
    async delete(@Param('id') id: string): Promise<DocumentResponse> {
        const document = await dataSource.transaction(async transaction => {
            const existing = await transaction
                .withRepository(DocumentRepository)
                .findOneOrFail({ where: { id: Number(id) } });

            if (!existing) {
                throw new RoutingControllersError(CommonError.NOT_FOUND, {
                    resource: `Document id:${id}`,
                });
            }

            await transaction.withRepository(DocumentRepository).delete({ id: existing.id });

            if (existing.storageType === StorageType.AWS_S3) {
                const awsClient = getAwsS3Client();
                await awsClient.delete(existing.storageKey);
            }

            return existing;
        });
        return toDocumentResponse(document);
    }
}
