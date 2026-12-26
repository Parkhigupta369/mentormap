import express from "express";
import MessageController from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();
const messageController = new MessageController();

// Send a message
router.post('/send', protect, messageController.sendMessage);

// Get conversation between current user and :userId
router.get('/conversation/:userId', protect, messageController.getConversation);

// Mark conversation from :userId as read
router.put('/read/:userId', protect, messageController.markRead);

// Unread count for current user
router.get('/unread', protect, messageController.unreadCount);

// Delete entire conversation with :userId
router.delete('/conversation/:userId', protect, messageController.deleteConversation);

export default router;
