import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';
import { z } from 'zod';
import { AuthRequest } from '../middlewares/authMiddleware';

export const recordSchema = z.object({
  body: z.object({
    amount: z.number().positive(),
    type: z.enum(['INCOME', 'EXPENSE']),
    category: z.string().min(1),
    date: z.string().datetime(),
    description: z.string().optional(),
  }),
});

export const updateRecordSchema = z.object({
  body: z.object({
    amount: z.number().positive().optional(),
    type: z.enum(['INCOME', 'EXPENSE']).optional(),
    category: z.string().optional(),
    date: z.string().datetime().optional(),
    description: z.string().optional(),
  }),
});

export const getRecords = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { type, category, startDate, endDate, page = 1, limit = 10 } = req.query;

    const filters: any = {};
    if (type) filters.type = String(type);
    if (category) filters.category = { contains: String(category) };
    if (startDate && endDate) {
      filters.date = {
        gte: new Date(String(startDate)),
        lte: new Date(String(endDate))
      };
    }

    const pageNumber = Math.max(1, Number(page));
    const pageSize = Math.max(1, Number(limit));

    const records = await prisma.financialRecord.findMany({
      where: filters,
      orderBy: { date: 'desc' },
      skip: (pageNumber - 1) * pageSize,
      take: pageSize,
      include: { user: { select: { email: true } } }
    });
    
    const totalRecords = await prisma.financialRecord.count({ where: filters });

    res.json({
      data: records,
      meta: {
        total: totalRecords,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(totalRecords / pageSize),
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getRecordById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const record = await prisma.financialRecord.findUnique({ where: { id } });
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json(record);
  } catch (error) {
    next(error);
  }
};

export const createRecord = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { amount, type, category, date, description } = req.body;
    const userId = req.user!.id; // Authenticated user

    const newRecord = await prisma.financialRecord.create({
      data: {
        amount,
        type,
        category,
        date: new Date(date),
        description,
        userId
      }
    });

    res.status(201).json({ message: 'Record created', record: newRecord });
  } catch (error) {
    next(error);
  }
};

export const updateRecord = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const updateData = req.body;
    
    if (updateData.date) {
      updateData.date = new Date(updateData.date);
    }

    const record = await prisma.financialRecord.findUnique({ where: { id } });
    if (!record) return res.status(404).json({ error: 'Record not found' });

    const updatedRecord = await prisma.financialRecord.update({
      where: { id },
      data: updateData
    });

    res.json({ message: 'Record updated', record: updatedRecord });
  } catch (error) {
    next(error);
  }
};

export const deleteRecord = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    
    const record = await prisma.financialRecord.findUnique({ where: { id } });
    if (!record) return res.status(404).json({ error: 'Record not found' });

    await prisma.financialRecord.delete({ where: { id } });
    res.json({ message: 'Record deleted' });
  } catch (error) {
    next(error);
  }
};
