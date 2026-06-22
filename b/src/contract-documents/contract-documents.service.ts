import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import puppeteer from 'puppeteer';
import { Repository } from 'typeorm';
import { User } from '../user/entities/user.entity';
import { CreateContractDocumentDto } from './dto/create-contract-document.dto';
import { ContractDocumentVersion } from './entities/contract-document-version.entity';
import { ContractDocument } from './entities/contract-document.entity';

type ValidationResult = {
  isValid: boolean;
  errors: Array<{ field: string; message: string }>;
  warnings: Array<{ field: string; message: string }>;
};

const validateContractDocumentContent = (contentHtml: string): ValidationResult => {
  const errors: Array<{ field: string; message: string }> = [];
  const warnings: Array<{ field: string; message: string }> = [];

  const text = (contentHtml || '').replace(/<[^>]+>/g, '').trim();
  if (!text || text.length < 100) {
    errors.push({ field: 'content', message: 'Document content must be at least 100 characters' });
  }

  const html = contentHtml || '';

  const requiredGroups: Array<{ newKey: string; legacyKey?: string }> = [
    { newKey: '{{USER_NAME}}', legacyKey: '{{DEBTOR_NAME}}' },
    { newKey: '{{PASSPORT_NUMBER}}', legacyKey: '{{DEBT_AMOUNT}}' },
    { newKey: '{{PINFL}}' },
  ];

  const missingNew = requiredGroups
    .filter((g) => !html.includes(g.newKey))
    .map((g) => g.newKey);

  // Recommend the new placeholders, but don't hard-fail older saved templates.
  if (missingNew.length > 0) {
    warnings.push({
      field: 'keywords',
      message: `Missing recommended keywords: ${missingNew.join(', ')}`,
    });
  }

  const deprecatedUsed: string[] = [];
  for (const g of requiredGroups) {
    if (g.legacyKey && html.includes(g.legacyKey)) deprecatedUsed.push(g.legacyKey);
  }
  if (deprecatedUsed.length > 0) {
    warnings.push({
      field: 'keywords',
      message: `Deprecated keywords detected: ${deprecatedUsed.join(', ')}. Please replace with {{USER_NAME}} / {{PASSPORT_NUMBER}}.`,
    });
  }

  return { isValid: errors.length === 0, errors, warnings };
};

@Injectable()
export class ContractDocumentsService {
  constructor(
    @InjectRepository(ContractDocument)
    private readonly contractDocRepo: Repository<ContractDocument>,
    @InjectRepository(ContractDocumentVersion)
    private readonly versionRepo: Repository<ContractDocumentVersion>,
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
  ) {}

  async list() {
    return await this.contractDocRepo.find({
      order: { updatedAt: 'DESC' },
      relations: ['currentVersion', 'fieldAgents', 'createdBy'],
    });
  }

  async listByFieldAgent(userId: number) {
    const id = Number(userId);
    if (!id) throw new BadRequestException('Invalid user id');

    return await this.contractDocRepo
      .createQueryBuilder('doc')
      .distinct(true)
      .innerJoin(
        'contract_document_field_agents',
        'cfa',
        'cfa.contract_document_id = doc.id AND cfa.user_id = :userId',
        { userId: id },
      )
      .leftJoinAndSelect('doc.currentVersion', 'currentVersion')
      .leftJoinAndSelect('doc.fieldAgents', 'fieldAgents')
      .where('cfa.user_id = :userId', { userId: id })
      .andWhere('cfa.is_rejected = 0')
      .orderBy('doc.updatedAt', 'DESC')
      .getMany();
  }

