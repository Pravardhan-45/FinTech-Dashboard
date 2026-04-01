import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';
import { AuthRequest } from '../middlewares/authMiddleware';

export const getDashboardSummary = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const records = await prisma.financialRecord.findMany();

    let totalIncome = 0;
    let totalExpense = 0;
    const categoryTotals: Record<string, number> = {};

    const monthlyTrends: Record<string, { income: number; expense: number }> = {};
    
    records.forEach(record => {
      if (record.type === 'INCOME') totalIncome += record.amount;
      else if (record.type === 'EXPENSE') totalExpense += record.amount;

      // Category total logic
      if (!categoryTotals[record.category]) {
        categoryTotals[record.category] = 0;
      }
      categoryTotals[record.category] += record.amount;
      
      // Monthly trend logic
      const monthYear = `${record.date.getFullYear()}-${String(record.date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyTrends[monthYear]) {
        monthlyTrends[monthYear] = { income: 0, expense: 0 };
      }
      if (record.type === 'INCOME') monthlyTrends[monthYear].income += record.amount;
      else if (record.type === 'EXPENSE') monthlyTrends[monthYear].expense += record.amount;
    });

    const netBalance = totalIncome - totalExpense;

    // Recent activity (latest 5)
    const recentActivity = await prisma.financialRecord.findMany({
      take: 5,
      orderBy: { date: 'desc' },
      select: { id: true, type: true, amount: true, category: true, date: true }
    });

    res.json({
      totalIncome,
      totalExpense,
      netBalance,
      categoryTotals,
      monthlyTrends,
      recentActivity
    });
  } catch (error) {
    next(error);
  }
};
