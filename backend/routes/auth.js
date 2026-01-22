import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import supabase from '../supabaseClient.js';
import { config } from '../config.js';
import { sendPasswordResetEmail } from '../mailService.js';

const router = express.Router();

// Student Login
router.post('/student-login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !data) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (!data.password) {
      return res.status(401).json({ error: 'Please set up your password first. Check your email for the setup link.' });
    }

    const isValidPassword = await bcrypt.compare(password, data.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: data.id, email: data.email, role: 'student' },
      config.jwtSecret,
      { expiresIn: '24h' }
    );

    res.json({ token, user: { id: data.id, email: data.email, name: data.name } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Teacher Login
router.post('/teacher-login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }

    const { data, error } = await supabase
      .from('teachers')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !data) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isValidPassword = await bcrypt.compare(password, data.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      { id: data.id, email: data.email, role: 'teacher' },
      config.jwtSecret,
      { expiresIn: '24h' }
    );

    res.json({ token, user: { id: data.id, email: data.email, name: data.name } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Student Registration
router.post('/student-register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name required' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data, error } = await supabase
      .from('students')
      .insert([{ email, password: hashedPassword, name }])
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({ message: 'Student registered successfully', user: data[0] });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Teacher Registration
router.post('/teacher-register', async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Email, password, and name required' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const { data, error } = await supabase
      .from('teachers')
      .insert([{ email, password: hashedPassword, name }])
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({ message: 'Teacher registered successfully', user: data[0] });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Forgot Password - Send Reset Email
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if teacher exists
    const { data, error } = await supabase
      .from('teachers')
      .select('id, email')
      .eq('email', email)
      .single();

    if (error || !data) {
      // Don't reveal if email exists or not for security
      return res.json({ message: 'If email exists, reset link has been sent' });
    }

    // Generate reset token with 1 hour expiry
    const resetToken = jwt.sign(
      { id: data.id, email: data.email, purpose: 'password-reset' },
      config.jwtSecret,
      { expiresIn: '1h' }
    );

    // Create reset link
    const resetLink = `${config.frontendUrl}/teacher/reset-password/${resetToken}`;

    // Send email
    await sendPasswordResetEmail(email, resetLink);

    res.json({ message: 'Password reset link sent to your email' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Failed to send reset email' });
  }
});

// Reset Password - Verify Token and Update Password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, config.jwtSecret);
    } catch (err) {
      return res.status(401).json({ error: 'Invalid or expired reset token' });
    }

    if (decoded.purpose !== 'password-reset') {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password in database
    const { error } = await supabase
      .from('teachers')
      .update({ password: hashedPassword })
      .eq('id', decoded.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Password reset successfully. Please login with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Set password for new students
router.post('/set-password', async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ error: 'Token and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Verify token
    const decoded = jwt.verify(token, config.jwtSecret);

    if (decoded.type !== 'setup') {
      return res.status(401).json({ error: 'Invalid setup token' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Update student password
    const { error } = await supabase
      .from('students')
      .update({ password: hashedPassword })
      .eq('id', decoded.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Password set successfully. You can now login with your credentials.' });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Setup link has expired. Please contact your teacher.' });
    }
    console.error('Set password error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Student Forgot Password
router.post('/student-forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if student exists
    const { data, error } = await supabase
      .from('students')
      .select('id, email')
      .eq('email', email)
      .single();

    if (error || !data) {
      // Don't reveal if email exists or not for security
      return res.json({ message: 'If email exists, reset link has been sent' });
    }

    // Generate reset token with 1 hour expiry
    const resetToken = jwt.sign(
      { id: data.id, email: data.email, purpose: 'password-reset', role: 'student' },
      config.jwtSecret,
      { expiresIn: '1h' }
    );

    // Create reset link
    const resetLink = `${config.frontendUrl}/student/reset-password/${resetToken}`;

    // Send email
    await sendPasswordResetEmail(email, resetLink);

    res.json({ message: 'Password reset link sent to your email' });
  } catch (error) {
    console.error('Student forgot password error:', error);
    res.status(500).json({ error: 'Failed to send reset email' });
  }
});

// Student Reset Password
router.post('/student-reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Verify token
    const decoded = jwt.verify(token, config.jwtSecret);

    if (decoded.purpose !== 'password-reset' || decoded.role !== 'student') {
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password in database
    const { error } = await supabase
      .from('students')
      .update({ password: hashedPassword })
      .eq('id', decoded.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Password reset successfully. Please login with your new password.' });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Reset link has expired. Please request a new one.' });
    }
    console.error('Student reset password error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
