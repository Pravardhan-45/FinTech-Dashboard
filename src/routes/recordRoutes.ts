import { Router } from 'express';
import { getRecords, getRecordById, createRecord, updateRecord, deleteRecord, recordSchema, updateRecordSchema } from '../controllers/recordController';
import { authenticate } from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/roleMiddleware';
import { validateRequest } from '../middlewares/validateRequest';

const router = Router();

// Secure all routes
router.use(authenticate);

// Analyst and Admin can read
router.get('/', authorize(['ANALYST', 'ADMIN']), getRecords);
router.get('/:id', authorize(['ANALYST', 'ADMIN']), getRecordById);

// Only Admin can write
router.post('/', authorize(['ADMIN']), validateRequest(recordSchema), createRecord);
router.put('/:id', authorize(['ADMIN']), validateRequest(updateRecordSchema), updateRecord);
router.delete('/:id', authorize(['ADMIN']), deleteRecord);

export default router;
