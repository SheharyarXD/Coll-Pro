import {
  Body,
  Injectable,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import * as csv from 'csv-parser';
import * as fs from 'fs';
import * as path from 'path';
import * as XLSX from 'xlsx';
export type ExportType = 'xlsx' | 'csv' | 'json' | 'xml';
@Injectable()
export class FileService {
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
    const tempDir = path.resolve('./uploads/temp');
    const tempPath = path.join(tempDir, `${body.fileName}.${body.index}`);

    // Ensure temp directory exists
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }

    // Save chunk
    await fs.promises.writeFile(tempPath, chunk.buffer);

    return { success: true, chunkIndex: body.index };
  }
  async completeUpload(
    @Body()
    body: {
      fileName: string;
    },
  ) {
    const chunksDir = path.resolve('./uploads/temp');
    const finalDir = path.resolve('./uploads');
    const finalPath = path.join(finalDir, body.fileName);

    // Ensure final upload directory exists
    if (!fs.existsSync(finalDir)) {
      fs.mkdirSync(finalDir, { recursive: true });
    }

    const writeStream = fs.createWriteStream(finalPath);

    for (let i = 0; ; i++) {
      const chunkPath = path.join(chunksDir, `${body.fileName}.${i}`);
      if (!fs.existsSync(chunkPath)) break;

      const data = await fs.promises.readFile(chunkPath);
      writeStream.write(data);
      await fs.promises.unlink(chunkPath);
    }

    writeStream.end();
    return path.relative(process.cwd(), finalPath);
  }
  readExcel(relativePath: string) {
    const filePath = path.resolve(relativePath);
    const workbook = XLSX.readFile(filePath);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    return XLSX.utils.sheet_to_json(sheet, {
      raw: false, // VERY IMPORTANT for correct date parsing
      dateNF: 'yyyy-mm-dd', // optional: formats date string
    });
  }
  async readCsv(relativePath: string): Promise<any[]> {
    const filePath = path.resolve(relativePath);
    const results: any[] = [];

    return new Promise((resolve, reject) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on('data', (data) => results.push(data))
        .on('end', () => {
          resolve(results);
        })
        .on('error', (err) => {
          reject(err);
        });
    });
  }

  makeExcel(
    data: Record<any, any>[],
    filename: string,
    dir: string = 'uploads',
  ) {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet 1');
    const uploadDir = path.resolve(process.cwd(), dir);
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const uniqueFileName = `${filename}_${Date.now()}.xlsx`;
    const filePath = path.join(uploadDir, uniqueFileName);
    XLSX.writeFile(workbook, filePath);
    console.log(
      `${data.length} invalid rows skipped and saved to: ${filePath}`,
    );
    return `${dir}/${uniqueFileName}`;
  }

  async uploadFile(file: Express.Multer.File) {
    const uploadDir = path.resolve('./uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    const filePath = path.join(uploadDir, file.originalname);
    await fs.promises.writeFile(filePath, file.buffer);
    return {
      url: path.relative(process.cwd(), filePath),
      filename: file.originalname,
      size: file.size,
    };
  }
  private ensureDir(dir: string) {
    // const fileDir = path.join(__dirname, `../../${dir}`);
    // fs.mkdirSync(fileDir, { recursive: true });
    const fileDir = path.resolve(path.resolve(process.cwd(), ''), dir);
    if (!fs.existsSync(fileDir)) {
      fs.mkdirSync(fileDir, { recursive: true });
    }
    return fileDir;
  }

  private escapeCsv(value: any): string {
    if (value === null || value === undefined) return '';
    const str = String(value);
    if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
    return str;
  }

  private escapeXml(value: any): string {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  private sanitizeXmlTag(tag: string): string {
    const safe = String(tag || 'field').replace(/[^a-zA-Z0-9_-]/g, '_');
    return /^[0-9]/.test(safe) ? `k_${safe}` : safe || 'field';
  }

  makeFile(
    data: Record<any, any>[],
    filename: string,
    type: ExportType,
    dir: string = 'uploads',
    xmlRootTag: string = 'rows',
    xmlRowTag: string = 'row',
  ) {
    const fileDir = this.ensureDir(dir);
    const uniqueFileName = `${filename}_${Date.now()}.${type}`;
    const filePath = path.join(fileDir, uniqueFileName);

    switch (type) {
      case 'xlsx': {
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet 1');
        XLSX.writeFile(workbook, filePath);
        break;
      }

      case 'json': {
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
        break;
      }

      case 'csv': {
        if (!data.length) {
          fs.writeFileSync(filePath, '', 'utf8');
          break;
        }

        // union headers from all rows
        let headers: string[] = [];
        if (data.length > 0) {
          headers = Object.keys(data[0]);
        }
        const lines: string[] = [];
        lines.push(headers.map((h) => this.escapeCsv(h)).join(','));

        for (const row of data) {
          lines.push(headers.map((h) => this.escapeCsv(row?.[h])).join(','));
        }

        fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
        break;
      }

      case 'xml': {
        const rt = this.sanitizeXmlTag(xmlRootTag);
        const rtag = this.sanitizeXmlTag(xmlRowTag);

        let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<${rt}>\n`;

        for (const row of data) {
          xml += `  <${rtag}>\n`;
          for (const [key, val] of Object.entries(row || {})) {
            const tag = this.sanitizeXmlTag(key);

            if (Array.isArray(val) || (val && typeof val === 'object')) {
              xml += `    <${tag}>${this.escapeXml(
                JSON.stringify(val),
              )}</${tag}>\n`;
            } else {
              xml += `    <${tag}>${this.escapeXml(val)}</${tag}>\n`;
            }
          }
          xml += `  </${rtag}>\n`;
        }

        xml += `</${rt}>\n`;

        fs.writeFileSync(filePath, xml, 'utf8');
        break;
      }

      default:
        throw new Error(`Unsupported export type: ${type}`);
    }

    // console.log(`${data.length} rows saved to: ${filePath}`);
    return `${dir}/${uniqueFileName}`;
  }
}
