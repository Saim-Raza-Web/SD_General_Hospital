document.addEventListener('DOMContentLoaded', function () {
    // DOM Element References
    const openModalBtn = document.getElementById('openAppointmentModalBtn');
    const modal = document.getElementById('appointmentModal');
    const closeModalBtn = modal.querySelector('.modal-close');
    const modalAppointmentForm = document.getElementById('modalAppointmentForm');
    const appointmentsTable = document.getElementById('appointmentsTable');
    const modalPatientSelect = document.getElementById('modalPatientSelect');
    const modalDoctorSelect = document.getElementById('modalDoctorSelect');
    const errorContainer = document.getElementById('errorContainer');
    const filterForm = document.getElementById('filterForm');

    // Utility Function: Display Error Message
    function showError(message) {
        errorContainer.textContent = message;
        errorContainer.style.display = 'block';
        setTimeout(() => {
            errorContainer.style.display = 'none';
        }, 5000);
    }

    // Utility Function: Validate Form Inputs
    function validateAppointmentForm(formData) {
        const requiredFields = [
            'patientSelect',
            'doctorSelect',
            'appointmentDate',
            'appointmentTime'
        ];

        for (let field of requiredFields) {
            if (!formData.get(field)) {
                showError(`Please fill in the ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`);
                return false;
            }
        }

        // Additional date validation
        const selectedDate = new Date(formData.get('appointmentDate'));
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            showError('Cannot book appointments for past dates');
            return false;
        }

        return true;
    }

    // Populate Patient Dropdown
    function loadPatients(selectElement, defaultValue = null) {
        fetch('../api/manage_patient.php', {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        })
            .then(response => {
                if (!response.ok) {
                    return response.text().then(text => {
                        throw new Error(`HTTP error! status: ${response.status}, message: ${text}`);
                    });
                }
                return response.json();
            })
            .then(result => {
                if (result.success && Array.isArray(result.data)) {
                    selectElement.innerHTML = '<option value="">Select Patient</option>';
                    result.data.forEach(patient => {
                        const option = document.createElement('option');
                        option.value = patient.id;
                        option.textContent = `${patient.name} (${patient.gender || 'Unknown'})`;
                        selectElement.appendChild(option);
                    });
                    if (defaultValue) {
                        selectElement.value = defaultValue;
                    }
                } else {
                    throw new Error(result.message || 'Invalid patient data received');
                }
            })
            .catch(error => {
                console.error('Error loading patients:', error);
                showError(error.message || 'Failed to load patients');
            });
    }

    // Populate Doctor Dropdown
    function loadDoctors(selectElement, specialty = null, defaultValue = null) {
        const url = specialty ? `../api/manage_doctor.php?specialty=${encodeURIComponent(specialty)}` : '../api/manage_doctor.php';

        fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        })
            .then(response => {
                if (!response.ok) {
                    return response.text().then(text => {
                        throw new Error(`HTTP error! status: ${response.status}, message: ${text}`);
                    });
                }
                return response.json();
            })
            .then(result => {
                if (result.success && Array.isArray(result.data)) {
                    selectElement.innerHTML = '<option value="">Select Doctor</option>';
                    result.data.forEach(doctor => {
                        const option = document.createElement('option');
                        option.value = doctor.id;
                        option.textContent = `${(doctor.name && doctor.name.toLowerCase().startsWith('dr. ')) ? doctor.name : ('Dr. ' + doctor.name)} (${doctor.specialty || 'Unknown'})`;
                        selectElement.appendChild(option);
                    });
                    if (defaultValue) {
                        selectElement.value = defaultValue;
                    }
                } else {
                    throw new Error(result.message || 'Invalid doctor data received');
                }
            })
            .catch(error => {
                console.error('Error loading doctors:', error);
                showError(error.message || 'Failed to load doctors');
            });
    }

    // Load Appointments
    function loadAppointments(filters = {}) {
        const queryParams = new URLSearchParams(filters).toString();
        const url = `../api/manage_appointment.php${queryParams ? `?${queryParams}` : ''}`;

        fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        })
            .then(response => {
                // Check for HTTP errors
                if (!response.ok) {
                    // Try to parse error response
                    return response.text().then(text => {
                        throw new Error(`HTTP error! status: ${response.status}, message: ${text}`);
                    });
                }
                return response.json();
            })
            .then(result => {
                if (result.success && Array.isArray(result.data)) {
                    const tbody = appointmentsTable.querySelector('tbody');
                    tbody.innerHTML = '';

                    if (result.data.length === 0) {
                        const noDataRow = document.createElement('tr');
                        noDataRow.innerHTML = `<td colspan="6" class="text-center">No appointments found</td>`;
                        tbody.appendChild(noDataRow);
                        return;
                    }

                    result.data.forEach(appointment => {
                        const row = document.createElement('tr');
                        row.innerHTML = `
                            <td>${appointment.patient_name || 'N/A'}</td>
                            <td>${(appointment.doctor_name && appointment.doctor_name.toLowerCase().startsWith('dr. ')) ? appointment.doctor_name : ('Dr. ' + (appointment.doctor_name || 'N/A'))} (${appointment.doctor_speciality || 'Unknown'})</td>
                            <td>${appointment.appointment_date || 'N/A'}</td>
                            <td>${appointment.appointment_time || 'N/A'}</td>
                            <td>${appointment.status || 'Unknown'}</td>
                            <td>
                                <div class="btn-group">
                                    <button 
                                        class="btn btn-success btn-sm" 
                                        onclick="updateAppointmentStatus(${appointment.appointment_id}, 'Completed')"
                                        ${appointment.status !== 'Scheduled' ? 'disabled' : ''}
                                    >Complete</button>
                                    <button 
                                        class="btn btn-danger btn-sm" 
                                        onclick="cancelAppointment(${appointment.appointment_id})"
                                        ${appointment.status !== 'Scheduled' ? 'disabled' : ''}
                                    >Cancel</button>
                                    <button 
                                        class="btn btn-warning btn-sm delete-appointment-btn" 
                                        data-appointment-id="${appointment.appointment_id}"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-trash" viewBox="0 0 16 16">
                                            <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                                            <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3V2h11v1z"/>
                                        </svg>
                                    </button>
                                </div>
                            </td>
                        `;
                        tbody.appendChild(row);
                    });
                } else {
                    throw new Error(result.message || 'Invalid appointment data received');
                }
            })
            .catch(error => {
                console.error('Error loading appointments:', error);
                showError(error.message || 'Failed to load appointments');
            });
    }

    // Function to handle appointment deletion
    function deleteAppointment(appointmentId) {
        if (!confirm('Are you sure you want to delete this appointment?')) {
            return;
        }

        fetch('../api/delete_appointment.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ appointment_id: appointmentId })
        })
            .then(response => response.json())
            .then(result => {
                if (result.success) {
                    showError(result.message || 'Appointment deleted successfully.'); // Using showError for consistent feedback
                    loadAppointments(); // Refresh the appointments list
                } else {
                    showError(result.message || 'Failed to delete appointment.');
                }
            })
            .catch(error => {
                console.error('Error deleting appointment:', error);
                showError('An error occurred while trying to delete the appointment.');
            });
    }

    // Add event listener for delete buttons (using event delegation)
    appointmentsTable.addEventListener('click', function (event) {
        if (event.target.closest('.delete-appointment-btn')) {
            const button = event.target.closest('.delete-appointment-btn');
            const appointmentId = button.dataset.appointmentId;
            if (appointmentId) {
                deleteAppointment(appointmentId);
            }
        }
    });

    // Modal Functionality
    openModalBtn.addEventListener('click', function () {
        // Populate dropdowns if not already populated
        if (modalPatientSelect.options.length <= 1) {
            loadPatients(modalPatientSelect);
        }
        if (modalDoctorSelect.options.length <= 1) {
            loadDoctors(modalDoctorSelect);
        }

        modal.style.display = 'block';
    });

    // Close Modal
    closeModalBtn.addEventListener('click', function () {
        modal.style.display = 'none';
    });

    // Close modal when clicking outside of it
    window.addEventListener('click', function (event) {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });

    // Create Appointment via Modal
    modalAppointmentForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const formData = new FormData(modalAppointmentForm);

        // Validate form inputs
        if (!validateAppointmentForm(formData)) {
            return;
        }

        const appointmentData = {
            patient_id: formData.get('patientSelect'),
            doctor_id: formData.get('doctorSelect'),
            appointment_date: formData.get('appointmentDate'),
            appointment_time: formData.get('appointmentTime'),
            reason: formData.get('appointmentReason') || null
        };

        fetch('../api/manage_appointment.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(appointmentData)
        })
            .then(response => response.json())
            .then(result => {
                if (result.success) {
                    // Success notification
                    alert('Appointment created successfully!');

                    // Reset form
                    modalAppointmentForm.reset();

                    // Close modal
                    modal.style.display = 'none';

                    // Refresh appointments list
                    loadAppointments();
                } else {
                    // Show error message
                    showError(result.message || 'Failed to create appointment');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showError('Network error creating appointment');
            });
    });

    // Filtering Appointments
    filterForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const formData = new FormData(filterForm);
        const filters = {};

        for (let [key, value] of formData.entries()) {
            if (value) {
                filters[key] = value;
            }
        }

        loadAppointments(filters);
    });

    // Global Functions for Appointment Actions
    window.updateAppointmentStatus = function (appointmentId, status) {
        if (!confirm(`Are you sure you want to mark this appointment as ${status}?`)) {
            return;
        }

        fetch('../api/manage_appointment.php', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                appointment_id: appointmentId,
                status: status
            })
        })
            .then(response => response.json())
            .then(result => {
                if (result.success) {
                    alert(`Appointment ${status.toLowerCase()} successfully`);
                    loadAppointments();
                } else {
                    showError(result.message || 'Failed to update appointment status');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showError('Network error updating appointment');
            });
    };

    window.cancelAppointment = function (appointmentId) {
        if (!confirm('Are you sure you want to cancel this appointment?')) {
            return;
        }

        fetch('../api/manage_appointment.php', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                appointment_id: appointmentId
            })
        })
            .then(response => response.json())
            .then(result => {
                if (result.success) {
                    alert('Appointment cancelled successfully');
                    loadAppointments();
                } else {
                    showError(result.message || 'Failed to cancel appointment');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showError('Network error cancelling appointment');
            });
    };

    // Initial Load
    loadAppointments();

    // Function to pre-fill appointment form based on localStorage
    function prefillAppointmentForm() {
        const flowSource = localStorage.getItem('flowSource');
        const selectedPatientId = localStorage.getItem('selectedPatientId');
        const selectedDoctorJSON = localStorage.getItem('selectedDoctor');
        // const selectedPatientName = localStorage.getItem('selectedPatientName'); // For potential use if just ID isn't enough

        if (flowSource === 'patientAndDoctorSelected' && selectedPatientId && selectedDoctorJSON) {
            const selectedDoctor = JSON.parse(selectedDoctorJSON);

            // Load dropdowns with pre-selected values
            loadPatients(modalPatientSelect, selectedPatientId);
            loadDoctors(modalDoctorSelect, null, selectedDoctor.id);

            if (modal) {
                modal.style.display = 'block'; // Open the modal
            }

            // Clean up localStorage items after use
            localStorage.removeItem('flowSource');
            localStorage.removeItem('selectedPatientId');
            localStorage.removeItem('selectedPatientName');
            localStorage.removeItem('selectedDoctor');
        } else {
            // If not coming from the specific patient/doctor selection flow,
            // ensure patient and doctor dropdowns are populated for manual modal opening.
            // These are also called when openModalBtn is clicked, but calling them here ensures 
            // they are populated if the modal is opened by other means or for general readiness.
            // However, to avoid multiple load calls if not strictly necessary on every page load,
            // this could be omitted if openModalBtn is the ONLY way to open the modal manually.
            // For now, let's rely on openModalBtn to load them for manual cases.
        }
    }

    // Attempt to pre-fill form on page load
    prefillAppointmentForm();

    // Check for pre-filled appointment flow
    document.addEventListener('DOMContentLoaded', function () {
        const flowSource = localStorage.getItem('flowSource');
        const selectedPatient = localStorage.getItem('selectedPatient');
        const selectedDoctor = localStorage.getItem('selectedDoctor');

        console.log('Flow Source:', flowSource);
        console.log('Selected Patient:', selectedPatient);
        console.log('Selected Doctor:', selectedDoctor);

        if (flowSource === 'patientAndDoctorSelected' ||
            (selectedPatient && selectedDoctor)) {
            // Delay to ensure dropdowns are populated
            setTimeout(() => {
                const patientSelect = document.getElementById('modalPatientSelect');
                const doctorSelect = document.getElementById('modalDoctorSelect');
                const appointmentModal = document.getElementById('appointmentModal');

                console.log('Patient Select:', patientSelect);
                console.log('Doctor Select:', doctorSelect);

                if (!patientSelect || !doctorSelect || !appointmentModal) {
                    console.error('Select elements or modal not found');
                    return;
                }

                // Parse stored data
                const patientData = selectedPatient ? JSON.parse(selectedPatient) : null;
                const doctorData = selectedDoctor ? JSON.parse(selectedDoctor) : null;

                // Find and select the patient
                if (patientData) {
                    const patientOption = Array.from(patientSelect.options).find(option =>
                        option.text.trim() === patientData.name.trim()
                    );
                    if (patientOption) {
                        patientSelect.value = patientOption.value;
                        console.log('Selected Patient Option:', patientOption);
                    } else {
                        console.warn('No matching patient found:', patientData.name);
                    }
                }

                // Find and select the doctor
                if (doctorData) {
                    const doctorOption = Array.from(doctorSelect.options).find(option =>
                        option.text.includes(doctorData.name)
                    );
                    if (doctorOption) {
                        doctorSelect.value = doctorOption.value;
                        console.log('Selected Doctor Option:', doctorOption);
                    } else {
                        console.warn('No matching doctor found:', doctorData.name);
                    }
                }

                // Open the appointment modal
                appointmentModal.style.display = 'block';

                // Clean up localStorage
                localStorage.removeItem('flowSource');
                localStorage.removeItem('selectedPatient');
                localStorage.removeItem('selectedDoctor');
            }, 500); // 500ms delay to ensure dropdowns are populated
        }
    });
});