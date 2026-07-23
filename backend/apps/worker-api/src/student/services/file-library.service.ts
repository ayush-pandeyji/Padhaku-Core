import type { FileLibraryRepository } from '../repositories/file-library.repository';
import type { FileLibraryEntity } from '../types/student.types';

export class FileLibraryService {
  constructor(private fileLibraryRepository: FileLibraryRepository) {}

  public async addFile(
    studentId: string,
    data: {
      assetId: string;
      fileName: string;
      fileType?: string | null;
      fileSize?: number | null;
      tags?: string[];
      sourceType?: FileLibraryEntity['sourceType'];
    },
  ): Promise<FileLibraryEntity> {
    return this.fileLibraryRepository.addFile(studentId, data);
  }

  public async listFiles(
    studentId: string,
    filters: { favorite?: boolean; pinned?: boolean; fileType?: string } = {},
  ): Promise<FileLibraryEntity[]> {
    return this.fileLibraryRepository.listFiles(studentId, filters);
  }

  public async toggleFavorite(studentId: string, fileId: string): Promise<{ toggled: boolean }> {
    await this.fileLibraryRepository.toggleFavorite(studentId, fileId);
    return { toggled: true };
  }

  public async togglePin(studentId: string, fileId: string): Promise<{ toggled: boolean }> {
    await this.fileLibraryRepository.togglePin(studentId, fileId);
    return { toggled: true };
  }

  public async removeFile(studentId: string, fileId: string): Promise<{ removed: boolean }> {
    const removed = await this.fileLibraryRepository.removeFile(studentId, fileId);
    return { removed };
  }
}
