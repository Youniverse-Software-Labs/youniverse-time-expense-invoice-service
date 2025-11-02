import { dataSource } from '#app/configs/index.js';
import { DocumentDao } from './document.dao.js';

export const DocumentRepository = dataSource.getRepository(DocumentDao).extend({});
