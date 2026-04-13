import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import { authenticate } from './middleware/auth';
import { submitOnboarding } from './controllers/studentController';

const app = express();
app.use(cors());
app.use(express.json());

app.post('/api/students/onboarding', authenticate as any, submitOnboarding as any);

app.get('/', (req, res) => {
    res.send("Backend is running with Prisma 6.2.1");
});

const PORT = 5000;
app.listen(PORT, () => console.log(` Backend live on port ${PORT}`));