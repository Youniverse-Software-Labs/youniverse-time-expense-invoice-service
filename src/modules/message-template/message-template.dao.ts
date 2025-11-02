import { BaseEntity, Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'message_templates' })
export class MessageTemplateDao extends BaseEntity {
    @PrimaryGeneratedColumn('increment')
    id: number;

    @Column({ type: 'varchar', length: 15, nullable: false, name: 'document_type' })
    documentType: string;

    @Column({ type: 'varchar', length: 15, nullable: false, name: 'message_type' })
    messageType: string;

    @Column({ type: 'text', nullable: false })
    message: string;
}
