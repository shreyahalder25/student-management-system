CREATE DATABASE IF NOT EXISTS edutrack;
USE edutrack;

-- 1. Users (Admin & Student login)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(120) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'student') NOT NULL,
  roll_no VARCHAR(30) UNIQUE,
  full_name VARCHAR(120) NOT NULL
);

-- 2. Courses
CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(30) UNIQUE NOT NULL,
  title VARCHAR(150) NOT NULL,
  duration VARCHAR(50) NOT NULL
);

-- 3. Students
CREATE TABLE IF NOT EXISTS students (
  id INT AUTO_INCREMENT PRIMARY KEY,
  roll_no VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  course VARCHAR(150) NOT NULL,
  academic_year VARCHAR(30) NOT NULL
);

-- 4. Units / Subjects
CREATE TABLE IF NOT EXISTS units (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(30) UNIQUE NOT NULL,
  name VARCHAR(150) NOT NULL,
  course VARCHAR(150) NOT NULL
);

-- 5. Daily Attendance
CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  roll_no VARCHAR(30) NOT NULL,
  status ENUM('Present', 'Absent') NOT NULL DEFAULT 'Present',
  UNIQUE KEY unique_roll (roll_no)
);

-- 6. Marks & Grades
CREATE TABLE IF NOT EXISTS marks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  roll_no VARCHAR(30) NOT NULL,
  unit VARCHAR(150) NOT NULL,
  score INT NOT NULL CHECK (score BETWEEN 0 AND 100)
);

-- 7. Academic Calendar Events
CREATE TABLE IF NOT EXISTS calendar_events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_date DATE NOT NULL,
  event_type ENUM('Exam', 'Holiday', 'Deadline', 'Event') NOT NULL,
  title VARCHAR(150) NOT NULL
);

-- 8. Academic Session
CREATE TABLE IF NOT EXISTS academic_session (
  id INT PRIMARY KEY DEFAULT 1,
  session_label VARCHAR(30) NOT NULL,
  semester_label VARCHAR(50) NOT NULL
);

-- Starter Seed Data
INSERT IGNORE INTO users (email, password, role, roll_no, full_name) VALUES
  ('admin@edutrack.com', 'admin123', 'admin', NULL, 'Admin Portal'),
  ('student@edutrack.com', 'student123', 'student', 'CS201', 'Ananya Sen');

INSERT IGNORE INTO courses (code, title, duration) VALUES
  ('BTECH-CS', 'B.Tech Computer Science', '4 Years'),
  ('BCA', 'Bachelor of Computer Applications', '3 Years');

INSERT IGNORE INTO students (roll_no, name, email, course, academic_year) VALUES
  ('CS201', 'Ananya Sen', 'ananya@college.edu', 'B.Tech CSE', '2nd Year'),
  ('CS202', 'Rohan Das', 'rohan@college.edu', 'B.Tech CSE', '2nd Year');

INSERT IGNORE INTO units (code, name, course) VALUES
  ('CS301', 'Database Systems', 'B.Tech CSE'),
  ('CS302', 'Operating Systems', 'B.Tech CSE');

INSERT IGNORE INTO marks (roll_no, unit, score) VALUES
  ('CS201', 'Database Systems', 88);

INSERT IGNORE INTO calendar_events (event_date, event_type, title) VALUES
  ('2026-12-25', 'Holiday', 'Winter Break');

INSERT IGNORE INTO academic_session (id, session_label, semester_label) VALUES
  (1, '2026-2027', 'Odd Semester (Fall)');
