import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { authenticate } from './middleware/auth';
import { submitOnboarding } from './controllers/studentController';
import * as authCtrl from './controllers/authController'; // Changed to import all
import * as adminCtrl from './controllers/adminController';
import * as studentCtrl from './controllers/studentController';
import * as contentCtrl from './controllers/contentController';

import { isAdmin } from './middleware/adminAuth';


const app = express();
app.use(cors());
app.use(express.json());

// ─── AUTH ROUTES ──────────────────────────────────────────────────
// Changed from 'magic-link' to 'request-access' to match frontend
app.post('/api/auth/request-access', authCtrl.requestAccess); 
app.post('/api/auth/setup-password', authCtrl.setupPassword);
app.post('/api/auth/login', authCtrl.login);

// ─── STUDENT ROUTES ───────────────────────────────────────────────
app.post('/api/students/onboarding', authenticate as any, submitOnboarding as any);
app.get('/api/students', authenticate as any, isAdmin as any, studentCtrl.getStudents);

// ─── ADMIN ROUTES ─────────────────────────────────────────────────
app.get('/api/requests', isAdmin, adminCtrl.getRequests);
app.post('/api/requests/:id/approve', isAdmin , adminCtrl.approveRequest);
app.post('/api/requests/:id/reject', adminCtrl.rejectRequest);

app.get('/api/content/all', authenticate as any, contentCtrl.getAllContent as any);

// Admin Only
app.post('/api/content', authenticate as any, isAdmin as any, contentCtrl.createContent as any);
app.patch('/api/content/:id', authenticate as any, isAdmin as any, contentCtrl.updateContent as any);
app.patch('/api/content/:id/toggle', authenticate as any, isAdmin as any, contentCtrl.toggleContent as any);
app.delete('/api/content/:id', authenticate as any, isAdmin as any, contentCtrl.deleteContent as any);

app.get('/', (req, res) => {
    res.send("Backend is running with Prisma 6.2.1");
});

const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Backend live on port ${PORT}`));