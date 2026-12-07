import express from 'express';
import { getReportsData } from '../controllers/reportController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getReportsData);

export default router;
