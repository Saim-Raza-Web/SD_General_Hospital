// Inventory System JavaScript
document.addEventListener('DOMContentLoaded', function () {
    // Check if user is logged in
    if (sessionStorage.getItem('isLoggedIn') !== 'true') {
        console.warn("User not logged in. Inventory.js execution halted.");
        return;
    }

    // Elements
    const inventoryForm = document.getElementById('inventoryForm');
    const inventoryTableBody = document.querySelector('#inventoryTable tbody');

    // Load inventory records on page load
    loadInventoryRecords();

    // Load inventory records
    function loadInventoryRecords() {
        fetch('../api/manage_inventory.php', {
            method: 'GET',
            headers: {
                'Accept': 'application/json'
            }
        })
            .then(response => response.json())
            .then(data => {
                if (data.success && Array.isArray(data.data)) {
                    displayInventoryRecords(data.data);
                }
            })
            .catch(error => console.error('Error loading inventory records:', error));
    }

    function displayInventoryRecords(records) {
        inventoryTableBody.innerHTML = '';

        if (records.length === 0) {
            inventoryTableBody.innerHTML = '<tr><td colspan="10" style="text-align: center;">No inventory records found</td></tr>';
            return;
        }

        records.forEach(record => {
            const row = document.createElement('tr');

            // Check if quantity is below reorder level
            const isLowStock = record.quantity <= record.reorder_level;
            const stockClass = isLowStock ? 'low-stock' : '';

            // Check if item is expired or expiring soon
            const isExpired = record.expiry_date && new Date(record.expiry_date) < new Date();
            const expiryClass = isExpired ? 'expired' : '';

            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.item_name}</td>
                <td><span class="category-badge category-${record.category.toLowerCase().replace(' ', '-')}">${record.category}</span></td>
                <td>${record.description || 'N/A'}</td>
                <td class="${stockClass}">${record.quantity}</td>
                <td>Rs ${parseFloat(record.unit_price || 0).toFixed(2)}</td>
                <td>${record.supplier || 'N/A'}</td>
                <td>${record.reorder_level || 10}</td>
                <td class="${expiryClass}">${record.expiry_date ? formatDate(record.expiry_date) : 'N/A'}</td>
                <td>
                    <button class="btn btn-sm btn-edit" onclick="editInventory(${record.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-delete" onclick="deleteInventory(${record.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            `;
            inventoryTableBody.appendChild(row);
        });
    }

    // Form submission
    inventoryForm.addEventListener('submit', function (e) {
        e.preventDefault();

        const formData = new FormData(inventoryForm);

        // Validate required fields
        if (!formData.get('item_name') || !formData.get('quantity')) {
            showAlert('Please fill in all required fields', 'danger');
            return;
        }

        // Submit inventory item
        fetch('../api/manage_inventory.php', {
            method: 'POST',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showAlert('Inventory item added successfully!', 'success');
                    inventoryForm.reset();
                    loadInventoryRecords();
                } else {
                    showAlert(data.message || 'Failed to add inventory item', 'danger');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showAlert('An error occurred while adding the inventory item', 'danger');
            });
    });

    // Edit inventory item
    window.editInventory = function (id) {
        const newQuantity = prompt('Enter new quantity:');
        const newPrice = prompt('Enter new unit price (leave empty to keep current):');

        if (newQuantity !== null) {
            updateInventoryItem(id, newQuantity, newPrice);
        }
    };

    function updateInventoryItem(id, quantity, unitPrice) {
        const formData = new FormData();
        formData.append('id', id);
        formData.append('quantity', quantity);
        formData.append('unit_price', unitPrice || 0);

        fetch('../api/manage_inventory.php', {
            method: 'PUT',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showAlert('Inventory item updated successfully!', 'success');
                    loadInventoryRecords();
                } else {
                    showAlert(data.message || 'Failed to update inventory item', 'danger');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showAlert('An error occurred while updating the inventory item', 'danger');
            });
    }

    // Delete inventory item
    window.deleteInventory = function (id) {
        if (confirm('Are you sure you want to delete this inventory item?')) {
            fetch(`../api/manage_inventory.php?id=${id}`, {
                method: 'DELETE'
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        showAlert('Inventory item deleted successfully!', 'success');
                        loadInventoryRecords();
                    } else {
                        showAlert(data.message || 'Failed to delete inventory item', 'danger');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    showAlert('An error occurred while deleting the inventory item', 'danger');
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