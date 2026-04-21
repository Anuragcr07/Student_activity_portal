import { Request, Response } from 'express';
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { s3 } from '../lib/s3';

export const uploadCertificate = async (req: any, res: Response) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const fileName = `certificates/${Date.now()}-${req.file.originalname}`;
    
    await s3.send(new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME!,
      Key: fileName,
      Body: req.file.buffer,
      ContentType: "application/pdf",
      ACL: 'public-read',
    }));

    const url = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileName}`;
    
    res.json({ url });
  } catch (error) {
    res.status(500).json({ message: "Upload failed" });
  }
};