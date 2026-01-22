import nodemailer from 'nodemailer';
import { config } from './config.js';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: config.gmailUser,
    pass: config.gmailPassword
  }
});

export const sendPasswordResetEmail = async (email, resetLink) => {
  try {
    const mailOptions = {
      from: config.gmailUser,
      to: email,
      subject: 'Password Reset - Quiz Generator App',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset Request</h2>
          <p>Hello,</p>
          <p>You requested to reset your password. Click the link below to proceed:</p>
          <p style="margin: 30px 0;">
            <a href="${resetLink}" style="background-color: #007bff; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
              Reset Password
            </a>
          </p>
          <p style="color: #666; font-size: 12px;">
            Or copy this link: <br/>
            <code>${resetLink}</code>
          </p>
          <p style="color: #999; font-size: 12px;">
            This link will expire in 1 hour.<br/>
            If you didn't request this, please ignore this email.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true, message: 'Reset email sent successfully' };
  } catch (error) {
    console.error('Email send error:', error);
    throw new Error('Failed to send reset email');
  }
};

export const sendStudentSetupEmail = async (email, fullName, setupLink) => {
  try {
    const mailOptions = {
      from: config.gmailUser,
      to: email,
      subject: 'Set Up Your Account - Quiz Generator App',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Welcome to Quiz Generator App!</h2>
          <p>Hello ${fullName},</p>
          <p>Your account has been created by your teacher. To get started, please set up your password by clicking the button below:</p>
          
          <p style="margin: 30px 0;">
            <a href="${setupLink}" style="background-color: #667eea; color: white; padding: 14px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: 600;">
              Set Up My Password
            </a>
          </p>
          
          <p style="color: #666; font-size: 12px;">
            Or copy this link: <br/>
            <code style="background-color: #f5f5f5; padding: 5px 10px; border-radius: 3px; word-break: break-all;">${setupLink}</code>
          </p>
          
          <p><strong>What happens next:</strong></p>
          <ol>
            <li>Click the button above to open the password setup page</li>
            <li>Create a secure password for your account</li>
            <li>Login with your email: <strong>${email}</strong></li>
            <li>Start taking quizzes assigned by your teacher</li>
          </ol>
          
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            This link will expire in 24 hours for security reasons.<br/>
            If you have any questions, contact your teacher.
          </p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    return { success: true, message: 'Setup email sent successfully' };
  } catch (error) {
    console.error('Email send error:', error);
    throw new Error('Failed to send setup email');
  }
};

export default { sendPasswordResetEmail, sendStudentSetupEmail };
