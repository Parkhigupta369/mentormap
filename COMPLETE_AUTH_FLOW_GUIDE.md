# Complete Authentication & Authorization Flow Guide

## Table of Contents

1. [System Architecture](#system-architecture)
2. [Registration Flow](#registration-flow)
3. [Email Verification Flow](#email-verification-flow)
4. [Login Flow](#login-flow)
5. [Google OAuth Flow](#google-oauth-flow)
6. [Session Management](#session-management)
7. [Production Deployment](#production-deployment)
8. [Troubleshooting](#troubleshooting)

---

## System Architecture

### Overview Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     USER BROWSER                                │
│  (https://your-frontend.vercel.app)                          │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ HTTPS Requests with Cookies
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                  FRONTEND (Vercel)                              │
│  - React + Vite + React Router                                 │
│  - Pages: Login, Register, VerifyEmail, Dashboard              │
│  - API Client: Axios with withCredentials: true               │
│  - Environment: VITE_API_URL=https://your-backend.onrender.com│
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ HTTPS API Calls (CORS enabled)
                         │ Cookie automatically included
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                  BACKEND (Render)                               │
│  - Node.js + Express                                           │
│  - Routes: /api/students, /api/mentors, /api/admin            │
│  - Authentication: JWT in HTTP-only cookies                    │
│  - CORS: Allows https://your-frontend.vercel.app            │
└────────────────────────┬────────────────────────────────────────┘
                         │
                         │ MongoDB Queries
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                  DATABASE (MongoDB Atlas)                       │
│  - Collections: students, mentors, admins, messages            │
│  - All user data persisted                                     │
│  - Email verification tokens stored                            │
└─────────────────────────────────────────────────────────────────┘

External Services:
┌──────────────────────┐  ┌──────────────────────┐
│   Google OAuth       │  │   Mailjet Email      │
│   (Authentication)   │  │   (Verification)     │
└──────────────────────┘  └──────────────────────┘
```

### Key Technologies

| Component          | Technology                          | Purpose                             |
| ------------------ | ----------------------------------- | ----------------------------------- |
| Frontend Build     | Vite                                | Fast bundle and HMR                 |
| Frontend Framework | React 19                            | UI components                       |
| Routing            | React Router                        | Client-side routing                 |
| API Client         | Axios                               | HTTP requests with middleware       |
| State Management   | Zustand                             | Simple store for auth state         |
| Backend Framework  | Express.js                          | REST API server                     |
| Database           | MongoDB Atlas                       | Cloud database                      |
| Authentication     | JWT                                 | Stateless token-based auth          |
| Cookies            | HTTP-only                           | Secure token storage                |
| Email              | Mailjet                             | Email verification + welcome emails |
| OAuth              | Google OAuth 2.0                    | Social login                        |
| Hosting            | Vercel (Frontend), Render (Backend) | Production deployment               |

---

## Registration Flow

### Step-by-Step Process

#### 1. User Visits Register Page

```
User Browser: https://your-frontend.vercel.app/register
            ↓
       React loads Register.jsx
            ↓
       Page displays form: Name, Email, Password, Role (Student/Mentor)
            ↓
       User fills form and clicks "Register"
```

#### 2. Registration Request

```
Frontend Code (Register.jsx):
  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await studentStore.register({
      name: "John Doe",
      email: "john@example.com",
      password: "secure123",
      bio: "...",
      interests: ["AI", "Web Dev"]  // Only for students
    });
  }

API Call:
  POST https://your-backend.onrender.com/api/students/register
  Headers: Content-Type: application/json
  Body: { name, email, password, bio, interests }
```

#### 3. Backend Validation

```
Backend (studentController.register):
  1. Validate input:
     - Name not empty
     - Email valid format
     - Password strong enough
     - Role valid (student/mentor)

  2. Check if email already exists
     - Query DB: await studentModel.findByEmail(email)
     - If exists: return 400 error "Email already registered"

  3. Hash password:
     - bcrypt.hash(password, 10)
     - Store hashed version (never store plain password)

  4. Create pending user record:
     - Insert into pendingUsers collection
     - Status: "unverified"
     - Set createdAt timestamp

  5. Generate verification token:
     - 64-character random token
     - Hash token and store in DB
     - Token expires in 24 hours

  6. Return 201 Created
     - Success: true
     - Message: "Registration successful. Check email to verify."
     - User data (WITHOUT password)
```

#### 4. Send Verification Email

```
Backend (emailService.sendVerificationEmail):
  1. Generate verification links:
     - Frontend link: https://your-frontend.vercel.app/verify-email?token=...&role=student
     - Backend link: https://your-backend.onrender.com/api/students/verify-email?token=...

  2. Create email template (HTML):
     - Welcome message
     - Primary button: "Verify Email Address"
     - Links to both verification URLs
     - 24-hour expiration warning

  3. Send via Mailjet:
     - From: process.env.MAILJET_SENDER_EMAIL
     - To: user@example.com
     - Subject: "Verify Your Email - MentorMap"
     - HTML and Text versions

  4. Log result:
     - Success: "✅ Verification email sent to: user@example.com"
     - Failure: "❌ Error sending email: [reason]"
```

#### 5. Frontend Response

```
React Updates State:
  - Zustand store sets registrationState = "pending"
  - Shows message: "Check your email to verify"
  - Redirect to login page after 3 seconds (optional)

User sees:
  ┌──────────────────────────────────┐
  │  ✓ Registration Successful!      │
  │  Check your email to verify      │
  │  your account (link expires in   │
  │  24 hours)                       │
  └──────────────────────────────────┘
```

---

## Email Verification Flow

### Complete Verification Process

#### 1. User Receives Email

```
Email received at: john@example.com

Subject: Verify Your Email - MentorMap

Content:
  ┌──────────────────────────────────────────┐
  │  Hi John,                                │
  │                                          │
  │  Thank you for registering with          │
  │  MentorMap!                              │
  │                                          │
  │  [Verify Email Address] ← Click button   │
  │                                          │
  │  Or use link:                            │
  │  https://your-frontend.vercel.app/     │
  │  verify-email?token=...&role=student     │
  │                                          │
  │  Link expires in 24 hours                │
  └──────────────────────────────────────────┘
```

#### 2. User Clicks Verification Link

**Frontend Method (Recommended):**

```
User clicks link:
  https://your-frontend.vercel.app/verify-email?token=...&role=student

Browser loads:
  ↓
React Router matches /verify-email route
  ↓
VerifyEmail.jsx component loads
  ↓
Reads URL parameters:
  - token: 64-character verification token
  - role: "student" or "mentor"
  ↓
Makes API request:
  GET https://your-backend.onrender.com/api/students/verify-email?token=...
  (No authentication needed - verification is public)
```

**Alternative Backend Method (If frontend fails):**

```
User clicks backend link directly:
  https://your-backend.onrender.com/api/students/verify-email?token=...

Backend handles request directly:
  ↓
Verifies token
  ↓
Updates user.isVerified = true
  ↓
Redirects to frontend: /login?verified=true
```

#### 3. Backend Verification Logic

```
Backend (studentController.verifyEmail):

  GET /api/students/verify-email?token=abc123...

  1. Extract token from query parameter
     - token = req.query.token

  2. Hash token and search database
     - dbToken = sha256(token)
     - Find in pendingUsers where token = dbToken

  3. Check token validity:
     - Token exists?
       - If no: return 400 "Invalid or expired token"
     - Token not expired?
       - If expired (> 24 hours): return 400 "Token expired"
     - Token not already used?
       - If used: return 400 "Token already used"

  4. If valid:
     - Get email from pendingUsers record
     - Create actual student record:
       {
         name: pendingUser.name,
         email: pendingUser.email,
         password: pendingUser.hashedPassword,
         googleId: null,
         authProvider: "email",
         profilePicture: null,
         isVerified: true,  ← NOW VERIFIED
         interests: pendingUser.interests,
         bio: pendingUser.bio,
         createdAt: new Date()
       }

     - Mark pendingUser as used:
       pendingUser.used = true
       pendingUser.usedAt = new Date()

     - Return 200 OK:
       {
         success: true,
         data: {
           message: "Email verified successfully!"
         }
       }

  5. If invalid/expired:
     - Return 400 Bad Request with error message
     - User can resend verification email
```

#### 4. Frontend Updates After Verification

```
VerifyEmail.jsx receives response:

  If status 200 (success):
    ↓
    setStatus("success")
    Show message: "✓ Email Verified!"
    Show button: "Go to Login Now"
    Auto-redirect to /login after 2 seconds
    ↓
    User sees:
    ┌──────────────────────────────────┐
    │  ✓ Email Verified!               │
    │  Redirecting to login page...    │
    └──────────────────────────────────┘

  If status 400 (error):
    ↓
    setStatus("error")
    Show message: "Verification failed"
    Show button: "Register Again"
    User can resend verification email
    ↓
    User sees:
    ┌──────────────────────────────────┐
    │  ✗ Verification Failed           │
    │  The link may be expired or      │
    │  invalid. [Register Again]       │
    └──────────────────────────────────┘
```

#### 5. Resend Verification Email

```
If user didn't receive or link expired:

  POST https://your-backend.onrender.com/api/students/resend-verification
  Body: { email: "john@example.com" }

  Backend:
    1. Find pending user by email
    2. If pending user exists:
       - Generate new token
       - Send new verification email
       - Return: "New verification email sent"
    3. If not found:
       - Check if already verified
       - If verified: "Account already verified"
       - If not found: "No account found with this email"
```

---

## Login Flow

### Email/Password Login

#### 1. User Opens Login Page

```
https://your-frontend.vercel.app/login

Page displays:
  ┌─────────────────────────────────┐
  │  MentorMap Login                │
  │                                 │
  │  Role: ○ Student ● Mentor      │
  │                                 │
  │  Email: [________________]      │
  │  Password: [________________]   │
  │  👁️ (show password toggle)      │
  │                                 │
  │  [Login with Email]             │
  │  [Login with Google] ← OAuth    │
  │                                 │
  │  Don't have account? Register   │
  └─────────────────────────────────┘
```

#### 2. User Submits Credentials

```
Frontend Code (Login.jsx):
  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await mentorStore.login({
      email: "john@example.com",
      password: "secure123"
    });
    if (result.success) {
      navigate("/mentor/dashboard");
    }
  }

API Request:
  POST https://your-backend.onrender.com/api/mentors/login
  Headers:
    Content-Type: application/json
  Body:
    {
      email: "john@example.com",
      password: "secure123"
    }
```

#### 3. Backend Authentication

```
Backend (mentorController.login):

  1. Find mentor by email
     - mentorModel.findByEmail(email)
     - If not found: return 401 "Invalid email or password"

  2. Verify password
     - bcrypt.compare(providedPassword, storedHashedPassword)
     - If mismatch: return 401 "Invalid email or password"
     - (Don't reveal which one is wrong for security)

  3. Check if verified
     - If isVerified === false:
       return 403 "Please verify your email first"

  4. Generate JWT token
     - jwt.sign(
         { id: mentor._id, role: "mentor" },
         process.env.JWT_SECRET,
         { expiresIn: "7d" }
       )
     - Example token:
       eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.
       eyJpZCI6IjY5NmUwNzUwMTk5ZWY3OTBjMjUyODY1YiIsInJvbGUiOiJtZW50b3IiLCJpYXQiOjE3ODAwMDAwMDAsImV4cCI6MTc4MDYwNDgwMH0.
       aBcDeF...

  5. Set HTTP-only cookie
     res.cookie("token", token, {
       httpOnly: true,      // Can't access from JavaScript
       secure: true,        // Only sent over HTTPS
       sameSite: "None",    // Allow cross-site (Vercel → Render)
       maxAge: 7 * 24 * 60 * 60 * 1000,  // 7 days
       path: "/"            // Sent with all requests
     })

  6. Return response
     {
       success: true,
       data: {
         id: mentor._id,
         name: mentor.name,
         email: mentor.email,
         role: "mentor",
         profilePicture: mentor.profilePicture
       }
     }
```

#### 4. Frontend Stores Auth State

```
Zustand Store (mentorStore):
  setAuth({
    id: "696e0750199ef790c252865b",
    name: "John Doe",
    email: "john@example.com",
    role: "mentor",
    isAuthenticated: true
  })

Browser automatically:
  - Receives Set-Cookie header from response
  - Stores cookie in browser's cookie jar
  - Will send cookie with all future requests to https://your-backend.onrender.com
```

#### 5. Frontend Redirects to Dashboard

```
Login successful → Navigate to /mentor/dashboard

Dashboard page:
  1. Makes protected API call:
     GET https://your-backend.onrender.com/api/mentors/profile
     Headers:
       - Cookie: token=eyJ...  ← Sent automatically

  2. Backend receives request:
     - protect middleware extracts token from req.cookies.token
     - Verifies token signature
     - If valid: req.user = { id, role }
     - Proceeds to route handler

  3. Dashboard loads mentor data
     - Shows profile information
     - Shows matched students
     - Shows messages
```

---

## Google OAuth Flow

### Complete OAuth 2.0 Flow

#### 1. User Clicks "Login with Google"

```
Frontend Code (Login.jsx or Register.jsx):
  const handleGoogleLogin = () => {
    const raw = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const endpoint = role === 'student' ? 'students' : 'mentors';
    const backend = String(raw).replace(/\/+$/, '');
    const apiBase = backend.endsWith('/api') ? backend : `${backend}/api`;

    window.location.href = `${apiBase}/${endpoint}/auth/google`;
    // Example: https://your-backend.onrender.com/api/students/auth/google
  }

User sees:
  [Login with Google] ← Click this
```

#### 2. Redirect to Google Consent Screen

```
Browser redirects to:
  https://your-backend.onrender.com/api/students/auth/google

Backend Route Handler:
  GET /api/students/auth/google
  passport.authenticate('google-student', {
    scope: ['profile', 'email'],
    session: false
  })

Passport.js:
  1. Constructs Google OAuth URL with:
     - client_id: from Google Cloud Console
     - redirect_uri: https://your-backend.onrender.com/api/students/auth/google/callback
     - scope: profile, email
     - state: random token for CSRF protection

  2. Redirects browser to:
     https://accounts.google.com/o/oauth2/v2/auth?
     client_id=<GOOGLE_CLIENT_ID>
     redirect_uri=https://your-backend.onrender.com/api/students/auth/google/callback
     scope=profile%20email
     state=random_csrf_token

User sees:
  ┌──────────────────────────────────────┐
  │  Google Login                        │
  │                                      │
  │  "MentorMap" wants to access your:  │
  │  ✓ Email address                    │
  │  ✓ Profile information              │
  │                                      │
  │  [Cancel] [Allow]                   │
  └──────────────────────────────────────┘
```

#### 3. User Grants Permission

```
User clicks "Allow"
  ↓
Google generates:
  - access_token (temporary, for API calls)
  - id_token (user info, JWT format)
  - authorization code
  ↓
Google redirects browser to:
  https://your-backend.onrender.com/api/students/auth/google/callback?
  code=4/0AeoWuM-_yNKF8pLe_749Vdc933...
  state=random_csrf_token
```

#### 4. Backend Handles Callback

```
Backend Route:
  GET /api/students/auth/google/callback
  passport.authenticate('google-student', {
    session: false,
    failureRedirect: '...'
  })
  studentController.googleAuthCallback

Passport.js Steps:
  1. Verify CSRF token (state parameter)
     - Confirm state hasn't been tampered with

  2. Exchange auth code for tokens
     POST https://oauth2.googleapis.com/token
     {
       code: "4/0AeoWuM...",
       client_id: "<GOOGLE_CLIENT_ID>",
       client_secret: "<GOOGLE_CLIENT_SECRET>",
       redirect_uri: "https://your-backend.onrender.com/api/students/auth/google/callback"
     }

     Response:
     {
       access_token: "ya29.a0...",
       id_token: "eyJhbGciOiJSUzI1NiIs...",
       token_type: "Bearer",
       expires_in: 3599
     }

  3. Get user info using access_token
     GET https://www.googleapis.com/userinfo/v2/me
     Headers: Authorization: Bearer ya29.a0...

     Response:
     {
       id: "123456789",
       email: "john@gmail.com",
       verified_email: true,
       name: "John Doe",
       picture: "https://..."
     }

  4. Passport calls verify callback:
     async (accessToken, refreshToken, profile, done) => {
       try {
         const email = profile.emails[0].value;
         const googleId = profile.id;
         const name = profile.displayName;

         // Check if student exists with this Google ID
         let student = await studentModel.findByGoogleId(googleId);

         if (student) {
           // Existing student, just login
           return done(null, { user: student, role: 'student' });
         }

         // Check if student exists with this email
         student = await studentModel.findByEmail(email);

         if (student) {
           // Link Google account to existing email account
           student = await studentModel.updateStudent(student._id, {
             googleId,
             authProvider: 'google',
             profilePicture: profile.photos[0]?.value,
             isVerified: true
           });
           return done(null, { user: student, role: 'student' });
         }

         // Create new student account
         const newStudent = await studentModel.createStudent({
           name,
           email,
           googleId,
           authProvider: 'google',
           profilePicture: profile.photos[0]?.value,
           isVerified: true,  // Google verified emails
           interests: [],
           bio: ''
         });

         return done(null, { user: newStudent, role: 'student' });
       } catch (error) {
         return done(error, null);
       }
     }
```

#### 5. Backend Creates Session

```
studentController.googleAuthCallback:

  1. Receive passport result:
     req.user = { user: studentObject, role: 'student' }

  2. Generate JWT token:
     const token = generateToken(
       student._id.toString(),
       'student'
     );
     // Creates: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

  3. Set HTTP-only cookie:
     res.cookie("token", token, {
       httpOnly: true,
       secure: true,
       sameSite: "None",
       maxAge: 7 * 24 * 60 * 60 * 1000,
       path: "/"
     });

  4. Check if profile complete:
     const isProfileComplete =
       student.interests?.length > 0 &&
       student.bio?.trim().length > 0;

     If not complete:
       Redirect to: https://your-frontend.vercel.app/complete-profile?auth=success&role=student

     If complete:
       Redirect to: https://your-frontend.vercel.app/student/dashboard?auth=success
```

#### 6. Frontend Handles OAuth Callback

```
Frontend receives redirect:
  https://your-frontend.vercel.app/student/dashboard?auth=success

React Router matches route:
  ↓
Dashboard component loads
  ↓
Detects auth=success parameter in URL
  ↓
Makes API call to verify session:
  GET https://your-backend.onrender.com/api/students/check-session
  Headers: Cookie: token=eyJ...  ← Automatically sent!

  Backend receives:
    1. Extracts token from cookie
    2. Verifies JWT signature
    3. Decodes: { id, role }
    4. Finds student in DB
    5. Returns student data

  Frontend receives:
    {
      success: true,
      role: 'student',
      data: {
        id: "...",
        name: "John Doe",
        email: "john@gmail.com",
        profilePicture: "https://...",
        interests: [],
        bio: ""
      }
    }

  ↓

  Updates Zustand store:
    studentStore.setAuth(data)

  ↓

  Displays dashboard

User sees:
  ┌──────────────────────────────┐
  │  Welcome, John Doe!          │
  │                              │
  │  Your Profile                │
  │  [Edit Profile]              │
  │                              │
  │  Matched Mentors             │
  │  [View All]                  │
  │                              │
  │  Messages                    │
  │  [View Messages]             │
  └──────────────────────────────┘
```

---

## Session Management

### How Sessions Work

#### Token Storage

```
Browser Cookie (Automatic):
  Name: token
  Value: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY5NmUwNzUwMTk5ZWY3OTBjMjUyODY1YiIsInJvbGUiOiJzdHVkZW50IiwiaWF0IjoxNzgwMDAwMDAwLCJleHAiOjE3ODA2MDQ4MDB9.aBcDeF...
  Domain: .your-backend.onrender.com
  Path: /
  Secure: true (HTTPS only)
  HttpOnly: true (Can't access from JavaScript)
  SameSite: None (Allow cross-site)
  Expires: 7 days from login

What this means:
  ✅ Browser automatically sends this with every request to Render backend
  ✅ JavaScript can't access it (safe from XSS attacks)
  ✅ Only sent over HTTPS (safe from man-in-the-middle)
  ✅ Can be sent to cross-domain backend (allows Vercel→Render)
  ❌ Can't be used by other sites
```

#### Token Verification Flow

```
When frontend makes API request:

1. Browser automatically includes cookie:
   GET https://your-backend.onrender.com/api/students/profile
   Headers:
     Cookie: token=eyJ...

2. Backend receives request:
   app.use(cookieParser())  // Parses cookies into req.cookies

3. Middleware verifies token:
   const protect = async (req, res, next) => {
     let token = req.cookies?.token;

     if (!token) {
       return res.status(401).json({
         message: "Not authorized, no token"
       });
     }

     try {
       const decoded = jwt.verify(token, process.env.JWT_SECRET);
       // decoded = { id: "696e...", role: "student", iat: ..., exp: ... }

       if (decoded.role === 'student') {
         const student = await studentModel.findById(decoded.id);
         if (!student) throw new Error("Student not found");

         req.user = {
           id: student._id,
           role: "student",
           name: student.name
         };
       }

       next();  // Proceed to route handler
     } catch (error) {
       return res.status(401).json({
         message: "Not authorized, token failed"
       });
     }
   }

4. Route handler can access authenticated user:
   router.get('/profile', protect, async (req, res) => {
     // req.user is available
     const student = await studentModel.findById(req.user.id);
     res.json({ data: student });
   })
```

#### Token Expiration & Refresh

```
Scenario: Token expires after 7 days

Frontend makes request:
  GET https://your-backend.onrender.com/api/students/profile
  Cookie: token=eyJ... (EXPIRED)

Backend middleware:
  try {
    jwt.verify(token, JWT_SECRET)
    // Throws error: "jwt expired"
  } catch (error) {
    return res.status(401).json({
      message: "Not authorized, token failed"
    });
  }

Frontend receives 401:
  - Stores detect authentication failed
  - Clears user state
  - Redirects to login page
  - Shows message: "Session expired, please login again"

User must login again:
  - New token generated
  - New 7-day timer starts
```

#### Logout Process

```
User clicks "Logout" button

Frontend:
  POST https://your-backend.onrender.com/api/students/logout
  (Cookie automatically sent)

Backend:
  res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "None",
    path: "/"
  });

  res.json({ success: true, message: "Logged out" });

  → Browser removes the token cookie

Frontend:
  - Clears Zustand store
  - Removes user data from state
  - Redirects to login page

Result:
  - User logged out completely
  - Cookie deleted
  - Must login again to access protected pages
```

---

## Production Deployment

### Deployment Architecture

```
┌──────────────────────────────────────────────────────────────────────┐
│                          PRODUCTION SETUP                            │
└──────────────────────────────────────────────────────────────────────┘

┌─────────────────────┐              ┌──────────────────┐
│  GitHub Repository  │              │  Google Cloud    │
│  (Code Storage)     │              │  Console         │
│                     │              │  (OAuth Config)  │
│  - Main branch      │              │                  │
│  - All code         │              │  OAuth credentials:
│  - Package.json     │              │  - Client ID
│  - Environment vars │              │  - Client Secret
│  - vercel.json      │              │  - Callback URIs
└──────────┬──────────┘              └────────┬─────────┘
           │                                  │
           │ (auto sync)                      │ (used by)
           │                                  │
┌──────────▼──────────────────────────┐  ┌──────────────┐
│  VERCEL DEPLOYMENT (Frontend)        │  │  GOOGLE      │
│  https://your-frontend.vercel.app  │  │  OAUTH       │
│                                      │  │  SERVICE     │
│  Configuration:                      │  │              │
│  ├─ Environment Variables:           │  │ - Issues     │
│  │  └─ VITE_API_URL=https://...    │  │   access     │
│  │                                  │  │   tokens     │
│  ├─ Build Command:                  │  │ - Returns    │
│  │  └─ npm run build                │  │   user info  │
│  │                                  │  │              │
│  ├─ Vercel Config (vercel.json):    │  └──────────────┘
│  │  ├─ Framework: vite              │
│  │  ├─ Output: dist/                │
│  │  └─ Rewrites for SPA routing     │
│  │                                  │
│  ├─ Built Bundle:                   │
│  │  ├─ Served as static HTML/CSS/JS │
│  │  ├─ index.html for all routes    │
│  │  └─ React Router handles routing │
│  │                                  │
│  ├─ CORS:                           │
│  │  └─ Can fetch from Render        │
│  │                                  │
│  ├─ Cookies:                        │
│  │  └─ From backend stored here     │
│  │                                  │
│  └─ Deployment: Automatic on push   │
│     to GitHub main branch           │
└──────────┬───────────────────────────┘
           │
           │ HTTPS Requests + Cookies
           │ (withCredentials: true)
           │
┌──────────▼──────────────────────────────┐
│  RENDER DEPLOYMENT (Backend)            │
│  https://your-backend.onrender.com    │
│                                         │
│  Configuration:                         │
│  ├─ Environment Variables (10+ vars):   │
│  │  ├─ NODE_ENV=production              │
│  │  ├─ BACKEND_URL=https://...         │
│  │  ├─ FRONTEND_URL=https://...        │
│  │  ├─ GOOGLE_CLIENT_ID                │
│  │  ├─ GOOGLE_CLIENT_SECRET            │
│  │  ├─ JWT_SECRET                      │
│  │  ├─ MONGO_URI                       │
│  │  ├─ MAILJET_API_KEY                 │
│  │  └─ ...                             │
│  │                                     │
│  ├─ Build:                              │
│  │  └─ npm install                      │
│  │                                     │
│  ├─ Start Command:                      │
│  │  └─ node server.js                   │
│  │                                     │
│  ├─ Trust Proxy:                        │
│  │  └─ app.set("trust proxy", 1)       │
│  │     (Render uses reverse proxy)     │
│  │                                     │
│  ├─ CORS:                               │
│  │  └─ Allows Vercel domain             │
│  │     credentials: true                │
│  │                                     │
│  ├─ Cookies:                            │
│  │  ├─ secure: true (HTTPS)            │
│  │  ├─ httpOnly: true                   │
│  │  ├─ sameSite: "None"                │
│  │  └─ Set-Cookie header in response   │
│  │                                     │
│  ├─ API Routes:                         │
│  │  ├─ /api/students/*                 │
│  │  ├─ /api/mentors/*                  │
│  │  ├─ /api/messages/*                 │
│  │  └─ /api/admin/*                    │
│  │                                     │
│  └─ Deployment: Auto on GitHub push     │
│     (if configured with webhook)       │
└──────────┬──────────────────────────────┘
           │
           │ MongoDB Queries
           │
┌──────────▼──────────────────────────┐
│  MONGODB ATLAS (Database)           │
│  Cloud-hosted MongoDB instance      │
│                                     │
│  Collections:                       │
│  ├─ students                        │
│  │  └─ {name, email, password, ...} │
│  ├─ mentors                         │
│  │  └─ {name, email, password, ...} │
│  ├─ pendingUsers                    │
│  │  └─ {email, token, ...}         │
│  ├─ messages                        │
│  │  └─ {sender, receiver, content} │
│  └─ admins                          │
│     └─ {email, password, ...}      │
│                                     │
│  Connection:                        │
│  - Credentials: MONGO_URI env var   │
│  - Backend connects on startup      │
│  - All data persisted               │
└─────────────────────────────────────┘

┌──────────────────────────────────────────┐
│  MAILJET EMAIL SERVICE                   │
│  Email sending provider                  │
│                                          │
│  Features:                               │
│  ├─ Verification email delivery          │
│  ├─ Welcome emails                       │
│  ├─ Template rendering                   │
│  └─ Delivery tracking                    │
│                                          │
│  Configuration:                          │
│  - API Key: MAILJET_API_KEY env var      │
│  - Secret Key: MAILJET_SECRET_KEY        │
│  - From email: MAILJET_SENDER_EMAIL      │
└──────────────────────────────────────────┘
```

### Environment Variables Checklist

**Vercel (Frontend)**

```
✅ VITE_API_URL=https://your-backend.onrender.com

This is the ONLY variable needed on frontend!
Frontend is built as static files, all other config is in HTML/JS
```

**Render (Backend)**

```
✅ NODE_ENV=production
✅ BACKEND_URL=https://your-backend.onrender.com
✅ FRONTEND_URL=https://your-frontend.vercel.app
✅ GOOGLE_CLIENT_ID=<your-google-client-id>.apps.googleusercontent.com
✅ GOOGLE_CLIENT_SECRET=<your-google-client-secret>
✅ JWT_SECRET=<your-jwt-secret>
✅ JWT_EXPIRES_IN=7d
✅ MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/?retryWrites=true&w=majority
✅ MAILJET_API_KEY=<your-mailjet-api-key>
✅ MAILJET_SECRET_KEY=<your-mailjet-secret-key>
✅ MAILJET_SENDER_EMAIL=<your-verified-sender-email>

ALL variables must be set for backend to work!
```

---

## Troubleshooting

### Common Issues & Solutions

#### 1. Email Verification Returns 404

**Symptom:** Click verification link → See "404 NOT_FOUND"

**Cause Options:**

- Vercel frontend doesn't have SPA routing configured
- VITE_API_URL not set on Vercel
- Browser cached old frontend build

**Solution:**

```
1. Check frontend/vercel.json has rewrites config
2. Ensure VITE_API_URL is set on Vercel (Settings → Environment Variables)
3. Clear browser cache: Cmd/Ctrl+Shift+Delete
4. Hard refresh: Cmd/Ctrl+Shift+R
5. Redeploy on Vercel if needed
```

#### 2. Google OAuth Shows "Invalid Redirect URI"

**Symptom:** Click "Login with Google" → Error page

**Cause:** Google OAuth callback URL not configured in Google Cloud Console

**Solution:**

```
1. Go to Google Cloud Console
2. OAuth Credentials → Select your credential
3. Add Authorized redirect URIs:
   - https://your-backend.onrender.com/api/students/auth/google/callback
   - https://your-backend.onrender.com/api/mentors/auth/google/callback
4. Save
5. Can take 1-5 minutes to propagate
6. Try again
```

#### 3. Login Returns 401 "Invalid email or password"

**Symptom:** Correct email/password entered → 401 error

**Possible Causes:**

- Email/password incorrect (typo)
- Account not verified yet (for email registration)
- Account created with Google OAuth, can't login with email
- Database connection issue

**Solution:**

```
1. Double-check email and password spelling
2. Try forgot password / registration again
3. Check if account exists with that email
4. If registered via Google, must use Google login
5. Check backend logs for database errors
```

#### 4. "Token from cookie: undefined" in Backend Logs

**Symptom:** Logged in but getting 401 on protected routes

**Cause:** Cookie not being sent or set correctly

**Solution:**

```
1. Check DevTools → Application → Cookies
2. Verify "token" cookie exists
3. Cookie should have:
   - Domain: .onrender.com (or localhost)
   - Secure: true (production)
   - HttpOnly: true
   - SameSite: None (production)
4. If missing: Re-login
5. If still missing: Check backend cookie settings in controllers
```

#### 5. CORS Error "blocked by CORS policy"

**Symptom:** Frontend makes request → Console shows CORS error

**Cause:** Backend not allowing requests from Vercel origin

**Solution:**

```
1. Go to backend/server.js
2. Check allowedOrigins array includes Vercel URL
3. Ensure: "https://your-frontend.vercel.app"
4. Check CORS middleware:
   app.use(cors({
     origin: allowedOrigins,
     credentials: true  // MUST be true for cookies
   }))
5. If changed: Redeploy backend
```

#### 6. Email Not Received

**Symptom:** Registered but didn't get verification email

**Cause Options:**

- Mailjet API key invalid
- Email in spam folder
- Recipient email doesn't exist
- Mailjet account quota exceeded

**Solution:**

```
1. Check email spam folder
2. Verify Mailjet API keys on Render:
   - MAILJET_API_KEY
   - MAILJET_SECRET_KEY
3. Check Mailjet account (app.mailjet.com)
4. Go to Messages → Check delivery status
5. If failed: See failure reason
6. Try resending verification email
```

#### 7. Profile Changes Not Showing

**Symptom:** Updated profile but changes don't appear

**Cause:** Frontend cache or stale API response

**Solution:**

```
1. Hard refresh browser (Cmd/Ctrl+Shift+R)
2. Wait a few seconds for profile fetch
3. Check Network tab to see API response
4. Clear browser cache completely
5. Logout and login again
6. If still not working: Check backend logs
```

#### 8. "Email already registered" on Register

**Symptom:** Trying to register but email already exists

**Solution:**

```
Option 1: Use different email
Option 2: Try password reset/forgot password
Option 3: If you forgot password:
  - Click "Forgot Password" link
  - Enter email
  - Follow reset instructions
Option 4: Contact support if account compromised
```

---

## Security Best Practices

### Implemented Security

1. **Password Security**
   - Hashed with bcrypt (never stored in plain text)
   - Strong hash: bcrypt.hash(password, 10)
   - Only compared with bcrypt.compare()

2. **Token Security**
   - JWT signed with secret key
   - Expires in 7 days
   - Stored in HTTP-only cookies (can't be accessed by JavaScript)

3. **Cookie Security**
   - `secure: true` (only sent over HTTPS)
   - `httpOnly: true` (immune to XSS attacks)
   - `sameSite: "None"` (controlled cross-site access)
   - `path: "/"` (sent with all requests)

4. **Email Verification**
   - 64-character random tokens
   - Tokens expire in 24 hours
   - One-time use only
   - Hash comparison in database

5. **CORS Protection**
   - Only allowed origins can make requests
   - `credentials: true` prevents unauthorized cross-site requests

6. **OAuth Security**
   - Uses industry-standard Google OAuth 2.0
   - CSRF protection with state parameter
   - Secure redirect URIs

7. **Database Security**
   - MongoDB hosted on secure Atlas
   - Connection string in environment variables
   - Never exposed in code

---

## Performance Optimization

### Current Implementation

1. **Frontend**
   - Built with Vite (fast bundling)
   - Code splitting by route
   - Static assets cached by CDN (Vercel)
   - React.lazy for lazy loading

2. **Backend**
   - RESTful API design
   - Database indexing on frequently queried fields
   - Connection pooling for MongoDB
   - Middleware optimization

3. **Deployment**
   - Render: Always-on dyno
   - Vercel: Serverless functions
   - Auto-scaling on demand

---

## Monitoring & Logging

### Available Logs

**Frontend (Vercel):**

```
- Build logs: Vercel Dashboard → Deployments
- Runtime errors: Browser DevTools → Console
- Network requests: Browser DevTools → Network
```

**Backend (Render):**

```
- Application logs: Render Dashboard → Logs
- Errors: stdout/stderr in logs
- Database queries: Backend console.log() statements
```

**Email (Mailjet):**

```
- Delivery status: Mailjet Dashboard → Messages
- Bounces/failures: Mailjet → Logs
```

---

## Conclusion

This comprehensive authentication system provides:

✅ **Secure Email Registration** with verification
✅ **Email/Password Login** with bcrypt hashing
✅ **Google OAuth** for social login
✅ **JWT Tokens** with secure cookie storage
✅ **Role-Based Access** (Student/Mentor/Admin)
✅ **Session Management** across domains
✅ **Production Deployment** on Vercel & Render
✅ **Email Service** integration with Mailjet
✅ **Error Handling** with informative messages
✅ **CORS Protection** and security best practices

All components work together seamlessly to provide a smooth, secure user experience! 🚀
