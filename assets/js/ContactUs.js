// Contact Us System JavaScript
document.addEventListener('DOMContentLoaded', function () {
    // Check if user is logged in
    if (sessionStorage.getItem('isLoggedIn') !== 'true') {
        console.warn("User not logged in. ContactUs.js execution halted.");
        return;
    }

    // Elements
    const contactForm = document.getElementById('contactForm');
    const messagesTableBody = document.querySelector('#messagesTable tbody');

    // Load messages on page load
    loadMessages();

    // Load contact messages
    function loadMessages() {
        fetch('../api/manage_contact.php', {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        })
            .then(response => response.json())
            .then(data => {
                if (data.success && Array.isArray(data.data)) {
                    displayMessages(data.data);
                }
            })
            .catch(error => console.error('Error loading messages:', error));
    }

    function displayMessages(messages) {
        messagesTableBody.innerHTML = '';

        if (messages.length === 0) {
            messagesTableBody.innerHTML = '<tr><td colspan="8" style="text-align: center;">No messages found</td></tr>';
            return;
        }

        messages.forEach(message => {
            const row = document.createElement('tr');

            // Truncate long messages for display
            const truncatedMessage = message.message.length > 100
                ? message.message.substring(0, 100) + '...'
                : message.message;

            row.innerHTML = `
                <td>${message.id}</td>
                <td>${message.name}</td>
                <td>${message.email}</td>
                <td>${message.phone || 'N/A'}</td>
                <td><span class="subject-badge subject-${message.subject.toLowerCase().replace(' ', '-')}">${message.subject}</span></td>
                <td title="${message.message}">${truncatedMessage}</td>
                <td>${formatDate(message.created_at)}</td>
                <td>
                    <button class="btn btn-sm btn-view" onclick="viewMessage(${message.id})">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-delete" onclick="deleteMessage(${message.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            messagesTableBody.appendChild(row);
        });
    }

    // Form submission
    contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const formData = new FormData(contactForm);

        // Validate required fields
        if (!formData.get('name') || !formData.get('email') || !formData.get('message')) {
            showAlert('Please fill in all required fields', 'danger');
            return;
        }

        // Validate email
        const email = formData.get('email');
        if (!validateEmail(email)) {
            showAlert('Please enter a valid email address', 'danger');
            return;
        }

        // Submit contact message
        fetch('../api/manage_contact.php', {
            method: 'POST',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showAlert('Message sent successfully!', 'success');
                    contactForm.reset();
                    loadMessages();
                } else {
                    showAlert(data.message || 'Failed to send message', 'danger');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showAlert('An error occurred while sending the message', 'danger');
            });
    });

    // View full message
    window.viewMessage = function (id) {
        fetch('../api/manage_contact.php', {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        })
            .then(response => response.json())
            .then(data => {
                if (data.success && Array.isArray(data.data)) {
                    const message = data.data.find(m => m.id == id);
                    if (message) {
                        alert(`Full Message:\n\nFrom: ${message.name}\nEmail: ${message.email}\nPhone: ${message.phone || 'N/A'}\nSubject: ${message.subject}\n\nMessage:\n${message.message}\n\nDate: ${formatDate(message.created_at)}`);
                    }
                }
            })
            .catch(error => console.error('Error loading message:', error));
    };

    // Delete message
    window.deleteMessage = function (id) {
        if (confirm('Are you sure you want to delete this message?')) {
            fetch(`../api/manage_contact.php?id=${id}`, {
                method: 'DELETE'
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        showAlert('Message deleted successfully!', 'success');
                        loadMessages();
                    } else {
                        showAlert(data.message || 'Failed to delete message', 'danger');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    showAlert('An error occurred while deleting the message', 'danger');
                });
        }
    };

    // Utility functions
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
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
