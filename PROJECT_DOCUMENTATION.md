# SD General Hospital - Hospital Management System

## Project Overview
A comprehensive hospital management system built with PHP, MySQL, HTML, CSS, and JavaScript. This system provides complete functionality for managing patients, doctors, appointments, billing, and inventory in a hospital setting.

## Technology Stack
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: PHP 8.x
- **Database**: MySQL 8.x
- **Server**: XAMPP/WAMP (Apache)
- **Authentication**: Session-based with password hashing

## Database Setup

### 1. Create Database
```sql
CREATE DATABASE sd_general_hospital;
```

### 2. Import Schema
Import the `database_schema.sql` file which includes:
- Users table (for admin authentication)
- Departments table
- Doctors table with auto-generated passwords
- Patients table
- Appointments table with conflict prevention
- Billing table
- Inventory table
- Proper indexes and foreign key constraints

## Login Credentials

### Admin Access
- **Email**: `admin@sdgh.com`
- **Password**: `admin123`

### Doctor Access
Default passwords follow pattern: `[DoctorNameWithoutSpaces]123`

- **Dr. John Smith**: `DrJohnSmith123`
- **Dr. Sarah Johnson**: `DrSarahJohnson123`
- **Dr. Michael Brown**: `DrMichaelBrown123`
- **Dr. Emily Davis**: `DrEmilyDavis123`
- **Dr. Robert Wilson**: `DrRobertWilson123`

## Features & Functionality

### 1. Authentication System
- Role-based login (Admin/Doctor)
- Session management
- Password security with hashing
- Automatic logout functionality

### 2. Patient Management
- Complete CRUD operations
- Patient search and filtering
- Medical history tracking
- Emergency contact information
- Appointment history view

### 3. Doctor Management
- Complete CRUD operations
- Specialty assignment
- Department integration
- Auto-generated secure passwords
- Contact information management

### 4. Appointment System
- Smart scheduling with conflict prevention
- Patient-doctor matching
- Status tracking (Scheduled, Completed, Cancelled)
- Appointment history
- Quick booking from homepage

### 5. Department Management
- Hospital department organization
- Department-doctor relationships
- Department descriptions

### 6. Billing System
- Invoice generation
- Payment tracking
- Billing status management
- Patient billing history

### 7. Inventory Management
- Medical supplies tracking
- Stock level monitoring
- Reorder level alerts
- Supplier information

### 8. Doctor Portal
- Personal dashboard
- Patient appointment viewing
- Appointment history
- Patient information access

## File Structure

### Frontend Pages
- `index.html` - Main homepage with hero section and quick appointment
- `login.html` - Authentication page
- `patients.html` - Patient management interface
- `doctors.html` - Doctor management interface
- `appointments.html` - Appointment scheduling
- `departments.html` - Department management
- `billing.html` - Billing system interface
- `inventory.html` - Inventory management
- `doctor_portal.html` - Doctor personal dashboard
- `ContactUs.html` - Contact information page

### Backend PHP Files
- `login.php` - Authentication handler
- `manage_patient.php` - Patient CRUD operations
- `manage_doctor.php` - Doctor CRUD operations
- `manage_appointment.php` - Appointment management
- `book_appointment.php` - New appointment booking
- `get_all_patients.php` - Fetch all patients
- `get_patient_history.php` - Patient appointment history
- `get_doctors.php` - Fetch doctors list
- `delete_patient.php` - Patient deletion
- `delete_doctor.php` - Doctor deletion
- `delete_appointment.php` - Appointment deletion
- `set_doctor_password.php` - Doctor password management

### JavaScript Files
- `patients.js` - Patient management functionality
- `doctors.js` - Doctor management functionality
- `appointments.js` - Appointment scheduling logic
- `doctor_portal.js` - Doctor portal functionality
- `login.js` - Authentication logic
- `script.js` - General website functionality

