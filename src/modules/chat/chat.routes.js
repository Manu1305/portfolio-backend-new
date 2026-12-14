import { Router } from 'express';
import { createLimiter } from '../../middleware/rateLimit.js';
import { chatStream } from './chat.controller.js';

const router = Router();

// public endpoint on a shared free-tier quota — stop one visitor using it all up
const chatLimiter = createLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: "You've sent a lot of messages. Please try again in a few minutes.",
});

router.post('/', chatLimiter, chatStream);

export default router;
