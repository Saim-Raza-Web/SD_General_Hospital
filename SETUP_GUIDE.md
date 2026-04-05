# SD General Hospital - Complete Setup Guide

## 🔧 Database Setup Instructions

### 1. Create Database
```sql
CREATE DATABASE sd_general_hospital;
```

### 2. Import Complete Schema
1. Open phpMyAdmin: `http://localhost/phpmyadmin`
2. Select `sd_general_hospital` database
3. Click "Import" tab
4. Choose `database_schema.sql` file
5. Click "Go"

### 3. Verify Database Tables
After import, you should have these tables:
- ✅ `users` (Admin authentication)
- ✅ `departments` (Hospital departments)
- ✅ `doctors` (Doctor information)
- ✅ `patients` (Patient records)
- ✅ `appointments` (Appointment scheduling)
- ✅ `billing` (Billing system)
- ✅ `inventory` (Inventory management)
- ✅ `contact_messages` (Contact us messages)

## 🏥 System Features

### Billing System
- **Patient Selection**: Dropdown with all patients
- **Appointment Linking**: Optional appointment selection
- **Complete Billing Info**: Description, amount, status, due date
- **Status Management**: Pending, Paid, Overdue, Cancelled
- **CRUD Operations**: Create, read, update, delete billing records
- **Real-time Updates**: Live data from database

### Inventory System
- **Comprehensive Fields**: Item name, category, description, quantity, price, supplier
- **Category Management**: Medicine, Medical Supplies, Equipment, etc.
- **Stock Monitoring**: Reorder level tracking
- **Expiry Tracking**: Expiry date management
- **Low Stock Alerts**: Visual indicators for low quantity
- **CRUD Operations**: Full inventory management

### Contact Us System
- **Hospital Information Display**: Address, phone, email, hours
- **Contact Form**: Name, email, phone, subject, message fields
- **Subject Categories**: General Inquiry, Appointment, Emergency, Billing, Feedback, Complaint
- **Message Management**: View, store, and delete messages
- **Email Validation**: Proper email format checking
- **Real-time Updates**: Live message display

## 🚀 How to Test Both Systems

### 1. Test Database Connection
Visit: `http://localhost/sd_general_hospital/test_systems.php`

You should see JSON response like:
```json
{
  "database_connection": true,
  "billing_table": true,
  "inventory_table": true,
  "contact_table": true,
  "sample_billing_data": 0,
  "sample_inventory_data": 5,
  "sample_contact_data": 0
}
```

### 2. Test Billing System
1. Login to system: `http://localhost/sd_general_hospital/login.html`
2. Use admin credentials:
   - Email: `admin@sdgh.com`
   - Password: `admin123`
3. Navigate to Billing page
4. Try adding a new bill:
   - Select a patient
   - Enter description (e.g., "Consultation Fee")
   - Enter amount (e.g., 500)
   - Select status (Pending/Paid)
   - Click "Generate Bill"

### 4. Test Contact Us System
1. From same login, navigate to Contact Us page
2. Try sending a message:
   - Name: "Test User"
   - Email: "test@example.com"
   - Phone: "1234567890"
   - Subject: "General Inquiry"
   - Message: "This is a test message"
   - Click "Send Message"
3. Verify message appears in the messages table

## 🔍 Troubleshooting

### If Billing System Doesn't Work:
1. Check database connection in `test_systems.php`
2. Verify `billing` table exists in phpMyAdmin
3. Check browser console for JavaScript errors
4. Ensure `manage_billing.php` exists and is accessible

### If Inventory System Doesn't Work:
1. Check database connection in `test_systems.php`
2. Verify `inventory` table exists in phpMyAdmin
3. Check browser console for JavaScript errors
4. Ensure `manage_inventory.php` exists and is accessible

### If Contact Us System Doesn't Work:
1. Check database connection in `test_systems.php`
2. Verify `contact_messages` table exists in phpMyAdmin
3. Check browser console for JavaScript errors
4. Ensure `manage_contact.php` exists and is accessible

### Common Issues:
- **Database Connection Error**: Check XAMPP MySQL service is running
- **404 Errors**: Verify all PHP files exist in correct directory
- **Permission Denied**: Ensure user is logged in before accessing pages
- **No Data Display**: Check if database tables have sample data

## 📁 File Structure (Updated)

### Billing System Files:
- `billing.html` - Main billing page
- `billing.css` - Styling (updated to match other pages)
- `billing.js` - Frontend functionality (completely rewritten)
- `manage_billing.php` - Backend API (new file)

### Inventory System Files:
- `inventory.html` - Main inventory page (completely rewritten)
- `inventory.css` - Styling (updated to match other pages)
- `inventory.js` - Frontend functionality (completely rewritten)
- `manage_inventory.php` - Backend API (new file)

### Contact Us System Files:
- `ContactUs.html` - Main contact page (completely rewritten)
- `ContactUs.css` - Styling (updated to match other pages)
- `ContactUs.js` - Frontend functionality (new file)
- `manage_contact.php` - Backend API (new file)

### Test Files:
- `test_systems.php` - Database connectivity test
- `database_schema.sql` - Complete database schema

## 🎯 Key Features Implemented

### Billing System:
- ✅ Database integration with proper CRUD operations
- ✅ Patient dropdown populated from database
- ✅ Appointment linking (optional)
- ✅ Status tracking with visual indicators
- ✅ Due date management
- ✅ Real-time data updates
- ✅ Error handling and validation
- ✅ Consistent styling with other pages

### Inventory System:
- ✅ Database integration with proper CRUD operations
- ✅ Category-based organization
- ✅ Stock level monitoring with alerts
- ✅ Expiry date tracking
- ✅ Supplier management
- ✅ Reorder level alerts
- ✅ Real-time data updates
- ✅ Consistent styling with other pages

### Contact Us System:
- ✅ Database integration with message storage
- ✅ Hospital information display
- ✅ Comprehensive contact form
- ✅ Subject categorization
- ✅ Email validation
- ✅ Message management (view/delete)
- ✅ Real-time message display
- ✅ Consistent styling with other pages

## 🔄 Database Schema

### Contact Messages Table Structure:
```sql
CREATE TABLE contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    message TEXT NOT NULL,
    subject VARCHAR(100) DEFAULT 'General Inquiry',
    status ENUM('New', 'Read', 'Responded', 'Closed') DEFAULT 'New',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Billing Table Structure:
```sql
CREATE TABLE billing (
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
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Inventory Table Structure:
```sql
CREATE TABLE inventory (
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
);
```

## 🎉 Success Criteria

All three systems are working correctly when:
1. ✅ Database connection is successful
2. ✅ Pages load without errors
3. ✅ Forms submit data to database
4. ✅ Data displays correctly in tables
5. ✅ Edit/Update functions work
6. ✅ Delete functions work
7. ✅ Styling matches other pages
8. ✅ Login protection works

Your hospital management system is now fully functional with complete billing, inventory, and contact management! 🏥💳📦📧
