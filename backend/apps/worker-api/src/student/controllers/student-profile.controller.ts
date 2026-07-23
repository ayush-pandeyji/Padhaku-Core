import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { AuthenticationError } from '../../types/errors.types';
import { sendSuccess } from '../../utils/response.utils';
import { AcademicRepository } from '../repositories/academic.repository';
import { StudentRepository } from '../repositories/student.repository';
import { StudentProfileService } from '../services/student-profile.service';

export class StudentProfileController {
  private getService(c: Context): StudentProfileService {
    const studentRepo = new StudentRepository(c.env.DB);
    const academicRepo = new AcademicRepository(c.env.DB);
    return new StudentProfileService(studentRepo, academicRepo);
  }

  public getProfile = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const service = this.getService(c);
    const profile = await service.getProfile(principal.userId);
    return sendSuccess(c, { profile }, 200);
  };

  public updateProfile = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const body = c.get('body');
    const service = this.getService(c);
    const profile = await service.updateProfile(principal.userId, body);
    return sendSuccess(c, { profile }, 200);
  };

  public getAcademic = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const service = this.getService(c);
    const academic = await service.getAcademicProfile(principal.userId);
    return sendSuccess(c, { academic }, 200);
  };

  public updateAcademic = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const body = c.get('body');
    const service = this.getService(c);
    const academic = await service.updateAcademicProfile(principal.userId, body);
    return sendSuccess(c, { academic }, 200);
  };

  public getSettings = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const service = this.getService(c);
    const settings = await service.getSettings(principal.userId);
    return sendSuccess(c, { settings }, 200);
  };

  public updateSettings = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const body = c.get('body');
    const service = this.getService(c);
    const settings = await service.updateSettings(principal.userId, body);
    return sendSuccess(c, { settings }, 200);
  };
}
