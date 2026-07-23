import type { PlannerRepository } from '../repositories/planner.repository';
import type { BookmarkEntity } from '../types/student.types';

export class LibraryService {
  constructor(private plannerRepository: PlannerRepository) {}

  public async getLibraryItems(
    studentId: string,
    category?: string,
  ): Promise<{ bookmarks: BookmarkEntity[]; categories: string[] }> {
    const bookmarks = await this.plannerRepository.listBookmarks(studentId, category);
    return {
      bookmarks,
      categories: [
        'notes',
        'assignments',
        'dpp',
        'current_affairs',
        'magazines',
        'question_banks',
        'pyqs',
      ],
    };
  }

  public async searchUniversal(
    query: string,
  ): Promise<{
    query: string;
    resultsCount: number;
    items: Array<{ title: string; type: string; id: string }>;
  }> {
    const trimmed = query.trim().toLowerCase();

    // Cross-domain search match simulation
    const items = [
      { id: 'cnt-1', title: 'Data Structures Lecture Notes', type: 'note' },
      { id: 'cnt-2', title: 'DBMS Relational Algebra Practice', type: 'assignment' },
      { id: 'cnt-3', title: 'Operating Systems PYQ 2025', type: 'pyq' },
    ].filter((item) => item.title.toLowerCase().includes(trimmed) || item.type.includes(trimmed));

    return {
      query,
      resultsCount: items.length,
      items,
    };
  }
}
