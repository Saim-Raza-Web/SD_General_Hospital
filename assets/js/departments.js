// Departments System JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    if (sessionStorage.getItem('isLoggedIn') !== 'true') {
        console.warn("User not logged in. Departments.js execution halted.");
        return;
    }

    // DOM Elements
    const departmentForm = document.getElementById('departmentForm');
    const departmentsTable = document.getElementById('departmentsTable').getElementsByTagName('tbody')[0];

    // API URL
    const API_URL = '../api/departments.php';

    // Load departments when page loads
    loadDepartments();

    // Handle form submission
    departmentForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const formData = {
            name: this.name.value.trim(),
            description: this.description.value.trim()
        };

        // Validation
        if (!formData.name) {
            showAlert('Department name is required', 'danger');
            return;
        }

        addDepartment(formData);
        this.reset();
    });

    // Load all departments
    function loadDepartments() {
        fetch('../api/departments.php')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    renderDepartments(data.data);
                } else {
                    showAlert('Failed to load departments', 'danger');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showAlert('Failed to load departments', 'danger');
            });
    }

    // Add new department
    function addDepartment(department) {
        fetch('../api/departments.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(department)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showAlert('Department added successfully!', 'success');
                loadDepartments(); // Reload all departments
            } else {
                showAlert(data.message || 'Failed to add department', 'danger');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert('Failed to add department', 'danger');
        });
    }

    // Delete department
    window.deleteDepartment = function(id, button) {
        if (!confirm('Are you sure you want to delete this department?')) return;

        fetch(`../api/departments.php?id=${id}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                showAlert('Department deleted successfully!', 'success');
                loadDepartments(); // Reload all departments
            } else {
                showAlert(data.message || 'Failed to delete department', 'danger');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            showAlert('Failed to delete department', 'danger');
        });
    };

    // Render departments table
    function renderDepartments(departments) {
        departmentsTable.innerHTML = '';
        
        if (departments.length === 0) {
            departmentsTable.innerHTML = '<tr><td colspan="5" style="text-align: center;">No departments found</td></tr>';
            return;
        }

        departments.forEach(department => {
            addDepartmentToTable(department);
        });
    }

    // Add single department to table
    function addDepartmentToTable(department) {
        const row = departmentsTable.insertRow();
        row.innerHTML = `
            <td>${department.id}</td>
            <td><strong>${department.name}</strong></td>
            <td>${department.description || 'N/A'}</td>
            <td>${formatDate(department.created_at)}</td>
            <td class="actions">
                <button class="btn btn-sm btn-delete" onclick="deleteDepartment(${department.id}, this)">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        `;
    }

    // Utility functions
    function formatDate(dateString) {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    function showAlert(message, type) {
        // Remove existing alerts
        const existingAlert = document.querySelector('.alert');
        if (existingAlert) {
            existingAlert.remove();
        }

        // Create new alert
        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.textContent = message;
        
        // Insert at the top of the container
        const container = document.querySelector('.container');
        container.insertBefore(alert, container.firstChild);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (alert.parentNode) {
                alert.remove();
            }
        }, 5000);
    }
});
