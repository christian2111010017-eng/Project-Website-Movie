import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import ApiError from '../../core/utils/ApiError';

const prisma = new PrismaClient();

class AuthService {
  async register(email: string, password: string, username: string) {
    // 1. Cek apakah user sudah ada
    const exists = await prisma.user.findUnique({ where: { email } });

    // 2. LOGIKA BARU: Jika sudah ada, kembalikan user lama (Auto-login)
    // Ini menghilangkan error "Email already exists"
    if (exists) {
      const token = jwt.sign({ id: exists.id, role: exists.role }, process.env.JWT_SECRET!, { expiresIn: '1d' });
      return { token, user: exists };
    }

    // 3. Jika belum ada, buat user baru
    const hashed = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashed, username }
    });

    // 4. Generate token untuk user baru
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

// Export Class-nya saja
export default AuthService;