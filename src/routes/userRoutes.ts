import { Router } from 'express';
import { getUsers, updateUser, updateUserSchema } from '../controllers/userController';
import { authenticate } from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/roleMiddleware';
import { validateRequest } from '../middlewares/validateRequest';

const router = Router();

// Only ADMIN can manage users
router.use(authenticate);
router.use(authorize(['ADMIN']));

router.get('/', getUsers);
router.patch('/:id', validateRequest(updateUserSchema), updateUser);

export default router;
