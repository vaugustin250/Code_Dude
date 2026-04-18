// Email Service for sending invitations
// Uses Nodemailer for sending emails
const nodemailer = require('nodemailer');
require('dotenv').config();

// Configure email transporter (for development, using ethereal or Gmail)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER || 'your-email@gmail.com',
    pass: process.env.EMAIL_PASSWORD || 'your-app-password', // Use app-specific password
  },
});

// Fallback for testing (without real email)
const isProductionEmail = process.env.EMAIL_ENABLED === 'true';

/**
 * Send team invitation email
 * @param {Object} params - Email parameters
 * @param {String} params.toEmail - Recipient email
 * @param {String} params.projectName - Project name
 * @param {String} params.inviterName - Person who invited
 * @param {String} params.role - Role offered
 * @param {String} params.appUrl - Application URL
 * @returns {Promise<Boolean>}
 */
exports.sendInvitationEmail = async ({
  toEmail,
  projectName,
  inviterName,
  role,
  appUrl = 'http://localhost:5173',
}) => {
  try {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .button { background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
          .button:hover { background: #5568d3; }
          .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
          .role-badge { background: #e3f2fd; color: #1976d2; padding: 5px 10px; border-radius: 3px; font-weight: bold; }
          .details { background: white; padding: 15px; margin: 20px 0; border-left: 4px solid #667eea; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 You've Been Invited!</h1>
            <p>Join your team on CodeDude</p>
          </div>
          
          <div class="content">
            <p>Hi there!</p>
            
            <p><strong>${inviterName}</strong> has invited you to join the project <strong>"${projectName}"</strong> on CodeDude.</p>
            
            <div class="details">
              <p><strong>📋 Invitation Details:</strong></p>
              <p>Project: <strong>${projectName}</strong></p>
              <p>Role: <span class="role-badge">${role}</span></p>
              <p>Invited by: <strong>${inviterName}</strong></p>
            </div>

            <p>To accept or decline this invitation, please log in to CodeDude and check your invitations section.</p>

            <div style="text-align: center;">
              <a href="${appUrl}/dashboard" class="button">Go to CodeDude</a>
            </div>

            <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #999;">
              <strong>👉 Important:</strong> You need to accept or reject this invitation in the CodeDude application itself. 
              <br>No email links needed - just check your notifications dashboard.
            </p>

            <div class="footer">
              <p>CodeDude - Collaborative IDE for Real-time Coding</p>
              <p>© 2026 CodeDude. All rights reserved.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@codedude.com',
      to: toEmail,
      subject: `🎉 You're invited to join "${projectName}" on CodeDude`,
      html: htmlContent,
      text: `You've been invited to join "${projectName}" by ${inviterName}. 
             Log in to CodeDude to accept or reject the invitation.
             URL: ${appUrl}`,
    };

    // Only send if email service is enabled
    if (isProductionEmail) {
      try {
        const info = await transporter.sendMail(mailOptions);
        console.log(`✉️  Invitation email sent to ${toEmail}:`, info.messageId);
        return true;
      } catch (emailError) {
        console.warn(`⚠️  Email send failed for ${toEmail}:`, emailError.message);
        console.log('💡 Invitations will work without email (users must be invited in-app)');
        return false;
      }
    } else {
      console.log(`📧 Email service disabled. Invitation would be sent to: ${toEmail}`);
      console.log(`   Project: ${projectName}, Role: ${role}`);
      return true; // Consider it success for development
    }
  } catch (error) {
    console.error('❌ Error in sendInvitationEmail:', error.message);
    return false;
  }
};

/**
 * Send invitation accepted notification to inviter
 */
exports.sendInvitationAcceptedEmail = async ({
  toEmail,
  inviteeName,
  projectName,
  appUrl = 'http://localhost:5173',
}) => {
  try {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 8px 8px; }
          .success-badge { background: #c8e6c9; color: #2e7d32; padding: 10px 15px; border-radius: 5px; text-align: center; font-weight: bold; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Invitation Accepted!</h1>
          </div>
          
          <div class="content">
            <p>Great news!</p>
            <p><strong>${inviteeName}</strong> has accepted your invitation to join <strong>"${projectName}"</strong>.</p>
            
            <div class="success-badge">
              ✓ ${inviteeName} is now a team member
            </div>

            <p>You can now collaborate together on the project in CodeDude.</p>
            
            <p style="text-align: center; margin-top: 30px;">
              <a href="${appUrl}/dashboard" style="color: #667eea; text-decoration: none; font-weight: bold;">View Project →</a>
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: process.env.EMAIL_USER || 'noreply@codedude.com',
      to: toEmail,
      subject: `✅ ${inviteeName} accepted your invitation to "${projectName}"`,
      html: htmlContent,
    };

    if (isProductionEmail) {
      await transporter.sendMail(mailOptions);
      console.log(`✉️  Acceptance notification sent to ${toEmail}`);
      return true;
    } else {
      console.log(`📧 Would notify: ${toEmail} that ${inviteeName} accepted invitation`);
      return true;
    }
  } catch (error) {
    console.error('❌ Error sending acceptance email:', error.message);
    return false;
  }
};

/**
 * Test email configuration
 */
exports.testEmailConnection = async () => {
  try {
    if (isProductionEmail) {
      await transporter.verify();
      console.log('✅ Email service is ready!');
      return true;
    } else {
      console.log('ℹ️  Email service is disabled (EMAIL_ENABLED !== true)');
      return true;
    }
  } catch (error) {
    console.error('❌ Email service error:', error.message);
    return false;
  }
};
