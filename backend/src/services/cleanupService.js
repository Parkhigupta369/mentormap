import cron from 'node-cron';
import mongoose from 'mongoose';
import studentSchema from '../schema/studentSchema.js';
import mentorSchema from '../schema/mentorSchema.js';
import pendingUserSchema from '../schema/pendingUserSchema.js';

const Student = mongoose.model('Student', studentSchema);
const Mentor = mongoose.model('Mentor', mentorSchema);
const PendingUser = mongoose.model('PendingUser', pendingUserSchema);

class CleanupService {
  startCleanupJobs() {
    // Run cleanup every day at 2:00 AM
    cron.schedule('0 2 * * *', async () => {
      console.log('🧹 Running cleanup job for unverified accounts...');
      await this.deleteUnverifiedAccounts();
      await this.deleteExpiredPendingUsers();
    });

    // Also run immediately on startup
    this.deleteUnverifiedAccounts();
    this.deleteExpiredPendingUsers();
  }

  async deleteUnverifiedAccounts() {
    try {
      const twoDaysAgo = new Date();
      twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

      // Delete unverified students older than 2 days (if any exist from old system)
      const deletedStudents = await Student.deleteMany({
        isVerified: false,
        createdAt: { $lt: twoDaysAgo }
      });

      // Delete unverified mentors older than 2 days (if any exist from old system)
      const deletedMentors = await Mentor.deleteMany({
        isVerified: false,
        createdAt: { $lt: twoDaysAgo }
      });

      const totalDeleted = deletedStudents.deletedCount + deletedMentors.deletedCount;
      
      if (totalDeleted > 0) {
        console.log(`✅ Cleanup completed: Deleted ${deletedStudents.deletedCount} unverified students and ${deletedMentors.deletedCount} unverified mentors`);
      } else {
        console.log('✅ Cleanup completed: No unverified accounts older than 2 days found');
      }

      return {
        studentsDeleted: deletedStudents.deletedCount,
        mentorsDeleted: deletedMentors.deletedCount,
        total: totalDeleted
      };
    } catch (error) {
      console.error('❌ Error during cleanup:', error);
      throw error;
    }
  }

  async deleteExpiredPendingUsers() {
    try {
      const now = new Date();
      
      // Delete pending users with expired tokens
      const deletedPending = await PendingUser.deleteMany({
        verificationTokenExpires: { $lt: now }
      });

      if (deletedPending.deletedCount > 0) {
        console.log(`✅ Pending users cleanup: Deleted ${deletedPending.deletedCount} expired pending registrations`);
      } else {
        console.log('✅ Pending users cleanup: No expired pending registrations found');
      }

      return {
        pendingDeleted: deletedPending.deletedCount
      };
    } catch (error) {
      console.error('❌ Error during pending users cleanup:', error);
      throw error;
    }
  }

  // Manual cleanup method (can be called from admin panel)
  async manualCleanup() {
    console.log('🧹 Manual cleanup triggered...');
    const result1 = await this.deleteUnverifiedAccounts();
    const result2 = await this.deleteExpiredPendingUsers();
    
    return {
      ...result1,
      ...result2,
      total: result1.total + result2.pendingDeleted
    };
  }
}

export default new CleanupService();
