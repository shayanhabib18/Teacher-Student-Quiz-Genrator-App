import express from 'express';
import authenticateToken from '../middleware/auth.js';
import supabase from '../supabaseClient.js';
import { generateQuizWithAI, autoGradeQuiz } from '../quizService.js';

const router = express.Router();

// Create Quiz (Teacher only)
router.post('/', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can create quizzes' });
    }

    const { title, description, questions } = req.body;

    if (!title || !questions || questions.length === 0) {
      return res.status(400).json({ error: 'Title and questions required' });
    }

    const { data, error } = await supabase
      .from('quizzes')
      .insert([{
        title,
        description,
        teacher_id: req.user.id,
        questions: questions
      }])
      .select();

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.status(201).json({ message: 'Quiz created successfully', quiz: data[0] });
  } catch (error) {
    console.error('Create quiz error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get all quizzes
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('quizzes')
      .select('*');

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    // Enhance each quiz with student count and average score
    const enrichedQuizzes = await Promise.all(
      data.map(async (quiz) => {
        // Get student assignment count
        const { count: studentCount } = await supabase
          .from('quiz_assignments')
          .select('*', { count: 'exact', head: true })
          .eq('quiz_id', quiz.id);

        // Get average score from responses
        const { data: responses } = await supabase
          .from('quiz_responses')
          .select('score')
          .eq('quiz_id', quiz.id);

        const averageScore = responses && responses.length > 0
          ? Math.round(responses.reduce((sum, r) => sum + r.score, 0) / responses.length)
          : 0;

        return {
          ...quiz,
          students: studentCount || 0,
          averageScore: averageScore
        };
      })
    );

    res.json(enrichedQuizzes);
  } catch (error) {
    console.error('Get quizzes error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get single quiz
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error || !data) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    res.json(data);
  } catch (error) {
    console.error('Get quiz error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Update Quiz (Teacher only)
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can update quizzes' });
    }

    const { title, description, questions } = req.body;

    const { data, error } = await supabase
      .from('quizzes')
      .update({ title, description, questions })
      .eq('id', req.params.id)
      .eq('teacher_id', req.user.id)
      .select();

    if (error || data.length === 0) {
      return res.status(404).json({ error: 'Quiz not found or unauthorized' });
    }

    res.json({ message: 'Quiz updated successfully', quiz: data[0] });
  } catch (error) {
    console.error('Update quiz error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Delete Quiz (Teacher only)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can delete quizzes' });
    }

    // First, delete all quiz assignments for this quiz
    const { error: assignmentError } = await supabase
      .from('quiz_assignments')
      .delete()
      .eq('quiz_id', req.params.id);

    if (assignmentError) {
      return res.status(400).json({ error: 'Failed to delete quiz assignments: ' + assignmentError.message });
    }

    // Then delete the quiz
    const { error } = await supabase
      .from('quizzes')
      .delete()
      .eq('id', req.params.id)
      .eq('teacher_id', req.user.id);

    if (error) {
      return res.status(400).json({ error: error.message });
    }

    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Submit quiz response (One-time attempt only)
