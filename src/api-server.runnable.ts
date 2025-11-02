/**
 * Server (Runnable)
 * =================
 * Starts HTTP server (Koa REST) with all the bells and whistles
 */
import { appConfig, dataSource } from '#app/configs/index.js';
import { getLogger } from '#app/shared/logging/index.js';
import { Application } from '#app/shared/application.js';
import { ApiServerDaemon } from '#app/api/api-server.daemon.js';

(async () => {
    getLogger().info('Booting app...');
    const app = new Application({ appConfig, daemons: [new ApiServerDaemon(appConfig)] });
    await app.boot();

    getLogger().info('Creating database connection...');
    await dataSource.initialize();

    getLogger().info('Starting daemons...');
    await app.start();
})();