### CSS Files
- `style.css` - Main stylesheet
- `login.css` - Login page styling
- `patients.css` - Patient page styling
- `doctors.css` - Doctor page styling
- `appointments.css` - Appointment page styling
- `doctor_portal.css` - Doctor portal styling

### Database Files
- `database_schema.sql` - Complete database schema
- `appointments_db.sql` - Appointments table schema
- `create_departments_table.sql` - Departments table schema

## API Endpoints

### Patient Management
- `GET manage_patient.php` - Fetch all patients
- `POST manage_patient.php` - Create new patient
- `PUT manage_patient.php` - Update patient
- `DELETE delete_patient.php` - Delete patient

### Doctor Management
- `GET manage_doctor.php` - Fetch all doctors
- `POST manage_doctor.php` - Create new doctor
- `PUT manage_doctor.php` - Update doctor
- `DELETE delete_doctor.php` - Delete doctor

### Appointment Management
- `GET manage_appointment.php` - Fetch appointments
- `POST book_appointment.php` - Book appointment
- `DELETE delete_appointment.php` - Cancel appointment

### Authentication
- `POST login.php` - User authentication

## Security Features

1. **Password Hashing**: All passwords are securely hashed using PHP's `password_hash()`
2. **SQL Injection Prevention**: Prepared statements used throughout
3. **Session Management**: Secure session handling
4. **Input Validation**: Form validation on both client and server side
5. **Access Control**: Role-based access to different features

## Database Relationships

1. **Users → Admin Access**: Authentication system
2. **Departments → Doctors**: Many-to-one relationship
3. **Doctors → Appointments**: One-to-many relationship
4. **Patients → Appointments**: One-to-many relationship
5. **Patients → Billing**: One-to-many relationship
6. **Appointments → Billing**: Optional one-to-one relationship

## Special Features

### 1. Smart Appointment Booking
- Prevents double-booking
- Validates doctor and patient availability
- Past date prevention through database triggers

### 2. Doctor Password Generation
- Automatic password generation for new doctors
- Pattern: [DoctorNameWithoutSpaces]123
- Secure hashing implementation

### 3. Cross-Page Workflow
- Doctor selection → Patient selection → Appointment booking
- Seamless navigation between related pages
- LocalStorage for temporary data persistence

### 4. Responsive Design
- Mobile-friendly interface
- Modern UI with Font Awesome icons
- Smooth animations and transitions

## Installation Instructions

1. **Setup XAMPP/WAMP**
   - Install XAMPP or WAMP server
   - Start Apache and MySQL services

2. **Database Setup**
   - Create database `sd_general_hospital`
   - Import `database_schema.sql`

3. **Project Setup**
   - Copy project files to `htdocs/sd_general_hospital`
   - Ensure file permissions are correct

4. **Access Application**
   - Open browser: `http://localhost/sd_general_hospital`
   - Login with admin credentials

## Configuration

### Database Configuration
Edit `db_connect.php` and `db_connection.php` if needed:
```php
$host = 'localhost';
$dbname = 'sd_general_hospital';
$username = 'root';
$password = ''; // Your MySQL password
```

## Browser Compatibility
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Future Enhancements

1. **Lab Management**: Integration with laboratory systems
2. **Pharmacy Integration**: Medicine prescription and dispensing
3. **Reporting System**: Advanced analytics and reporting
4. **Mobile App**: React Native or Flutter application
5. **Email Notifications**: Automated appointment reminders
6. **File Upload**: Document management for patients
7. **API Integration**: Third-party system integration

## Support & Maintenance

### Regular Maintenance
1. Database backups
2. Log monitoring
3. Security updates
4. Performance optimization

### Troubleshooting
- Check Apache error logs for PHP errors
- Verify MySQL service is running
- Ensure database credentials are correct
- Check file permissions for upload directories

## Development Team

This project demonstrates modern web development practices with:
- Clean, maintainable code
- Proper error handling
- Security best practices
- Responsive design
- User-friendly interface

---

**Note**: This system is designed for educational and demonstration purposes. For production use, additional security measures and testing are recommended.