  async setMyDecision(contractDocumentId: number, userId: number, decision: 'accept' | 'reject') {
    const docId = Number(contractDocumentId);
    const uid = Number(userId);
    if (!docId) throw new BadRequestException('Invalid contract document id');
    if (!uid) throw new BadRequestException('Invalid user id');
    if (decision !== 'accept' && decision !== 'reject') {
      throw new BadRequestException('Invalid decision');
    }

    const assignment = await this.contractDocRepo.query(
      'SELECT 1 FROM contract_document_field_agents WHERE contract_document_id = ? AND user_id = ? LIMIT 1',
      [docId, uid],
    );

    if (!assignment?.length) {
      throw new NotFoundException('Contract document is not assigned to this user');
    }

    const isRejected = decision === 'reject' ? 1 : 0;

    await this.contractDocRepo.query(
      'UPDATE contract_document_field_agents SET is_rejected = ? WHERE contract_document_id = ? AND user_id = ?',
      [isRejected, docId, uid],
    );

    return { success: true };
  }

  async getById(id: number) {
    const doc = await this.contractDocRepo.findOne({
      where: { id },
      relations: ['currentVersion', 'versions', 'fieldAgents'],
    });
    if (!doc) throw new NotFoundException('Contract document not found');
    return doc;
  }

  async delete(contractDocumentId: number) {
    const id = Number(contractDocumentId);
    if (!id) throw new BadRequestException('Invalid contract document id');

    const doc = await this.contractDocRepo.findOne({ where: { id } });
    if (!doc) throw new NotFoundException('Contract document not found');

    // Defensive: clear circular reference before delete (doc -> currentVersion, version -> doc)
    await this.contractDocRepo
      .createQueryBuilder()
      .update(ContractDocument)
      .set({ currentVersion: null })
      .where('id = :id', { id })
      .execute();

    await this.contractDocRepo.delete(id);
    return { success: true };
  }

  private async getValidFieldAgents(userIds: number[]): Promise<User[]> {
    const uniqueIds = Array.from(new Set((userIds || []).map((n) => Number(n)).filter(Boolean)));
    if (uniqueIds.length === 0) return [];

    const users = await this.userRepo
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .where('user.id IN (:...ids)', { ids: uniqueIds })
      .andWhere('user.status = :status', { status: 'active' })
      .andWhere('role.level = :level', { level: 4 })
      .getMany();

    if (users.length !== uniqueIds.length) {
      throw new BadRequestException('One or more selected users are not active field agents');
    }

    return users;
  }

  async create(dto: CreateContractDocumentDto, createdByUserId?: number) {
    const validation = validateContractDocumentContent(dto.contentHtml);
    if (!validation.isValid) {
      throw new BadRequestException(validation.errors[0]?.message || 'Invalid document');
    }

    const createdBy = createdByUserId
      ? await this.userRepo.findOne({ where: { id: createdByUserId } })
      : null;

    const doc = this.contractDocRepo.create({
      title: dto.title,
      originalFileName: dto.originalFileName,
      fileExt: dto.fileExt,
      mimeType: dto.mimeType,
      fileSize: dto.fileSize,
      storageUrl: dto.storageUrl,
      createdBy: createdBy || null,
    });

    const savedDoc = await this.contractDocRepo.save(doc);

    const version = this.versionRepo.create({
      contractDocument: savedDoc,
      versionNo: 1,
      contentHtml: dto.contentHtml,
      savedBy: createdBy || null,
    });
    const savedVersion = await this.versionRepo.save(version);

    savedDoc.currentVersion = savedVersion;

    if (dto.fieldAgentIds?.length) {
      const fieldAgents = await this.getValidFieldAgents(dto.fieldAgentIds);
      savedDoc.fieldAgents = fieldAgents;
    } else {
      savedDoc.fieldAgents = [];
    }

    await this.contractDocRepo.save(savedDoc);

    return await this.getById(savedDoc.id);
  }

  async addVersion(contractDocumentId: number, contentHtml: string, savedByUserId?: number) {
    const doc = await this.contractDocRepo.findOne({
      where: { id: contractDocumentId },
      relations: ['versions'],
    });
    if (!doc) throw new NotFoundException('Contract document not found');

    const validation = validateContractDocumentContent(contentHtml);
    if (!validation.isValid) {
      throw new BadRequestException(validation.errors[0]?.message || 'Invalid document');
    }

    const nextVersionNo = (doc.versions?.reduce((max, v) => Math.max(max, v.versionNo), 0) || 0) + 1;

    const savedBy = savedByUserId
      ? await this.userRepo.findOne({ where: { id: savedByUserId } })
      : null;

    const version = this.versionRepo.create({
      contractDocument: doc,
      versionNo: nextVersionNo,
      contentHtml,
      savedBy: savedBy || null,
    });
    const savedVersion = await this.versionRepo.save(version);

    doc.currentVersion = savedVersion;
    await this.contractDocRepo.save(doc);

    return await this.getById(doc.id);
  }

