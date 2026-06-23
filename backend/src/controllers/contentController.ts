import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getAllContent = async (req: any, res: Response) => {
  try {
    const { role } = req.user;
    // Admins see everything, Students only see visible items
    const items = await prisma.dashboardContent.findMany({
      where: role === 'ADMIN' ? {} : { visible: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: "Error fetching content" });
  }
};

export const createContent = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const item = await prisma.dashboardContent.create({
      data: {
        type: data.type,
        title: data.title,
        subtitle: data.subtitle,
        body: data.body,
        imageUrl: data.imageUrl,
        date: data.date ? new Date(data.date) : null,
        formLink: data.formLink ?? null,
        tags: data.tags || [],
        visible: data.visible ?? true,
      }
    });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: "Error creating content" });
  }
};

export const updateContent = async (req: Request, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    if (!id) return res.status(400).json({ message: "Invalid id" });

    const data = req.body;
    const item = await prisma.dashboardContent.update({
      where: { id },
      data: {
        type: data.type,
        title: data.title,
        subtitle: data.subtitle,
        body: data.body,
        imageUrl: data.imageUrl,
        date: data.date ? new Date(data.date) : null,
        formLink: data.formLink ?? null,
        tags: data.tags || [],
        visible: data.visible ?? true,
      }
    });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: "Error updating content" });
  }
};

export const deleteContent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.dashboardContent.delete({ where: { id: id as string } });
    res.json({ message: "Deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting content" });
  }
};

export const toggleContent = async (req: Request, res: Response) => {
  try {
    const item = await prisma.dashboardContent.findUnique({ where: { id: req.params.id as string } });
    if (!item) return res.status(404).json({ message: "Not found" });
    const updated = await prisma.dashboardContent.update({
      where: { id: req.params.id as string },
      data: { visible: !item.visible }
    });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: "Error toggling visibility" });
  }
};