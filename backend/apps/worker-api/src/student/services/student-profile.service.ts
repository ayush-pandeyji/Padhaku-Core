import type { AcademicRepository } from '../repositories/academic.repository';
import type { StudentRepository } from '../repositories/student.repository';
import type {
  AcademicProfileEntity,
  StudentProfileEntity,
  StudentSettingsEntity,
} from '../types/student.types';

export class StudentProfileService {
  constructor(
    private studentRepository: StudentRepository,
    private academicRepository: AcademicRepository,
  ) {}

  public async getProfile(userId: string): Promise<StudentProfileEntity> {
    let profile = await this.studentRepository.getProfile(userId);
    if (!profile) {
      profile = await this.studentRepository.saveProfile(userId, { preferredTheme: 'light' });
    }
    return profile;
  }

  public async updateProfile(
    userId: string,
    data: Partial<StudentProfileEntity>,
  ): Promise<StudentProfileEntity> {
    const existing = await this.getProfile(userId);
    const updatedData = { ...existing, ...data };

    // Calculate profile completion percentage
    let filledFields = 0;
    const totalFields = 6;
    if (updatedData.phoneNumber) filledFields++;
    if (updatedData.avatarAssetId) filledFields++;
    if (updatedData.bio) filledFields++;
    if (updatedData.languages && updatedData.languages.length > 0) filledFields++;
    if (updatedData.emergencyContact) filledFields++;
    if (updatedData.socialLinks) filledFields++;

    const completionPercentage = Math.min(
      100,
      Math.max(20, Math.round((filledFields / totalFields) * 100)),
    );

    return await this.studentRepository.saveProfile(userId, {
      ...data,
      profileCompletionPercentage: completionPercentage,
    });
  }

  public async getAcademicProfile(userId: string): Promise<AcademicProfileEntity | null> {
    return await this.academicRepository.getAcademicProfile(userId);
  }

  public async updateAcademicProfile(
    userId: string,
    data: Partial<AcademicProfileEntity>,
  ): Promise<AcademicProfileEntity> {
    return await this.academicRepository.saveAcademicProfile(userId, data);
  }

  public async getSettings(userId: string): Promise<StudentSettingsEntity> {
    let settings = await this.studentRepository.getSettings(userId);
    if (!settings) {
      settings = await this.studentRepository.saveSettings(userId, {
        theme: 'system',
        language: 'en',
      });
    }
    return settings;
  }

  public async updateSettings(
    userId: string,
    data: Partial<StudentSettingsEntity>,
  ): Promise<StudentSettingsEntity> {
    return await this.studentRepository.saveSettings(userId, data);
  }
}