  async setFieldAgents(contractDocumentId: number, userIds: number[]) {
    const doc = await this.contractDocRepo.findOne({
      where: { id: contractDocumentId },
      relations: ['fieldAgents'],
    });
    if (!doc) throw new NotFoundException('Contract document not found');

    const fieldAgents = await this.getValidFieldAgents(userIds);
    doc.fieldAgents = fieldAgents;
    await this.contractDocRepo.save(doc);

    return await this.getById(doc.id);
  }

  async validateContent(contentHtml: string): Promise<ValidationResult> {
    return validateContractDocumentContent(contentHtml);
  }

  private sanitizeFileName(name: string) {
    return String(name || 'contract')
      .replace(/[\\/:*?"<>|]+/g, '-')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private replaceAllUnsafe(text: string, search: string, replacement: string) {
    if (!text || !search) return text;
    // Avoid regex escaping issues; placeholders are literal strings.
    return text.split(search).join(replacement);
  }

  private applyContractTemplateValues(contentHtml: string, values: Record<string, string | undefined | null>) {
    let result = contentHtml || '';

    // Prefer new placeholders, but also support legacy ones for older templates.
    const pairs: Array<{ key: string; legacyKeys?: string[] }> = [
      { key: '{{USER_NAME}}', legacyKeys: ['{{DEBTOR_NAME}}'] },
      { key: '{{PASSPORT_NUMBER}}', legacyKeys: ['{{DEBT_AMOUNT}}'] },
      { key: '{{PINFL}}' },
    ];

    for (const p of pairs) {
      const value = values[p.key] ?? '';
      if (value) {
        result = this.replaceAllUnsafe(result, p.key, String(value));
        for (const legacyKey of p.legacyKeys || []) {
          result = this.replaceAllUnsafe(result, legacyKey, String(value));
        }
      }
    }

    return result;
  }

  async generatePdf(contractDocumentId: number, userId?: number): Promise<{ buffer: Buffer; fileName: string }> {
    const doc = await this.contractDocRepo.findOne({
      where: { id: Number(contractDocumentId) },
      relations: ['currentVersion'],
    });
    if (!doc) throw new NotFoundException('Contract document not found');

    const rawHtml = doc.currentVersion?.contentHtml;
    if (!rawHtml) throw new BadRequestException('Contract document has no current version');

    // Fill placeholders for the authenticated user (field-agent contracts).
    // If a value is missing we leave the placeholder as-is.
    let contentHtml = rawHtml;
    if (userId) {
      const user = await this.userRepo.findOne({ where: { id: Number(userId) } });
      if (user) {
        contentHtml = this.applyContractTemplateValues(rawHtml, {
          '{{USER_NAME}}': user.name || user.username,
          '{{PASSPORT_NUMBER}}': user.icNumber,
          // Best-effort: some environments store personal IDs differently.
          '{{PINFL}}': user.staffNo || user.legalCode,
        });
      }
    }

    const title = doc.title || 'Contract';
    const fullHtml = `<!doctype html><html><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${title}</title></head><body>${contentHtml}</body></html>`;

    const browser = await puppeteer.launch({
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    try {
      const page = await browser.newPage();
      await page.setContent(fullHtml, { waitUntil: 'networkidle0' });
      const buffer = await page.pdf({ format: 'A4', printBackground: true });

      const fileName = `${this.sanitizeFileName(title)}.pdf`;
      return { buffer: Buffer.from(buffer), fileName };
    } finally {
      await browser.close();
    }
  }
}
