import express from "express";
import passport from "passport";
import { protect , authorizeRoles} from "../middleware/authMiddleware.js";
import MentorController from "../controllers/mentorController.js";

const router = express.Router();
const mentorController = new MentorController();

// Register & Login routes
router.post("/register", mentorController.register);
router.post("/login", mentorController.login);
router.post("/logout", mentorController.logout);
router.get("/check-session", protect, mentorController.checkSession);

// Google OAuth routes
router.get(
  "/auth/google",
  passport.authenticate("google-mentor", {
    scope: ["profile", "email"],
    session: false,
  })
);

router.get(
  "/auth/google/callback",
  passport.authenticate("google-mentor", {
    session: false,
    failureRedirect: `${process.env.FRONTEND_URL}/login?role=mentor&error=google_auth_failed`,
  }),
  mentorController.googleAuthCallback
);

// Email verification route (public)
router.get("/verify-email", mentorController.verifyEmail);
router.post("/resend-verification", mentorController.resendVerificationEmail);

// Protected routes
router.get("/", mentorController.getAllMentors);
router.get("/search", mentorController.searchMentors);
router.post("/matching", mentorController.getMatchingMentors);
router.get("/profile", protect, authorizeRoles("mentor"), mentorController.getMyProfile);
router.get("/:id", mentorController.getMentorById);

router.put(
  "/update",
  protect,
  authorizeRoles("mentor"),
  mentorController.updateProfile
);

router.get(
  "/dashboard",
  protect,
  authorizeRoles("mentor"),
  (req, res) => res.json({ message: `Welcome Mentor ${req.user.name}` })
);

export default router;
