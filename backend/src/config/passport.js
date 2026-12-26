import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import StudentModel from '../models/studentModel.js';
import MentorModel from '../models/mentorModel.js';

const studentModel = new StudentModel();
const mentorModel = new MentorModel();

// Configure Google Strategy
const configureGoogleAuth = () => {
  passport.use(
    'google-student',
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: `${process.env.BACKEND_URL}/api/students/auth/google/callback`,
        passReqToCallback: true,
      },
      async (req, accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails[0].value;
          const googleId = profile.id;
          const name = profile.displayName;
          const profilePicture = profile.photos[0]?.value;

          // Check if student already exists with this Google ID
          let student = await studentModel.findByGoogleId(googleId);

          if (student) {
            return done(null, { user: student, role: 'student' });
          }

          // Check if student exists with this email (might have registered with email/password)
          student = await studentModel.findByEmail(email);

          if (student) {
            // Link Google account to existing student
            student = await studentModel.updateStudent(student._id, {
              googleId,
              authProvider: 'google',
              profilePicture,
              isVerified: true, // Google accounts are pre-verified
            });
            return done(null, { user: student, role: 'student' });
          }

          // Create new student with Google OAuth
          const newStudent = await studentModel.createStudent({
            name,
            email,
            googleId,
            authProvider: 'google',
            profilePicture,
            isVerified: true, // Google accounts are pre-verified
            interests: [],
            bio: '',
          });

          return done(null, { user: newStudent, role: 'student' });
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );

  passport.use(
    'google-mentor',
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: `${process.env.BACKEND_URL}/api/mentors/auth/google/callback`,
        passReqToCallback: true,
      },
      async (req, accessToken, refreshToken, profile, done) => {
        try {
          const email = profile.emails[0].value;
          const googleId = profile.id;
          const name = profile.displayName;
          const profilePicture = profile.photos[0]?.value;

          // Check if mentor already exists with this Google ID
          let mentor = await mentorModel.findByGoogleId(googleId);

          if (mentor) {
            return done(null, { user: mentor, role: 'mentor' });
          }

          // Check if mentor exists with this email
          mentor = await mentorModel.findByEmail(email);

          if (mentor) {
            // Link Google account to existing mentor
            mentor = await mentorModel.updateMentor(mentor._id, {
              googleId,
              authProvider: 'google',
              profilePicture,
              isVerified: true,
            });
            return done(null, { user: mentor, role: 'mentor' });
          }

          // Create new mentor with Google OAuth
          const newMentor = await mentorModel.createMentor({
            name,
            email,
            googleId,
            authProvider: 'google',
            profilePicture,
            isVerified: true,
            skills: [],
            bio: '',
            experience: '',
          });

          return done(null, { user: newMentor, role: 'mentor' });
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );

  // Serialize user for the session
  passport.serializeUser((data, done) => {
    done(null, { id: data.user._id, role: data.role });
  });

  // Deserialize user from the session
  passport.deserializeUser(async (data, done) => {
    try {
      let user;
      if (data.role === 'student') {
        user = await studentModel.findById(data.id);
      } else if (data.role === 'mentor') {
        user = await mentorModel.findById(data.id);
      }
      done(null, { user, role: data.role });
    } catch (error) {
      done(error, null);
    }
  });
};

export default configureGoogleAuth;
