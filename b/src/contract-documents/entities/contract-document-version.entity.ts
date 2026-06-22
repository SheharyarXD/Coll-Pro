import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { ContractDocument } from './contract-document.entity';

@Entity('contract_document_versions')
export class ContractDocumentVersion {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => ContractDocument, (d) => d.versions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'contract_document_id' })
  contractDocument: ContractDocument;

  @Column({ name: 'version_no', type: 'int' })
  versionNo: number;

  @Column({ name: 'content_html', type: 'longtext' })
  contentHtml: string;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'saved_by_user_id' })
  savedBy?: User | null;

  @Column({ name: 'saved_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  savedAt: Date;
}
