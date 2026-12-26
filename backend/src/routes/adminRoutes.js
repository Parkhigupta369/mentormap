import express from "express";
import AdminController from "../controllers/adminController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();
const adminController = new AdminController();

// Login & Logout routes
router.post("/login", adminController.login);
router.post("/logout", adminController.logout);

// Protected admin routes
router.get("/dashboard/stats", protect, authorizeRoles("admin"), adminController.getDashboardStats);

// Cleanup unverified accounts
router.post("/cleanup-unverified", protect, authorizeRoles("admin"), adminController.cleanupUnverifiedAccounts);

// Student management
router.get("/students", protect, authorizeRoles("admin"), adminController.getAllStudents);
router.delete("/students/bulk-delete", protect, authorizeRoles("admin"), adminController.bulkDeleteStudents);
router.delete("/students/:id", protect, authorizeRoles("admin"), adminController.deleteStudent);
router.put("/students/:id", protect, authorizeRoles("admin"), adminController.updateStudent);

// Mentor management
router.get("/mentors", protect, authorizeRoles("admin"), adminController.getAllMentors);
router.delete("/mentors/bulk-delete", protect, authorizeRoles("admin"), adminController.bulkDeleteMentors);
router.delete("/mentors/:id", protect, authorizeRoles("admin"), adminController.deleteMentor);
router.put("/mentors/:id", protect, authorizeRoles("admin"), adminController.updateMentor);

export default router;
