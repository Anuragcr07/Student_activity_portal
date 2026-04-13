import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { authenticate } from './middleware/auth';
import { submitOnboarding } from './controllers/studentController';
import { requestAccess } from './controllers/authController';
import * as adminCtrl from './controllers/adminController';

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/students/onboarding', authenticate as any, submitOnboarding as any);

app.get('/', (req, res) => {
    res.send("Backend is running with Prisma 6.2.1");
});

app.post('/api/auth/magic-link', requestAccess);
app.get('/api/requests', adminCtrl.getRequests);
app.post('/api/requests/:id/approve', adminCtrl.approveRequest);
app.post('/api/requests/:id/reject', adminCtrl.rejectRequest);

const PORT = 5000;
app.listen(PORT, () => console.log(` Backend live on port ${PORT}`));