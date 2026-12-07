import { Request, Response, NextFunction } from 'express';
import { listModules, getModuleById, updateModuleStatus } from '../services/module.service.js';
import { ModuleQueryDto, UpdateModuleStatusDto } from '../schemas/lms.schemas.js';

export async function getModules(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const isAdmin = req.user?.role === 'admin';
    const query = req.query as unknown as ModuleQueryDto;
    const result = await listModules(query, isAdmin);
    res.json({ success: true, data: result.modules, total: result.total });
  } catch (err) {
    next(err);
  }
}

export async function getModule(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const isAdmin = req.user?.role === 'admin';
    const module = await getModuleById(req.params.id, isAdmin);
    res.json({ success: true, data: module });
  } catch (err) {
    next(err);
  }
}

export async function patchModuleStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const dto = req.body as UpdateModuleStatusDto;
    const module = await updateModuleStatus(req.params.id, dto);
    res.json({ success: true, data: module });
  } catch (err) {
    next(err);
  }
}
