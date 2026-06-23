import { Request, Response } from 'express';
import prisma from '../lib/prisma';

/**
 * 1. GET LOGGED-IN STUDENT PROFILE
 * Used by: Student Dashboard & Onboarding (to pre-fill form)
 */
export const getMyProfile = async (req: any, res: Response) => {
  try {
    const userId = req.user.id; // From authenticate middleware
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: {
          include: {
            achievements: true,
            certifications: true,
            techEvents: true,
            nonTechEvents: true,
            organizedEvents: true,
          }
        }
      }
    });

    if (!user) return res.status(404).json({ message: "User not found" });
    return res.json(user);
  } catch (error: any) {
    res.status(500).json({ message: "Error fetching profile", error: error.message });
  }
};

/**
 * 2. SUBMIT OR UPDATE ONBOARDING
 * Handles both initial setup and future edits
 */
export const submitOnboarding = async (req: any, res: Response) => {
  const userId = req.user.id;
  const data = req.body;

  try {
    const result = await prisma.$transaction(async (tx) => {
      
      // A. Create or Update the main Profile
      const profile = await tx.profile.upsert({
        where: { userId: userId },
        update: {
          name: data.personal.name,
          rollNo: data.personal.rollNo,
          class: data.personal.class,
          phone: data.personal.phone,
          dob: new Date(data.personal.dob),
          gender: data.personal.gender,
          address: data.personal.address,
          parentName: data.personal.parentName,
          parentPhone: data.personal.parentPhone,
          cgpa: parseFloat(data.professional.cgpa),
          skills: data.professional.skills,
          linkedin: data.professional.linkedin || null,
          github: data.professional.github || null,
          portfolio: data.professional.portfolio || null,
        },
        create: {
          userId: userId,
          name: data.personal.name,
          rollNo: data.personal.rollNo,
          class: data.personal.class,
          phone: data.personal.phone,
          dob: new Date(data.personal.dob),
          gender: data.personal.gender,
          address: data.personal.address,
          parentName: data.personal.parentName,
          parentPhone: data.personal.parentPhone,
          cgpa: parseFloat(data.professional.cgpa),
          skills: data.professional.skills,
          linkedin: data.professional.linkedin || null,
          github: data.professional.github || null,
          portfolio: data.professional.portfolio || null,
        }
      });

      // B. CLEANUP NESTED DATA (Important for Edits)
      // We delete existing sub-items and re-insert the new list from the form
      await tx.achievement.deleteMany({ where: { profileId: profile.id } });
      await tx.certification.deleteMany({ where: { profileId: profile.id } });
      await tx.techEvent.deleteMany({ where: { profileId: profile.id } });
      await tx.nonTechEvent.deleteMany({ where: { profileId: profile.id } });
      await tx.organizedEvent.deleteMany({ where: { profileId: profile.id } });

      // C. RE-INSERT NESTED DATA
      if (data.achievements?.length) {
        await tx.achievement.createMany({
          data: data.achievements.map((a: any) => ({
            title: a.title,
            date: new Date(a.date),
            desc: a.description || null,
            profileId: profile.id
          }))
        });
      }

      if (data.certifications?.length) {
        await tx.certification.createMany({
          data: data.certifications.map((c: any) => ({
            name: c.name,
            issuer: c.issuer,
            issueDate: new Date(c.issueDate),
            credentialUrl: c.credentialUrl || null,
            profileId: profile.id
          }))
        });
      }

      if (data.techEvents?.length) {
        await tx.techEvent.createMany({
          data: data.techEvents.map((e: any) => ({
            eventName: e.eventName,
            role: e.role,
            position: e.position || null,
            date: e.date ? new Date(e.date) : new Date(),
            profileId: profile.id
          }))
        });
      }

      if (data.nonTechEvents?.length) {
        await tx.nonTechEvent.createMany({
          data: data.nonTechEvents.map((e: any) => ({
            eventName: e.eventName,
            category: e.category || null,
            role: e.role || null,
            date: e.date ? new Date(e.date) : new Date(),
            profileId: profile.id
          }))
        });
      }

      if (data.organizedEvents?.length) {
        await tx.organizedEvent.createMany({
          data: data.organizedEvents.map((e: any) => ({
            eventName: e.eventName,
            role: e.role,
            participants: e.participants ? parseInt(e.participants.toString()) : 0,
            date: e.date ? new Date(e.date) : new Date(),
            profileId: profile.id
          }))
        });
      }

      // D. MARK AS COMPLETE
      await tx.user.update({
        where: { id: userId },
        data: { isProfileComplete: true }
      });

      return profile;
    });

    return res.status(200).json({ 
      success: true,
      message: "Profile saved/updated successfully!", 
      profileId: result.id 
    });

  } catch (error: any) {
    console.error("UPSERT_ERROR:", error);
    if (error.code === 'P2002') {
      return res.status(400).json({ success: false, message: "Roll Number already exists." });
    }
    return res.status(500).json({ success: false, message: "Server error", error: error.message });
  }
};

/**
 * 3. ADMIN: GET ALL STUDENTS
 */
export const getStudents = async (req: Request, res: Response) => {
  try {
    const { search, onboarding } = req.query;

    const students = await prisma.user.findMany({
      where: {
        role: "STUDENT",
        ...(search && {
          OR: [
            { email: { contains: search as string, mode: 'insensitive' } },
            { profile: { name: { contains: search as string, mode: 'insensitive' } } },
            { profile: { rollNo: { contains: search as string, mode: 'insensitive' } } },
          ]
        }),
        ...(onboarding && { isProfileComplete: onboarding === "true" }),
      },
      include: {
        profile: {
          include: {
            achievements: true,
            certifications: true,
            techEvents: true,
            nonTechEvents: true,
            organizedEvents: true,
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch students" });
  }
};