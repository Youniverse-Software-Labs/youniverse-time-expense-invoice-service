import { JsonController, Get, HttpCode, QueryParams } from 'routing-controllers';
import { UserRole } from '#app/shared/authorization/tool/authorization.user.role.js';
import { AuthorizedUser } from '#app/shared/authorization/plugins/koa/index.js';
import { DocumentResponse } from './response/document.response.js';
import { dataSource } from '#app/configs/typeorm.config.js';

@JsonController('/api/v1/pdf')
export class DocumentQueryController {
    /**
     * @swagger
     * /api/v1/pdf/query:
     *   get:
     *     summary: Query documents
     *     description: Retrieve documents based on various query parameters such as search text, cash, hours, and date filters.
     *     operationId: queryDocuments
     *     parameters:
     *       - in: query
     *         name: searchtext
     *         required: false
     *         description: Text to search in document names.
     *         schema:
     *           type: string
     *       - in: query
     *         name: cash
     *         required: false
     *         description: Filter for total cash billed (e.g., '>=1000').
     *         schema:
     *           type: string
     *       - in: query
     *         name: hours
     *         required: false
     *         description: Filter for total hours billed (e.g., '<50').
     *         schema:
     *           type: string
     *       - in: query
     *         name: year
     *         required: false
     *         description: Filter by year of creation (e.g., '=2023').
     *         schema:
     *           type: string
     *       - in: query
     *         name: month
     *         required: false
     *         description: Filter by month of creation (e.g., '<=12').
     *         schema:
     *           type: string
     *       - in: query
     *         name: day
     *         required: false
     *         description: Filter by day of creation (e.g., '>15').
     *         schema:
     *           type: string
     *     responses:
     *       '200':
     *         description: A list of documents matching the query parameters
     *         content:
     *           application/json:
     *             schema:
     *               type: array
     *               items:
     *                 $ref: '#/components/schemas/DocumentResponse'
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
    @Get('/query')
    async query(
        @QueryParams()
        query: {
            searchtext?: string;
            cash?: string;
            hours?: string;
            year?: string;
            month?: string;
            day?: string;
        },
    ): Promise<DocumentResponse> {
        const searchtext = query.searchtext || ' ';
        const cash = this.extractOperatorAndNumber(query.cash);
        const hours = this.extractOperatorAndNumber(query.hours);
        const year = this.extractOperatorAndNumber(query.year);
        const month = this.extractOperatorAndNumber(query.month);
        const day = this.extractOperatorAndNumber(query.day);

        const result = await dataSource.manager.query(
            `
                    SELECT id,
                           created_at,
                           document_name,
                           request ->> 'url' as url,
                           request -> 'details' ->> 'type' as document_type,
                           request -> 'customer' ->> 'name' as name,
                           request -> 'details' ->> 'company_contact_person' as creator,
                           request -> 'details' ->> 'document_name' as title,
                           request -> 'details' ->> 'totalHoursBilled' as hours,
                           request -> 'details' ->> 'totalCash' as cash
                    FROM documents
                    WHERE document_name ILIKE $1
                       OR ((request -> 'details' ->> 'totalHoursBilled')::numeric ${hours.operator} $2)
                       OR ((request->'details'->>'totalCash')::numeric ${cash.operator} $3)
                       OR (DATE_PART('year', created_at)::numeric ${year.operator} $4)
                       OR (DATE_PART('month', created_at)::numeric ${month.operator} $5)
                       OR (DATE_PART('day', created_at)::numeric ${day.operator} $6)
                       OR (request::Text ILIKE $1)
                    ORDER BY created_at DESC;`,
            [`%${searchtext}%`, hours.number, cash.number, year.number, month.number, day.number],
        );
        return result;
    }

    extractOperatorAndNumber(input?: string) {
        const regex = /^(>=|<=|=|<|>)(\d+)$/;
        const match = regex.exec(input || '');
        if (match) {
            const operator = match[1];
            const number = parseInt(match[2]);
            return { operator, number };
        } else {
            const operator = '<';
            const number = 0;
            return { operator, number };
        }
    }
}
