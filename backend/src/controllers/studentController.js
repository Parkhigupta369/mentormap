import StudentService from "../services/studentService.js";

export default class StudentController {
  constructor() {
    this.studentService = new StudentService();
  }

  register = async (req, res) => {
    try {
      const userData = req.body;
      const result = await this.studentService.register(userData);

      // No token or cookie set - account not created yet
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  login = async (req, res) => {
    try {
      const student = await this.studentService.login(req.body);

      const isProduction = process.env.NODE_ENV === "production";
      
      res.cookie("token", student.token, {
        httpOnly: true,
        secure: isProduction,      // true in production (requires HTTPS)
        sameSite: isProduction ? "None" : "Lax",    // None for cross-domain in production
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: "/", // Ensure cookie is sent with all requests
      });
      

      res.status(200).json({ success: true, data: student });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  logout = (req, res) => {
   
    res.clearCookie("token", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "None" : "Lax",
      path: "/"
    });
    return res.status(200).json({ success: true, message: "Logged out successfully" });
  };

  checkSession = async (req, res) => {
    try {
      // If middleware authenticated the request, user info is in req.user
      if (req.user) {
        const student = await this.studentService.getStudentById(req.user.id);
        return res.status(200).json({
          success: true,
          role: 'student',
          data: student
        });
      }
      
      res.status(401).json({ success: false, message: 'No active session' });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  updateProfile = async (req, res) => {
    try {
      const updatedData = req.body;
      const updatedStudent = await this.studentService.updateProfile(req.user.id, updatedData);
  
      res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: updatedStudent,
      });
    } catch (error) {
      res.status(400).json({ success: false, message: error.message });
    }
  };

  getAllStudents = async (req, res) => {
    try {
      const students = await this.studentService.getAllStudents();
      res.status(200).json({
        success: true,
        data: students,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  getStudentById = async (req, res) => {
    try {
      const student = await this.studentService.getStudentById(req.params.id);
      res.status(200).json({
        success: true,
        data: student,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  };

  searchStudents = async (req, res) => {
    try {
      const { q } = req.query;
      const students = await this.studentService.searchStudents(q);
      res.status(200).json({
        success: true,
        data: students,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  getMyProfile = async (req, res) => {
    try {
      const student = await this.studentService.getStudentById(req.user.id);
      res.status(200).json({
        success: true,
        data: student,
      });
    } catch (error) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Get students matching mentor's skills
  getMatchingStudents = async (req, res) => {
    try {
      const { skills } = req.body;
      const students = await this.studentService.getStudentsForMentor(skills);
      res.status(200).json({
        success: true,
        data: students,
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
      console.log('🔎 verifyEmail called with token:', token);
      const result = await this.studentService.verifyEmail(token);
      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('verifyEmail error:', error.message);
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

      const result = await this.studentService.resendVerificationEmail(email);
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
        return res.redirect(`${process.env.FRONTEND_URL}/login?role=student&error=auth_failed`);
      }

      // req.user is { user: studentObject, role: 'student' } because Passport returns it that way
      const userWrapper = req.user;
      const student = userWrapper.user;
      
      if (!student || !student._id) {
        console.error("No student found in Passport callback", userWrapper);
        return res.redirect(`${process.env.FRONTEND_URL}/login?role=student&error=auth_failed`);
      }

      // Generate token with correct userId
      const { generateToken } = await import("../utils/generateToken.js");
      const token = generateToken(student._id.toString(), 'student');

      const isProduction = process.env.NODE_ENV === "production";

      // Set cookie
      res.cookie("token", token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "None" : "Lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: "/", // Ensure cookie is sent with all requests
      });

      // Check if profile is complete (has interests and bio)
      const isProfileComplete = student.interests && student.interests.length > 0 && student.bio && student.bio.trim().length > 0;
      
      if (!isProfileComplete) {
        // Redirect to complete profile form
        const redirectUrl = `${process.env.FRONTEND_URL}/complete-profile?auth=success&role=student`;
        return res.redirect(redirectUrl);
      }

      // Redirect to dashboard
      const redirectUrl = `${process.env.FRONTEND_URL}/student/dashboard?auth=success`;
      res.redirect(redirectUrl);
    } catch (error) {
      console.error("Google auth callback error:", error);
      res.redirect(`${process.env.FRONTEND_URL}/login?role=student&error=auth_failed`);
    }
  };
}
