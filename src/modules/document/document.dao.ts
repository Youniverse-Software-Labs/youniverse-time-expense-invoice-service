import { BaseEntity, Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';
import { StorageType, DocumentType } from './document.enum.js';
import { TRequest } from './document.type.js';

@Entity({ name: 'documents' })
export class DocumentDao extends BaseEntity {
    @PrimaryGeneratedColumn('increment')
    id: number;

    @Column({ type: 'varchar', length: 250, nullable: false })
    documentName: string;

    @Column({ type: 'varchar', length: 250, nullable: false, name: 'storage_key' })
    storageKey: string;

    @Column({ type: 'varchar', length: 250, nullable: false, name: 'storage_type' })
    storageType: StorageType;

    @Column({ type: 'json', nullable: false })
    request: TRequest;

    @Column({ type: 'varchar', length: 15, nullable: false, name: 'document_type' })
    documentType: DocumentType;

    @Column({ type: 'text', nullable: false })
    fileName: string;

    @CreateDateColumn()
    createdAt: Date;
}
