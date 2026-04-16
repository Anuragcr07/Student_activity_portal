import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import  prisma  from '../lib/prisma';

const router = Router();

// 1. SETUP PASSWORD (Convert JoinRequest to User)
router.post('/setup-password', async (req, res) => {
  const { token, email, password } = req.body;

  try {
    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);
    
    if (decoded.email !== email || decoded.purpose !== 'setup') {
      return res.status(400).json({ message: "Invalid token or email" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create User from approved request
    const user = await prisma.user.create({
      data: {
        email: email,
        password: hashedPassword,
        role: "STUDENT",
        isProfileComplete: false
      }
    });

    // Optional: Delete join request now that user is created
    await prisma.joinRequest.delete({ where: { email } });

    res.json({ message: "Account created! You can now login." });
  } catch (err) {
    res.status(400).json({ message: "Expired or invalid setup link" });
  }
});

// 2. FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) return res.status(404).json({ message: "User not found" });

  const resetToken = jwt.sign({ userId: user.id, purpose: 'reset' }, process.env.JWT_SECRET!, { expiresIn: '15m' });
  const link = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  // Use the sendEmail helper here...
  res.json({ message: "Reset link sent" });
});