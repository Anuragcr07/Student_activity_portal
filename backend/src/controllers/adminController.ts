import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import jwt from 'jsonwebtoken';

// 1. Get all requests
export const getRequests = async (req: Request, res: Response) => {
  const { status } = req.query;
  const requests = await prisma.joinRequest.findMany({
    where: status && status !== 'all' ? { status: status as string } : {},
    orderBy: { createdAt: 'desc' }
  });
  res.json(requests);
};

// 2. Approve Request
export const approveRequest = async (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  try {
    const request = await prisma.joinRequest.findUnique({ where: { id } });
    if (!request) return res.status(404).json({ message: "Request not found" });

    // Create the actual User
    const user = await prisma.user.create({
      data: {
        email: request.email,
        password: "magic_link_user", // Placeholder since we use magic links
        role: "STUDENT",
      }
    });

    // Update Request Status
    await prisma.joinRequest.update({
      where: { id },
      data: { status: "approved" }
    });

    // GENERATE MAGIC LINK
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET!, { expiresIn: '24h' });
    const magicLink = `http://localhost:3000/login?token=${token}`;

    console.log(`SIMULATION: Email sent to ${request.email} with link: ${magicLink}`);
    
    // Logic for nodemailer would go here...

    res.json({ message: "Approved and link generated", link: magicLink });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

// 3. Reject Request
export const rejectRequest = async (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { reason } = req.body;

  await prisma.joinRequest.update({
    where: { id },
    data: { status: "rejected", rejectionReason: reason }
  });

  res.json({ message: "Request rejected" });
};