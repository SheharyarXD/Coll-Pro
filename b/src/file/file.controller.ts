import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  NotFoundException,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileService } from './file.service';
import { Response } from 'express';
import * as path from 'node:path';
import * as fs from 'node:fs';
import { pipeline } from 'stream/promises';
import * as mime from 'mime-types';
@Controller()
export class FileController {
  private readonly UPLOADS_ROOT = path.resolve(process.cwd(), '');
  constructor(private readonly fileService: FileService) {}
  @Post('upload-chunk')
  @UseInterceptors(FileInterceptor('chunk'))
  async uploadChunk(
    @UploadedFile() chunk: Express.Multer.File,
    @Body()
    body: {
      index: number;
      totalChunks: number;
      fileName: string;
    },
  ) {
    return await this.fileService.uploadChunk(chunk, body);
  }

  @Post('complete-upload')
  async completeUpload(
    @Body()
    body: {
      fileName: string;
    },
  ) {
    return await this.fileService.completeUpload(body);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(@UploadedFile() file: Express.Multer.File) {
    return await this.fileService.uploadFile(file);
  }
  @Post('file/stream')
  async streamFile(
    @Body() body: { filePath: string; fileName?: string },
    @Res() res: Response,
  ) {
    if (!body?.filePath) {
      throw new BadRequestException('filePath is required');
    }

    // Normalize input
    let relativePath = body.filePath.replace(/\\/g, '/');
    relativePath = relativePath.replace(/^\/+/, '');
    // relativePath = relativePath.replace(/^uploads\//i, '');

    const absolutePath = path.resolve(this.UPLOADS_ROOT, relativePath);

    // 🔒 Block path traversal
    if (!absolutePath.startsWith(this.UPLOADS_ROOT + path.sep)) {
      throw new ForbiddenException('Invalid path');
    }

    if (!fs.existsSync(absolutePath)) {
      throw new NotFoundException('File not found');
    }

    const stat = fs.statSync(absolutePath);
    if (!stat.isFile()) {
      throw new NotFoundException('Not a file');
    }

    // Headers for streaming download
    const contentType =
      (mime.lookup(absolutePath) as string) || 'application/octet-stream';

    const downloadName = body.fileName?.trim() || path.basename(absolutePath);

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', stat.size);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${downloadName}"`,
    );

    await pipeline(fs.createReadStream(absolutePath), res);
  }

  @Post('file/download')
  async downloadFile(
    @Body() body: { filePath: string; fileName?: string },
    @Res() res: Response,
  ) {
    let filePath = body?.filePath?.trim();
    if (!filePath) throw new BadRequestException('filePath is required');
    // normalize slashes
    filePath = filePath.replace(/\\/g, '/');

    // remove leading slash
    filePath = filePath.replace(/^\/+/, '');

    // Resolve requested path safely under uploads/
    const absolutePath = path.resolve(this.UPLOADS_ROOT, filePath);

    if (!absolutePath.startsWith(this.UPLOADS_ROOT + path.sep)) {
      throw new ForbiddenException('Invalid File path');
    }

    // Check file exists
    if (!fs.existsSync(absolutePath)) {
      throw new NotFoundException('File not found');
    }

    const stat = fs.statSync(absolutePath);
    if (!stat.isFile()) {
      throw new NotFoundException('Not a file');
    }

    // headers
    const contentType = mime.lookup(absolutePath) || 'application/octet-stream';
    const downloadName = body.fileName?.trim() || path.basename(absolutePath);

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Length', stat.size);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${downloadName}"`,
    );

    const stream = fs.createReadStream(absolutePath);

    // pipeline handles stream errors properly
    await pipeline(stream, res);
  }
}
