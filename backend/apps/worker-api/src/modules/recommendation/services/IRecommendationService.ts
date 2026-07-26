import type {
  StudentProfile,
  RecommendationItem,
  TeacherRecommendation,
  AdminRecommendation,
} from '../types/recommendation.types';

export interface IRecommendationService {
  getStudentRecommendations(profile: StudentProfile): Promise<RecommendationItem[]>;
  getTeacherRecommendations(
    weakStudentTopics: string[],
    subjectName: string,
  ): Promise<TeacherRecommendation[]>;
  getAdminRecommendations(): Promise<AdminRecommendation[]>;
}
