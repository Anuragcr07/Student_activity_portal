import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const submitOnboarding = async (req: any, res: Response) => {
  // 1. Get User ID from the authenticate middleware
  const userId = req.user.id; 
  const data = req.body;

  try {
    // Transaction ensures that either ALL data is saved or NONE is (Rollback on error)
    const result = await prisma.$transaction(async (tx) => {
      
      // 2. Create the main Student Profile
      const profile = await tx.profile.create({
        data: {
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
          skills: data.professional.skills, // array of strings
          linkedin: data.professional.linkedin || null,
          github: data.professional.github || null,
          portfolio: data.professional.portfolio || null,
        }
      });

      // 3. Create Achievements (Mapping 'description' from form to 'desc' in DB)
      if (data.achievements && data.achievements.length > 0) {
        await tx.achievement.createMany({
          data: data.achievements.map((a: any) => ({
            title: a.title,
            date: new Date(a.date),
            desc: a.description || null, // Map description -> desc
            profileId: profile.id
          }))
        });
      }

      // 4. Create Certifications
      if (data.certifications && data.certifications.length > 0) {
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

      // 5. Create Tech Events Participation
      if (data.techEvents && data.techEvents.length > 0) {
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

      // 6. Create Non-Tech Events
      if (data.nonTechEvents && data.nonTechEvents.length > 0) {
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

      // 7. Create Organized Events
      if (data.organizedEvents && data.organizedEvents.length > 0) {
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

      // 8. CRITICAL: Update the User record to mark onboarding as complete
      await tx.user.update({
        where: { id: userId },
        data: { isProfileComplete: true }
      });

      return profile;
    });

    // 9. Send success response
    return res.status(201).json({ 
      success: true,
      message: "Onboarding profile saved successfully!", 
      profileId: result.id 
    });

  } catch (error: any) {
    console.error("ONBOARDING_ERROR:", error);
    
    // Handle unique constraint errors (e.g., Roll number already exists)
    if (error.code === 'P2002') {
      return res.status(400).json({ 
        success: false, 
        message: "A student with this Roll Number already exists." 
      });
    }

    return res.status(500).json({ 
      success: false, 
      message: "Internal server error while saving profile.",
      error: error.message 
    });
  }
};

export const getStudents = async (req: Request, res: Response) => {
  try {
    const { search, onboarding } = req.query;

    const students = await prisma.user.findMany({
      where: {
        role: "STUDENT",
        // Search by name or email
        ...(search && {
          OR: [
            { email: { contains: search as string, mode: 'insensitive' } },
            { profile: { name: { contains: search as string, mode: 'insensitive' } } },
            { profile: { rollNo: { contains: search as string, mode: 'insensitive' } } },
          ]
        }),
        // Filter by profile completion status
        ...(onboarding && { isProfileComplete: onboarding === "true" }),
      },
      // CRITICAL: Include the profile and all nested data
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
    console.error("GET_STUDENTS_ERROR:", error);
    res.status(500).json({ message: "Failed to fetch students" });
  }
};