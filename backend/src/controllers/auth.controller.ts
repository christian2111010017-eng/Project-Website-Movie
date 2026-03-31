import { Request, Response, NextFunction } from 'express';
import AuthService from './auth.service'; // Ambil dari file sebelah

const authService = new AuthService();

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password, username } = req.body;
    const result = await authService.register(email, password, username);
    res.status(200).json({ success: true, token: result.token, user: result.user });
  } catch (error) { next(error); }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.status(200).json({ success: true, token: result.token, user: result.user });
  } catch (error) { next(error); }
};