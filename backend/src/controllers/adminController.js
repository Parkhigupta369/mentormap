import AdminService from "../services/adminService.js";
import cleanupService from "../services/cleanupService.js";

export default class AdminController {
  constructor() {
    this.adminService = new AdminService();
  }

  // Admin login
  login = async (req, res) => {
    try {
      const { email, password } = req.body;
      const admin = await this.adminService.login({ email, password });

      const { token } = admin;
      const isProduction = process.env.NODE_ENV === "production";

      res.cookie("token", token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "None" : "Lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        path: "/", // Ensure cookie is sent with all requests
      });

      res.status(200).json({
        success: true,
        data: admin,
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Logout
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

  // Get dashboard statistics
  getDashboardStats = async (req, res) => {
    try {
      const stats = await this.adminService.getDashboardStats();
      res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Get all students
  getAllStudents = async (req, res) => {
    try {
      const { page = 1, limit = 20, search = "" } = req.query;
      const result = await this.adminService.getAllStudents(Number(page), Number(limit), search);
      res.status(200).json({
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

  // Get all mentors
  getAllMentors = async (req, res) => {
    try {
      const { page = 1, limit = 20, search = "" } = req.query;
      const result = await this.adminService.getAllMentors(Number(page), Number(limit), search);
      res.status(200).json({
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

  // Delete single student
  deleteStudent = async (req, res) => {
    try {
      const result = await this.adminService.deleteStudent(req.params.id);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Delete single mentor
  deleteMentor = async (req, res) => {
    try {
      const result = await this.adminService.deleteMentor(req.params.id);
      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Bulk delete students
  bulkDeleteStudents = async (req, res) => {
    try {
      const { ids } = req.body;
      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please provide an array of student IDs",
        });
      }
      const result = await this.adminService.bulkDeleteStudents(ids);
      res.status(200).json({
        success: true,
        message: result.message,
        deletedCount: result.deletedCount,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Bulk delete mentors
  bulkDeleteMentors = async (req, res) => {
    try {
      const { ids } = req.body;
      if (!ids || !Array.isArray(ids) || ids.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Please provide an array of mentor IDs",
        });
      }
      const result = await this.adminService.bulkDeleteMentors(ids);
      res.status(200).json({
        success: true,
        message: result.message,
        deletedCount: result.deletedCount,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Update student
  updateStudent = async (req, res) => {
    try {
      const updatedStudent = await this.adminService.updateStudent(req.params.id, req.body);
      res.status(200).json({
        success: true,
        message: "Student updated successfully",
        data: updatedStudent,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Update mentor
  updateMentor = async (req, res) => {
    try {
      const updatedMentor = await this.adminService.updateMentor(req.params.id, req.body);
      res.status(200).json({
        success: true,
        message: "Mentor updated successfully",
        data: updatedMentor,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  };

  // Manual cleanup of unverified accounts
  cleanupUnverifiedAccounts = async (req, res) => {
    try {
      const result = await cleanupService.manualCleanup();
      res.status(200).json({
        success: true,
        message: `Cleanup completed: ${result.total} accounts deleted`,
        data: result,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };
}
