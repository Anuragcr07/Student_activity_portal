import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const requestAccess = async (req: Request, res: Response) => {
  const { name, email, rollNo, branch, year } = req.body;

  try {
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) return res.status(400).json({ message: "User already exists. Please log in directly." });

    await prisma.joinRequest.upsert({
      where: { email },
      update: { name, rollNo, branch, year, status: "pending" },
      create: { name, email, rollNo, branch, year }
    });

    res.status(200).json({ message: "Request sent to Admin for approval." });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};