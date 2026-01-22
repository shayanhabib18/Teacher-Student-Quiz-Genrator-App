import express from 'express';
import authenticateToken from '../middleware/auth.js';
import supabase from '../supabaseClient.js';
import bcryptjs from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { sendStudentSetupEmail } from '../mailService.js';

const router = express.Router();

// Create a new student (Teacher only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    // Check if user is a teacher
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can create students' });
    }

    const { fullName, email, phoneNumber, dateOfBirth, status } = req.body;

    // Validate required fields
    if (!fullName || !email) {
      return res.status(400).json({ error: 'Full name and email are required' });
    }

    // Check if student already exists
    const { data: existingStudent } = await supabase
      .from('students')
      .select('id')
      .eq('email', email)
      .single();

    if (existingStudent) {
      return res.status(409).json({ error: 'Student with this email already exists' });
    }

    // Create student in database without password (will be set via link)
    const { data: newStudent, error: createError } = await supabase
      .from('students')
      .insert([
        {
          name: fullName,
          email: email,
          password: null, // No password yet - student will set it
          phone_number: phoneNumber || null,
          date_of_birth: dateOfBirth || null,
          status: status || 'active',
          created_at: new Date().toISOString()
        }
      ])
      .select();

    if (createError || !newStudent || newStudent.length === 0) {
      return res.status(400).json({ error: createError?.message || 'Failed to create student' });
    }

    // Generate setup token (valid for 24 hours)
    const setupToken = jwt.sign(
      { id: newStudent[0].id, email: email, type: 'setup' },
      config.jwtSecret,
      { expiresIn: '24h' }
    );

    // Create setup link
    const setupLink = `${config.frontendUrl}/set-password/${setupToken}`;

    // Send setup email
    try {
      await sendStudentSetupEmail(email, fullName, setupLink);
    } catch (emailError) {
      console.error('Failed to send setup email:', emailError);
      // Don't fail the request if email fails, but log it
    }

    res.status(201).json({
      message: 'Student created successfully. Password setup link has been sent to their email.',
      student: {
        id: newStudent[0].id,
        name: newStudent[0].name,
        email: newStudent[0].email,
        phoneNumber: newStudent[0].phone_number,
        dateOfBirth: newStudent[0].date_of_birth,
        status: newStudent[0].status
      }
    });
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});


router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Remove password from response
    const { password, ...studentData } = data;
    res.json(studentData);
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all students (Teacher only)
router.get('/', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can view all students' });
    }

    const { data, error } = await supabase
      .from('students')
      .select('*');

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Remove passwords from response
    const studentsData = data.map(student => {
      const { password, ...studentData } = student;
      return studentData;
    });

    res.json(studentsData);
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update student info (Teacher or Student themselves)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role === 'student' && req.user.id !== req.params.id) {
      return res.status(403).json({ error: 'Cannot update another student\'s info' });
    }

    const { name, email } = req.body;

    const { data, error } = await supabase
      .from('students')
      .update({ name, email })
      .eq('id', req.params.id)
      .select();

    if (error || data.length === 0) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({ message: 'Student info updated successfully', student: data[0] });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get student quiz results
router.get('/:id/results', authenticateToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('quiz_responses')
      .select('*, quizzes(title)')
      .eq('student_id', req.params.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    console.error('Get student results error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete student (Teacher only)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can delete students' });
    }

    const { id } = req.params;

    // Delete student from database
    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
