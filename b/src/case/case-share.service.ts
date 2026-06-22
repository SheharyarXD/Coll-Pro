import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { randomBytes } from 'crypto';
import { Repository } from 'typeorm';
import {
  CreatePrivateShareDto,
  CreatePublicShareDto,
  ShareResponseDto,
  ShareType,
} from './dto/create-share.dto';
import { CaseShare } from './entities/case-share.entity';
import { Case } from './entities/case.entity';

@Injectable()
export class CaseShareService {
  constructor(
    @InjectRepository(CaseShare)
    private caseShareRepository: Repository<CaseShare>,
    @InjectRepository(Case)
    private caseRepository: Repository<Case>,
  ) {}

  /**
   * Generate a unique share token
   */
  private generateToken(): string {
    return randomBytes(32).toString('hex'); // 64 character hex string
  }

  /**
   * Generate a public share link for a case
   */
  async generatePublicLink(
    caseId: number,
    userId: number,
    dto: CreatePublicShareDto,
  ): Promise<ShareResponseDto> {
    // Verify case exists
    const caseExists = await this.caseRepository.findOne({
      where: { id: caseId },
    });

    if (!caseExists) {
      throw new NotFoundException(`Case with ID ${caseId} not found`);
    }

    // Check if a public share already exists for this case
    const existingShare = await this.caseShareRepository.findOne({
      where: { caseId, shareType: ShareType.PUBLIC },
    });

    if (existingShare) {
      // Update expiration if provided
      if (dto.expiresAt) {
        existingShare.expiresAt = new Date(dto.expiresAt);
        await this.caseShareRepository.save(existingShare);
      }
      return this.formatShareResponse(existingShare);
    }

    // Create new public share
    const shareToken = this.generateToken();
    const newShare = this.caseShareRepository.create({
      caseId,
      shareToken,
      shareType: ShareType.PUBLIC,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
      createdBy: userId,
    });

    const savedShare = await this.caseShareRepository.save(newShare);
    return this.formatShareResponse(savedShare);
  }

  /**
   * Generate a private share link with email whitelist
   */
  async generatePrivateLink(
    caseId: number,
    userId: number,
    dto: CreatePrivateShareDto,
  ): Promise<ShareResponseDto> {
    // Verify case exists
    const caseExists = await this.caseRepository.findOne({
      where: { id: caseId },
    });

    if (!caseExists) {
      throw new NotFoundException(`Case with ID ${caseId} not found`);
    }

    if (!dto.allowedEmails || dto.allowedEmails.length === 0) {
      throw new BadRequestException(
        'At least one email address is required for private links',
      );
    }

    // Create new private share
    const shareToken = this.generateToken();
    const newShare = this.caseShareRepository.create({
      caseId,
      shareToken,
      shareType: ShareType.PRIVATE,
      allowedEmails: dto.allowedEmails,
      expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
      createdBy: userId,
    });

    const savedShare = await this.caseShareRepository.save(newShare);
    return this.formatShareResponse(savedShare);
  }

  /**
   * Verify share token and optionally check email for private links
   */
  async verifyShareToken(
    token: string,
    email?: string,
  ): Promise<{ valid: boolean; share?: CaseShare; reason?: string }> {
    const share = await this.caseShareRepository.findOne({
      where: { shareToken: token },
      relations: ['case'],
    });

    if (!share) {
      return { valid: false, reason: 'Invalid or expired link' };
    }

    // Check expiration
    if (share.expiresAt && new Date() > share.expiresAt) {
      return { valid: false, reason: 'Link has expired' };
    }

    // Check email for private links
    if (share.shareType === ShareType.PRIVATE) {
      if (!email) {
        // Include share so the controller can signal requiresEmail=true to the client
        return {
          valid: false,
          share,
          reason: 'Email required for private link',
        };
      }

      const allowedEmails = (share.allowedEmails || []).map((e) =>
        (e || '').trim().toLowerCase(),
      );
      const normalizedEmail = (email || '').trim().toLowerCase();
      if (!allowedEmails.includes(normalizedEmail)) {
        return {
          valid: false,
          share,
          reason: 'You are not authorized to access this link',
        };
      }
    }

    return { valid: true, share };
  }

  /**
   * Get case data via share token
   */
  async getSharedCase(token: string, email?: string): Promise<Case> {
    const verification = await this.verifyShareToken(token, email);

    if (!verification.valid) {
      throw new ForbiddenException(verification.reason);
    }

    const share = verification.share!;

    // Increment access count and update last accessed timestamp
    share.accessCount = (share.accessCount || 0) + 1;
    share.lastAccessedAt = new Date();
    await this.caseShareRepository.save(share);

    // Return the case data
    return share.case;
  }

  /**
   * Get all shares for a case
   */
  async getCaseShares(caseId: number): Promise<CaseShare[]> {
    return this.caseShareRepository.find({
      where: { caseId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Revoke (delete) a share
   */
  async revokeShare(shareId: number, userId: number): Promise<void> {
    const share = await this.caseShareRepository.findOne({
      where: { id: shareId },
    });

    if (!share) {
      throw new NotFoundException('Share link not found');
    }

    // Only allow creator to revoke
    if (share.createdBy !== userId) {
      throw new ForbiddenException('You can only revoke your own share links');
    }

    await this.caseShareRepository.remove(share);
  }

  /**
   * Revoke (delete) a share by token
   */
  async revokeShareByToken(token: string, userId: number): Promise<void> {
    const share = await this.caseShareRepository.findOne({
      where: { shareToken: token },
    });

    if (!share) {
      throw new NotFoundException('Share link not found');
    }

    if (share.createdBy !== userId) {
      throw new ForbiddenException('You can only revoke your own share links');
    }

    await this.caseShareRepository.remove(share);
  }

  /**
   * Format share response with full URL
   */
  private formatShareResponse(share: CaseShare): ShareResponseDto {
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    return {
      id: share.id,
      shareToken: share.shareToken,
      shareType: share.shareType as ShareType,
      shareUrl: `${baseUrl}/share/${share.shareToken}`,
      allowedEmails: share.allowedEmails ?? undefined,
      expiresAt: share.expiresAt ?? undefined,
      createdAt: share.createdAt,
    };
  }
}
