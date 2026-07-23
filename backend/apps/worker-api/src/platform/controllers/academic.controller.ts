import type { Context } from 'hono';
import { sendPaginated } from '../../utils/response.utils';
import { AcademicRepository } from '../repositories/academic.repository';
import { AcademicService } from '../services/academic.service';

export class AcademicController {
  private getAcademicService(c: Context): AcademicService {
    const repo = new AcademicRepository(c.env.DB);
    return new AcademicService(repo);
  }

  public getUniversities = async (c: Context): Promise<Response> => {
    const service = this.getAcademicService(c);
    const universities = await service.getUniversities();
    return sendPaginated(c, universities, 1, universities.length || 10, universities.length);
  };

  public getColleges = async (c: Context): Promise<Response> => {
    const universityId = c.req.query('universityId');
    const service = this.getAcademicService(c);
    const colleges = await service.getColleges(universityId);
    return sendPaginated(c, colleges, 1, colleges.length || 10, colleges.length);
  };

  public getBranches = async (c: Context): Promise<Response> => {
    const departmentId = c.req.query('departmentId');
    const service = this.getAcademicService(c);
    const branches = await service.getBranches(departmentId);
    return sendPaginated(c, branches, 1, branches.length || 10, branches.length);
  };

  public getSemesters = async (c: Context): Promise<Response> => {
    const branchId = c.req.query('branchId');
    const service = this.getAcademicService(c);
    const semesters = await service.getSemesters(branchId);
    return sendPaginated(c, semesters, 1, semesters.length || 10, semesters.length);
  };

  public getSubjects = async (c: Context): Promise<Response> => {
    const semesterId = c.req.query('semesterId');
    const service = this.getAcademicService(c);
    const subjects = await service.getSubjects(semesterId);
    return sendPaginated(c, subjects, 1, subjects.length || 10, subjects.length);
  };
}
