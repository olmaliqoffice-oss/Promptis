import {
  Controller,
  Get,
  HttpCode,
  Inject,
  NotFoundException,
  Post,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request, Response } from 'express';
import { AuthGuard } from '../auth/auth.guard';
import { AppError } from '../common/errors';
import { StorageService, isSafeKey, type StoredFile } from './storage.service';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** Minimal shape of a multer memory-storage file. */
interface UploadedBlob {
  buffer: Buffer;
  mimetype: string;
  size: number;
  originalname: string;
}

const IMAGE_TYPES: { mime: string; ext: string; test: (b: Buffer) => boolean }[] = [
  { mime: 'image/png', ext: 'png', test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  { mime: 'image/jpeg', ext: 'jpg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: 'image/webp', ext: 'webp', test: (b) => b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP' },
  { mime: 'image/gif', ext: 'gif', test: (b) => b.subarray(0, 4).toString('latin1') === 'GIF8' },
];

/** Detects the real image type from magic bytes (declared mime is not trusted). */
export function sniffImage(buf: Buffer): { mime: string; ext: string } | undefined {
  const t = IMAGE_TYPES.find((x) => x.test(buf));
  return t && { mime: t.mime, ext: t.ext };
}

@Controller()
export class StorageController {
  constructor(@Inject(StorageService) private readonly storage: StorageService) {}

  /** GET /files/<key> — static file serving with traversal-safe keys. */
  @Get('files/*path')
  serve(@Req() req: Request, @Res() res: Response): void {
    let key: string;
    try {
      key = decodeURIComponent(req.path.replace(/^\/files\//, ''));
    } catch {
      throw new NotFoundException();
    }
    if (!isSafeKey(key) || !this.storage.exists(key)) throw new NotFoundException();
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(key, { root: this.storage.root, dotfiles: 'deny' }, (err) => {
      if (err && !res.headersSent) res.status(404).json({ statusCode: 404, code: 'NOT_FOUND', message: 'Not found' });
    });
  }

  /** POST /uploads (multipart field `file`) — images only, <= 10 MB. */
  @Post('uploads')
  @HttpCode(201)
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 } }))
  async upload(@UploadedFile() file: UploadedBlob | undefined): Promise<StoredFile & { mime: string; size: number }> {
    if (!file) throw AppError.badRequest('FILE_REQUIRED', 'Multipart field "file" is required');
    if (file.size > MAX_UPLOAD_BYTES) throw new AppError(413, 'FILE_TOO_LARGE', 'File exceeds 10 MB');
    const kind = sniffImage(file.buffer);
    if (!kind || !file.mimetype.startsWith('image/')) {
      throw new AppError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Only PNG, JPEG, WEBP or GIF images are allowed');
    }
    const saved = await this.storage.save(file.buffer, kind.ext, kind.mime);
    return { ...saved, mime: kind.mime, size: file.size };
  }
}
