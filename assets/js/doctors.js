// const staticDoctorsData = [...] // Removed: Data will be fetched from server

document.addEventListener('DOMContentLoaded', function () {
    // Ensure user is logged in
    if (sessionStorage.getItem('isLoggedIn') !== 'true') {
        console.warn("User not logged in. Doctors.js execution halted.");
        const openModalBtn = document.getElementById('openDoctorModalBtn');
        if (openModalBtn) openModalBtn.style.display = 'none';
        return; // Halt further script execution
    }

    let editingDoctorRow = null; // To store the row being edited
    const modal = document.getElementById('doctorModal');
    const openModalBtn = document.getElementById('openDoctorModalBtn');
    const closeBtn = document.querySelector('#doctorModal .close-button'); // More specific selector
    const doctorForm = document.getElementById('doctorForm');
    const doctorsTableBody = document.getElementById('doctorsTable')?.getElementsByTagName('tbody')[0];

    function addDoctorRow(doctor) {
        if (!doctorsTableBody) return;

        const newRow = doctorsTableBody.insertRow();
        newRow.innerHTML = `
            <td>${doctor.name}</td>
            <td>${doctor.specialty || 'N/A'}</td>
            <td>${doctor.phone || 'N/A'}</td>
            <td>${doctor.email || 'N/A'}</td>
            <td>
                <button class="appointment-btn">Appointment</button>
                <button class="edit-btn" aria-label="Edit Doctor"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V12h2.293L12.793 5.5z"/></svg></button>
                <button class="delete-btn" aria-label="Delete Doctor"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg></button>
            </td>
        `;

        const appointmentBtn = newRow.querySelector('.appointment-btn');
        if (appointmentBtn) {
            appointmentBtn.textContent = 'Select Patient';
            appointmentBtn.onclick = function () {
                // Store doctor details for later use
                localStorage.setItem('selectedDoctor', JSON.stringify({
                    id: doctor.id,
                    name: doctor.name,
                    specialty: doctor.specialty
                }));
                localStorage.setItem('flowSource', 'doctorsPage');

                // Open patient selection modal
                openSelectPatientModal(doctor.name);
            };
        }

        const editBtn = newRow.querySelector('.edit-btn');
        if (editBtn) {
            editBtn.onclick = function () {
                // Store the current doctor data for editing
                window.currentEditingDoctor = doctor;
                editingDoctorRow = newRow;
                doctorForm.name.value = doctor.name;
                doctorForm.specialty.value = doctor.specialty;
                doctorForm.phone.value = doctor.phone;
                doctorForm.email.value = doctor.email;
                doctorForm.querySelector('button[type="submit"]').textContent = 'Update Doctor';
                if (modal) modal.style.display = 'block';
            };
        }

        const deleteBtn = newRow.querySelector('.delete-btn');
        if (deleteBtn) {
            deleteBtn.onclick = function () {
                const doctorId = doctor.id; // Use doctor.id instead of getAttribute
                if (confirm(`Are you sure you want to delete doctor ${doctor.name}?`)) {
                    fetch('../api/delete_doctor.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ id: doctorId })
                    })
                        .then(response => response.json())
                        .then(result => {
                            if (result.success) {
                                newRow.remove();
                                alert(`Doctor ${doctor.name} deleted successfully.`);
                            } else {
                                alert(result.message || 'Failed to delete doctor.');
                            }
                        })
                        .catch(error => {
                            console.error('Error:', error);
                            alert('Error deleting doctor.');
                        });
                }
            };
        }
        return newRow;
    }

    function fetchAndDisplayDoctors() {
        if (!doctorsTableBody) return;
        doctorsTableBody.innerHTML = ''; // Clear existing rows

        fetch('../api/get_doctors.php')
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (data.success && data.doctors) {
                    if (data.doctors.length === 0) {
                        const newRow = doctorsTableBody.insertRow();
                        const cell = newRow.insertCell();
                        cell.colSpan = 4; // Span across all doctor info columns
                        cell.textContent = 'No doctors found in the database.';
                        cell.style.textAlign = 'center';
                    } else {
                        data.doctors.forEach(doc => {
                            addDoctorRow(doc);
                        });
                    }
                } else {
                    console.error('Failed to fetch doctors:', data.message);
                    const newRow = doctorsTableBody.insertRow();
                    const cell = newRow.insertCell();
                    cell.colSpan = 4;
                    cell.textContent = data.message || 'Error loading doctors.';
                    cell.style.textAlign = 'center';
                }
            })
            .catch(error => {
                console.error('Error fetching doctors:', error);
                if (doctorsTableBody) {
                    doctorsTableBody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: red;">Error loading doctors: ${error.message}</td></tr>`;
                }
            });
    }

    // Initially display doctors from the database
    fetchAndDisplayDoctors();

    if (openModalBtn) {
        openModalBtn.onclick = function () {
            editingDoctorRow = null; // Ensure not in edit mode
            doctorForm.reset(); // Clear form fields
            doctorForm.querySelector('button[type="submit"]').textContent = 'Add Doctor'; // Set button to Add
            if (modal) modal.style.display = 'block';
        }
    }

    // Function to close the modal (via close button)
    if (closeBtn) {
        closeBtn.onclick = function () {
            if (modal) modal.style.display = 'none';
        }
    }

    // Close modal if user clicks outside of its content area
    window.addEventListener('click', function (event) {
        if (event.target === modal) {
            if (modal) modal.style.display = 'none';
        }
    });

    // Utility function to safely get DOM elements
    function safeGetElement(id) {
        const element = document.getElementById(id);
        if (!element) {
            console.warn(`Element with ID '${id}' not found.`);
        }
        return element;
    }

    // Modal functions for patient selection
    function openSelectPatientModal(doctorName) {
        // Safely get modal elements
        const selectPatientModal = safeGetElement('selectPatientModal');
        const modalTitle = safeGetElement('selectPatientModalTitle');
        const patientListContainer = safeGetElement('patientListContainer');
        const patientSearchInput = safeGetElement('patientSearchInput');
        const noResultsMessage = safeGetElement('noResultsMessage');
        const closePatientModalBtn = safeGetElement('closePatientModalBtn');

        // Comprehensive element validation
        const requiredElements = [
            selectPatientModal,
            modalTitle,
            patientListContainer,
            patientSearchInput,
            noResultsMessage,
            closePatientModalBtn
        ];

        // Check if any critical elements are missing
        const missingElements = requiredElements.filter(el => !el);
        if (missingElements.length > 0) {
            console.error('Missing modal elements:', missingElements);
            alert('Unable to open patient selection. Please check your page setup.');
            return;
        }

        // Close modal button functionality
        closePatientModalBtn.onclick = function () {
            selectPatientModal.style.display = 'none';
        };

        // Close modal if user clicks outside
        selectPatientModal.onclick = function (event) {
            if (event.target === selectPatientModal) {
                selectPatientModal.style.display = 'none';
            }
        };

        if (requiredElements.some(el => !el)) {
            console.error('One or more patient selection modal elements are missing:', {
                selectPatientModal: !!selectPatientModal,
                modalTitle: !!modalTitle,
                patientListContainer: !!patientListContainer,
                patientSearchInput: !!patientSearchInput,
                noResultsMessage: !!noResultsMessage
            });

            // Optional: Show a user-friendly error message
            alert('Unable to open patient selection. Please contact support.');
            return;
        }

        // Set modal title and display
        modalTitle.textContent = `Select Patient for Dr. ${doctorName}`;
        selectPatientModal.style.display = 'block';

        // Reset search input and no results message
        patientSearchInput.value = '';
        noResultsMessage.style.display = 'none';

        // Populate patient list
        populatePatientListInModal(
            patientListContainer,
            patientSearchInput,
            noResultsMessage
        );
    }

    function populatePatientListInModal(
        patientListContainer,
        patientSearchInput,
        noResultsMessage
    ) {
        if (!patientListContainer || !patientSearchInput || !noResultsMessage) {
            console.error('Invalid parameters passed to populatePatientListInModal');
            return;
        }

        patientListContainer.innerHTML = '';
        noResultsMessage.style.display = 'none';
        noResultsMessage.textContent = 'No patients found.'; // Default no results text

        fetch('../api/get_patient.php') // Ensure this PHP script fetches ALL patients
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                if (data.success && data.patients && data.patients.length > 0) {
                    data.patients.forEach(patient => {
                        const patientElement = document.createElement('button');
                        patientElement.classList.add('patient-entry-btn');

                        const patientDOB = patient.dob ? new Date(patient.dob).toLocaleDateString() : 'N/A';
                        patientElement.innerHTML = `${patient.name} <small>(DOB: ${patientDOB})</small>`;
                        // patientElement.dataset.patientId = patient.id; // Optional: if you need to access ID easily

                        patientElement.addEventListener('click', () => {
                            localStorage.setItem('selectedPatientId', patient.id);
                            localStorage.setItem('selectedPatientName', patient.name);
                            localStorage.setItem('selectedPatient', JSON.stringify(patient)); // Optional: keep for other uses
                            localStorage.setItem('flowSource', 'patientAndDoctorSelected'); // Align with appointments.js 

                            const selectPatientModal = document.getElementById('selectPatientModal');
                            if (selectPatientModal) {
                                selectPatientModal.style.display = 'none';
                            }
                            window.location.href = 'appointments.html';
                        });
                        patientListContainer.appendChild(patientElement);
                    });

                    // Remove old listener and add new one to ensure it's not duplicated
                    patientSearchInput.removeEventListener('input', patientSearchHandler);
                    patientSearchInput.addEventListener('input', patientSearchHandler);
                    patientSearchHandler(); // Initial call to filter/show message if search is pre-filled

                } else {
                    noResultsMessage.textContent = data.message || 'No patients available.';
                    noResultsMessage.style.display = 'block';
                }
            })
            .catch(error => {
                console.error('Error fetching patients:', error);
                noResultsMessage.textContent = `Error loading patients: ${error.message}`;
                noResultsMessage.style.display = 'block';
            });
    }

    // Define the search handler separately
    function patientSearchHandler() {
        const patientSearchInput = document.getElementById('patientSearchInput');
        const patientListContainer = document.getElementById('patientListContainer');
        const noResultsMessage = document.getElementById('noResultsMessage');

        if (!patientSearchInput || !patientListContainer || !noResultsMessage) return;

        const searchTerm = patientSearchInput.value.toLowerCase();
        const patientElements = patientListContainer.querySelectorAll('.patient-entry-btn');
        let visibleItemsCount = 0;

        patientElements.forEach(item => {
            const text = item.textContent.toLowerCase();
            const isVisible = text.includes(searchTerm);
            item.style.display = isVisible ? 'block' : 'none'; // Use 'block' for buttons
            if (isVisible) visibleItemsCount++;
        });

        if (patientElements.length === 0 && !searchTerm) { // No patients fetched at all
            noResultsMessage.textContent = 'No patients available.';
            noResultsMessage.style.display = 'block';
        } else if (visibleItemsCount === 0 && patientElements.length > 0) { // Patients fetched, but none match search
            noResultsMessage.textContent = 'No patients match your search.';
            noResultsMessage.style.display = 'block';
        } else { // Patients are visible
            noResultsMessage.style.display = 'none';
        }
    }

    // Helper function to generate doctor email
    function generateDoctorEmail(fullName) {
        // Remove "Dr.", then all spaces, then convert to lowercase, then append domain
        const cleanName = fullName.replace('Dr.', '').replace(/\s+/g, '').toLowerCase();
        return `${cleanName}@sdgeneralhospital.com`;
    }

    if (doctorForm) {
        doctorForm.addEventListener('submit', function (e) {
            e.preventDefault(); // Prevent traditional form submission

            const form = e.target;
            const doctorData = {
                name: form.name.value, // Expected to be like "Dr. First Last"
                specialty: form.specialty.value,
                phone: form.phone.value,
                email: form.email.value || null
            };

            // Validate required fields
            if (!doctorData.name || !doctorData.specialty || !doctorData.phone) {
                alert('Please fill in all required fields (Name, Specialty, Phone).');
                return;
            }

            // Validate email format if provided
            if (doctorData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(doctorData.email)) {
                alert('Please enter a valid email address.');
                return;
            }

            // Add doctor ID if editing an existing doctor
            if (window.currentEditingDoctor) {
                doctorData.id = window.currentEditingDoctor.id;
                doctorData.action = 'update';
                // Clear the stored editing doctor after use
                window.currentEditingDoctor = null;
            } else {
                doctorData.action = 'add';
            }

            // Send data to backend
            fetch('../api/manage_doctor.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(doctorData)
            })
                .then(response => {
                    console.log('Backend Response Status:', response.status);
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    return response.json();
                })
                .then(result => {
                    console.log('Backend Response Result:', result);
                    if (result.success) {
                        // Refresh doctor list from database
                        fetchAndDisplayDoctors();

                        // Close modal
                        if (modal) modal.style.display = 'none';

                        // Reset form
                        form.reset();

                        // Reset editing state
                        editingDoctorRow = null;
                        window.currentEditingDoctor = null;

                        // Show success message
                        alert(result.message || 'Doctor saved successfully!');
                    } else {
                        // Handle backend validation error
                        throw new Error(result.message || 'Failed to save doctor');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    alert(`Error: ${error.message}`);
                });
        });
    }
});