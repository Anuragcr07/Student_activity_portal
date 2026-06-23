import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

/**
 * 1. Request Access
 * Saves the student's details into the JoinRequest table for Admin approval
 */
export const requestAccess = async (req: Request, res: Response) => {
  try {
    const { name, email, rollNo, branch, year } = req.body;
    
    // Check if email or rollNo already exists in JoinRequests
    const existingRequest = await prisma.joinRequest.findUnique({ where: { email } });
    const existingRollNo = await prisma.joinRequest.findUnique({ where: { rollNo } });
    
    // Check if email or rollNo exists in Users (completed profiles)
    const existingUser = await prisma.user.findUnique({ where: { email } });
    const existingProfile = await prisma.profile.findUnique({ where: { rollNo } });

    if (existingRequest || existingRollNo) {
      return res.status(400).json({ message: "A request already exists for this email or roll number." });
    }
    
    if (existingUser || existingProfile) {
      return res.status(400).json({ message: "An account already exists for this email or roll number." });
    }

    await prisma.joinRequest.create({
      data: { name, email, rollNo, branch, year }
    });

    res.status(201).json({ message: "Request submitted to admin successfully." });
  } catch (error) {
    console.error("Request Access Error:", error);
    res.status(500).json({ message: "Internal server error while submitting request." });
  }
};

/**
 * 2. Setup Password
 * Triggered when a student clicks the approved link in their email
 */
export const setupPassword = async (req: Request, res: Response) => {
  try {
    const { token: setupToken, password, email } = req.body;
    const decoded: any = jwt.verify(setupToken, process.env.JWT_SECRET!);

    if (decoded.email !== email) return res.status(400).json({ message: "Invalid email" });

    const hashedPassword = await bcrypt.hash(password, 10);

    // Create the User
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        role: "STUDENT",
        isProfileComplete: false
      }
    });

    // Preserve the join request record for admin audit/history.
    // Approved requests are already marked by the admin before this step.
    await prisma.joinRequest.updateMany({
      where: { email },
      data: { status: "approved" }
    });

    // --- NEW: AUTOMATIC LOGIN ---
    // Generate a login token so the student doesn't have to type their password again
    const loginToken = jwt.sign(
      { id: user.id, role: user.role }, 
      process.env.JWT_SECRET!, 
      { expiresIn: '1d' }
    );

    // Return the token and user info just like the login route does
    res.json({ 
      token: loginToken, 
      user: { role: user.role, isProfileComplete: user.isProfileComplete } 
    });

  } catch (error) {
    res.status(400).json({ message: "Invalid or expired link" });
  }
};

/**
 * 3. Standard Login
 * Handles login for both ADMIN and STUDENT
 */
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // 1. Find user in Database
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      console.log(`Login failed: User ${email} not found.`);
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // 2. Validate Password
    if (!user.password) {
      return res.status(401).json({ message: "No password set for this account." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      console.log(`Login failed: Incorrect password for ${email}.`);
      return res.status(401).json({ message: "Invalid email or password." });
    }

    // 3. Check for JWT Secret
    if (!process.env.JWT_SECRET) {
      console.error("FATAL ERROR: JWT_SECRET is not defined in .env");
      return res.status(500).json({ message: "Server configuration error." });
    }

    // 4. Generate Token
    const token = jwt.sign(
      { id: user.id, role: user.role }, 
      process.env.JWT_SECRET, 
      { expiresIn: '1d' }
    );
    
    console.log(`Login Success: ${email} (${user.role})`);

    // 5. Send Response
    // Ensure keys match what your frontend LoginPage uses (token, user.role, user.isProfileComplete)
    res.status(200).json({ 
      token, 
      user: { 
        id: user.id,
        email: user.email,
        role: user.role, 
        isProfileComplete: user.isProfileComplete 
      } 
    });

  } catch (error) {
    console.error("Detailed Login Error:", error);
    res.status(500).json({ message: "An unexpected error occurred during login." });
  }
};