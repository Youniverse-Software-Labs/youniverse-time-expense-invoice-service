/**
 * Koa Server Executable Daemon
 * ============================
 * Contains the implementation of a Koa server.
 */
import http from 'http';
import Koa, { DefaultState } from 'koa';
import bodyParser from 'koa-bodyparser';
import helmet from 'koa-helmet';
import cors from '@koa/cors';
import { useKoaServer } from 'routing-controllers';
import { IAppConfig } from '#app/configs/app-config.interface.js';
import { HealthController } from './health/health.controller.js';
import { ApplicationContext } from './api-server.types.js';
import { koaSwagger } from 'koa2-swagger-ui';
import { KOA_SWAGGER_CONFIG, SwaggerController } from './swagger/index.js';
import { AbstractDaemon } from '#app/shared/abstract.daemon.js';
import {
    KoaAuthorizationService,
    KoaAuthorizationTokenMiddleware,
} from '#app/shared/authorization/plugins/koa/index.js';
import { KoaServerAlsMiddleware } from '#app/shared/async-local-storage/plugins/koa/index.js';
import { KoaServerRequestIdMiddleware } from '#app/shared/logging/plugins/koa/index.js';
import { KoaErrorMiddleware } from '#app/shared/error/plugins/routing-controllers/index.js';
import { getLogger } from '#app/shared/logging/index.js';
import { DeleteDocumentController } from './pdf/delete.document.controller.js';
import { InvoiceCreateController } from './pdf/invoice.create.controller.js';
import { LetterCreateController } from './pdf/letter.create.controller.js';
import { OfferCreateController } from './pdf/offer.create.controller.js';
import { OfferRetrieveController } from './pdf/offer.retrieve.controller.js';
import { PdfDownloadController } from './pdf/pdf.documentation.controller.js';
import { DocumentQueryController } from './pdf/query.document.controller.js';
import { TimesheetCreateController } from './pdf/timesheet.create.controller.js';

export class ApiServerDaemon extends AbstractDaemon<IAppConfig> {
    private koaServer: http.Server;

    constructor(protected appConfig: IAppConfig) {
        super(appConfig);
    }

    get server(): http.Server {
        return this.koaServer;
    }

    async boot(): Promise<void> {
        const authentication = new KoaAuthorizationService({
            azureIsAuthorize: this.appConfig.azure.isAuthorize,
            azureIdentityIssuerUri: this.appConfig.azure.identityIssuerUri,
        });
        this.setupExecpetionHandling();
        const app = new Koa<DefaultState, ApplicationContext>();
        /**
         * Path recognition is as of yet implemented in CommonJS
         * Refer controller directly until "routing-controller" implements it in ESM
         */
        const controllers = [
            HealthController,
            DeleteDocumentController,
            InvoiceCreateController,
            LetterCreateController,
            OfferCreateController,
            OfferRetrieveController,
            PdfDownloadController,
            DocumentQueryController,
            TimesheetCreateController,
        ] as never[];
        /**
         * Conditionally expose Swagger documentation (security)
         */
        if (this.appConfig.isExposeSwagger) {
            controllers.push(SwaggerController as never);
            app.use(koaSwagger(KOA_SWAGGER_CONFIG));
        }
        app.use(KoaServerAlsMiddleware);
        app.use(KoaServerRequestIdMiddleware);
        app.use(KoaAuthorizationTokenMiddleware);
        app.use(koaSwagger(KOA_SWAGGER_CONFIG));
        app.use(cors());
        app.use(helmet());
        app.use(bodyParser({ enableTypes: ['json', 'form', 'text'] }));
        app.use(KoaErrorMiddleware);
        useKoaServer<DefaultState>(app, {
            controllers,
            defaultErrorHandler: false,
            authorizationChecker: (parameters, roles) =>
                authentication.authorizationChecker(parameters, roles),
            currentUserChecker: parameters => authentication.currentUserChecker(parameters),
        });

        this.koaServer = http.createServer(app.callback());
    }

    async start(): Promise<void> {
        this.server.listen({ port: this.appConfig.http.port });
        const address = this.server.address()?.valueOf();
        getLogger().info('Started Koa server at %s', address);
    }

    async stop(code = 0): Promise<void> {
        if (this.server) {
            this.server.close();
            getLogger().info('Koa server shut down!');
        }
        process.exit(code);
    }

    private setupExecpetionHandling() {
        const l = getLogger();
        process.on('uncaughtException', async exception => {
            l.error('Uncaught Exception', { e: exception });
            await this.stop(1);
        });

        process.on('unhandledRejection', (reason, promise) => {
            l.error('Unhandled Rejection', { reason: reason, promise: promise });
        });

        process.on('SIGINT', () => this.stop(0));
        process.on('SIGTERM', () => this.stop(0));
    }
}
