document.addEventListener('DOMContentLoaded', function () {
    // 1. Get DOM elements
    const patientAppointmentsDisplayDiv = document.getElementById('patientAppointmentsDisplay');
    const openPatientSelectModalBtn = document.getElementById('openPatientSelectModalBtn');
    const patientSelectionModal = document.getElementById('patientSelectionModal');
    const closePatientSelectModalBtn = document.getElementById('closePatientSelectModalBtn');
    const modalPatientSearchInput = document.getElementById('modalPatientSearchInput');
    const modalPatientListDiv = document.getElementById('modalPatientList');

    // 2. Authentication
    const isLoggedIn = sessionStorage.getItem('isLoggedIn') === 'true';
    const loggedInRole = sessionStorage.getItem('loggedInRole');
    if (!isLoggedIn || loggedInRole !== 'doctor') {
        console.warn("User not logged in as doctor or session invalid. Redirecting.");
        window.location.href = 'login.html';
        return;
    }

    // 3. Data Store
    let allPatients = []; // Will be populated by fetching from server
    // let allAppointments = []; // This will now be fetched on demand for the selected patient

    // 4. Fetch Patients Function
    async function fetchAllPatients() {
        try {
            const response = await fetch('../api/get_all_patients.php');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            allPatients = await response.json();
            // Optionally, update localStorage if you still want a cache for other purposes
            // localStorage.setItem('hospitalPatients', JSON.stringify(allPatients));
            return true; // Indicate success
        } catch (error) {
            console.error("Error fetching patients:", error);
            modalPatientListDiv.innerHTML = '<p>Error loading patients. Please try again.</p>';
            allPatients = []; // Ensure it's an empty array on error
            return false; // Indicate failure
        }
    }

    // 5. Modal Management
    async function openPatientSelectionModal() {
        // Ensure patients are loaded before populating
        if (allPatients.length === 0) { // Fetch only if not already loaded or on first open
            const success = await fetchAllPatients();
            if (!success) {
                // Error message is already handled by fetchAllPatients
                // but we need to ensure the modal is displayed to see it.
                if (patientSelectionModal) patientSelectionModal.style.display = 'block';
                return; // Don't proceed if fetch failed
            }
        }
        populatePatientListInModal(allPatients);
        modalPatientSearchInput.value = '';
        if (patientSelectionModal) patientSelectionModal.style.display = 'block';
    }

    function closePatientSelectionModal() {
        if (patientSelectionModal) patientSelectionModal.style.display = 'none';
    }

    if (openPatientSelectModalBtn) {
        openPatientSelectModalBtn.addEventListener('click', openPatientSelectionModal);
    }
    if (closePatientSelectModalBtn) {
        closePatientSelectModalBtn.addEventListener('click', closePatientSelectionModal);
    }
    // Close modal if clicking outside of it
    window.addEventListener('click', function (event) {
        if (event.target === patientSelectionModal) {
            closePatientSelectionModal();
        }
    });

    // 5. Populate and Filter Patient List in Modal
    function populatePatientListInModal(patientsToDisplay) {
        modalPatientListDiv.innerHTML = '';
        if (patientsToDisplay.length === 0) {
            modalPatientListDiv.innerHTML = '<p>No patients found.</p>';
            return;
        }
        const ul = document.createElement('ul');
        ul.className = 'modal-patient-list';
        patientsToDisplay.forEach(patient => {
            const li = document.createElement('li');
            li.textContent = `${patient.name} (ID: ${patient.id}, Contact: ${patient.contact_info || 'N/A'})`;
            li.dataset.patientId = patient.id; // Store patient ID
            li.dataset.patientName = patient.name;
            li.addEventListener('click', function () {
                displayAppointmentsForPatient(this.dataset.patientId, this.dataset.patientName);
                closePatientSelectionModal();
            });
            ul.appendChild(li);
        });
        modalPatientListDiv.appendChild(ul);
    }

    if (modalPatientSearchInput) {
        modalPatientSearchInput.addEventListener('keyup', function () {
            const searchTerm = this.value.toLowerCase().trim();
            const filteredPatients = allPatients.filter(patient =>
                patient.name.toLowerCase().includes(searchTerm) ||
                (patient.contact_info && patient.contact_info.toLowerCase().includes(searchTerm))
            );
            populatePatientListInModal(filteredPatients);
        });
    }

    // 6. Display Appointments for Selected Patient
    async function displayAppointmentsForPatient(patientId, patientName) {
        patientAppointmentsDisplayDiv.innerHTML = '<p>Loading appointments...</p>'; // Show loading message

        try {
            const response = await fetch(`../api/get_patient_history.php?patient_id=${patientId}`);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const appointmentsForPatient = await response.json();

            if (!Array.isArray(appointmentsForPatient)) {
                console.error("Data from get_patient_history.php is not an array:", appointmentsForPatient);
                patientAppointmentsDisplayDiv.innerHTML = `<p>Error: Could not load appointments for ${patientName}. Invalid data format received.</p>`;
                return;
            }

            if (appointmentsForPatient.length === 0) {
                patientAppointmentsDisplayDiv.innerHTML = `<p>No appointments found for ${patientName}.</p>`;
                // Add button to re-open modal even if no appointments
                const changePatientBtnHtml = '<br><button id="changePatientBtnModalOpen">Change Patient</button>';
                patientAppointmentsDisplayDiv.innerHTML += changePatientBtnHtml;
                const changePatientBtn = document.getElementById('changePatientBtnModalOpen');
                if (changePatientBtn) {
                    changePatientBtn.addEventListener('click', openPatientSelectionModal);
                }
                return;
            }

            // Sort: upcoming first, then past (most recent past first)
            appointmentsForPatient.sort((a, b) => {
                const dateTimeA = new Date(`${a.appointmentDate || a.appointment_date}T${a.appointmentTime || a.appointment_time || '00:00'}`);
                const dateTimeB = new Date(`${b.appointmentDate || b.appointment_date}T${b.appointmentTime || b.appointment_time || '00:00'}`);
                return dateTimeA - dateTimeB;
            });

            const now = new Date();
            const upcomingAppointments = appointmentsForPatient.filter(appt => new Date(`${appt.appointmentDate || appt.appointment_date}T${appt.appointmentTime || appt.appointment_time || '00:00'}`) >= now);
            const pastAppointments = appointmentsForPatient.filter(appt => new Date(`${appt.appointmentDate || appt.appointment_date}T${appt.appointmentTime || appt.appointment_time || '00:00'}`) < now).reverse();

            let html = `<h3>Appointments for ${patientName} (ID: ${patientId})</h3>`;
            html += '<button id="changePatientBtnModalOpen">Change Patient</button>';

            if (upcomingAppointments.length > 0) {
                html += '<h4>Upcoming Appointments:</h4><ul>';
                upcomingAppointments.forEach(appt => {
                    html += `<li>Date: ${appt.appointmentDate || appt.appointment_date}, Time: ${appt.appointmentTime || appt.appointment_time || 'N/A'}, With: ${appt.doctorName || appt.doctor_name}, Reason: ${appt.purpose || appt.reason || 'N/A'}</li>`;
                });
                html += '</ul>';
            } else {
                html += '<p>No upcoming appointments.</p>';
            }

            if (pastAppointments.length > 0) {
                html += '<h4>Past Appointments:</h4><ul>';
                pastAppointments.forEach(appt => {
                    html += `<li>Date: ${appt.appointmentDate || appt.appointment_date}, Time: ${appt.appointmentTime || appt.appointment_time || 'N/A'}, With: ${appt.doctorName || appt.doctor_name}, Reason: ${appt.purpose || appt.reason || 'N/A'}</li>`;
                });
                html += '</ul>';
            } else {
                html += '<p>No past appointments.</p>';
            }
            patientAppointmentsDisplayDiv.innerHTML = html;

            const changePatientBtn = document.getElementById('changePatientBtnModalOpen');
            if (changePatientBtn) {
                changePatientBtn.addEventListener('click', openPatientSelectionModal);
            }

        } catch (error) {
            console.error("Error fetching appointments:", error);
            patientAppointmentsDisplayDiv.innerHTML = `<p>Error loading appointments for ${patientName}. Please try again.</p>`;
        }
    }

    // 8. Initial Setup
    // Set initial message for appointment display
    if (patientAppointmentsDisplayDiv) {
        patientAppointmentsDisplayDiv.innerHTML = '<p>Click "Find/Change Patient" to select a patient and view their appointments.</p>';
    }
    // Automatically open the patient selection modal on page load
    openPatientSelectionModal();
});
