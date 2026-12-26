import { create } from 'zustand';
import { mentorAPI } from '../services/api';
import useAuthStore from './authStore';

const useMentorStore = create((set) => ({
  // Mentor registration
  register: async (data) => {
    try {
      const response = await mentorAPI.register(data);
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

  // Mentor login
  login: async (data) => {
    try {
      const response = await mentorAPI.login(data);
      if (response.data.success) {
        // Set authentication in authStore
        useAuthStore.getState().setAuth(response.data.data, 'mentor');
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed',
      };
    }
  },

  // Update mentor profile
  updateProfile: async (data) => {
    try {
      const response = await mentorAPI.updateProfile(data);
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

  // Get mentor profile
  getProfile: async () => {
    try {
      const response = await mentorAPI.getMyProfile();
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

  // Get all mentors
  getAllMentors: async () => {
    try {
      const response = await mentorAPI.getAllMentors();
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

  // Search mentors
  searchMentors: async (query) => {
    try {
      const response = await mentorAPI.searchMentors(query);
      if (response.data.success) {
        return { success: true, data: response.data.data };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Search failed',
      };
    }
  },
}));

export default useMentorStore;
