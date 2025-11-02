import swaggerJsdoc from 'swagger-jsdoc';
import { AUTHORIZATION_TOKEN_HEADER } from '#app/shared/authorization/tool/index.js';
import * as PdfRequestTypes from '#app/api/pdf/request/index.js';
import * as PdfResponseTypes from '#app/api/pdf/response/index.js';

const options: swaggerJsdoc.Options = {
    failOnErrors: true,
    definition: {
        openapi: '3.0.0',
        info: {
            title: process.env.npm_package_name || '',
            version: process.env.npm_package_version || '',
            description: process.env.npm_package_description || '',
        },
        components: {
            schemas: {
                ...PdfRequestTypes,
                ...PdfResponseTypes,
            },
            securitySchemes: {
                BearerAuth: {
                    type: 'http',
                    name: AUTHORIZATION_TOKEN_HEADER,
                    in: 'header',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            responses: {
                ServerError: {
                    type: 'object',
                    properties: {
                        name: { type: 'string' },
                        message: { type: 'string' },
                        properties: { type: 'object' },
                        type: { type: 'string', enum: ['ServerError'] },
                    },
                },
            },
        },
    },
    apis: ['./**/*.controller.ts'],
};

export const openapiSpecification = () => swaggerJsdoc(options);
