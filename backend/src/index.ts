import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import multer from 'multer';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from './lib/s3'; // Import your s3 client
import { authenticate } from './middleware/auth';
import { isAdmin } from './middleware/adminAuth';
import { xssSanitizer } from './middleware/xssSanitizer';

import { submitOnboarding } from './controllers/studentController';
import * as authCtrl from './controllers/authController'; 
import * as adminCtrl from './controllers/adminController';
import * as studentCtrl from './controllers/studentController';
import * as contentCtrl from './controllers/contentController';
import { generateReport } from './controllers/reportController';

const app = express();

// Trust Render's reverse proxy so express-rate-limit reads client IPs correctly
app.set('trust proxy', 1);

// Apply security headers
app.use(helmet());

app.use(cors({
  origin: ["http://localhost:3000", "https://student-activity-portal-10.onrender.com"],
  credentials: true
}));
app.use(express.json());

// Apply XSS input sanitization globally
app.use(xssSanitizer);

// Rate Limiters definition
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  message: { message: "Too many requests from this IP, please try again after 15 minutes." }
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // Limit each IP to 15 login/request-access attempts per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login/auth attempts from this IP, please try again after 15 minutes." }
});

// Apply rate limiting
app.use('/api', apiLimiter);
app.use('/api/auth/request-access', authLimiter);
app.use('/api/auth/setup-password', authLimiter);
app.use('/api/auth/login', authLimiter);

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 } // 25MB Limit
});

const RESUME_MATCH_ENDPOINT = `${process.env.RESUME_SERVER_URL}/match/all-domains`;

app.post('/api/auth/request-access', authCtrl.requestAccess); 
app.post('/api/auth/setup-password', authCtrl.setupPassword);
app.post('/api/auth/login', authCtrl.login);

app.post('/api/students/onboarding', authenticate as any, submitOnboarding as any);
app.get('/api/students', authenticate as any, isAdmin as any, studentCtrl.getStudents);
app.get('/api/students/me', authenticate as any, studentCtrl.getMyProfile as any);

app.get('/api/requests', isAdmin as any, adminCtrl.getRequests);
app.post('/api/requests/:id/approve', isAdmin as any, adminCtrl.approveRequest);
app.post('/api/requests/:id/reject', isAdmin as any, adminCtrl.rejectRequest);

app.get('/api/content/all', authenticate as any, contentCtrl.getAllContent as any);
app.post('/api/content', authenticate as any, isAdmin as any, contentCtrl.createContent as any);
app.patch('/api/content/:id', authenticate as any, isAdmin as any, contentCtrl.updateContent as any);
app.patch('/api/content/:id/toggle', authenticate as any, isAdmin as any, contentCtrl.toggleContent as any);
app.delete('/api/content/:id', authenticate as any, isAdmin as any, contentCtrl.deleteContent as any);

app.post('/api/upload/certificate', authenticate as any, upload.single('file'), async (req: any, res) => {
  try {
    const file = req.file;
    if (!file) return res.status(400).json({ message: "No file provided" });

    const fileName = `certificates/${req.user.id}-${Date.now()}-${file.originalname}`;

    const command = new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: fileName,
      Body: file.buffer,
      ContentType: "application/pdf",
       ACL: 'public-read' 
    });

    await s3.send(command);

    const s3Url = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
    
    console.log("File uploaded to S3:", s3Url);
    res.json({ url: s3Url });

  } catch (err: any) {
    console.error("S3 Upload Error:", err);
    res.status(500).json({ message: "Upload to AWS S3 failed", error: err.message });
  }
});

app.post('/api/resume-analysis', upload.single('resume'), async (req: any, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'Missing PDF file.' });
    }

    const forwardedFormData = new FormData();
    const resumeBlob = new Blob([file.buffer], { type: file.mimetype });
    forwardedFormData.append('resume', resumeBlob, file.originalname);

    const upstreamResponse = await fetch(RESUME_MATCH_ENDPOINT, {
      method: 'POST',
      body: forwardedFormData,
    });

    const responseText = await upstreamResponse.text();
    const contentType = upstreamResponse.headers.get('content-type') || 'text/plain';

    return res.status(upstreamResponse.status).set('content-type', contentType).send(responseText);
  } catch (error) {
    console.error('Resume analysis proxy error:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to forward resume analysis request.',
    });
  }
});

app.post('/api/resume-analysis/upload-zip', upload.single('zip_file'), async (req: any, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'Missing ZIP file.' });
    }

    const forwardedFormData = new FormData();
    const zipBlob = new Blob([file.buffer], { type: file.mimetype || 'application/zip' });
    forwardedFormData.append('zip_file', zipBlob, file.originalname);

    const upstreamResponse = await fetch(`${process.env.RESUME_SERVER_URL}/jds/upload-zip`, {
      method: 'POST',
      body: forwardedFormData,
    });

    const responseText = await upstreamResponse.text();
    const contentType = upstreamResponse.headers.get('content-type') || 'text/plain';

    return res.status(upstreamResponse.status).set('content-type', contentType).send(responseText);
  } catch (error) {
    console.error('ZIP upload proxy error:', error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to forward ZIP upload request.',
    });
  }
});

app.post('/api/reports/generate', authenticate as any, isAdmin as any, generateReport as any);
app.get('/', (req, res) => {
    res.send("Backend is running with Prisma & AWS S3");
});
app.get('/api/admin/stats', authenticate as any, isAdmin as any, adminCtrl.getAdminStats);
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(` Backend live on port ${PORT}`));