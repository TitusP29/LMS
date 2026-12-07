import { Request, Response, NextFunction } from 'express';
import { checkMongoHealth } from '../config/db.js';

export async function getHealth(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dbStatus = await checkMongoHealth();
    res.status(dbStatus.connected ? 200 : 503).json({
      success: dbStatus.connected,
      status: dbStatus.connected ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      database: {
        connected: dbStatus.connected,
        readyState: dbStatus.readyState,
        name: dbStatus.databaseName,
      },
    });
  } catch (err) {
    next(err);
  }
}
