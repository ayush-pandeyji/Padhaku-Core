import type { Fetcher } from '@cloudflare/workers-types';
import type { IRecommendationService } from '../services/IRecommendationService';
import type {
  StudentProfile,
  RecommendationItem,
  TeacherRecommendation,
  AdminRecommendation,
} from '../types/recommendation.types';

export class RemoteRecommendationServiceAdapter implements IRecommendationService {
  constructor(private readonly fetcher: Fetcher) {}

  private async fetchJson<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await this.fetcher.fetch(`http://recommendation-service${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    if (!res.ok) {
      throw new Error(`RemoteRecommendationService error: ${res.statusText}`);
    }
    const body = (await res.json()) as any;
    if (body && typeof body === 'object' && 'data' in body) {
      return body.data as T;
    }
    return body as T;
  }

  public async getStudentRecommendations(profile: StudentProfile): Promise<RecommendationItem[]> {
    const res = await this.fetchJson<{ recommendations: RecommendationItem[] }>(
      '/v1/recommendations/student',
      {
        method: 'POST',
        body: JSON.stringify(profile),
      },
    );
    return res?.recommendations ?? [];
  }

  public async getTeacherRecommendations(
    weakStudentTopics: string[],
    subjectName: string,
  ): Promise<TeacherRecommendation[]> {
    const res = await this.fetchJson<{ recommendations: TeacherRecommendation[] }>(
      '/v1/recommendations/teacher',
      {
        method: 'POST',
        body: JSON.stringify({ weakStudentTopics, subjectName }),
      },
    );
    return res?.recommendations ?? [];
  }

  public async getAdminRecommendations(): Promise<AdminRecommendation[]> {
    const res = await this.fetchJson<{ recommendations: AdminRecommendation[] }>(
      '/v1/recommendations/admin',
    );
    return res?.recommendations ?? [];
  }
}
