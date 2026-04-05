// Billing System JavaScript
document.addEventListener('DOMContentLoaded', function () {
    // Check if user is logged in
    if (sessionStorage.getItem('isLoggedIn') !== 'true') {
        console.warn("User not logged in. Billing.js execution halted.");
        return;
    }

    // Elements
    const billingForm = document.getElementById('billingForm');
    const patientSelect = document.getElementById('patientSelect');
    const appointmentSelect = document.getElementById('appointmentSelect');
    const billingTableBody = document.querySelector('#billingTable tbody');

    // Load patients and billing records on page load
    loadPatients();
    loadBillingRecords();

    // Load patients for dropdown
    function loadPatients() {
        fetch('../api/manage_patient.php', {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        })
            .then(response => response.json())
            .then(data => {
                if (data.success && Array.isArray(data.data)) {
                    patientSelect.innerHTML = '<option value="">Select Patient</option>';
                    data.data.forEach(patient => {
                        const option = document.createElement('option');
                        option.value = patient.id;
                        option.textContent = `${patient.name} (${patient.gender || 'Unknown'})`;
                        patientSelect.appendChild(option);
                    });
                }
            })
            .catch(error => console.error('Error loading patients:', error));
    }

    // Load appointments when patient is selected
    patientSelect.addEventListener('change', function () {
        const patientId = this.value;
        if (patientId) {
            loadPatientAppointments(patientId);
        } else {
            appointmentSelect.innerHTML = '<option value="">Select Appointment</option>';
        }
    });

    function loadPatientAppointments(patientId) {
        fetch(`../api/get_patient_history.php?patient_id=${patientId}`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        })
            .then(response => response.json())
            .then(data => {
                appointmentSelect.innerHTML = '<option value="">Select Appointment</option>';
                if (data.success && Array.isArray(data.data)) {
                    data.data.forEach(appointment => {
                        const option = document.createElement('option');
                        option.value = appointment.id;
                        option.textContent = `${appointment.doctor_name} - ${appointment.appointment_date} ${appointment.appointment_time}`;
                        appointmentSelect.appendChild(option);
                    });
                }
            })
            .catch(error => console.error('Error loading appointments:', error));
    }

    // Load billing records
    function loadBillingRecords() {
        fetch('../api/manage_billing.php', {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        })
            .then(response => response.json())
            .then(data => {
                if (data.success && Array.isArray(data.data)) {
                    displayBillingRecords(data.data);
                }
            })
            .catch(error => console.error('Error loading billing records:', error));
    }

    function displayBillingRecords(records) {
        billingTableBody.innerHTML = '';

        if (records.length === 0) {
            billingTableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">No billing records found</td></tr>';
            return;
        }

        records.forEach(record => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.patient_name || 'Unknown'}</td>
                <td>${record.description || 'N/A'}</td>
                <td>Rs ${parseFloat(record.amount || 0).toFixed(2)}</td>
                <td>
                    <span class="status-badge status-${record.status.toLowerCase()}">${record.status}</span>
                </td>
                <td>${record.due_date ? formatDate(record.due_date) : 'N/A'}</td>
                <td>
                    <button class="btn btn-sm btn-edit" onclick="editBilling(${record.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-delete" onclick="deleteBilling(${record.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            billingTableBody.appendChild(row);
        });
    }

    // Form submission
    billingForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const formData = new FormData(billingForm);

        // Validate required fields
        if (!formData.get('patient_id') || !formData.get('description') || !formData.get('amount')) {
            showAlert('Please fill in all required fields', 'danger');
            return;
        }

        // Submit billing record
        fetch('../api/manage_billing.php', {
            method: 'POST',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showAlert('Billing record created successfully!', 'success');
                    billingForm.reset();
                    loadBillingRecords();
                } else {
                    showAlert(data.message || 'Failed to create billing record', 'danger');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showAlert('An error occurred while creating the billing record', 'danger');
            });
    });

    // Edit billing record
    window.editBilling = function (id) {
        const newStatus = prompt('Enter new status (Pending, Paid, Overdue):');
        if (newStatus) {
            updateBillingStatus(id, newStatus);
        }
    };

    function updateBillingStatus(id, status) {
        const formData = new FormData();
        formData.append('id', id);
        formData.append('status', status);
        formData.append('paid_date', status === 'Paid' ? new Date().toISOString().split('T')[0] : null);

        fetch('../api/manage_billing.php', {
            method: 'PUT',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showAlert('Billing record updated successfully!', 'success');
                    loadBillingRecords();
                } else {
                    showAlert(data.message || 'Failed to update billing record', 'danger');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showAlert('An error occurred while updating the billing record', 'danger');
            });
    }

    // Delete billing record
    window.deleteBilling = function (id) {
        if (confirm('Are you sure you want to delete this billing record?')) {
            fetch(`../api/manage_billing.php?id=${id}`, {
                method: 'DELETE'
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        showAlert('Billing record deleted successfully!', 'success');
                        loadBillingRecords();
                    } else {
                        showAlert(data.message || 'Failed to delete billing record', 'danger');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    showAlert('An error occurred while deleting the billing record', 'danger');
                });
        }
    };

    // Utility functions
    function formatDate(dateString) {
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