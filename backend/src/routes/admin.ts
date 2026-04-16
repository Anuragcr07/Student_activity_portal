import { Router } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';
import { sendEmail } from '../lib/mailer';

const router = Router();

router.post('/approve-request/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const request = await prisma.joinRequest.findUnique({ where: { id } });

    if (!request) return res.status(404).json({ message: "Request not found" });

    // Generate Invitation Token (contains request details)
    const invitationToken = jwt.sign(
      { requestId: request.id, email: request.email, purpose: 'setup' },
      process.env.JWT_SECRET!,
      { expiresIn: '48h' }
    );

    const setupLink = `${process.env.FRONTEND_URL}/setup-password?token=${invitationToken}`;

    await sendEmail({
      to: request.email,
      subject: "Welcome! Set up your Student Portal Account",
      html: `
        <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2>Hello ${request.name},</h2>
          <p>Your join request for the IT Department Portal has been approved.</p>
          <p>Please click the link below to set your password and get started:</p>
          <a href="${setupLink}" style="background: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0;">Set Up Account</a>
          <p>This link will expire in 48 hours.</p>
        </div>
      `
    });

    // Update status to approved
    await prisma.joinRequest.update({
      where: { id },
      data: { status: 'approved' }
    });

    res.json({ message: "Approval email sent" });
  } catch (error) {
    res.status(500).json({ message: "Error approving request" });
  }
});