import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { studentAPI, mentorAPI, adminAPI } from '../services/api';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      role: null,

      // Set authentication state (called by student/mentor/admin stores after successful login)
      setAuth: (userData, role) => {
        set({
          user: userData,
          isAuthenticated: true,
          role: role,
        });
      },

      // Clear authentication state
      clearAuth: () => {
        set({
          user: null,
          isAuthenticated: false,
          role: null,
        });
      },

      // Logout (common for all roles)
      logout: async () => {
        try {
          const role = useAuthStore.getState().role;
          if (role === 'student') {
            await studentAPI.logout();
          } else if (role === 'mentor') {
            await mentorAPI.logout();
          } else if (role === 'admin') {
            await adminAPI.logout();
          }
        } catch (error) {
          console.error('Logout error:', error);
        } finally {
          set({
            user: null,
            isAuthenticated: false,
            role: null,
          });
        }
      },

      // Update user data
      updateUser: (userData) => {
        set((state) => ({
          user: { ...state.user, ...userData },
        }));
      },

      // Check if current session is valid (runs on app load)
      checkAuth: async () => {
        const state = useAuthStore.getState();
        
        try {
          // First, try to detect if there's a new session (from Google OAuth callback)
          // Try each role to find which one has an active session
          try {
            const studentResponse = await studentAPI.checkSession();
            if (studentResponse?.data?.success) {
              set({
                user: studentResponse.data.data,
                isAuthenticated: true,
                role: 'student',
              });
              return;
            }
          } catch (e) {
            // Not a student session, continue
          }

          try {
            const mentorResponse = await mentorAPI.checkSession();
            if (mentorResponse?.data?.success) {
              set({
                user: mentorResponse.data.data,
                isAuthenticated: true,
                role: 'mentor',
              });
              return;
            }
          } catch (e) {
            // Not a mentor session, continue
          }

          // If not authenticated in store, nothing more to check
          if (!state.isAuthenticated || !state.role) {
            return;
          }

          // If we have stored auth info, verify it's still valid
          let response;
          if (state.role === 'student') {
            response = await studentAPI.getMyProfile();
          } else if (state.role === 'mentor') {
            response = await mentorAPI.getMyProfile();
          } else if (state.role === 'admin') {
            response = await adminAPI.getDashboardStats();
          }

          // If successful, update user data
          if (response?.data?.success) {
            set({
              user: response.data.data,
              isAuthenticated: true,
              role: state.role,
            });
          }
        } catch (error) {
          // Session is invalid - clear auth state
          console.log('Session expired or invalid, clearing auth state');
          set({
            user: null,
            isAuthenticated: false,
            role: null,
          });
        }
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);

export default useAuthStore;
