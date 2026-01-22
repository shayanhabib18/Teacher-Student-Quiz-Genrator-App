import express from 'express';
import authenticateToken from '../middleware/auth.js';
import supabase from '../supabaseClient.js';

const router = express.Router();

// Send message (Teacher to Student)
router.post('/', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can send messages' });
    }

    const { student_id, message } = req.body;

    if (!student_id || !message) {
      return res.status(400).json({ error: 'Student ID and message required' });
    }

    const { data, error } = await supabase
      .from('messages')
      .insert([{
        teacher_id: req.user.id,
        student_id,
        message
      }])
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({ message: 'Message sent successfully', data: data[0] });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get messages for student
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('student_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get quiz results (Teacher only)
router.get('/results/:quizId', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can view quiz results' });
    }

    const { data, error } = await supabase
      .from('quiz_responses')
      .select('*, students(name, email)')
      .eq('quiz_id', req.params.quizId);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json(data);
  } catch (error) {
    console.error('Get results error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
