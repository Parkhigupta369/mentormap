import Mailjet from 'node-mailjet';

class EmailService {
  constructor() {
    this.mailjet = new Mailjet({
      apiKey: process.env.MAILJET_API_KEY,
      apiSecret: process.env.MAILJET_SECRET_KEY
    });
  }

  async sendVerificationEmail(to, verificationToken, name, role) {
    try {
      // Preferred verification link (frontend page that calls the backend API)
      const frontendBase = process.env.FRONTEND_URL || 'http://localhost:5173';
      const verificationUrl = `${frontendBase.replace(/\/+$/, '')}/verify-email?token=${verificationToken}&role=${role}`;

      // Fallback direct backend verification link (in case frontend URL is missing or blocked)
      const backendBase = process.env.BACKEND_URL || 'http://localhost:5000';
      const backendVerificationUrl = `${backendBase.replace(/\/+$/, '')}/api/${role === 'student' ? 'students' : 'mentors'}/verify-email?token=${verificationToken}`;

      const request = this.mailjet
        .post('send', { version: 'v3.1' })
        .request({
          Messages: [
            {
              From: {
                Email: process.env.MAILJET_SENDER_EMAIL,
                Name: process.env.MAILJET_SENDER_NAME || 'MentorMap'
              },
              To: [
                {
                  Email: to,
                  Name: name
                }
              ],
              Subject: 'Verify Your Email - MentorMap',
              TextPart: `Hi ${name}, Welcome to MentorMap! Please verify your email by visiting: ${verificationUrl} (or fallback: ${backendVerificationUrl})`,
              HTMLPart: `
                <!DOCTYPE html>
                <html>
                <head>
                  <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; padding: 15px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: bold; }
                    .fallback { font-size: 12px; color: #555; word-break: break-all; }
                    .footer { text-align: center; margin-top: 20px; color: #888; font-size: 12px; }
                  </style>
                </head>
                <body>
                  <div class="container">
                    <div class="header">
                      <h1>Welcome to MentorMap! 🎉</h1>
                    </div>
                    <div class="content">
                      <h2>Hi ${name},</h2>
                      <p>Thank you for registering with MentorMap! We're excited to have you on board.</p>
                      <p>To complete your registration, please verify your email address by clicking the button below:</p>
                      <div style="text-align: center;">
                        <a href="${backendVerificationUrl}" class="button">Verify Email Address</a>
                      </div>
                      <p>Or copy and paste this link in your browser:</p>
                      <p style="word-break: break-all; color: #667eea; font-size: 12px;">${backendVerificationUrl}</p>
                      <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
                      <p><strong>Alternative (if above doesn't work):</strong></p>
                      <p style="word-break: break-all; color: #999; font-size: 12px;">${verificationUrl}</p>
                      <p><strong>This link will expire in 24 hours.</strong></p>
                      <p>If you didn't create an account with MentorMap, please ignore this email.</p>
                    </div>
                    <div class="footer">
                      <p>© 2026 MentorMap. All rights reserved.</p>
                    </div>
                  </div>
                </body>
                </html>
              `
            }
          ]
        });

      const result = await request;
      console.log('✅ Verification email sent successfully to:', to);
      return { success: true, result };
    } catch (error) {
      console.error('❌ Error sending email:', error.statusCode, error.message);
      throw new Error('Failed to send verification email');
    }
  }

  async sendWelcomeEmail(to, name, role) {
    try {
      const request = this.mailjet
        .post('send', { version: 'v3.1' })
        .request({
          Messages: [
            {
              From: {
                Email: process.env.MAILJET_SENDER_EMAIL,
                Name: process.env.MAILJET_SENDER_NAME || 'MentorMap'
              },
              To: [
                {
                  Email: to,
                  Name: name
                }
              ],
              Subject: 'Welcome to MentorMap - Your Journey Begins! 🚀',
              TextPart: `Hi ${name}, Your email has been verified! Welcome to MentorMap as a ${role}. Start exploring now!`,
              HTMLPart: `
                <!DOCTYPE html>
                <html>
                <head>
                  <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                    .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                    .button { display: inline-block; padding: 15px 30px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; text-decoration: none; border-radius: 8px; margin: 20px 0; font-weight: bold; }
                    .feature { background: white; padding: 15px; margin: 10px 0; border-radius: 8px; border-left: 4px solid #667eea; }
                    .footer { text-align: center; margin-top: 20px; color: #888; font-size: 12px; }
                  </style>
                </head>
                <body>
                  <div class="container">
                    <div class="header">
                      <h1>🎉 Welcome to MentorMap!</h1>
                    </div>
                    <div class="content">
                      <h2>Hi ${name},</h2>
                      <p>Your email has been verified successfully! You're now part of the MentorMap community as a <strong>${role}</strong>.</p>
                      
                      ${role === 'student' ? `
                      <h3>As a Student, you can:</h3>
                      <div class="feature">🔍 Search and discover mentors in your field of interest</div>
                      <div class="feature">💬 Connect and chat with mentors</div>
                      <div class="feature">📚 Learn from experienced professionals</div>
                      <div class="feature">🎯 Get personalized mentor recommendations</div>
                      ` : `
                      <h3>As a Mentor, you can:</h3>
                      <div class="feature">🌟 Share your expertise with eager learners</div>
                      <div class="feature">💬 Connect with students seeking guidance</div>
                      <div class="feature">📈 Build your mentoring profile</div>
                      <div class="feature">🎯 Find students aligned with your skills</div>
                      `}
                      
                      <div style="text-align: center;">
                        <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" class="button">Start Your Journey</a>
                      </div>
                    </div>
                    <div class="footer">
                      <p>© 2026 MentorMap. All rights reserved.</p>
                    </div>
                  </div>
                </body>
                </html>
              `
            }
          ]
        });

      const result = await request;
      console.log('✅ Welcome email sent successfully to:', to);
      return { success: true, result };
    } catch (error) {
      console.error('❌ Error sending welcome email:', error.statusCode, error.message);
      // Don't throw error for welcome email - it's not critical
      return { success: false, error: error.message };
    }
  }
}

export default new EmailService();
