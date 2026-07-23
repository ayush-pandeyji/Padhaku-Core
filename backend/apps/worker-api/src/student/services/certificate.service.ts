import type { PlannerRepository } from '../repositories/planner.repository';
import type { CertificateEntity } from '../types/student.types';

export class CertificateService {
  constructor(private plannerRepository: PlannerRepository) {}

  public async issueCertificate(data: {
    studentId: string;
    certificateType: CertificateEntity['certificateType'];
    title: string;
    issuer?: string;
  }): Promise<CertificateEntity> {
    return await this.plannerRepository.createCertificate(data);
  }

  public async getCertificates(studentId: string): Promise<CertificateEntity[]> {
    return await this.plannerRepository.listCertificates(studentId);
  }
}
