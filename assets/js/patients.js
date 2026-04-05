// const staticPatients = [...] // Removed: Data will be fetched from server

// Flag to prevent multiple fetches
let patientsFetched = false;

document.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded event triggered in patients.js');
    console.log('Session login status:', sessionStorage.getItem('isLoggedIn'));
    // Check if the user is logged in. If not, and if the body hasn't been replaced by an access denied message, do nothing further.
    // The check for body content helps avoid issues if this script runs before the HTML-based redirect/message display.
    if (sessionStorage.getItem('isLoggedIn') !== 'true') {
        console.warn("User not logged in. Patients.js execution halted.");
        // Optionally, ensure buttons or interactive elements are explicitly disabled if not already handled by body replacement
        const openModalBtn = document.getElementById('openPatientModalBtn');
        if (openModalBtn) openModalBtn.style.display = 'none';
        // Add similar lines for other key interactive elements if needed, though body replacement should cover most cases.
        return; // Halt further script execution for this page
    }

    let editingPatientRow = null; // To store the row being edited
    const modal = document.getElementById('patientModal');
    const openModalBtn = document.getElementById('openPatientModalBtn');
    const closeBtn = document.querySelector('#patientModal .close-button');
    const patientForm = document.getElementById('patientForm');
    const patientsTableBody = document.getElementById('patientsTable')?.getElementsByTagName('tbody')[0];
    console.log('patientsTableBody:', patientsTableBody);
    console.log('patientsTable element:', document.getElementById('patientsTable'));
    let pageSubtitle = document.getElementById('patientsPageSubtitle'); // Assuming you add <h2 id="patientsPageSubtitle"></h2> in HTML

    const patientHistoryModal = document.getElementById('patientHistoryModal');
    const closeHistoryModalBtn = document.getElementById('closeHistoryModalBtn');
    const historyPatientName = document.getElementById('historyPatientName');
    const historyPatientAge = document.getElementById('historyPatientAge');
    const historyPatientGender = document.getElementById('historyPatientGender');
    const historyPatientContact = document.getElementById('historyPatientContact');
    const historyPatientMedical = document.getElementById('historyPatientMedical');
    const historyPatientAddress = document.getElementById('historyPatientAddress');
    const historyPatientAppointments = document.getElementById('historyPatientAppointments');
    const newAppointmentFromHistoryBtn = document.getElementById('newAppointmentFromHistoryBtn'); // New button
    const HOSPITAL_APPOINTMENTS_KEY = 'hospitalAppointments'; // Same key as in appointments.js
    const HOSPITAL_PATIENTS_KEY = 'hospitalPatients';

    const flowSource = localStorage.getItem('flowSource');
    const selectedDoctorForAppointment = localStorage.getItem('selectedDoctorForAppointment');

    if (flowSource === 'doctorsPage' && selectedDoctorForAppointment) {
        if (pageSubtitle) {
            pageSubtitle.textContent = `Selecting patient for ${selectedDoctorForAppointment}`;
        } else {
            // Create and inject a subtitle if it doesn't exist
            const mainContainer = document.querySelector('.container'); // Adjust selector if needed
            if (mainContainer) {
                const titleElement = mainContainer.querySelector('h1');
                if (titleElement) {
                    pageSubtitle = document.createElement('h3');
                    pageSubtitle.id = 'patientsPageSubtitle';
                    pageSubtitle.textContent = `Selecting patient for ${selectedDoctorForAppointment}`;
                    pageSubtitle.style.color = '#555'; // Optional styling
                    titleElement.parentNode.insertBefore(pageSubtitle, titleElement.nextSibling);
                }
            }
        }
    }

    // Add event listeners to navigation links to clear doctor selection flow
    const navLinks = document.querySelectorAll('nav ul li a');
    const clearDoctorSelectionFlow = () => {
        if (localStorage.getItem('flowSource') === 'doctorsPage') {
            console.log('Navigating away from patient selection for doctor. Clearing localStorage.');
            localStorage.removeItem('selectedDoctorForAppointment');
            localStorage.removeItem('flowSource');
            window.patientsFetched = false; // Allow patient list to refresh if navigating back
            // Remove the subtitle immediately if it exists
            if (pageSubtitle) {
                pageSubtitle.remove();
                pageSubtitle = null; // Reset the variable
            }
        }
    };

    navLinks.forEach(link => {
        // Don't clear if it's a link that might be part of the current flow (e.g., appointments)
        // This check needs to be specific to links that take the user *out* of this flow.
        // For simplicity, we'll clear unless it's the appointments link itself,
        // as selecting a patient would lead to appointments.html directly.
        if (!link.href.includes('appointments.html')) {
            link.addEventListener('click', clearDoctorSelectionFlow);
        }
    });

    // Also handle the dynamically added logout link
    // We use a MutationObserver in case the logout link isn't ready when this code runs
    const userActionsDiv = document.getElementById('user-actions');
    if (userActionsDiv) {
        const observer = new MutationObserver((mutationsList, observerInstance) => {
            for (const mutation of mutationsList) {
                if (mutation.type === 'childList') {
                    const navLogoutLink = document.getElementById('navLogoutLink');
                    if (navLogoutLink) {
                        navLogoutLink.addEventListener('click', clearDoctorSelectionFlow);
                        observerInstance.disconnect(); // Stop observing once found and listener attached
                        break;
                    }
                }
            }
        });
        observer.observe(userActionsDiv, { childList: true, subtree: true });
        // Check if logout link already exists (if script runs after logout link creation)
        const existingNavLogoutLink = document.getElementById('navLogoutLink');
        if (existingNavLogoutLink) {
            existingNavLogoutLink.addEventListener('click', clearDoctorSelectionFlow);
            observer.disconnect();
        }
    }

    if (newAppointmentFromHistoryBtn) {
        newAppointmentFromHistoryBtn.addEventListener('click', function () {
            const patientName = this.getAttribute('data-patient-name');
            const patientId = this.getAttribute('data-patient-id');
            if (patientName && patientId) {
                if (patientHistoryModal) patientHistoryModal.style.display = 'none';
                openSelectDoctorModal(patientName, patientId); // Pass patientId
            } else {
                console.error('Patient name or ID not found on history button.');
            }
        });
    }

    function addPatientRow(patient) {
        if (!patientsTableBody) return;

        const newRow = patientsTableBody.insertRow();
        // Calculate age from DOB
        let age = 'N/A';
        if (patient.date_of_birth) {
            const birthDate = new Date(patient.date_of_birth);
            const today = new Date();
            age = today.getFullYear() - birthDate.getFullYear();
            const m = today.getMonth() - birthDate.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
        }

        newRow.innerHTML = `
            <td>${patient.name}</td>
            <td>${age}</td> <!-- Display calculated age -->
            <td>${patient.gender || 'N/A'}</td>
            <td>${patient.phone || 'N/A'}</td>
            <td>${patient.email || 'N/A'}</td>
            <td>${patient.address || 'N/A'}</td>
            <td>
                <button class="appointment-btn">Appointment</button> 
                <button class="history-btn">History</button> 
                <button class="edit-btn" aria-label="Edit Patient"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168l10-10zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207 11.207 2.5zm1.586 3L10.5 3.207 4 9.707V12h2.293L12.793 5.5z"/></svg></button> 
                <button class="delete-btn" aria-label="Delete Patient"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg></button>
            </td>
        `;

        // Appointment button logic
        const appointmentBtn = newRow.querySelector('.appointment-btn');
        if (appointmentBtn) {
            // If a doctor was previously selected (from doctors.html flow), modify the button
            const currentFlowSource = localStorage.getItem('flowSource');
            const doctorNameForAppointment = localStorage.getItem('selectedDoctorForAppointment');

            if (doctorNameForAppointment && currentFlowSource === 'doctorsPage') {
                appointmentBtn.textContent = `Book for ${doctorNameForAppointment}`;
                appointmentBtn.onclick = function () {
                    // Store patient and doctor details for pre-filled appointment
                    localStorage.setItem('selectedPatient', JSON.stringify({
                        id: patient.id,
                        name: patient.name,
                        gender: patient.gender,
                        phone: patient.phone
                    }));
                    // selectedDoctorForAppointment (name) is already in localStorage
                    localStorage.setItem('flowSource', 'patientAndDoctorSelected');
                    window.location.href = 'appointments.html';
                };
            } else {
                // Default behavior: open doctor selection modal
                appointmentBtn.textContent = 'Select Doctor';
                appointmentBtn.onclick = function () {
                    localStorage.setItem('selectedPatient', JSON.stringify({
                        id: patient.id,
                        name: patient.name,
                        gender: patient.gender,
                        phone: patient.phone
                    }));
                    localStorage.setItem('flowSource', 'patientSelectedForAppointment');
                    openSelectDoctorModal(patient.name, patient.id);
                };
            }
        }

        // Add event listeners for action buttons
        const editBtn = newRow.querySelector('.edit-btn');
        if (editBtn) {
            editBtn.onclick = function () {
                // Store the current patient data for editing
                window.currentEditingPatient = patient;
                editingPatientRow = newRow;
                patientForm.name.value = patient.name;
                patientForm.dob.value = patient.date_of_birth;
                patientForm.gender.value = patient.gender;
                patientForm.phone.value = patient.phone;
                patientForm.email.value = patient.email;
                patientForm.address.value = patient.address;
                patientForm.querySelector('button[type="submit"]').textContent = 'Update Patient';
                if (modal) modal.style.display = 'block';
            };
        }

        const historyBtn = newRow.querySelector('.history-btn');
        if (historyBtn) {
            historyBtn.onclick = function () {
                showPatientHistoryModal(patient); // Pass the full patient object
            };
        }

        const deleteBtn = newRow.querySelector('.delete-btn');
        if (deleteBtn) {
            deleteBtn.onclick = function () {
                const patientId = patient.id; // Assuming patient object has an ID
                console.group('Patient Deletion Process');
                console.log(`Attempting to delete patient: ${patient.name}`);
                console.log(`Patient ID: ${patientId}`);
                console.log(`Patient Object:`, patient);

                if (confirm(`Are you sure you want to delete patient ${patient.name}?`)) {
                    fetch('../api/delete_patient.php', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({ id: patientId })
                    })
                        .then(response => {
                            console.log('Delete response status:', response.status);
                            console.log('Response headers:', response.headers);
                            return response.json();
                        })
                        .then(result => {
                            console.log('Delete result:', result);
                            console.log('Success:', result.success);
                            console.log('Message:', result.message);
                            console.log('Debug Info:', result.debug_info);

                            if (result.success) {
                                newRow.remove();
                                alert(`Patient ${patient.name} deleted successfully.`);
                            } else {
                                console.error('Delete failed:', result.message);
                                console.error('Debug Info:', result.debug_info);
                                alert(result.message || 'Failed to delete patient.');
                            }
                            console.groupEnd();
                        })
                        .catch(error => {
                            console.error('Network/Parsing Error:', error);
                            alert('Error deleting patient. Check console for details.');
                            console.groupEnd();
                        });
                } else {
                    console.log('Deletion cancelled by user');
                    console.groupEnd();
                }
            };
        }
        return newRow; // Return the created row
    }



    function formatDate(dateString) {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch (error) {
            console.error('Error formatting date:', error);
            return dateString;
        }
    }

    function calculateAge(dob) {
        if (!dob) return 'N/A';
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    }

    function fetchAndDisplayPatients() {
        console.group('fetchAndDisplayPatients() Call');
        console.trace('Stack trace of fetch call');
        console.log('Timestamp:', new Date().toISOString());
        console.log('Attempting to fetch patients...');
        console.log('Current call stack:', new Error().stack);

        if (!patientsTableBody) {
            console.error('patientsTableBody not found!');
            console.groupEnd();
            return;
        }
        patientsTableBody.innerHTML = ''; // Clear existing rows

        fetch('../api/get_patient.php') // Using singular form as per your filename
            .then(response => {
                console.log('Fetch response:', response); // Add this line
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                console.log('Received patient data:', data); // Add this line
                if (data.success && data.patients) {
                    if (data.patients.length === 0) {
                        const newRow = patientsTableBody.insertRow();
                        const cell = newRow.insertCell();
                        cell.colSpan = 7; // Adjusted colspan for new table structure
                        cell.textContent = 'No patients found in the database.';
                        cell.style.textAlign = 'center';
                    } else {
                        data.patients.forEach(patient => {
                            addPatientRow(patient);
                        });
                    }
                } else {
                    console.error('Failed to fetch patients:', data.message);
                    const newRow = patientsTableBody.insertRow();
                    const cell = newRow.insertCell();
                    cell.colSpan = 7; // Adjusted colspan
                    cell.textContent = data.message || 'Error loading patients.';
                    cell.style.textAlign = 'center';
                }
            })
            .catch(error => {
                console.error('Error fetching patients:', error);
                if (patientsTableBody) {
                    patientsTableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: red;">Error loading patients: ${error.message}</td></tr>`; // Adjusted colspan
                }
            });
    }

    // Patients will be fetched by initializePatients() in the DOMContentLoaded event

    if (openModalBtn) {
        openModalBtn.onclick = function () {
            editingPatientRow = null;
            patientForm.reset();
            patientForm.querySelector('button[type="submit"]').textContent = 'Add Patient';
            if (modal) modal.style.display = 'block';
        }
    }

    if (closeBtn) {
        closeBtn.onclick = function () {
            if (modal) modal.style.display = 'none';
        }
    }

    if (closeHistoryModalBtn) {
        closeHistoryModalBtn.onclick = function () {
            if (patientHistoryModal) patientHistoryModal.style.display = 'none';
        }
    }

    // This specific window.onclick handles the main patientModal (id="modal")
    // It should remain targeted at that specific modal.
    window.addEventListener('click', function (event) {
        const patientModalInstance = document.getElementById('patientModal');
        if (event.target == patientModalInstance) {
            if (patientModalInstance) patientModalInstance.style.display = 'none';
        }

        // Also handle outside click for selectDoctorModal
        const selectDoctorModalInstance = document.getElementById('selectDoctorModal');
        if (event.target == selectDoctorModalInstance) {
            if (selectDoctorModalInstance) selectDoctorModalInstance.style.display = 'none';
        }

        // Also handle outside click for patientHistoryModal
        const patientHistoryModalInstance = document.getElementById('patientHistoryModal');
        if (event.target == patientHistoryModalInstance) {
            if (patientHistoryModalInstance) patientHistoryModalInstance.style.display = 'none';
        }
    });



    if (patientForm) {
        patientForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Validate form data
            const patientData = {
                name: patientForm.name.value,
                date_of_birth: patientForm.dob.value,
                gender: patientForm.gender.value,
                phone: patientForm.phone.value,
                email: patientForm.email.value,
                address: patientForm.address.value
            };

            // Validate required fields
            if (!patientData.name || !patientData.date_of_birth || !patientData.gender) {
                alert('Please fill in all required fields (Name, Date of Birth, Gender).');
                return;
            }

            // Validate email if provided
            if (patientData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patientData.email)) {
                alert('Please enter a valid email address.');
                return;
            }

            // Add patient ID if editing an existing patient
            if (window.currentEditingPatient) {
                patientData.id = window.currentEditingPatient.id;
                patientData.action = 'update';
                // Clear the stored editing patient after use
                window.currentEditingPatient = null;
            } else {
                patientData.action = 'add';
            }

            // Send data to backend
            fetch('../api/manage_patient.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(patientData)
            })
                .then(response => response.json())
                .then(result => {
                    if (result.success) {
                        // Update UI
                        if (editingPatientRow) {
                            // Update existing patient row
                            editingPatientRow.cells[0].textContent = patientData.name;
                            const age = calculateAge(patientData.date_of_birth);
                            editingPatientRow.cells[1].textContent = age;
                            editingPatientRow.cells[2].textContent = patientData.gender;
                            editingPatientRow.cells[3].textContent = patientData.phone;
                            editingPatientRow.cells[4].textContent = patientData.email || 'N/A';
                            editingPatientRow.cells[5].textContent = patientData.address || 'N/A';

                            alert('Patient details updated successfully.');
                            patientForm.querySelector('button[type="submit"]').textContent = 'Add Patient';
                        }

                        // Close modal
                        if (modal) modal.style.display = 'none';

                        // Reset form
                        patientForm.reset();

                        // Reset editing state
                        editingPatientRow = null;
                        window.currentEditingPatient = null;

                        // Show success message
                        alert(result.message || 'Patient saved successfully!');
                    } else {
                        // Handle backend error
                        alert(`Error: ${result.message}`);
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    alert('An error occurred while processing the patient.');
                });
        });
    }

    function showPatientHistoryModal(patient) { // patient object from DB
        if (patientHistoryModal) {
            // Detailed patient information display
            historyPatientName.textContent = patient.name || 'N/A';

            // Enhanced age calculation and display
            const age = calculateAge(patient.date_of_birth);
            historyPatientAge.textContent = `${age} years old (Born: ${formatDate(patient.date_of_birth)})`;

            // Detailed personal information
            historyPatientGender.textContent = patient.gender || 'N/A';
            historyPatientContact.innerHTML = `
                <strong>Phone:</strong> ${patient.phone || 'N/A'}<br>
                <strong>Email:</strong> ${patient.email || 'N/A'}
            `;
            historyPatientAddress.innerHTML = `
                <strong>Address:</strong> ${patient.address || 'N/A'}
            `;

            // Fetch and display appointment history
            if (historyPatientAppointments) {
                historyPatientAppointments.innerHTML = '<li><em>Loading appointment history...</em></li>'; // Loading message

                fetch(`../api/get_patient_history.php?patient_id=${patient.id}`)
                    .then(response => {
                        if (!response.ok) {
                            throw new Error(`HTTP error! status: ${response.status}`);
                        }
                        return response.json();
                    })
                    .then(historyData => {
                        historyPatientAppointments.innerHTML = ''; // Clear loading message

                        if (historyData.error) {
                            historyPatientAppointments.innerHTML = `<li><em style="color: red;">Error: ${historyData.error}</em></li>`;
                        } else if (historyData.length === 0) {
                            historyPatientAppointments.innerHTML = '<li><em>No appointment history found for this patient.</em></li>';
                        } else {
                            const ul = document.createElement('ul');
                            ul.className = 'appointment-history-list'; // For styling if needed
                            historyData.forEach(appt => {
                                const li = document.createElement('li');
                                li.className = 'appointment-history-item';

                                let formattedDate = appt.appointment_date;
                                let formattedTime = appt.appointment_time;

                                try {
                                    // Attempt to format if date and time are valid and non-empty
                                    if (appt.appointment_date && appt.appointment_time) {
                                        const dateObj = new Date(`${appt.appointment_date}T${appt.appointment_time}`);
                                        if (!isNaN(dateObj)) {
                                            formattedDate = dateObj.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
                                            formattedTime = dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', hour12: true });
                                        }
                                    } else if (appt.appointment_date) { // Only date is available
                                        const dateObjOnly = new Date(appt.appointment_date + 'T00:00:00'); // Assume start of day if time is missing
                                        if (!isNaN(dateObjOnly)) {
                                            formattedDate = dateObjOnly.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
                                            formattedTime = 'N/A'; // Time not specified
                                        }
                                    } else {
                                        formattedDate = 'N/A';
                                        formattedTime = 'N/A';
                                    }
                                } catch (e) {
                                    console.warn("Could not format date/time for appointment: ", appt, e);
                                    // Fallback to raw values if formatting fails
                                    formattedDate = appt.appointment_date || 'N/A';
                                    formattedTime = appt.appointment_time || 'N/A';
                                }

                                li.innerHTML = `
                                    <div class="appointment-detail"><strong>Date:</strong> ${formattedDate}</div>
                                    <div class="appointment-detail"><strong>Time:</strong> ${formattedTime}</div>
                                    <div class="appointment-detail"><strong>Doctor:</strong> ${appt.doctor_name || 'N/A'}</div>
                                    <div class="appointment-detail"><strong>Reason:</strong> ${appt.reason || 'N/A'}</div>
                                    <div class="appointment-detail"><strong>Status:</strong> <span class="status-${(appt.status || 'unknown').toLowerCase().replace(/\s+/g, '-')}">${appt.status || 'N/A'}</span></div>
                                `;
                                ul.appendChild(li);
                            });
                            historyPatientAppointments.appendChild(ul);
                        }
                    })
                    .catch(error => {
                        historyPatientAppointments.innerHTML = `<li><em style="color: red;">Failed to load appointment history: ${error.message}</em></li>`;
                        console.error('Error fetching patient history:', error);
                    });
            }

            // New Appointment Button
            if (newAppointmentFromHistoryBtn) {
                newAppointmentFromHistoryBtn.setAttribute('data-patient-name', patient.name);
                newAppointmentFromHistoryBtn.setAttribute('data-patient-id', patient.id); // MODIFICATION FOR STEP 1
                newAppointmentFromHistoryBtn.textContent = `New Appointment for ${patient.name}`;
            }

            // Additional styling for modal
            patientHistoryModal.style.display = 'block';
            patientHistoryModal.classList.add('detailed-view');
        } else {
            console.error("Patient history modal main element not found.");
        }
    } // Closing brace for showPatientHistoryModal

    function initializePatients() {
        // Use a more robust method to prevent multiple fetches
        if (window.patientsFetched) {
            // console.warn('Patients already fetched. Skipping.'); // Optional: keep for debugging
            return;
        }

        // console.log('Initializing patients data'); // Optional: keep for debugging
        try {
            fetchAndDisplayPatients();
            window.patientsFetched = true;
        } catch (error) {
            console.error('Error calling fetchAndDisplayPatients():', error);
            window.patientsFetched = false; // Reset flag on error so it might try again
        }
    }

    // Call initialization function
    initializePatients();

    // Clear flowSource if it's from doctorsPage but no doctor is selected (e.g. navigated back manually)
    // Or if not handled by clicking an appointment button.
    // It's generally better to clear it once the action (patient selection) is completed.
    // The current logic clears it when an appointment button is clicked in this flow.
});

