import { JsonController, Post, HttpCode, Ctx } from 'routing-controllers';
import { Context } from 'koa';
import { TypedBody } from '#app/shared/body-parse/index.js';
import { UserRole } from '#app/shared/authorization/tool/authorization.user.role.js';
import { InvoiceCreateRequest } from './request/index.js';
import { AuthorizedUser } from '#app/shared/authorization/plugins/koa/index.js';
import { DocumentRequestResponse } from './response/index.js';
import { DocumentGenerateService } from '#app/service/document.generate.service.js';
import { DocumentType } from '#app/modules/document/document.enum.js';

@JsonController('/api/v1/pdf')
export class InvoiceCreateController {
    /**
     * @swagger
     * /api/v1/pdf/invoice:
     *   post:
     *     summary: Create invoice
     *     description: Create an invoice document based on the provided input data.
     *     operationId: createInvoice
     *     requestBody:
     *       description: Input data for creating an invoice
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/InvoiceCreateRequest'
     *     responses:
     *       '200':
     *         description: Invoice successfully created
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/DocumentRequestResponse'
     *       '401':
     *         $ref: '#/components/responses/ServerError'
     *       '500':
     *         $ref: '#/components/responses/ServerError'
     *     security:
     *       - bearerAuth: []
     *     tags:
     *       - Document
     */
    @AuthorizedUser([UserRole.ADMIN])
    @HttpCode(200)
    @Post('/invoice')
    async create(
        @TypedBody({ required: true, typeSchema: InvoiceCreateRequest })
        input: InvoiceCreateRequest,
        @Ctx() ctx: Context,
    ): Promise<DocumentRequestResponse> {
        const generate = new DocumentGenerateService(DocumentType.invoice);

        const result = await generate.run(input);

        if (ctx.request.body && typeof ctx.request.body === 'object' && 'url' in ctx.request.body)
            ctx.request.body.url = result.url;
        if (
            ctx.request.body &&
            typeof ctx.request.body === 'object' &&
            'file_name' in ctx.request.body
        )
            ctx.request.body.file_name = result.file_name;
        return result;
    }
}
