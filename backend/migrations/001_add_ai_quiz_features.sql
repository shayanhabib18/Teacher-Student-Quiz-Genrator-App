-- Add new columns to quizzes table for AI-generated quizzes
ALTER TABLE quizzes 
ADD COLUMN duration INTEGER,
ADD COLUMN passing_score INTEGER,
ADD COLUMN total_questions INTEGER;

-- Create quiz_assignments table to track which students have which quizzes
CREATE TABLE IF NOT EXISTS quiz_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  score INTEGER,
  UNIQUE(quiz_id, student_id)
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_quiz_assignments_student_id ON quiz_assignments(student_id);
CREATE INDEX IF NOT EXISTS idx_quiz_assignments_quiz_id ON quiz_assignments(quiz_id);
