import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as path from 'path';
import { In, Repository } from 'typeorm';
import { CallRecord } from '../call-record/entities/call-record.entity';
import { FieldVisitAttachment } from '../field-visit/entities/field-visit-attachment.entity';
import { Note } from '../note/entities/note.entity';
import { SmsLog } from '../sayqal-sms/entities/sms-log.entity';
import { User } from '../user/entities/user.entity';
import { CaseDocument } from './entities/case-document.entity';
import { Case } from './entities/case.entity';

export interface CommunicationRecordDto {
  id: string;
  caseId: string;
  type: string;
  description: string;
  date: string;
  createdBy: string;
  status?: string;
}

export interface CaseDocumentRecordDto {
  id: number;
  caseId: string;
  name: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  uploadedBy?: string;
  url: string;
}

export type CommunicationSortOrder = 'asc' | 'desc';

@Injectable()
export class CaseCommunicationsService {
  private static readonly DEFAULT_LIMIT = 50;
  private static readonly MAX_LIMIT = 1000;

  constructor(
    @InjectRepository(Case) private caseRepository: Repository<Case>,
    @InjectRepository(CallRecord) private callRecordRepository: Repository<CallRecord>,
    @InjectRepository(SmsLog) private smsLogRepository: Repository<SmsLog>,
    @InjectRepository(Note) private noteRepository: Repository<Note>,
    @InjectRepository(FieldVisitAttachment)
    private attachmentRepository: Repository<FieldVisitAttachment>,
    @InjectRepository(CaseDocument)
    private caseDocumentRepository: Repository<CaseDocument>,
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  async listCommunications(
    caseId: number,
    options?: {
      limit?: number;
      sort?: CommunicationSortOrder;
    },
  ): Promise<CommunicationRecordDto[]> {
    const foundCase = await this.getCaseWithAccount(caseId);
    if (!foundCase.account) {
      return [];
    }

    const limit = this.normalizeLimit(options?.limit);
    const sortOrder = this.toSortOrder(options?.sort);
    const queueLimit = limit;

    const [callRecords, smsRecords, notes] = await Promise.all([
      this.callRecordRepository.find({
        where: { account: { id: foundCase.account.id } },
        relations: ['agent'],
        order: { startTime: sortOrder },
        take: queueLimit,
      }),
      this.smsLogRepository.find({
        where: { account_id: foundCase.account.id },
        order: { createdAt: sortOrder },
        take: queueLimit,
      }),
      this.noteRepository.find({
        where: { account: { id: foundCase.account.id } },
        relations: ['user'],
        order: { createdAt: sortOrder },
        take: queueLimit,
      }),
    ]);

    const userIds = Array.from(
      new Set(
        smsRecords
          .map((sms) => sms.userId)
          .filter((id): id is number => typeof id === 'number'),
      ),
    );
    const userMap = new Map<number, string>();
    if (userIds.length > 0) {
      const users = await this.userRepository.find({
        where: { id: In(userIds) },
      });
      users.forEach((user) => userMap.set(user.id, user.name));
    }

    const communications: CommunicationRecordDto[] = [
      ...callRecords.map((call) => this.mapCallRecord(call, caseId)),
      ...smsRecords.map((sms) => this.mapSmsRecord(sms, caseId, userMap)),
      ...notes.map((note) => this.mapNoteRecord(note, caseId)),
    ];

    const sorted = communications.sort((a, b) => {
      const first = new Date(a.date).getTime();
      const second = new Date(b.date).getTime();
      return sortOrder === 'ASC' ? first - second : second - first;
    });

    return sorted.slice(0, limit);
  }

  async listDocuments(caseId: number): Promise<CaseDocumentRecordDto[]> {
    await this.getCaseWithAccount(caseId);
    const caseKey = String(caseId);

    const [attachments, documents] = await Promise.all([
      this.attachmentRepository.find({
        where: { task: { caseId: caseKey } },
        relations: ['task', 'uploader'],
        order: { createdAt: 'DESC' },
      }),
      this.caseDocumentRepository.find({
        where: { caseId },
        relations: ['uploader'],
        order: { createdAt: 'DESC' },
      }),
    ]);

    const combined: CaseDocumentRecordDto[] = [
      ...attachments.map((attachment) => this.mapAttachmentRecord(attachment, caseKey)),
      ...documents.map((doc) => this.mapCaseDocumentRecord(doc, caseKey)),
    ];

    return combined.sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime(),
    );
  }

  async createDocument(
    caseId: number,
    file: Express.Multer.File,
    userId?: number,
  ): Promise<CaseDocumentRecordDto> {
    await this.getCaseWithAccount(caseId);
    const caseKey = String(caseId);
    const absolutePath = path.resolve(file.path);
    const extension = path.extname(file.originalname).replace('.', '').toUpperCase();
    const document = this.caseDocumentRepository.create({
      caseId,
      fileName: file.filename,
      originalName: file.originalname,
      filePath: absolutePath,
      mimeType: file.mimetype,
      fileSize: file.size,
      fileType: extension || file.mimetype || 'document',
      uploadedBy: userId,
    });

    const saved = await this.caseDocumentRepository.save(document);
    const fullyLoaded = await this.caseDocumentRepository.findOne({
      where: { id: saved.id },
      relations: ['uploader'],
    });

    if (!fullyLoaded) {
      throw new NotFoundException('Uploaded document could not be loaded');
    }

    return this.mapCaseDocumentRecord(fullyLoaded, caseKey);
  }

