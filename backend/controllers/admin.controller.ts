import { Request, Response, NextFunction } from 'express';
import { adminEnrollStudent, getAdminAnalytics, listCohorts } from '../services/admin.service.js';
import { AdminEnrollStudentDto } from '../schemas/lms.schemas.js';

export async function enrollStudent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dto = req.body as AdminEnrollStudentDto;
    const result = await adminEnrollStudent(dto);
    res.status(201).json({
      success: true,
      message: `${result.user.name} successfully enrolled in ${result.module.title}.`,
      data: { enrollment: result.enrollment, user: result.user },
    });
  } catch (err) {
    next(err);
  }
}

export async function getAnalytics(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const analytics = await getAdminAnalytics();
    res.json({ success: true, data: analytics });
  } catch (err) {
    next(err);
  }
}

export async function getCohorts(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const cohorts = await listCohorts();
    res.json({ success: true, data: cohorts });
  } catch (err) {
    next(err);
  }
}
