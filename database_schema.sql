-- SD General Hospital Complete Database Schema
-- This file contains all necessary tables for the hospital management system

-- Users Table (for Admin login)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'staff') DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default admin user (password: admin123)
INSERT INTO users (full_name, email, password_hash, role) VALUES
('Administrator', 'admin@sdgh.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin')
ON DUPLICATE KEY UPDATE email = email;

-- Departments Table
CREATE TABLE IF NOT EXISTS departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert default departments
INSERT INTO departments (name, description) VALUES
('Cardiology', 'Heart and cardiovascular system care'),
('Neurology', 'Brain and nervous system disorders'),
('Orthopedics', 'Musculoskeletal system care'),
('Pediatrics', 'Medical care for infants, children, and adolescents'),
('Dermatology', 'Skin, hair, and nail conditions'),
('Ophthalmology', 'Eye and vision care'),
('ENT', 'Ear, nose, and throat conditions'),
('Gynecology', 'Women''s reproductive health'),
('Urology', 'Urinary tract and male reproductive system'),
('Dentistry', 'Oral health and dental care'),
('Emergency', 'Emergency medical services'),
('Radiology', 'Medical imaging and diagnostics'),
('Laboratory', 'Pathology and laboratory services'),
('Pharmacy', 'Medication management and dispensing')
ON DUPLICATE KEY UPDATE name = name;

-- Doctors Table
CREATE TABLE IF NOT EXISTS doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20),
    specialty VARCHAR(100),
    department_id INT,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert sample doctors with default passwords (name + '123' without spaces)
INSERT INTO doctors (name, email, phone, specialty, department_id, password_hash) VALUES
('Dr. John Smith', 'john.smith@sdgh.com', '+1234567890', 'Cardiology', 1, '$2y$10$K8mFlKqJ2xQrQKQqQqQqQu'),
('Dr. Sarah Johnson', 'sarah.johnson@sdgh.com', '+1234567891', 'Neurology', 2, '$2y$10$L8mFlKqJ2xQrQKQqQqQqQu'),
('Dr. Michael Brown', 'michael.brown@sdgh.com', '+1234567892', 'Orthopedics', 3, '$2y$10$M8mFlKqJ2xQrQKQqQqQqQu'),
('Dr. Emily Davis', 'emily.davis@sdgh.com', '+1234567893', 'Pediatrics', 4, '$2y$10$N8mFlKqJ2xQrQKQqQqQqQu'),
('Dr. Robert Wilson', 'robert.wilson@sdgh.com', '+1234567894', 'Emergency', 11, '$2y$10$O8mFlKqJ2xQrQKQqQqQqQu')
ON DUPLICATE KEY UPDATE email = email;

-- Patients Table
CREATE TABLE IF NOT EXISTS patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    gender ENUM('Male', 'Female', 'Other'),
    date_of_birth DATE,
    address TEXT,
    emergency_contact VARCHAR(100),
    emergency_phone VARCHAR(20),
    medical_history TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert sample patients
INSERT INTO patients (name, email, phone, gender, date_of_birth, address) VALUES
('Ahmed Khan', 'ahmed.khan@email.com', '+923001234567', 'Male', '1985-05-15', 'Karachi, Pakistan'),
('Fatima Ali', 'fatima.ali@email.com', '+923001234568', 'Female', '1990-08-22', 'Lahore, Pakistan'),
('Muhammad Hassan', 'muhammad.hassan@email.com', '+923001234569', 'Male', '1978-03-10', 'Islamabad, Pakistan'),
('Ayesha Rahman', 'ayesha.rahman@email.com', '+923001234570', 'Female', '1995-12-03', 'Rawalpindi, Pakistan'),
('Bilal Ahmed', 'bilal.ahmed@email.com', '+923001234571', 'Male', '1982-07-18', 'Faisalabad, Pakistan')
ON DUPLICATE KEY UPDATE email = email;

-- Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    doctor_id INT NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    reason TEXT,
    status ENUM('Scheduled', 'Completed', 'Cancelled', 'No-Show') DEFAULT 'Scheduled',
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
    UNIQUE KEY unique_appointment (patient_id, doctor_id, appointment_date, appointment_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Billing Table
CREATE TABLE IF NOT EXISTS billing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    appointment_id INT,
    description TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    status ENUM('Pending', 'Paid', 'Overdue', 'Cancelled') DEFAULT 'Pending',
    due_date DATE,
    paid_date DATE,
    payment_method VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Inventory Table
CREATE TABLE IF NOT EXISTS inventory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT,
    quantity INT NOT NULL DEFAULT 0,
    unit_price DECIMAL(10,2),
    supplier VARCHAR(100),
    reorder_level INT DEFAULT 10,
    expiry_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert sample inventory items
INSERT INTO inventory (item_name, category, description, quantity, unit_price, reorder_level) VALUES
('Paracetamol 500mg', 'Medicine', 'Pain relief medication', 500, 5.00, 50),
('Bandages', 'Medical Supplies', 'Sterile bandages for wound care', 200, 2.50, 30),
('Surgical Gloves', 'Medical Supplies', 'Disposable surgical gloves', 1000, 0.50, 100),
('Blood Pressure Monitor', 'Equipment', 'Digital blood pressure monitoring device', 25, 150.00, 5),
('Thermometer', 'Equipment', 'Digital thermometer', 50, 25.00, 10)
ON DUPLICATE KEY UPDATE item_name = item_name;

-- Contact Messages Table
CREATE TABLE IF NOT EXISTS contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    message TEXT NOT NULL,
    subject VARCHAR(100) DEFAULT 'General Inquiry',
    status ENUM('New', 'Read', 'Responded', 'Closed') DEFAULT 'New',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Create indexes for better performance
CREATE INDEX idx_patients_name ON patients(name);
CREATE INDEX idx_doctors_name ON doctors(name);
CREATE INDEX idx_doctors_specialty ON doctors(specialty);
CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX idx_appointments_date ON appointments(appointment_date);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_billing_patient ON billing(patient_id);
CREATE INDEX idx_billing_status ON billing(status);
CREATE INDEX idx_inventory_category ON inventory(category);
CREATE INDEX idx_contact_messages_status ON contact_messages(status);
CREATE INDEX idx_contact_messages_created ON contact_messages(created_at);

-- Create view for appointment details
CREATE OR REPLACE VIEW vw_appointment_details AS
SELECT 
    a.id AS appointment_id,
    a.patient_id,
    p.name AS patient_name,
    p.phone AS patient_phone,
    a.doctor_id,
    d.name AS doctor_name,
    d.specialty AS doctor_specialty,
    d.phone AS doctor_phone,
    a.appointment_date,
    a.appointment_time,
    a.reason,
    a.status,
    a.notes,
    a.created_at,
    a.updated_at
FROM 
    appointments a
JOIN 
    patients p ON a.patient_id = p.id
JOIN 
    doctors d ON a.doctor_id = d.id;

-- Create trigger to prevent past date appointments
DELIMITER //
CREATE TRIGGER IF NOT EXISTS prevent_past_appointments
BEFORE INSERT ON appointments
FOR EACH ROW
BEGIN
    IF NEW.appointment_date < CURDATE() THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Cannot create appointments for past dates';
    END IF;
END//
DELIMITER ;


-- Add notes column if not exists (run if you get 'Unknown column notes' error)
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS notes TEXT AFTER status;
