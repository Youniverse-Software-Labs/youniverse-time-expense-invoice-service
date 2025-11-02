import 'reflect-metadata';
import 'dotenv/config';
import { DataSource, DataSourceOptions } from 'typeorm';
import { appConfig } from './app.config.js';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import { DirectoryScan } from '#app/directory-scan.js';
import { MessageTemplateDao } from '#app/modules/message-template/message-template.dao.js';
import { DocumentDao } from '#app/modules/document/document.dao.js';

const typeOrmOptionsConfiguration: DataSourceOptions = {
    type: 'postgres',
    host: appConfig.database.host,
    port: appConfig.database.port,
    username: appConfig.database.username,
    password: appConfig.database.password,
    database: appConfig.database.database,
    synchronize: false,
    logging: appConfig.database.logging,
    entities: [DocumentDao, MessageTemplateDao],
    migrations: [DirectoryScan.baseDir + '/migrations/**/*.{js,ts}'],
    namingStrategy: new SnakeNamingStrategy(),
};

export const dataSource: DataSource = new DataSource(typeOrmOptionsConfiguration);