router.post('/:id/submit', authenticateToken, async (req, res) => {
  try {
    const { answers } = req.body;
    const quizId = req.params.id;

    // Check if student has already submitted this quiz
    const { data: existingResponse, error: checkError } = await supabase
      .from('quiz_responses')
      .select('id')
      .eq('quiz_id', quizId)
      .eq('student_id', req.user.id)
      .single();

    if (existingResponse) {
      return res.status(403).json({ error: 'You have already attempted this quiz. Each student can only attempt a quiz once.' });
    }

    // Get the quiz to access questions
    const { data: quiz, error: quizError } = await supabase
      .from('quizzes')
      .select('*')
      .eq('id', quizId)
      .single();

    if (quizError || !quiz) {
      return res.status(404).json({ error: 'Quiz not found' });
    }

    // Auto-grade the quiz with the passing score
    const gradeResult = await autoGradeQuiz(quiz.questions, answers, quiz.passing_score || 50);

    // Save quiz response with auto-graded score
    // Only use columns that exist in the database
    const { data, error } = await supabase
      .from('quiz_responses')
      .insert([{
        quiz_id: quizId,
        student_id: req.user.id,
        answers: answers,
        score: gradeResult.score
      }])
      .select();

    if (error) {
      console.error('Database insert error:', error);
      return res.status(400).json({ error: error.message });
    }

    // Update quiz assignment with completion info
    await supabase
      .from('quiz_assignments')
      .update({ 
        completed_at: new Date().toISOString(),
        score: gradeResult.score
      })
      .eq('quiz_id', quizId)
      .eq('student_id', req.user.id);

    res.status(201).json({ 
      message: 'Quiz submitted and auto-graded successfully', 
      response: data[0],
      gradeResult: {
        score: gradeResult.score,
        correctAnswers: gradeResult.correctAnswers,
        totalQuestions: gradeResult.totalQuestions,
        passed: gradeResult.passed,
        detailedResults: gradeResult.detailedResults
      }
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Generate Quiz using AI
router.post('/generate', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can generate quizzes' });
    }

    const { title, aiPrompt, studentDescription, totalQuestions, passingScore, duration } = req.body;

    console.log('📚 Quiz generation request received');
    console.log(`   Title: ${title}`);
    console.log(`   AI Prompt: ${aiPrompt?.substring(0, 80)}...`);
    console.log(`   Student Description: ${studentDescription}`);
    console.log(`   Questions: ${totalQuestions}, Duration: ${duration} min, Passing: ${passingScore}%`);

    if (!title || !aiPrompt || !studentDescription || !totalQuestions || !passingScore || !duration) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (totalQuestions < 1 || totalQuestions > 50) {
      return res.status(400).json({ error: 'Questions must be between 1 and 50' });
    }

    // Generate quiz using AI with the detailed AI prompt
    console.log('🤖 Calling generateQuizWithAI...');
    const quizData = await generateQuizWithAI(title, aiPrompt, totalQuestions, passingScore);

    // Save quiz to database with student-facing description
    console.log('💾 Saving quiz to database...');
    const { data, error } = await supabase
      .from('quizzes')
      .insert([{
        title: quizData.title,
        description: studentDescription,
        teacher_id: req.user.id,
        questions: quizData.questions,
        duration: duration,
        passing_score: passingScore,
        total_questions: totalQuestions
      }])
      .select();

    if (error) {
      console.error('❌ Database error:', error.message);
      return res.status(400).json({ error: error.message });
    }

    console.log(`✅ Quiz saved with ID: ${data[0].id}`);

    // Send quiz to all students (or students of this teacher if there's a relationship)
    console.log('👥 Fetching students...');
    const { data: students, error: studentError } = await supabase
      .from('students')
      .select('id, email, name');

    if (!studentError && students.length > 0) {
      console.log(`📤 Assigning quiz to ${students.length} students...`);
      // Create quiz assignments for all students
      const quizAssignments = students.map(student => ({
        quiz_id: data[0].id,
        student_id: student.id,
        assigned_at: new Date().toISOString()
      }));

      await supabase
        .from('quiz_assignments')
        .insert(quizAssignments);

      // Send notification messages
      const messages = students.map(student => ({
        teacher_id: req.user.id,
        student_id: student.id,
        message: `New Quiz: ${quizData.title}\n\n${quizData.description}\n\nDuration: ${duration} minutes\nTotal Questions: ${totalQuestions}\nPassing Score: ${passingScore}%`
      }));

      await supabase
        .from('messages')
        .insert(messages);

      console.log(`✅ Quiz assigned to ${students.length} students and notifications sent`);
    }

    console.log(`🎉 Quiz generation complete: "${title}" with ${quizData.questions.length} questions`);
    res.status(201).json({ 
      message: 'Quiz generated and sent to all students successfully', 
      quiz: data[0],
      generatedQuestions: quizData.questions.length 
    });
  } catch (error) {
    console.error('❌ Generate quiz error:', error.message);
    res.status(500).json({ error: error.message || 'Failed to generate quiz' });
  }
});

// Check if student has already attempted this quiz
router.get('/:id/check-attempt', authenticateToken, async (req, res) => {
  try {
    const quizId = req.params.id;

    // Check if student has a response for this quiz
    const { data: response, error } = await supabase
      .from('quiz_responses')
      .select('*')
      .eq('quiz_id', quizId)
      .eq('student_id', req.user.id)
      .single();

    if (error && error.code !== 'PGRST116') {
      // PGRST116 is "no rows found" which is expected
      return res.status(400).json({ error: 'Error checking quiz attempt' });
    }

    if (response) {
      // Student has already attempted this quiz
      return res.json({
        attempted: true,
        result: {
          score: response.score,
          correctAnswers: response.correct_answers,
          totalQuestions: response.total_questions,
          passed: response.passed,
          submittedAt: response.created_at
        }
      });
    }

    // Student has not attempted this quiz yet
    res.json({ attempted: false });
  } catch (error) {
    console.error('Check attempt error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get quiz results (Teacher only - fetch all student submissions for a quiz)
router.get('/:id/results', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') {
      return res.status(403).json({ error: 'Only teachers can view quiz results' });
    }

    const quizId = req.params.id;

    // Fetch all quiz responses with student information
    const { data: results, error } = await supabase
      .from('quiz_responses')
      .select(`
        *,
        students:student_id (
          id,
          name,
          email
        )
      `)
      .eq('quiz_id', quizId)
      .order('score', { ascending: false });

    if (error) {
      console.error('Fetch quiz results error:', error);
      return res.status(400).json({ error: error.message });
    }

    // Get quiz details to calculate correct answers
    const { data: quiz } = await supabase
      .from('quizzes')
      .select('questions, passing_score')
      .eq('id', quizId)
      .single();

    const totalQuestions = quiz?.questions?.length || 0;
    const passingScore = quiz?.passing_score || 50;

    // Format the results with calculated values
    const formattedResults = results.map(result => {
      const correctAnswers = Math.round((result.score / 100) * totalQuestions);
      const passed = result.score >= passingScore;
      
      return {
        studentId: result.student_id,
        studentName: result.students?.name || 'Unknown',
        studentEmail: result.students?.email || 'Unknown',
        score: result.score,
        correctAnswers: correctAnswers,
        totalQuestions: totalQuestions,
        passed: passed,
        answers: result.answers,
        submittedAt: result.created_at
      };
    });

    res.json({ results: formattedResults });
  } catch (error) {
    console.error('Get quiz results error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
