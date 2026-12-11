-- =====================================================================
-- MediBook - Local Hospital Appointment Booking System
-- Database: medibook_db (MySQL 8+ / MariaDB 10.5+)
-- Run:  mysql -u root -p < database/medibook_schema.sql
--
-- Demo logins (sample data only):
--   Admin   : admin@medibook.com   / Admin@123
--   Patient : patient@medibook.com / Patient@123
-- =====================================================================


CREATE DATABASE medibook_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE medibook_db;

-- 1. users -------------------------------------------------------------
CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(100) NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  mobile        VARCHAR(15)  NOT NULL,
  password_hash VARCHAR(100) NOT NULL,
  role          ENUM('patient','admin') NOT NULL DEFAULT 'patient',
  created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. hospitals ---------------------------------------------------------
CREATE TABLE hospitals (
  id      INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name    VARCHAR(120) NOT NULL UNIQUE,
  city    VARCHAR(60)  NOT NULL,
  address VARCHAR(200),
  phone   VARCHAR(20)
) ENGINE=InnoDB;

-- 3. specializations ---------------------------------------------------
CREATE TABLE specializations (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(200)
) ENGINE=InnoDB;

-- 4. doctors -----------------------------------------------------------
CREATE TABLE doctors (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name              VARCHAR(100) NOT NULL,
  specialization_id INT UNSIGNED NOT NULL,
  hospital_id       INT UNSIGNED NOT NULL,
  qualification     VARCHAR(120) NOT NULL,
  experience_years  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  consultation_fee  DECIMAL(8,2) NOT NULL DEFAULT 0,
  photo_url         VARCHAR(255),
  bio               TEXT,
  is_active         TINYINT(1) NOT NULL DEFAULT 1,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_doctor_spec     FOREIGN KEY (specialization_id) REFERENCES specializations(id),
  CONSTRAINT fk_doctor_hospital FOREIGN KEY (hospital_id)       REFERENCES hospitals(id),
  INDEX idx_doctor_name (name)
) ENGINE=InnoDB;

-- 5. doctor_availability (weekly schedule; day_of_week 0 = Sunday ... 6 = Saturday)
CREATE TABLE doctor_availability (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  doctor_id    INT UNSIGNED NOT NULL,
  day_of_week  TINYINT UNSIGNED NOT NULL,
  start_time   TIME NOT NULL,
  end_time     TIME NOT NULL,
  slot_minutes SMALLINT UNSIGNED NOT NULL DEFAULT 30,
  CONSTRAINT fk_avail_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
  CONSTRAINT uq_doctor_day UNIQUE (doctor_id, day_of_week),
  CONSTRAINT chk_day CHECK (day_of_week BETWEEN 0 AND 6)
) ENGINE=InnoDB;

-- 6. appointments ------------------------------------------------------
-- active_slot is NULL for cancelled rows, so a cancelled slot can be re-booked,
-- but two live appointments can never share the same doctor/date/time (duplicate-booking guard).
CREATE TABLE appointments (
  id               INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  appointment_code VARCHAR(30) NOT NULL UNIQUE,
  patient_id       INT UNSIGNED NOT NULL,
  doctor_id        INT UNSIGNED NOT NULL,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  reason           VARCHAR(255),
  status           ENUM('pending','confirmed','cancelled','completed') NOT NULL DEFAULT 'pending',
  created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  active_slot      VARCHAR(40) GENERATED ALWAYS AS (
                     IF(status = 'cancelled', NULL, CONCAT(doctor_id, '|', appointment_date, '|', appointment_time))
                   ) STORED,
  CONSTRAINT fk_appt_patient FOREIGN KEY (patient_id) REFERENCES users(id),
  CONSTRAINT fk_appt_doctor  FOREIGN KEY (doctor_id)  REFERENCES doctors(id),
  CONSTRAINT uq_active_slot UNIQUE (active_slot),
  INDEX idx_appt_patient (patient_id),
  INDEX idx_appt_date (appointment_date)
) ENGINE=InnoDB;

-- ======================= SAMPLE (DEMO) DATA ===========================
INSERT INTO users (full_name, email, mobile, password_hash, role) VALUES
('MediBook Admin',  'admin@medibook.com',   '9000000001', '$2a$10$cjJQYudlfMjWmsCauT91ROXHOctFRHxibVW/djr/PF9aChQ.XFev6', 'admin'),
('Aarav Sharma',    'patient@medibook.com', '9000000002', '$2a$10$pORZEJIvJOjzLqkN7yzTcu0OT/jpYOnfLIBzmfL68K6cP3bQBgED6', 'patient');

INSERT INTO hospitals (name, city, address, phone) VALUES
('City Care Hospital',           'Pune', 'FC Road, Shivajinagar',   '020-5550-0101'),
('Sunrise Multispeciality',      'Pune', 'Baner Road, Baner',       '020-5550-0102'),
('Lakeview Medical Centre',      'Pune', 'Kalyani Nagar',           '020-5550-0103');