  async getDocumentAttachment(caseId: number, documentId: number) {
    await this.getCaseWithAccount(caseId);
    const caseKey = String(caseId);

    const attachment = await this.attachmentRepository.findOne({
      where: { id: documentId },
      relations: ['task'],
    });

    if (attachment && attachment.task?.caseId === caseKey) {
      return {
        filePath: attachment.filePath,
        downloadName: attachment.originalName,
        mimeType: attachment.mimeType,
      };
    }

    const caseDocument = await this.caseDocumentRepository.findOne({
      where: { id: documentId, caseId },
    });

    if (!caseDocument) {
      throw new NotFoundException('Document not found');
    }

    return {
      filePath: caseDocument.filePath,
      downloadName: caseDocument.originalName,
      mimeType: caseDocument.mimeType,
    };
  }

  private normalizeLimit(limit?: number): number {
    if (!limit || limit <= 0) {
      return CaseCommunicationsService.DEFAULT_LIMIT;
    }
    return Math.min(limit, CaseCommunicationsService.MAX_LIMIT);
  }

  private toSortOrder(sort?: CommunicationSortOrder): 'ASC' | 'DESC' {
    return sort === 'asc' ? 'ASC' : 'DESC';
  }

  private async getCaseWithAccount(caseId: number): Promise<Case> {
    const foundCase = await this.caseRepository.findOne({
      where: { id: caseId },
      relations: ['account'],
    });

    if (!foundCase) {
      throw new NotFoundException(`Case with ID ${caseId} not found`);
    }

    return foundCase;
  }

  private mapCallRecord(call: CallRecord, caseId: number): CommunicationRecordDto {
    const descriptionParts: string[] = [];
    if (call.disposition) descriptionParts.push(call.disposition);
    if (call.remark) descriptionParts.push(call.remark);
    if (call.duration) {
      const minutes = Math.floor(call.duration / 60);
      const seconds = call.duration % 60;
      descriptionParts.push(`${minutes}m ${seconds}s`);
    }

    const date = call.startTime ?? call.endTime ?? new Date();

    return {
      id: `call-${call.id}`,
      caseId: String(caseId),
      type: call.callType === 'inbound' ? 'Inbound Call' : 'Outbound Call',
      description: descriptionParts.filter(Boolean).join(' • ') || 'Call logged',
      date: date.toISOString(),
      createdBy: call.agent?.name ?? call.callerName ?? 'System',
      status: call.status,
    };
  }

  private mapSmsRecord(
    sms: SmsLog,
    caseId: number,
    userMap: Map<number, string>,
  ): CommunicationRecordDto {
    const date = sms.createdAt ?? new Date();
    const status = sms.status ?? (sms.scheduled ? 'scheduled' : 'pending');

    return {
      id: `sms-${sms.id}`,
      caseId: String(caseId),
      type: 'SMS',
      description: sms.text?.trim() || 'SMS message',
      date: date.toISOString(),
      createdBy: sms.userId ? userMap.get(sms.userId) ?? 'System' : 'System',
      status,
    };
  }

  private mapNoteRecord(note: Note, caseId: number): CommunicationRecordDto {
    const date = note.createdAt ?? new Date();
    const parts = [note.title, note.content].filter(Boolean);

    return {
      id: `note-${note.id}`,
      caseId: String(caseId),
      type: 'Note',
      description: parts.join(' — ') || 'Note added to case',
      date: date.toISOString(),
      createdBy: note.user?.name ?? 'System',
      status: note.type,
    };
  }

  private mapAttachmentRecord(
    attachment: FieldVisitAttachment,
    caseKey: string,
  ): CaseDocumentRecordDto {
    return {
      id: attachment.id,
      caseId: caseKey,
      name: attachment.originalName || attachment.fileName,
      fileType: attachment.fileType || attachment.mimeType || 'document',
      fileSize: attachment.fileSize,
      uploadedAt: attachment.createdAt?.toISOString() ?? new Date().toISOString(),
      uploadedBy: attachment.uploader?.name ?? 'Field Visit',
      url: `/api/cases/${caseKey}/documents/${attachment.id}/download`,
    };
  }

  private mapCaseDocumentRecord(document: CaseDocument, caseKey: string): CaseDocumentRecordDto {
    return {
      id: document.id,
      caseId: caseKey,
      name: document.originalName,
      fileType: document.fileType,
      fileSize: document.fileSize,
      uploadedAt: document.createdAt?.toISOString() ?? new Date().toISOString(),
      uploadedBy: document.uploader?.name ?? 'System',
      url: `cases/${caseKey}/documents/${document.id}/download`,
    };
  }
}
