import express from 'express';
import { seedSampleDataForUser } from '../services/seedService.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/sample', protect, async (req, res) => {
  try {
    const userId = req.user._id || req.user.id;
    const result = await seedSampleDataForUser(userId);
    return res.json({
      success: true,
      message: `Successfully seeded ${result.count} realistic sample transactions and active monthly budget!`,
      data: result
    });
  } catch (error) {
    console.error('Seed error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
