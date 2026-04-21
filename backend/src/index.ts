import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import multer from 'multer';
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from './lib/s3'; // Import your s3 client
import { authenticate } from './middleware/auth';
import { isAdmin } from './middleware/adminAuth';

// Controllers
import { submitOnboarding } from './controllers/studentController';
import * as authCtrl from './controllers/authController'; 
import * as adminCtrl from './controllers/adminController';
import * as studentCtrl from './controllers/studentController';
import * as contentCtrl from './controllers/contentController';

const app = express();
app.use(cors());
app.use(express.json());

// Configure Multer for memory storage (temporary storage before S3)
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB Limit
});

// ─── AUTH ROUTES ──────────────────────────────────────────────────
app.post('/api/auth/request-access', authCtrl.requestAccess); 
app.post('/api/auth/setup-password', authCtrl.setupPassword);
app.post('/api/auth/login', authCtrl.login);

// ─── STUDENT ROUTES ───────────────────────────────────────────────
app.post('/api/students/onboarding', authenticate as any, submitOnboarding as any);
app.get('/api/students', authenticate as any, isAdmin as any, studentCtrl.getStudents);

// ─── ADMIN ROUTES ─────────────────────────────────────────────────
app.get('/api/requests', isAdmin as any, adminCtrl.getRequests);
app.post('/api/requests/:id/approve', isAdmin as any, adminCtrl.approveRequest);
app.post('/api/requests/:id/reject', isAdmin as any, adminCtrl.rejectRequest);

// ─── CONTENT ROUTES ───────────────────────────────────────────────
app.get('/api/content/all', authenticate as any, contentCtrl.getAllContent as any);
app.post('/api/content', authenticate as any, isAdmin as any, contentCtrl.createContent as any);
app.patch('/api/content/:id', authenticate as any, isAdmin as any, contentCtrl.updateContent as any);
app.patch('/api/content/:id/toggle', authenticate as any, isAdmin as any, contentCtrl.toggleContent as any);
app.delete('/api/content/:id', authenticate as any, isAdmin as any, contentCtrl.deleteContent as any);

// ─── FILE UPLOAD ROUTE (AWS S3) ───────────────────────────────────
app.post('/api/upload/certificate', authenticate as any, upload.single('file'), async (req: any, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ message: "No file provided" });

    // 1. Create a unique filename
    const fileName = `certificates/${req.user.id}-${Date.now()}-${file.originalname}`;

    // 2. Prepare S3 Upload Command
    const command = new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: fileName,
      Body: file.buffer,
      ContentType: "application/pdf",
      // Optional: Uncomment the next line if you want the link to be publicly downloadable
      // ACL: 'public-read' 
    });

    // 3. Execute Upload
    await s3.send(command);

    // 4. Construct S3 URL
    const s3Url = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
    
    console.log("File uploaded to S3:", s3Url);
    res.json({ url: s3Url });

  } catch (err: any) {
    console.error("S3 Upload Error:", err);
    res.status(500).json({ message: "Upload to AWS S3 failed", error: err.message });
  }
});

app.get('/', (req, res) => {
    res.send("Backend is running with Prisma & AWS S3");
});

const PORT = 5000;
app.listen(PORT, () => console.log(` Backend live on port ${PORT}`));