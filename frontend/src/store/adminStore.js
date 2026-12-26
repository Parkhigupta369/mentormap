import { create } from 'zustand';
import { adminAPI } from '../services/api';
import useAuthStore from './authStore';

const useAdminStore = create((set) => ({
  // Admin login
  login: async (data) => {
    try {
      const response = await adminAPI.login(data);
      if (response.data.success) {
        // Set authentication in authStore
        useAuthStore.getState().setAuth(response.data.data, 'admin');
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  },

  // Get dashboard stats
  getDashboardStats: async () => {
    try {
      const response = await adminAPI.getDashboardStats();
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch stats',
      };
    }
  },

  // Get all students
  getAllStudents: async (page = 1, limit = 20, search = '') => {
    try {
      const response = await adminAPI.getAllStudents(page, limit, search);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch students',
      };
    }
  },

  // Get all mentors
  getAllMentors: async (page = 1, limit = 20, search = '') => {
    try {
      const response = await adminAPI.getAllMentors(page, limit, search);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch mentors',
      };
    }
  },

  // Delete student
  deleteStudent: async (id) => {
    try {
      const response = await adminAPI.deleteStudent(id);
      if (response.data.success) {
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete student',
      };
    }
  },

  // Delete mentor
  deleteMentor: async (id) => {
    try {
      const response = await adminAPI.deleteMentor(id);
      if (response.data.success) {
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete mentor',
      };
    }
  },

  // Bulk delete students
  bulkDeleteStudents: async (ids) => {
    try {
      const response = await adminAPI.bulkDeleteStudents(ids);
      if (response.data.success) {
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete students',
      };
    }
  },

  // Bulk delete mentors
  bulkDeleteMentors: async (ids) => {
    try {
      const response = await adminAPI.bulkDeleteMentors(ids);
      if (response.data.success) {
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete mentors',
      };
    }
  },

  // Update student
  updateStudent: async (id, data) => {
    try {
      const response = await adminAPI.updateStudent(id, data);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update student',
      };
    }
  },

  // Update mentor
  updateMentor: async (id, data) => {
    try {
      const response = await adminAPI.updateMentor(id, data);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update mentor',
      };
    }
  },
}));

export default useAdminStore;
