import type { AcademicRepository } from '../repositories/academic.repository';
import type {
  BranchEntity,
  CollegeEntity,
  SemesterEntity,
  SubjectEntity,
  UniversityEntity,
} from '../types/academic.types';

export class AcademicService {
  constructor(private academicRepository: AcademicRepository) {}

  public async getUniversities(): Promise<UniversityEntity[]> {
    return await this.academicRepository.findAllUniversities();
  }

  public async getColleges(universityId?: string): Promise<CollegeEntity[]> {
    return await this.academicRepository.findAllColleges(universityId);
  }

  public async getBranches(departmentId?: string): Promise<BranchEntity[]> {
    return await this.academicRepository.findAllBranches(departmentId);
  }

  public async getSemesters(branchId?: string): Promise<SemesterEntity[]> {
    return await this.academicRepository.findAllSemesters(branchId);
  }

  public async getSubjects(semesterId?: string): Promise<SubjectEntity[]> {
    return await this.academicRepository.findAllSubjects(semesterId);
  }
}
