-- Add new columns to students table for teacher-added students
ALTER TABLE students 
ADD COLUMN IF NOT EXISTS phone_number VARCHAR(20),
ADD COLUMN IF NOT EXISTS date_of_birth DATE,
ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'active';

-- Allow NULL passwords for students who haven't set up their password yet
ALTER TABLE students 
ALTER COLUMN password DROP NOT NULL;

-- Create index for status queries
CREATE INDEX IF NOT EXISTS idx_students_status ON students(status);
