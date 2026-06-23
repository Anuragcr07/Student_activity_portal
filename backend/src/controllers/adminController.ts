import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import jwt from 'jsonwebtoken';
import { sendEmail } from '../lib/mailer';

// 1. Get all requests (Filtered by status)
export const getRequests = async (req: Request, res: Response) => {
  try {
    const rawStatus = req.query.status;
    const status = Array.isArray(rawStatus) ? rawStatus[0] : rawStatus;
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

export const getAdminStats = async (req: Request, res: Response) => {
  try {
    // 1. Basic Counts
    const [
      totalStudents,
      onboardingDone,
      pendingRequests,
      totalTechEvents,
      totalCertifications,
      totalAchievements,
      hackathonWinners
    ] = await Promise.all([
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.user.count({ where: { role: 'STUDENT', isProfileComplete: true } }),
      prisma.joinRequest.count({ where: { status: 'pending' } }),
      prisma.techEvent.count(),
      prisma.certification.count(),
      prisma.achievement.count(),
      prisma.techEvent.count({ where: { role: { equals: 'winner', mode: 'insensitive' } } })
    ]);

    // 2. Average CGPA
    const avgCgpaData = await prisma.profile.aggregate({
      _avg: { cgpa: true }
    });

    // 3. Students by Class
    const byClassRaw = await prisma.profile.groupBy({
      by: ['class'],
      _count: { _all: true }
    });
    const byClass = byClassRaw.map(item => ({
      class: item.class,
      count: item._count._all
    }));

    // 4. Top Skills Aggregation (Post-processing required for String[])
    const allProfiles = await prisma.profile.findMany({ select: { skills: true } });
    const skillCounts: Record<string, number> = {};
    allProfiles.forEach(p => {
      p.skills.forEach(skill => {
        skillCounts[skill] = (skillCounts[skill] || 0) + 1;
      });
    });
    const topSkills = Object.entries(skillCounts)
      .map(([skill, count]) => ({ skill, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // 5. Recent Students
    const recentUsers = await prisma.user.findMany({
      where: { role: 'STUDENT' },
      take: 6,
      orderBy: { createdAt: 'desc' },
      include: { profile: { select: { name: true, class: true } } }
    });
    const recentStudents = recentUsers.map(u => ({
      name: u.profile?.name || "New User",
      email: u.email,
      class: u.profile?.class || "N/A",
      createdAt: u.createdAt,
      onboardingDone: u.isProfileComplete
    }));

    // 6. Monthly Registrations (Last 6 months)
    const stats = {
      totalStudents,
      onboardingDone,
      pendingRequests,
      totalTechEvents,
      totalCertifications,
      totalAchievements,
      hackathonWinners,
      avgCgpa: avgCgpaData._avg.cgpa || 0,
      byClass,
      topSkills,
      recentStudents,
      monthlyRegistrations: [] // You can expand this with a group-by date query if needed
    };

    res.json(stats);
  } catch (error) {
    console.error("Stats Error:", error);
    res.status(500).json({ message: "Failed to fetch dashboard stats" });
  }
};