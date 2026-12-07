import express from 'express';
import { getBudget, setBudget, getAllBudgets } from '../controllers/budgetController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getBudget)
  .post(setBudget)
  .put(setBudget);

router.get('/all', getAllBudgets);

export default router;
