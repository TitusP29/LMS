import { Router } from 'express';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { IssueCertificateSchema, CertificateTemplateSchema } from '../schemas/lms.schemas.js';
import {
  listCertificates,
  issueCertificate,
  getCertificateTemplates,
  addCertificateTemplate,
} from '../controllers/enrollment.controller.js';
import { mutationLimiter } from '../middleware/rateLimiters.js';

export const certificatesRouter = Router();
certificatesRouter.use(requireAuth);

certificatesRouter.get('/', listCertificates);
certificatesRouter.post(
  '/',
  requireRole('admin'),
  mutationLimiter,
  validate(IssueCertificateSchema),
  issueCertificate
);

certificatesRouter.get('/templates', requireRole('admin'), getCertificateTemplates);
certificatesRouter.post(
  '/templates',
  requireRole('admin'),
  mutationLimiter,
  validate(CertificateTemplateSchema),
  addCertificateTemplate
);
