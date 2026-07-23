export interface UniversityEntity {
  id: string;
  name: string;
  code: string;
  type: string;
  state?: string | null;
  country: string;
  websiteUrl?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CollegeEntity {
  id: string;
  universityId?: string | null;
  name: string;
  code: string;
  state?: string | null;
  city?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DepartmentEntity {
  id: string;
  collegeId?: string | null;
  name: string;
  code: string;
  createdAt: string;
  updatedAt: string;
}

export interface BranchEntity {
  id: string;
  departmentId?: string | null;
  name: string;
  code: string;
  degreeLevel: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SemesterEntity {
  id: string;
  branchId: string;
  semesterNumber: number;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubjectEntity {
  id: string;
  semesterId: string;
  name: string;
  code: string;
  credits: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
