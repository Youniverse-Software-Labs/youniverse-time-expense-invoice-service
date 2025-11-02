import { JsonController, Post, HttpCode, Ctx } from 'routing-controllers';
import { Context } from 'koa';
import { TypedBody } from '#app/shared/body-parse/index.js';
import { UserRole } from '#app/shared/authorization/tool/authorization.user.role.js';
import { TimesheetCreateRequest } from './request/index.js';
import { AuthorizedUser } from '#app/shared/authorization/plugins/koa/index.js';
import { DocumentRequestResponse } from './response/index.js';
import { DocumentGenerateService } from '#app/service/document.generate.service.js';
import { DocumentType } from '#app/modules/document/document.enum.js';

@JsonController('/api/v1/pdf')
export class TimesheetCreateController {
    /**
     * @swagger
     * /api/v1/pdf/timesheet:
     *   post:
     *     summary: Create timesheet
     *     description: Create timesheet
     *     operationId: createTimesheet
     *     requestBody:
     *       description: Input data for the account
     *       required: true
     *       content:
     *         application/json:
     *           schema:
     *             $ref: '#/components/schemas/TimesheetCreateRequest'
     *     responses:
     *       '200':
     *         description: Successful response
     *         content:
     *           application/json:
     *             schema:
     *               $ref: '#/components/schemas/DocumentRequestResponse'
     *       '401':
     *           $ref: '#/components/responses/ServerError'
     *       '500':
     *           $ref: '#/components/responses/ServerError'
     */
    @AuthorizedUser([UserRole.ADMIN])
    @HttpCode(200)
    @Post('/timesheet')
    async create(
        @TypedBody({ required: true, typeSchema: TimesheetCreateRequest })
        input: TimesheetCreateRequest,
        @Ctx() ctx: Context,
    ): Promise<DocumentRequestResponse> {
        const generate = new DocumentGenerateService(DocumentType.timesheet);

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
