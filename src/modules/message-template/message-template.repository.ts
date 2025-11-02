import { dataSource } from '#app/configs/index.js';
import { MessageTemplateDao } from './message-template.dao.js';

export const MessageTemplateRepository = dataSource.getRepository(MessageTemplateDao).extend({
    async getMessageTemplate(
        documentType: string,
        messageType: string,
    ): Promise<string | undefined> {
        const result = await this.findOne({ where: { documentType, messageType } });
        return result?.message.replace(/\\n/g, '\n');
    },
});
