import { Controller, Get, Param, Query } from '@nestjs/common';
import { CaseShareService } from './case-share.service';

/**
 * Public controller for accessing shared cases without authentication
 */
@Controller('share')
export class ShareController {
  constructor(private readonly caseShareService: CaseShareService) {}

  /**
   * Access a shared case via token
   * Query param: email (optional, required for private links)
   */
  @Get(':token')
  async getSharedCase(
    @Param('token') token: string,
    @Query('email') email?: string,
  ) {
    return this.caseShareService.getSharedCase(token, email);
  }

  /**
   * Verify if a share token is valid
   */
  @Get(':token/verify')
  async verifyToken(
    @Param('token') token: string,
    @Query('email') email?: string,
  ) {
    const result = await this.caseShareService.verifyShareToken(token, email);
    return {
      valid: result.valid,
      reason: result.reason,
      shareType: result.share?.shareType,
      requiresEmail: result.share?.shareType === 'private',
    };
  }
}
