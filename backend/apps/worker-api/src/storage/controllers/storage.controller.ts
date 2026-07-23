import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { ValidationError } from '../../types/errors.types';
import { sendSuccess } from '../../utils/response.utils';
import { StorageRepository } from '../repositories/storage.repository';
import { R2StorageService } from '../services/r2.service';
import { SignedUrlService } from '../services/signed-url.service';
import { StorageService } from '../services/storage.service';
import type { AssetVisibility } from '../types/storage.types';

export class StorageController {
  private getStorageService(c: Context): StorageService {
    const repo = new StorageRepository(c.env.DB);
    const r2Service = new R2StorageService(c.env.BUCKET);
    const signedUrlService = new SignedUrlService(repo);
    return new StorageService(repo, r2Service, signedUrlService);
  }

  public upload = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    const body = await c.req.parseBody();

    const file = body.file;
    if (!file || !(file instanceof File)) {
      throw new ValidationError(
        'A valid multipart "file" form field is required.',
        undefined,
        'MISSING_UPLOAD_FILE',
      );
    }

    const buffer = await file.arrayBuffer();
    const visibility = (body.visibility as AssetVisibility) || 'private';
    const moduleName = (body.module as string) || 'general';

    const service = this.getStorageService(c);
    const asset = await service.uploadAsset({
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      contentBuffer: buffer,
      ownerId: principal?.userId,
      visibility,
      module: moduleName,
    });

    return sendSuccess(c, { asset }, 201);
  };

  public uploadMultiple = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    const body = await c.req.parseBody();
    const filesList = body['files[]'] || body.files;

    const filesArray: File[] = [];
    if (Array.isArray(filesList)) {
      for (const item of filesList) {
        if (item instanceof File) filesArray.push(item);
      }
    } else if (filesList instanceof File) {
      filesArray.push(filesList);
    }

    if (filesArray.length === 0) {
      throw new ValidationError(
        'At least one multipart file must be provided.',
        undefined,
        'MISSING_UPLOAD_FILES',
      );
    }

    const visibility = (body.visibility as AssetVisibility) || 'private';
    const moduleName = (body.module as string) || 'general';

    const service = this.getStorageService(c);
    const uploadInputs = await Promise.all(
      filesArray.map(async (file) => ({
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        contentBuffer: await file.arrayBuffer(),
        ownerId: principal?.userId,
        visibility,
        module: moduleName,
      })),
    );

    const assets = await service.uploadMultipleAssets(uploadInputs);
    return sendSuccess(c, { assets }, 201);
  };

  public getMetadata = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getStorageService(c);
    const asset = await service.getAssetMetadata(id);
    return sendSuccess(c, { asset }, 200);
  };

  public deleteAsset = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const principal = c.get('principal') as AuthPrincipal | undefined;
    const service = this.getStorageService(c);
    await service.deleteAsset(id, principal?.userId);
    return sendSuccess(c, { message: `Asset '${id}' deleted successfully.` }, 200);
  };

  public getSignedUrl = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const url = new URL(c.req.url);
    const baseUrl = `${url.protocol}//${url.host}`;
    const service = this.getStorageService(c);
    const presigned = await service.generatePresignedUrl(id, baseUrl, 3600);
    return sendSuccess(c, presigned, 200);
  };

  public getPublicFile = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const token = c.req.query('token');
    const service = this.getStorageService(c);

    const { body, mimeType, fileName } = await service.streamAssetFile(id, token);

    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': mimeType,
        'Content-Disposition': `inline; filename="${fileName}"`,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  };

  public moveAsset = async (c: Context): Promise<Response> => {
    const body = c.get('body') as { assetId: string; newStoragePath: string };
    const service = this.getStorageService(c);
    const asset = await service.moveAsset(body.assetId, body.newStoragePath);
    return sendSuccess(c, { asset, message: 'Asset storage path updated successfully.' }, 200);
  };

  public copyAsset = async (c: Context): Promise<Response> => {
    const body = c.get('body') as { assetId: string; targetStoragePath: string };
    const service = this.getStorageService(c);
    const asset = await service.copyAsset(body.assetId, body.targetStoragePath);
    return sendSuccess(c, { asset, message: 'Asset duplicated successfully.' }, 201);
  };
}
