import { ModuleModel, IModule } from '../models/Module.model.js';
import { ModuleQueryDto, UpdateModuleStatusDto } from '../schemas/lms.schemas.js';
import { createError } from '../middleware/errorHandler.js';

export async function listModules(
  query: ModuleQueryDto,
  isAdmin = false
): Promise<{ modules: IModule[]; total: number }> {
  const filter: Record<string, unknown> = {};

  if (!isAdmin) {
    // Non-admin users only see published modules
    filter.status = 'Published';
  } else if (query.status) {
    filter.status = query.status;
  }

  if (query.category) filter.category = query.category;
  if (query.difficulty) filter.difficulty = query.difficulty;

  if (query.search) {
    filter.$text = { $search: query.search };
  }

  const skip = (query.page - 1) * query.limit;

  const [modules, total] = await Promise.all([
    ModuleModel.find(filter)
      .select('-quiz -chapters.sections')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    ModuleModel.countDocuments(filter),
  ]);

  return { modules, total };
}

export async function getModuleById(id: string, isAdmin = false): Promise<IModule> {
  const module = await ModuleModel.findById(id).lean();
  if (!module) throw createError('Module not found.', 404);
  if (!isAdmin && module.status !== 'Published') {
    throw createError('Module not found.', 404);
  }
  return module;
}

export async function updateModuleStatus(
  moduleId: string,
  dto: UpdateModuleStatusDto
): Promise<IModule> {
  const module = await ModuleModel.findByIdAndUpdate(
    moduleId,
    { $set: { status: dto.status } },
    { new: true, runValidators: true }
  );
  if (!module) throw createError('Module not found.', 404);
  return module;
}
