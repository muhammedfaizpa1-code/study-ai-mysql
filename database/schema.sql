-- ============================================================
-- StudyAI MySQL Schema
-- Run this in phpMyAdmin or MySQL CLI to set up the database
-- Compatible with XAMPP (MySQL 5.7+ / MariaDB 10.3+)
-- ============================================================

CREATE DATABASE IF NOT EXISTS studyai CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE studyai;

-- ============================================================
-- Table 1: profiles
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL COMMENT 'bcrypt hashed password',
  full_name VARCHAR(255),
  avatar_url TEXT,
  role VARCHAR(50) NOT NULL DEFAULT 'student' COMMENT 'student, admin',
  phone VARCHAR(20),
  school VARCHAR(255),
  username VARCHAR(100) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_username (username),
  INDEX idx_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 2: subscriptions
-- ============================================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  tier VARCHAR(50) NOT NULL DEFAULT 'free' COMMENT 'free, pro',
  billing_cycle VARCHAR(50) DEFAULT 'monthly',
  status VARCHAR(50) NOT NULL DEFAULT 'active' COMMENT 'active, expired, cancelled',
  amount INT DEFAULT 0 COMMENT 'Amount in paise (INR)',
  currency VARCHAR(10) DEFAULT 'INR',
  razorpay_subscription_id VARCHAR(255),
  razorpay_payment_id VARCHAR(255),
  started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id),
  INDEX idx_tier_status (tier, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 3: subjects
-- ============================================================
CREATE TABLE IF NOT EXISTS subjects (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  color VARCHAR(7) DEFAULT '#4F46E5' COMMENT 'Hex color code',
  priority INT DEFAULT 1,
  exam_date DATE NULL,
  total_topics INT DEFAULT 0,
  completed_topics INT DEFAULT 0,
  progress_percentage INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 4: topics
-- ============================================================
CREATE TABLE IF NOT EXISTS topics (
  id VARCHAR(36) PRIMARY KEY,
  subject_id VARCHAR(36) NOT NULL,
  user_id VARCHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  difficulty VARCHAR(50) DEFAULT 'medium' COMMENT 'easy, medium, hard',
  estimated_hours DECIMAL(5,2) DEFAULT 2.00,
  actual_hours DECIMAL(5,2) DEFAULT 0.00,
  status VARCHAR(50) DEFAULT 'pending' COMMENT 'pending, in_progress, completed',
  order_index INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_subject_id (subject_id),
  INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 5: study_plans
-- ============================================================
CREATE TABLE IF NOT EXISTS study_plans (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  subject_id VARCHAR(36) NULL,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  exam_date DATE NULL,
  total_hours INT DEFAULT 0,
  completed_hours INT DEFAULT 0,
  readiness_score INT DEFAULT 0,
  status VARCHAR(50) DEFAULT 'active' COMMENT 'active, completed, paused',
  ai_generated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 6: study_tasks
-- ============================================================
CREATE TABLE IF NOT EXISTS study_tasks (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  study_plan_id VARCHAR(36) NULL,
  subject_id VARCHAR(36) NULL,
  topic_id VARCHAR(36) NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  scheduled_date DATE NOT NULL,
  start_time TIME NULL,
  end_time TIME NULL,
  duration_minutes INT DEFAULT 45,
  status VARCHAR(50) DEFAULT 'pending' COMMENT 'pending, in_progress, completed, missed, rescheduled',
  priority VARCHAR(50) DEFAULT 'medium' COMMENT 'low, medium, high',
  is_break BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP NULL,
  notes TEXT,
  rescheduled_from_date DATE NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (study_plan_id) REFERENCES study_plans(id) ON DELETE SET NULL,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
  FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL,
  INDEX idx_user_id (user_id),
  INDEX idx_scheduled_date (scheduled_date),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 7: progress_logs
-- ============================================================
CREATE TABLE IF NOT EXISTS progress_logs (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  subject_id VARCHAR(36) NULL,
  topic_id VARCHAR(36) NULL,
  task_id VARCHAR(36) NULL,
  activity_type VARCHAR(100) NOT NULL COMMENT 'task_completed, topic_completed, session_logged',
  study_duration_minutes INT DEFAULT 0,
  notes TEXT,
  logged_date DATE NOT NULL,
  logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
  FOREIGN KEY (topic_id) REFERENCES topics(id) ON DELETE SET NULL,
  FOREIGN KEY (task_id) REFERENCES study_tasks(id) ON DELETE SET NULL,
  INDEX idx_user_id (user_id),
  INDEX idx_logged_date (logged_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 8: student_preferences
-- ============================================================
CREATE TABLE IF NOT EXISTS student_preferences (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  daily_study_hours INT DEFAULT 4,
  session_length INT DEFAULT 45 COMMENT 'minutes per study session',
  break_interval INT DEFAULT 15 COMMENT 'break duration in minutes',
  preferred_time VARCHAR(50) DEFAULT 'morning' COMMENT 'morning, afternoon, evening, night',
  difficulty_preference VARCHAR(50) DEFAULT 'balanced' COMMENT 'easy_first, hard_first, balanced',
  notifications_enabled BOOLEAN DEFAULT TRUE,
  email_reminders BOOLEAN DEFAULT TRUE,
  study_days_per_week INT DEFAULT 5,
  study_start_time TIME DEFAULT '09:00:00',
  study_end_time TIME DEFAULT '18:00:00',
  preferred_time_slots JSON COMMENT 'Array: ["09:00","11:00","14:00","16:00"]',
  onboarding_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  UNIQUE KEY uk_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 9: ai_generation_logs
-- ============================================================
CREATE TABLE IF NOT EXISTS ai_generation_logs (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  subject_id VARCHAR(36) NULL,
  generation_type VARCHAR(255) NOT NULL COMMENT 'study_plan, questions, summary, etc',
  status VARCHAR(50) NOT NULL COMMENT 'success, failed, pending',
  input_data JSON,
  output_data JSON,
  error_message TEXT,
  processing_time_ms INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
  INDEX idx_user_id (user_id),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 10: announcements
-- ============================================================
CREATE TABLE IF NOT EXISTS announcements (
  id VARCHAR(36) PRIMARY KEY,
  admin_id VARCHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  target_audience VARCHAR(50) DEFAULT 'all' COMMENT 'all, free_users, pro_users',
  is_active BOOLEAN DEFAULT TRUE,
  published_at TIMESTAMP NULL,
  expires_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES profiles(id) ON DELETE CASCADE,
  INDEX idx_is_active (is_active),
  INDEX idx_published_at (published_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Table 11: support_tickets
-- ============================================================
CREATE TABLE IF NOT EXISTS support_tickets (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  assigned_admin_id VARCHAR(36) NULL,
  subject VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'open' COMMENT 'open, in_progress, resolved, closed',
  priority VARCHAR(50) DEFAULT 'normal' COMMENT 'low, normal, high, critical',
  resolved_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_admin_id) REFERENCES profiles(id) ON DELETE SET NULL,
  INDEX idx_user_id (user_id),
  INDEX idx_status (status),
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ============================================================
-- Default Admin Account
-- Password: admin123  (bcrypt hash below)
-- ============================================================
INSERT IGNORE INTO profiles (id, email, password_hash, full_name, username, role)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'admin@studyai.com',
  '$2b$10$PTdNusdVKOm59AbJxLyiuuoKCK4/wIe1ImNtyfhyotMpANFo2whHq',
  'Admin',
  'admin',
  'admin'
);
