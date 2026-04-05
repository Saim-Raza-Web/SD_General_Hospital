-- Departments Table
CREATE TABLE IF NOT EXISTS departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert some default departments if needed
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
('Dentistry', 'Oral health and dental care');
