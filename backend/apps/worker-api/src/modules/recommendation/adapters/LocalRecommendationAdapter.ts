// src/modules/recommendation/adapters/LocalRecommendationAdapter.ts
//
// Standalone Mode Local Adapter for Recommendation Service.
// Used when RECOMMENDATION_SERVICE binding is unavailable (downstream Worker not deployed).
// Returns empty recommendations immediately - no errors, no crashes.
//
// To switch back to distributed mode:
//   1. Uncomment the RECOMMENDATION_SERVICE binding in wrangler.jsonc
//   2. The recommendation.routes.ts will automatically route to RemoteRecommendationServiceAdapter
//
import { Logger } from '../../../lib/logger/logger.service';
import type { IRecommendationService } from '../services/IRecommendationService';
import type {
  StudentProfile,
  RecommendationItem,
  TeacherRecommendation,
  AdminRecommendation,
} from '../types/recommendation.types';

/**
 * LocalRecommendationAdapter implements IRecommendationService in standalone mode.
 *
 * Behavior per spec:
 * - Returns empty recommendation arrays (no errors)
 * - Never crashes
 * - Logs that standalone mode is active for observability
 *
 * When RECOMMENDATION_SERVICE Worker is deployed, uncommenting the binding
 * will automatically switch to RemoteRecommendationServiceAdapter.
 */
export class LocalRecommendationAdapter implements IRecommendationService {
  private readonly logger = Logger;

  public async getStudentRecommendations(_profile: StudentProfile): Promise<RecommendationItem[]> {
    this.logger.info(
      'LocalRecommendationAdapter: returning empty recommendations (standalone mode)',
      {
        userId: _profile.userId,
      },
    );
    return [];
  }

  public async getTeacherRecommendations(
    _weakStudentTopics: string[],
    _subjectName: string,
  ): Promise<TeacherRecommendation[]> {
    this.logger.info(
      'LocalRecommendationAdapter: returning empty teacher recommendations (standalone mode)',
    );
    return [];
  }

  public async getAdminRecommendations(): Promise<AdminRecommendation[]> {
    this.logger.info(
      'LocalRecommendationAdapter: returning empty admin recommendations (standalone mode)',
    );
    return [];
  }
}
