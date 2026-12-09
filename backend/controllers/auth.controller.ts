import { Request, Response, NextFunction } from 'express';
import { SignInDto, SignUpDto } from '../schemas/lms.schemas.js';
import { authenticateUser, registerUser } from '../services/user.service.js';

export async function signup(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as SignUpDto;
    const result = await registerUser(body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function signin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = req.body as SignInDto;
    const result = await authenticateUser(body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}
