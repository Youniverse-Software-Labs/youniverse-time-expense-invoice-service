import { JsonController, Get, HttpCode, Ctx } from 'routing-controllers';
import { Context } from 'koa';
import fs from 'node:fs';
import { UserRole } from '#app/shared/authorization/tool/authorization.user.role.js';
import { AuthorizedUser } from '#app/shared/authorization/plugins/koa/index.js';
import { docs } from '#app/doc/index.js';
import { marked } from 'marked';

@JsonController('/api/v1/pdf')
export class OfferRetrieveController {
    /**
     * @swagger
     * /api/v1/pdf/offer:
     *   get:
     *     summary: Retrieve offer document
     *     description: Retrieve and return an offer document as HTML.
     *     operationId: retrieveOffer
     *     responses:
     *       '200':
     *         description: Offer document retrieved successfully as HTML
     *         content:
     *           text/html:
     *             schema:
     *               type: string
     *               example: "<html>...</html>"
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
    @Get('/offer')
    async retrieve(@Ctx() ctx: Context): Promise<Context> {
        const offer = fs.readFileSync(docs.offer, 'utf8');
        const html = marked(offer);
        ctx.type = 'html';
        ctx.body = html;
        return ctx;
    }
}
