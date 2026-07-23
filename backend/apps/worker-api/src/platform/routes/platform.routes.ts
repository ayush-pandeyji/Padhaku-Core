import { Hono } from 'hono';
import { authGuard } from '../../auth/middleware/auth.middleware';
import { requireRole } from '../../auth/middleware/role.middleware';
import { idParamSchema } from '../../auth/validators/auth.validators';
import { validate } from '../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../types/env.types';
import { AcademicController } from '../controllers/academic.controller';
import { FeatureFlagController } from '../controllers/feature-flag.controller';
import { PlatformController } from '../controllers/platform.controller';
import {
  bulkFeatureFlagsSchema,
  createPlatformSchema,
  updatePlatformSchema,
} from '../validators/platform.validators';

const platform = new Hono<{ Bindings: Env; Variables: CustomVariables }>();

const platformController = new PlatformController();
const featureFlagController = new FeatureFlagController();
const academicController = new AcademicController();

// 1. Platform Management Endpoints
platform.get('/platforms', platformController.getPlatforms);
platform.post(
  '/platforms',
  authGuard,
  requireRole('admin'),
  validate({ body: createPlatformSchema }),
  platformController.createPlatform,
);
platform.put(
  '/platforms/:id',
  authGuard,
  requireRole('admin'),
  validate({ param: idParamSchema, body: updatePlatformSchema }),
  platformController.updatePlatform,
);
platform.delete(
  '/platforms/:id',
  authGuard,
  requireRole('admin'),
  validate({ param: idParamSchema }),
  platformController.deletePlatform,
);

// 2. Organization Management Endpoints
platform.get('/organizations', platformController.getOrganizations);

// 3. Academic Taxonomy Endpoints
platform.get('/universities', academicController.getUniversities);
platform.get('/colleges', academicController.getColleges);
platform.get('/branches', academicController.getBranches);
platform.get('/semesters', academicController.getSemesters);
platform.get('/subjects', academicController.getSubjects);

// 4. Dynamic Feature Flags Endpoints
platform.get('/feature-flags', featureFlagController.getFeatureFlags);
platform.put(
  '/feature-flags',
  authGuard,
  requireRole('admin'),
  validate({ body: bulkFeatureFlagsSchema }),
  featureFlagController.updateFeatureFlags,
);

export { platform };
