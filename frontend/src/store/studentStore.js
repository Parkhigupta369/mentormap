import { create } from 'zustand';
import { studentAPI } from '../services/api';
import useAuthStore from './authStore';

const useStudentStore = create((set) => ({
  // Student registration
  register: async (data) => {
    try {
      const response = await studentAPI.register(data);
      if (response.data.success) {
        // Don't authenticate - account not created yet until email verified
        return { 
          success: true,
          message: response.data.data.message 
        };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    }
  },

  // Student login
  login: async (data) => {
    try {
      const response = await studentAPI.login(data);
      if (response.data.success) {
        // Set authentication in authStore
        useAuthStore.getState().setAuth(response.data.data, 'student');
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  },

  // Update student profile
  updateProfile: async (data) => {
    try {
      const response = await studentAPI.updateProfile(data);
      if (response.data.success) {
        // Update user in authStore with full data
        useAuthStore.getState().updateUser(response.data.data);
        return { 
          success: true, 
          data: response.data.data 
        };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Update failed',
      };
    }
  },

  // Get student profile
  getProfile: async () => {
    try {
      const response = await studentAPI.getMyProfile();
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch profile',
      };
    }
  },
}));

export default useStudentStore;
