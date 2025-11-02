import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialMigration1729629610648 implements MigrationInterface {
    name = 'InitialMigration1729629610648';

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            CREATE TABLE documents (
                id SERIAL PRIMARY KEY,
                document_name VARCHAR(250) NOT NULL,
                storage_key VARCHAR(250) NOT NULL,
                storage_type VARCHAR(250) NOT NULL,
                request JSON NOT NULL,
                created_at Timestamp NOT NULL,
                document_type VARCHAR(15) NOT NULL,
                file_name TEXT NOT NULL
            );

        `);
        await queryRunner.query(`
            CREATE TABLE message_templates (
                id SERIAL PRIMARY KEY,
                document_type VARCHAR(15) NOT NULL,
                message_type VARCHAR(15) NOT NULL,
                message Text NOT NULL
            );

            INSERT INTO message_templates (document_type, message_type, message)
            VALUES
                ('offer', 'introduction', 'Dear Sir or Madam,\nThank you very much for your inquiry. We are pleased to present you with the following offer:\n'),
                ('invoice', 'introduction', 'Dear Sir or Madam,\nWe are invoicing the following items for {_services}:\n'),
                ('offer', 'closing', 'This is a non-binding cost estimate.\n\nThe offer is valid for {_due_days} days from the date of submission. If you would like to accept the offer, please return the signed copy to:\n\noffer@examplecompany.com\n\nWe will start the work no earlier than {_startDate}, and will stay in close contact with your designated representative ({_customer_contact_person}).'),
                ('invoice', 'closing', 'Please transfer the total amount of {_total} within {_due_days} days after receiving the invoice, and include the invoice number as the payment reference.\n\nPlease use the following bank details:\n\nExample Company Ltd.\nIBAN: DE00 0000 0000 0000 0000 00\nBIC: DEUTDEXXXXX\n\n\nWe sincerely thank you for your business and hope you are satisfied with our work!\n'),
                ('generic', 'greetings', 'Kind regards');
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            DROP TABLE IF EXISTS documents;
        `);
        await queryRunner.query(`
            DROP TABLE IF EXISTS message_templates;
        `);
    }
}