// --- Logic for Select Doctor Modal ---
function openSelectDoctorModal(patientName, patientId) {
    const selectDoctorModal = document.getElementById('selectDoctorModal');
    const modalTitle = document.getElementById('selectDoctorModalTitle');
    const doctorListContainer = document.getElementById('doctorListContainer');
    const doctorSearchInput = document.getElementById('doctorSearchInput');

    if (selectDoctorModal && modalTitle && doctorListContainer && doctorSearchInput) {
        modalTitle.textContent = patientName;
        selectDoctorModal.style.display = 'block';

        // Reset search input
        doctorSearchInput.value = '';

        populateDoctorListInModal(patientName, patientId);
    } else {
        console.error('Doctor selection modal elements not found');
    }
}

function populateDoctorListInModal(patientName, patientId) {
    const doctorListContainer = document.getElementById('doctorListContainer');
    const doctorSearchInput = document.getElementById('doctorSearchInput');
    const noResultsMessage = document.getElementById('noResultsMessage');

    if (!doctorListContainer || !noResultsMessage) {
        console.error('Doctor list container or no results message element not found');
        return;
    }

    doctorListContainer.innerHTML = ''; // Clear previous list
    noResultsMessage.style.display = 'none'; // Hide no results message initially

    fetch('../api/get_doctor.php') // Assuming this endpoint fetches all doctors
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            if (data.success && data.doctors && data.doctors.length > 0) {
                data.doctors.forEach(doctor => {
                    const doctorElement = document.createElement('button'); // Use button for better accessibility
                    doctorElement.classList.add('doctor-entry-btn'); // Add the new class

                    // Add Dr. prefix if not already present
                    const doctorNameDisplay = (doctor.name && doctor.name.toLowerCase().startsWith('dr. '))
                        ? doctor.name
                        : `Dr. ${doctor.name}`;

                    doctorElement.innerHTML = `${doctorNameDisplay} <small>(${doctor.specialty || 'N/A'})</small>`;
                    doctorElement.dataset.doctorId = doctor.id; // Store id for easy access if needed

                    doctorElement.addEventListener('click', () => {
                        localStorage.setItem('selectedPatientId', patientId); // Store patientId
                        localStorage.setItem('selectedPatientName', patientName); // Store patientName
                        localStorage.setItem('selectedDoctor', JSON.stringify(doctor));
                        localStorage.setItem('flowSource', 'patientAndDoctorSelected');

                        const selectDoctorModal = document.getElementById('selectDoctorModal');
                        if (selectDoctorModal) {
                            selectDoctorModal.style.display = 'none';
                        }
                        window.location.href = 'appointments.html';
                    });
                    doctorListContainer.appendChild(doctorElement);
                });
            } else {
                noResultsMessage.style.display = 'block'; // Show no results message
                doctorListContainer.innerHTML = ''; // Ensure list is empty if no results
            }
        })
        .catch(error => {
            console.error('Error fetching doctors:', error);
            noResultsMessage.style.display = 'block';
            noResultsMessage.innerHTML = `<p>Error loading doctors: ${error.message}</p>`;
            doctorListContainer.innerHTML = '';
        });

    // Search functionality (ensure it targets the new structure if needed)
    if (doctorSearchInput) {
        doctorSearchInput.addEventListener('input', () => {
            const searchTerm = doctorSearchInput.value.toLowerCase();
            const doctorElements = doctorListContainer.querySelectorAll('.doctor-entry-btn');
            let visibleCount = 0;
            doctorElements.forEach(item => {
                const text = item.textContent.toLowerCase();
                const matches = text.includes(searchTerm);
                item.style.display = matches ? 'block' : 'none';
                if (matches) visibleCount++;
            });
            noResultsMessage.style.display = visibleCount === 0 ? 'block' : 'none';
        });
    }
}

function filterDoctorList() {
    const searchInput = document.getElementById('doctorSearchInput');
    const searchTerm = searchInput.value.toLowerCase();
    const doctorItems = document.querySelectorAll('.doctor-item');
    const noResultsMessage = document.getElementById('noResultsMessage');

    let visibleItemsCount = 0;
    doctorItems.forEach(item => {
        const text = item.textContent.toLowerCase();
        const isVisible = text.includes(searchTerm);
        item.style.display = isVisible ? 'flex' : 'none';
        if (isVisible) visibleItemsCount++;
    });

    // Handle no results scenario
    if (noResultsMessage) {
        noResultsMessage.style.display = visibleItemsCount === 0 ? 'block' : 'none';
    }
}