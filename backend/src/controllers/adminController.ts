import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import jwt from 'jsonwebtoken';
import { sendEmail } from '../lib/mailer';

// 1. Get all requests (Filtered by status)
export const getRequests = async (req: Request, res: Response) => {
  try {
    const { status } = req.query;
    const whereClause = status && status !== 'all' ? { status: status as string } : {};

    const requests = await prisma.joinRequest.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' }
    });

    // Always return an array, even if empty
    return res.json(Array.isArray(requests) ? requests : []);
  } catch (error: any) {
    console.error("ADMIN_GET_REQUESTS_ERROR:", error);
    return res.status(500).json({ message: "Database connection failed. Please try again." });
  }
};

// 2. Approve Request & Send Email
export const approveRequest = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };

  try {
    const request = await prisma.joinRequest.findUnique({ where: { id } });
    if (!request) return res.status(404).json({ message: "Request not found" });
    if (request.status !== 'pending') return res.status(400).json({ message: "Request already processed" });

    // Generate a Setup Token (Valid for 24 hours)
    // This allows the student to create their account via the setup-password page
    const setupToken = jwt.sign(
      { email: request.email, requestId: request.id, purpose: 'setup' },
      process.env.JWT_SECRET!,
      { expiresIn: '24h' }
    );

    const setupLink = `${process.env.FRONTEND_URL}/setup-password?token=${setupToken}&email=${request.email}`;

    // Send Email via Google API
    await sendEmail({
      to: request.email,
      subject: "Invitation: Set up your IT Department Portal Account",
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; max-width: 600px;">
          <h2 style="color: #1e293b;">Congratulations, ${request.name}!</h2>
          <p>Your join request has been approved by the Admin.</p>
          <p>Please click the button below to set your password and activate your student account:</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${setupLink}" style="background: #2563eb; color: white; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; display: inline-block;">
              Set Up My Account
            </a>
          </div>
          <p style="font-size: 12px; color: #64748b;">Note: This link will expire in 24 hours.</p>
        </div>
      `
    });

    // Update Request Status in Database
    await prisma.joinRequest.update({
      where: { id },
      data: { status: "approved" }
    });

    res.json({ message: "Request approved and setup email sent." });
  } catch (error: any) {
    console.error("Approval Error:", error);
    res.status(500).json({ message: "Failed to process approval. Ensure Gmail API is configured." });
  }
};

// 3. Reject Request
export const rejectRequest = async (req: Request, res: Response) => {
  const { id } = req.params as { id: string };
  const { reason } = req.body;

  try {
    await prisma.joinRequest.update({
      where: { id },
      data: { status: "rejected", rejectionReason: reason || "No reason provided." }
    });
    res.json({ message: "Request rejected successfully." });
  } catch (error: any) {
    res.status(500).json({ message: "Rejection failed." });
  }
};