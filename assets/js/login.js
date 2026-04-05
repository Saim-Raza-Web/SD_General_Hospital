document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const errorMessageElement = document.getElementById('errorMessage');
    const roleRadios = document.querySelectorAll('input[name="role"]');
    const changePasswordBtn = document.getElementById('changePasswordBtn');
    const loginIdInput = document.getElementById('loginId');
    const loginIdLabel = document.querySelector('label[for="loginId"]');

    function toggleChangePasswordButtonAndLabel() {
        const selectedRole = document.querySelector('input[name="role"]:checked').value;
        if (selectedRole === 'doctor') {
            changePasswordBtn.style.display = 'block';
            if (loginIdLabel) loginIdLabel.textContent = 'Doctor Email:';
        } else { // Admin or other roles
            changePasswordBtn.style.display = 'none';
            if (loginIdLabel) loginIdLabel.textContent = 'Admin Email / ID:';
        }
    }

    // Initial check in case 'doctor' is pre-selected or on page load
    toggleChangePasswordButtonAndLabel();

    roleRadios.forEach(radio => {
        radio.addEventListener('change', toggleChangePasswordButtonAndLabel);
    });

    if (changePasswordBtn) {
        changePasswordBtn.addEventListener('click', function() {
            window.location.href = '../admin/set_doctor_password.php';
        });
    }

    // Check if already logged in and redirect if necessary
    if (sessionStorage.getItem('isLoggedIn') === 'true') {
        const loggedInRole = sessionStorage.getItem('loggedInRole');
        if (loggedInRole === 'doctor') {
            window.location.href = 'doctor_portal.html';
        } else { // Defaults to admin or general logged-in user
            window.location.href = 'index.html';
        }
        return;
    }

    loginForm.addEventListener('submit', function(event) {
        event.preventDefault();
        errorMessageElement.textContent = ''; // Clear previous error messages

        const selectedRole = document.querySelector('input[name="role"]:checked').value;
        // The input field name 'loginId' is still fine, as it's used for both email/doctorID.
        // We interpret it as email when role is doctor.
        const emailOrId = document.getElementById('loginId').value;
        const password = document.getElementById('password').value;

        const requestBody = {
            role: selectedRole,
            email: emailOrId, // Server will interpret this as email for doctor, or loginId for admin
            password: password
        };

        fetch('../admin/login.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestBody)
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                sessionStorage.setItem('isLoggedIn', 'true');
                sessionStorage.setItem('loggedInEmail', data.email); 
                sessionStorage.setItem('loggedInRole', data.role);
                if (data.role === 'doctor') {
                    sessionStorage.setItem('loggedInDoctorName', data.name); 
                    window.location.href = data.redirect || 'doctor_portal.html';
                } else if (data.role === 'admin') {
                    window.location.href = data.redirect || 'index.html';
                } else {
                    // Fallback or error if role is unrecognized from server
                    errorMessageElement.textContent = 'Login successful, but role is unclear. Contact support.';
                }
            } else {
                errorMessageElement.textContent = data.message || 'Invalid credentials.';
            }
        })
        .catch(error => {
            console.error('Login error:', error);
            errorMessageElement.textContent = 'An error occurred during login. Please try again.';
        });
    });
});
