import jwt from "jsonwebtoken";
import StudentModel from "../models/studentModel.js";
import MentorModel from "../models/mentorModel.js";
import AdminModel from "../models/adminModel.js";

export const protect = async (req, res, next) => {
  let token = req.cookies?.token;
  console.log("Token from cookie:", token); // debug

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("Decoded token:", decoded); // debug

    if (decoded.role === "student") {
      const studentModel = new StudentModel();
      const student = await studentModel.findById(decoded.id);
      if (!student) throw new Error("Student not found");
      req.user = { id: student._id, role: "student", name: student.name };
    } else if (decoded.role === "mentor") {
      const mentorModel = new MentorModel();
      const mentor = await mentorModel.findById(decoded.id);
      if (!mentor) throw new Error("Mentor not found");
      req.user = { id: mentor._id, role: "mentor", name: mentor.name };
    } else if (decoded.role === "admin") {
      const adminModel = new AdminModel();
      const admin = await adminModel.findById(decoded.id);
      if (!admin) throw new Error("Admin not found");
      req.user = { id: admin._id, role: "admin", name: admin.name };
    }

    next();
  } catch (error) {
    console.error("Protect middleware error:", error.message);
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};


export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "Access denied. Insufficient permissions.",
      });
    }
    next();
  };
};

