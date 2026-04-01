import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export const validateRequest = (schema: ZodSchema) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error: any) {
      if (error instanceof ZodError) {
        const issues = (error as any).errors || (error as any).issues || [];
        return res.status(400).json({
          error: 'Validation failed',
          details: issues.map((e: any) => ({ path: e.path ? e.path.join('.') : 'unknown', message: e.message }))
        });
      }
      next(error);
    }
  };
};
