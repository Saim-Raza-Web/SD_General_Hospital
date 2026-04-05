# SD General Hospital - Project Structure

## 📁 Directory Structure

```
sd_general_hospital/
├── 📄 index.php                 # Main entry point (redirects to index.html)
├── 📄 .htaccess                 # Apache configuration & security
├── 📁 assets/                   # Static assets
│   ├── 📁 css/                  # Stylesheets
│   ├── 📁 js/                   # JavaScript files
│   ├── 📁 images/               # Images and media
│   └── 📁 fonts/                # Font files
├── 📁 pages/                    # HTML pages
│   ├── 📄 index.html            # Homepage
│   ├── 📄 login.html            # Login page
│   ├── 📄 patients.html         # Patient management
│   ├── 📄 doctors.html          # Doctor management
│   ├── 📄 appointments.html     # Appointment scheduling
│   ├── 📄 billing.html           # Billing system
│   ├── 📄 inventory.html        # Inventory management
│   ├── 📄 ContactUs.html         # Contact page
│   └── 📁 error_pages/          # Error pages
├── 📁 api/                      # Backend API endpoints
│   ├── 📄 manage_patient.php     # Patient CRUD operations
│   ├── 📄 manage_doctor.php      # Doctor CRUD operations
│   ├── 📄 manage_appointment.php # Appointment CRUD operations
│   ├── 📄 manage_billing.php     # Billing CRUD operations
│   ├── 📄 manage_inventory.php   # Inventory CRUD operations
│   ├── 📄 manage_contact.php    # Contact CRUD operations
│   ├── 📄 get_all_patients.php   # Get all patients
│   ├── 📄 get_doctors.php        # Get all doctors
│   └── 📁 departments/           # Department API
├── 📁 admin/                    # Admin-only pages
│   ├── 📄 login.php              # Admin login
│   └── 📄 set_doctor_password.php # Password management
├── 📁 core/                     # Core configuration files
│   ├── 📄 db_connect.php         # Database connection (MySQLi)
│   ├── 📄 db_connection.php     # Database connection (PDO)
│   ├── 📄 db_unified.php         # Unified database connection
│   ├── 📄 config_secure.php      # Security configuration
│   └── 📄 csrf_protection.php    # CSRF protection
├── 📁 includes/                 # Shared components
│   └── 📄 navigation.php         # Shared navigation component
├── 📁 database/                 # Database files
│   ├── 📄 database_schema.sql   # Complete database schema
│   └── 📄 create_departments_table.sql
├── 📁 docs/                     # Documentation
│   ├── 📄 PROJECT_DOCUMENTATION.md
│   ├── 📄 SETUP_GUIDE.md
│   └── 📄 FINAL_STATUS_REPORT.md
├── 📁 dev_tools/                # Development tools (restricted access)
│   ├── 📄 test_systems.php       # System testing
│   ├── 📄 comprehensive_test.php # Comprehensive testing
│   └── 📄 create_missing_tables.php
├── 📁 logs/                     # Log files
└── 📄 README_STRUCTURE.md       # This file
```

## 🚀 How to Use

### **Access the Application**
```
http://localhost/sd_general_hospital/
```

### **Clean URLs Available**
- `/patients` → Patient Management
- `/doctors` → Doctor Management  
- `/appointments` → Appointment Scheduling
- `/billing` → Billing System
- `/inventory` → Inventory Management
- `/contact` → Contact Page
- `/login` → Login Page

### **Admin Access**
- URL: `/admin`
- Default Login: `admin@sdgh.com` / `admin123`

### **API Endpoints**
- GET `/api/patients` - Get all patients
- GET `/api/doctors` - Get all doctors
- POST `/api/manage_patient.php` - Create/update patient
- POST `/api/manage_doctor.php` - Create/update doctor
- POST `/api/manage_appointment.php` - Create/update appointment
- POST `/api/manage_billing.php` - Create/update billing
- POST `/api/manage_inventory.php` - Create/update inventory
- POST `/api/manage_contact.php` - Send contact message

## 🔒 Security Features

### **Access Control**
- ✅ Login required for all pages
- ✅ Role-based access (Admin/Doctor)
- ✅ Session management
- ✅ CSRF protection on all forms
- ✅ SQL injection prevention (prepared statements)

### **File Protection**
- ✅ Sensitive directories restricted to localhost
- ✅ Configuration files hidden from web access
- ✅ Development tools secured
- ✅ Log files protected
- ✅ Backup files blocked

### **Headers & Security**
- ✅ XSS Protection headers
- ✅ Content Type options
- ✅ Frame protection
- ✅ Referrer policy

## 🛠️ Development

### **Database Setup**
```bash
# Import database schema
mysql -u root -p sd_general_hospital < database/database_schema.sql
```

### **Testing**
```bash
# Run system tests
php dev_tools/comprehensive_test.php

# Check database connection
php dev_tools/test_systems.php
```

### **File Organization**
- **Static Assets**: `assets/` directory
- **Pages**: `pages/` directory  
- **APIs**: `api/` directory
- **Core**: `core/` configuration
- **Admin**: `admin/` restricted area
- **Docs**: `docs/` documentation
- **Dev Tools**: `dev_tools/` development utilities

## 📝 Notes

### **Path References**
- All HTML pages use relative paths (`../assets/`, `../api/`, `../core/`)
- CSS and JS files are properly organized
- Images are centralized in `assets/images/`

### **Clean URLs**
- Apache `.htaccess` provides clean URLs
- API endpoints have clean paths
- Error pages configured

### **Performance**
- Gzip compression enabled
- Browser caching configured
- Minified assets recommended for production

This structure provides a professional, secure, and maintainable organization for the SD General Hospital management system.
