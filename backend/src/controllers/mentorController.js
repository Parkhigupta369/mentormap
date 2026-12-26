import MentorService from "../services/mentorService.js";

export default class MentorController {
  constructor() {
    this.mentorService = new MentorService();
  }

  // ✅ Mentor Registration
  register = async (req, res) => {
    try {
      const mentorData = req.body;

      // Register mentor using service
      const result = await this.mentorService.register(mentorData);

      // No token or cookie set - account not created yet
      res.status(201).json({
        success: true,
        data: result,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  // ✅ Mentor Login
  login = async (req, res) => {
    try {
      const { email, password } = req.body;

      // Validate credentials and get mentor data with token
      const mentor = await this.mentorService.login({ email, password });

      const { token } = mentor;
      const isProduction = process.env.NODE_ENV === "production";

      // Set token in HTTP-only cookie
      res.cookie("token", token, {
        httpOnly: true,
        secure: isProduction,      // true in production
        sameSite: isProduction ? "None" : "Lax",    // None for cross-domain
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: "/", // Ensure cookie is sent with all requests
      });

      res.status(200).json({
        success: true,
        data: mentor,
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        message: error.message,
      });
    }
  };

  // ✅ Logout
  logout = (req, res) => {
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
      path: "/"
    });
    return res
      .status(200)
      .json({ success: true, message: "Logged out successfully" });
  };

  checkSession = async (req, res) => {
    try {
      // If middleware authenticated the request, user info is in req.user
      if (req.user) {
        const mentor = await this.mentorService.getMentorById(req.user.id);
        return res.status(200).json({
          success: true,
          role: 'mentor',
          data: mentor
        });
      }
      
      res.status(401).json({ success: false, message: 'No active session' });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  // Get all mentors
  getAllMentors = async (req, res) => {
    try {
      const mentors = await this.mentorService.getAllMentors();
      res.status(200).json({
        success: true,
        data: mentors,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Get mentor by ID
  getMentorById = async (req, res) => {
    try {
      const mentor = await this.mentorService.getMentorById(req.params.id);
      res.status(200).json({
        success: true,
        data: mentor,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Update mentor profile
  updateProfile = async (req, res) => {
    try {
      const updatedMentor = await this.mentorService.updateProfile(
        req.user.id,
        req.body
      );
      res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: updatedMentor,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Search mentors
  searchMentors = async (req, res) => {
    try {
      const { q } = req.query;
      const mentors = await this.mentorService.searchMentors(q);
      res.status(200).json({
        success: true,
        data: mentors,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Get my profile
  getMyProfile = async (req, res) => {
    try {
      const mentor = await this.mentorService.getMentorById(req.user.id);
      res.status(200).json({
        success: true,
        data: mentor,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Get mentors matching student's interests
  getMatchingMentors = async (req, res) => {
    try {
      const { interests } = req.body;
      const mentors = await this.mentorService.getMentorsForStudent(interests);
      res.status(200).json({
        success: true,
        data: mentors,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  verifyEmail = async (req, res) => {
    try {
      const { token } = req.query;
      
      if (!token) {
        return res.status(400).json({
          success: false,
          message: "Verification token is required"
        });
      }

      console.log('🔎 mentor verifyEmail called with token:', token);
      const result = await this.mentorService.verifyEmail(token);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('mentor verifyEmail error:', error.message);
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  resendVerificationEmail = async (req, res) => {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: "Email is required"
        });
      }

      const result = await this.mentorService.resendVerificationEmail(email);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message
      });
    }
  };

  // Google OAuth callback
  googleAuthCallback = async (req, res) => {
    try {
      // Check if user was authenticated by Passport
      if (!req.user) {
        console.error("No user object in Passport callback");
        return res.redirect(`${process.env.FRONTEND_URL}/login?role=mentor&error=auth_failed`);
      }

      // req.user is { user: mentorObject, role: 'mentor' } because Passport returns it that way
      const userWrapper = req.user;
      const mentor = userWrapper.user;
      
      if (!mentor || !mentor._id) {
        console.error("No mentor found in Passport callback", userWrapper);
        return res.redirect(`${process.env.FRONTEND_URL}/login?role=mentor&error=auth_failed`);
      }

      // Generate token with correct userId
      const { generateToken } = await import("../utils/generateToken.js");
      const token = generateToken(mentor._id.toString(), 'mentor');

      const isProduction = process.env.NODE_ENV === "production";

      // Set cookie
      res.cookie("token", token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "None" : "Lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: "/", // Ensure cookie is sent with all requests
      });

      // Check if profile is complete (has skills, experience, and bio)
      const isProfileComplete = mentor.skills && mentor.skills.length > 0 && mentor.experience && mentor.experience.trim().length > 0 && mentor.bio && mentor.bio.trim().length > 0;
      
      if (!isProfileComplete) {
        // Redirect to complete profile form
        const redirectUrl = `${process.env.FRONTEND_URL}/complete-profile?auth=success&role=mentor`;
        return res.redirect(redirectUrl);
      }

      // Redirect to dashboard
      const redirectUrl = `${process.env.FRONTEND_URL}/mentor/dashboard?auth=success`;
      res.redirect(redirectUrl);
    } catch (error) {
      console.error("Google auth callback error:", error);
      res.redirect(`${process.env.FRONTEND_URL}/login?role=mentor&error=auth_failed`);
    }
  };
}
