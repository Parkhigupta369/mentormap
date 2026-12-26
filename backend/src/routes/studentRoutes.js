import express from "express";
import passport from "passport";
import StudentController from "../controllers/studentController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();
const studentController = new StudentController();

// Register & Login routes
router.post("/register", studentController.register);
router.post("/login", studentController.login);
router.post("/logout", studentController.logout);
router.get("/check-session", protect, studentController.checkSession);

// Google OAuth routes
router.get(
  "/auth/google",
  passport.authenticate("google-student", {
    scope: ["profile", "email"],
    session: false,
  })
);

router.get(
  "/auth/google/callback",
  passport.authenticate("google-student", {
    session: false,
    failureRedirect: `${process.env.FRONTEND_URL}/login?role=student&error=google_auth_failed`,
  }),
  studentController.googleAuthCallback
);

// Email verification route (public)
router.get("/verify-email", studentController.verifyEmail);
router.post("/resend-verification", studentController.resendVerificationEmail);

// Protected routes
router.get("/", protect, authorizeRoles("mentor"), studentController.getAllStudents);
router.get("/search", studentController.searchStudents);
router.post("/matching", protect, studentController.getMatchingStudents);
router.get("/profile", protect, authorizeRoles("student"), studentController.getMyProfile);
router.get("/:id", studentController.getStudentById);

router.put(
  "/update",
  protect,
  authorizeRoles("student"),
  studentController.updateProfile
);

export default router;

