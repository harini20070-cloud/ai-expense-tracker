import express from 'express';
import { analyzeExpenses, chatAssistant } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/analyze', analyzeExpenses);
router.post('/chat', chatAssistant);

export default router;