INSERT INTO specializations (name, description) VALUES
('Cardiology',       'Heart and blood vessel care'),
('Dermatology',      'Skin, hair and nail care'),
('Neurology',        'Brain and nervous system'),
('Orthopedics',      'Bones, joints and muscles'),
('Pediatrics',       'Healthcare for children'),
('General Medicine', 'Everyday illness and check-ups'),
('ENT',              'Ear, nose and throat'),
('Ophthalmology',    'Eye care and vision');

INSERT INTO doctors (name, specialization_id, hospital_id, qualification, experience_years, consultation_fee, photo_url, bio) VALUES
('Dr. Meera Kulkarni', 1, 1, 'MBBS, MD, DM (Cardiology)',  18, 900, 'https://randomuser.me/api/portraits/women/44.jpg', 'Interventional cardiologist focused on preventive heart care and long-term cardiac health.'),
('Dr. Rohan Deshpande', 1, 2, 'MBBS, MD (Medicine), DNB',  12, 800, 'https://randomuser.me/api/portraits/men/32.jpg',   'Treats hypertension, heart failure and rhythm disorders with a patient-first approach.'),
('Dr. Ananya Iyer',    2, 2, 'MBBS, MD (Dermatology)',     9,  600, 'https://randomuser.me/api/portraits/women/68.jpg', 'Specialises in acne, pigmentation, eczema and cosmetic dermatology.'),
('Dr. Vikram Patil',   3, 1, 'MBBS, MD, DM (Neurology)',   15, 1000,'https://randomuser.me/api/portraits/men/46.jpg',   'Experienced in migraine, epilepsy and stroke rehabilitation.'),
('Dr. Sneha Joshi',    4, 3, 'MBBS, MS (Orthopedics)',     11, 750, 'https://randomuser.me/api/portraits/women/65.jpg', 'Joint pain, sports injuries and arthroscopic procedures.'),
('Dr. Arjun Mehta',    4, 1, 'MBBS, MS, MCh (Ortho)',      20, 1100,'https://randomuser.me/api/portraits/men/75.jpg',   'Joint replacement surgeon with two decades of experience.'),
('Dr. Priya Nair',     5, 3, 'MBBS, MD (Pediatrics)',      10, 500, 'https://randomuser.me/api/portraits/women/12.jpg', 'Child health, vaccinations and growth monitoring in a friendly setting.'),
('Dr. Sameer Khan',    5, 2, 'MBBS, DCH',                  7,  450, 'https://randomuser.me/api/portraits/men/22.jpg',   'Newborn care and common childhood illnesses.'),
('Dr. Kavita Rao',     6, 1, 'MBBS, MD (General Medicine)',14, 400, 'https://randomuser.me/api/portraits/women/50.jpg', 'First point of care for fevers, diabetes, thyroid and lifestyle diseases.'),
('Dr. Nikhil Bhosale', 6, 3, 'MBBS, MD',                   8,  350, 'https://randomuser.me/api/portraits/men/54.jpg',   'General physician for routine check-ups and chronic disease follow-up.'),
('Dr. Farah Siddiqui', 7, 2, 'MBBS, MS (ENT)',             13, 650, 'https://randomuser.me/api/portraits/women/33.jpg', 'Sinus, hearing and throat disorders, including minor ENT procedures.'),
('Dr. Rahul Gokhale',  8, 3, 'MBBS, MS (Ophthalmology)',   16, 700, 'https://randomuser.me/api/portraits/men/62.jpg',   'Cataract surgery, refractive errors and diabetic eye care.');

-- Weekly schedule: Monday-Saturday, 30-minute slots (even ids 09:00-17:00, odd ids 10:00-18:00)
INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_minutes)
SELECT d.id, w.dow,
       IF(d.id % 2 = 0, '09:00:00', '10:00:00'),
       IF(d.id % 2 = 0, '17:00:00', '18:00:00'),
       30
FROM doctors d
CROSS JOIN (SELECT 1 AS dow UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) w;

INSERT INTO appointments (appointment_code, patient_id, doctor_id, appointment_date, appointment_time, reason, status) VALUES
('MB-DEMO-0001', 2, 9, DATE_SUB(CURDATE(), INTERVAL 14 DAY), '11:00:00', 'Seasonal fever and cough',  'completed'),
('MB-DEMO-0002', 2, 3, DATE_SUB(CURDATE(), INTERVAL 5 DAY),  '10:30:00', 'Skin allergy consultation', 'cancelled'),
('MB-DEMO-0003', 2, 1, DATE_ADD(CURDATE(), INTERVAL 3 DAY),  '12:00:00', 'Routine heart check-up',    'confirmed'),
('MB-DEMO-0004', 2, 5, DATE_ADD(CURDATE(), INTERVAL 5 DAY),  '15:00:00', 'Knee pain',                 'pending');
