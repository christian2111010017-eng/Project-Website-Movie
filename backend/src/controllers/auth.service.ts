import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import ApiError from '../core/utils/ApiError'; // PERHATIKAN: ../../ (naik 2 level)

const prisma = new PrismaClient();

class AuthService {
  async register(email: string, password: string, username: string) {
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      const token = jwt.sign({ id: exists.id, role: exists.role }, process.env.JWT_SECRET!, { expiresIn: '1d' });
      return { token, user: exists };
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed, username }
    });
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: '1d' });
    return { token, user };
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new ApiError(401, 'Invalid credentials');
    }
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET!, { expiresIn: '1d' });
    return { token, user };
  }
}
export default AuthService;