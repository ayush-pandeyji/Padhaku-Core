import { describe, expect, it } from 'vitest';
import type { AcademicRepository } from '../../../src/student/repositories/academic.repository';
import type { StudentRepository } from '../../../src/student/repositories/student.repository';
import { StudentProfileService } from '../../../src/student/services/student-profile.service';
import type { StudentProfileEntity } from '../../../src/student/types/student.types';

describe('StudentProfileService (Completion % Calculation)', () => {
  const mockProfile: StudentProfileEntity = {
    id: 'usr-student-1',
    userId: 'usr-student-1',
    phoneNumber: '+123456789',
    avatarAssetId: 'ast-1',
    bio: 'CS Student',
    languages: ['English', 'Hindi'],
    preferredTheme: 'dark',
    emergencyContact: { name: 'Parent', phone: '999' },
    socialLinks: { github: 'https://github.com' },
    profileCompletionPercentage: 100,
    createdAt: 'now',
    updatedAt: 'now',
  };

  const mockStudentRepo = {
    getProfile: async (userId: string) => (userId === 'usr-student-1' ? mockProfile : null),
    saveProfile: async (_userId: string, data: Partial<StudentProfileEntity>) => ({
      ...mockProfile,
      ...data,
    }),
  } as unknown as StudentRepository;

  const mockAcademicRepo = {} as unknown as AcademicRepository;

  const service = new StudentProfileService(mockStudentRepo, mockAcademicRepo);

  it('should calculate 100% completion when all profile fields are provided', async () => {
    const updated = await service.updateProfile('usr-student-1', { bio: 'CS Student' });
    expect(updated.profileCompletionPercentage).toBe(100);
  });
});
