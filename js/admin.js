// Bloom & Blossom Admin Dashboard JavaScript Core
document.addEventListener('DOMContentLoaded', () => {
    // 1. Session and Security Verification Check
    let currentAdmin = null;

    function verifySession() {
        fetch('api/session.php')
            .then(res => res.json())
            .then(data => {
                if (data.logged_in && data.user.role === 'admin') {
                    currentAdmin = data.user;
                    document.getElementById('admin-user-name').textContent = currentAdmin.fullName;
                    
                    // Hide verification loader overlay
                    const overlay = document.getElementById('security-overlay');
                    if (overlay) {
                        overlay.classList.add('hidden');
                    }
                    
                    // Initialize Dashboard Data
                    initDashboard();
                } else {
                    // Unauthorized redirection
                    alert("Access denied. Please log in with an administrator account.");
                    window.location.href = 'login.html';
                }
            })
            .catch(err => {
                console.error("Session verification failed:", err);
                alert("Security handshake failed. Redirecting to login.");
                window.location.href = 'login.html';
            });
    }

    verifySession();

    // 2. Tab Navigation System
    const menuItems = document.querySelectorAll('.menu-item');
    const tabContents = document.querySelectorAll('.tab-content');

    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const tabId = item.getAttribute('data-tab');
            
            // Toggle active menu item
            menuItems.forEach(mi => mi.classList.remove('active'));
            item.classList.add('active');

            // Switch content sections
            tabContents.forEach(content => {
                content.classList.remove('active');
                if (content.id === `tab-${tabId}`) {
                    content.classList.add('active');
                }
            });

            // Re-fetch tab content specific details if needed
            if (tabId === 'dashboard') {
                loadStats();
                loadRecentActivity();
            } else if (tabId === 'products') {
                loadProductsList();
            } else if (tabId === 'orders') {
                loadOrdersList();
            } else if (tabId === 'messages') {
                loadMessagesList();
            }
        });
    });

    // Helper links to switch tabs from dashboard
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('link-to-orders')) {
            document.querySelector('.menu-item[data-tab="orders"]').click();
        } else if (e.target.classList.contains('link-to-products')) {
            document.querySelector('.menu-item[data-tab="products"]').click();
        }
    });

    // 3. Stats and Overview Loading
    function initDashboard() {
        loadStats();
        loadRecentActivity();
    }

    function loadStats() {
        fetch('api/admin_stats.php')
            .then(res => res.json())
            .then(res => {
                if (res.status === 'success') {
                    const data = res.data;
                    document.getElementById('stat-revenue').textContent = `Rs. ${parseFloat(data.revenue).toLocaleString()}`;
                    document.getElementById('stat-orders').textContent = data.total_orders;
                    document.getElementById('stat-products').textContent = data.total_products;
                    document.getElementById('stat-messages').textContent = data.total_messages;
                }
            })
            .catch(err => console.error("Error fetching stats:", err));
    }

    function loadRecentActivity() {
        // Load recent orders
        fetch('api/admin_orders.php')
            .then(res => res.json())
            .then(res => {
                if (res.status === 'success') {
                    const orders = res.data.slice(0, 5); // limit to 5
                    const listElement = document.getElementById('recent-orders-list');
                    listElement.innerHTML = '';

                    if (orders.length === 0) {
                        listElement.innerHTML = `<tr><td colspan="4" class="text-center">No orders placed yet.</td></tr>`;
                        return;
                    }

                    orders.forEach(order => {
                        listElement.innerHTML += `
                            <tr>
                                <td>#${order.id}</td>
                                <td>${order.customer_name}</td>
                                <td>Rs. ${parseFloat(order.total_amount).toLocaleString()}</td>
                                <td><span class="status-badge ${order.status}">${order.status}</span></td>
                            </tr>
                        `;
                    });
                }
            })
            .catch(err => console.error(err));

        // Load stock levels
        fetch('api/admin_products.php')
            .then(res => res.json())
            .then(res => {
                if (res.status === 'success') {
                    const products = res.data;
                    const listElement = document.getElementById('stock-alerts-list');
                    listElement.innerHTML = '';

                    // Sort by lowest stock first
                    products.sort((a, b) => a.stock_quantity - b.stock_quantity);
                    const stockItems = products.slice(0, 5); // limit to 5

                    stockItems.forEach(prod => {
                        let stockClass = 'in-stock';
                        let stockText = `${prod.stock_quantity} left`;

                        if (prod.stock_quantity === 0) {
                            stockClass = 'out-of-stock';
                            stockText = 'Out of Stock';
                        } else if (prod.stock_quantity < 20) {
                            stockClass = 'low-stock';
                            stockText = `Low Stock (${prod.stock_quantity})`;
                        }

                        listElement.innerHTML += `
                            <tr>
                                <td>${prod.name}</td>
                                <td>${prod.category}</td>
                                <td><span class="stock-pill ${stockClass}">${stockText}</span></td>
                            </tr>
                        `;
                    });
                }
            })
            .catch(err => console.error(err));
    }

    // 4. Product Management Operations
    const addModal = document.getElementById('add-product-modal');
    const editModal = document.getElementById('edit-product-modal');
    const addBtn = document.getElementById('btn-add-product-modal');
    const closeAddBtn = document.getElementById('btn-close-add-modal');
    const closeEditBtn = document.getElementById('btn-close-edit-modal');

    // Modals visibility toggles
    addBtn.addEventListener('click', () => addModal.classList.add('open'));
    closeAddBtn.addEventListener('click', () => addModal.classList.remove('open'));
    closeEditBtn.addEventListener('click', () => editModal.classList.remove('open'));

    // Fetch and list products
    window.loadProductsList = function() {
        fetch('api/admin_products.php')
            .then(res => res.json())
            .then(res => {
                if (res.status === 'success') {
                    const products = res.data;
                    const listElement = document.getElementById('admin-products-list');
                    listElement.innerHTML = '';

                    if (products.length === 0) {
                        listElement.innerHTML = `<tr><td colspan="7" class="text-center">No products found in the database catalog.</td></tr>`;
                        return;
                    }

                    products.forEach(prod => {
                        listElement.innerHTML += `
                            <tr data-id="${prod.id}">
                                <td><img src="${prod.image_url}" class="table-thumbnail" alt="${prod.name}"></td>
                                <td><strong>${prod.name}</strong></td>
                                <td><span style="text-transform: capitalize;">${prod.category}</span></td>
                                <td>Rs. ${parseFloat(prod.price).toLocaleString()}</td>
                                <td>${prod.stock_quantity}</td>
                                <td>${prod.is_featured ? 'Yes' : 'No'}</td>
                                <td>
                                    <div class="btn-action-group">
                                        <button class="btn-table-edit" onclick="openEditProduct(${prod.id}, '${escapeHtml(prod.name)}', '${prod.category}', ${prod.price}, ${prod.stock_quantity}, ${prod.is_featured}, '${prod.image_url}', '${escapeHtml(prod.description || '')}')">Edit</button>
                                        <button class="btn-table-delete" onclick="deleteProduct(${prod.id})">Delete</button>
                                    </div>
                                </td>
                            </tr>
                        `;
                    });
                }
            })
            .catch(err => console.error(err));
    };

    // Submits Add Product
    document.getElementById('add-product-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const payload = {
            action: 'create',
            name: document.getElementById('add-name').value.trim(),
            category: document.getElementById('add-category').value,
            price: parseFloat(document.getElementById('add-price').value),
            stock_quantity: parseInt(document.getElementById('add-stock').value),
            image_url: document.getElementById('add-image').value,
            description: document.getElementById('add-description').value.trim(),
            is_featured: document.getElementById('add-featured').checked ? 1 : 0
        };

        fetch('api/admin_products.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(res => {
            if (res.status === 'success') {
                if (typeof showToast === 'function') showToast(res.message);
                else alert(res.message);
                
                // Reset and close
                document.getElementById('add-product-form').reset();
                addModal.classList.remove('open');
                loadProductsList();
            } else {
                alert(res.message);
            }
        })
        .catch(err => console.error(err));
    });

    // Populate and open Edit modal
    window.openEditProduct = function(id, name, category, price, stock, featured, image, description) {
        document.getElementById('edit-id').value = id;
        document.getElementById('edit-name').value = name;
        document.getElementById('edit-category').value = category;
        document.getElementById('edit-price').value = price;
        document.getElementById('edit-stock').value = stock;
        document.getElementById('edit-image').value = ''; // keep existing by default or allow selector changes
        document.getElementById('edit-description').value = description;
        document.getElementById('edit-featured').checked = !!featured;

        editModal.classList.add('open');
    };

    // Submits Edit Product
    document.getElementById('edit-product-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const payload = {
            action: 'update',
            id: parseInt(document.getElementById('edit-id').value),
            name: document.getElementById('edit-name').value.trim(),
            category: document.getElementById('edit-category').value,
            price: parseFloat(document.getElementById('edit-price').value),
            stock_quantity: parseInt(document.getElementById('edit-stock').value),
            image_url: document.getElementById('edit-image').value, // if blank, backend ignores changing image
            description: document.getElementById('edit-description').value.trim(),
            is_featured: document.getElementById('edit-featured').checked ? 1 : 0
        };

        fetch('api/admin_products.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(res => {
            if (res.status === 'success') {
                if (typeof showToast === 'function') showToast(res.message);
                else alert(res.message);

                editModal.classList.remove('open');
                loadProductsList();
            } else {
                alert(res.message);
            }
        })
        .catch(err => console.error(err));
    });

    // Submits Delete Product
    window.deleteProduct = function(id) {
        if (confirm("Are you sure you want to delete this product bouquet? This action cannot be undone.")) {
            fetch('api/admin_products.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete', id: id })
            })
            .then(res => res.json())
            .then(res => {
                if (res.status === 'success') {
                    if (typeof showToast === 'function') showToast(res.message);
                    else alert(res.message);
                    loadProductsList();
                } else {
                    alert(res.message);
                }
            })
            .catch(err => console.error(err));
        }
    };

    // 5. Orders queue loading & status modification
    window.loadOrdersList = function() {
        fetch('api/admin_orders.php')
            .then(res => res.json())
            .then(res => {
                if (res.status === 'success') {
                    const orders = res.data;
                    const listElement = document.getElementById('admin-orders-list');
                    listElement.innerHTML = '';

                    if (orders.length === 0) {
                        listElement.innerHTML = `<tr><td colspan="7" class="text-center">No orders have been recorded.</td></tr>`;
                        return;
                    }

                    orders.forEach(order => {
                        // Format Date
                        const dateFormatted = new Date(order.created_at).toLocaleDateString(undefined, {
                            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        });

                        // Render items listing
                        let itemsHtml = '<ul style="list-style: none; padding: 0;">';
                        order.items.forEach(item => {
                            itemsHtml += `<li style="font-size: 0.85rem; margin-bottom: 0.25rem;">&bull; ${item.product_name} <strong>x${item.quantity}</strong></li>`;
                        });
                        itemsHtml += '</ul>';

                        // Render status selector
                        const statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
                        let selectorHtml = `<select class="status-selector" onchange="updateOrderStatus(${order.id}, this.value)">`;
                        statuses.forEach(st => {
                            const selectedAttr = (st === order.status) ? 'selected' : '';
                            selectorHtml += `<option value="${st}" ${selectedAttr}>${st.toUpperCase()}</option>`;
                        });
                        selectorHtml += `</select>`;

                        listElement.innerHTML += `
                            <tr>
                                <td><strong>#${order.id}</strong></td>
                                <td>${dateFormatted}</td>
                                <td>
                                    <div style="font-weight: 600;">${order.customer_name}</div>
                                    <div style="font-size: 0.8rem; color: var(--color-admin-text-muted);">${order.customer_email}</div>
                                    <div style="font-size: 0.8rem; color: var(--color-admin-text-muted);">${order.customer_phone}</div>
                                </td>
                                <td>${itemsHtml}</td>
                                <td style="font-size: 0.85rem;">
                                    Subtotal: Rs. ${parseFloat(order.subtotal).toLocaleString()}<br>
                                    Delivery: Rs. ${parseFloat(order.delivery_fee).toLocaleString()}<br>
                                    Discount: Rs. ${parseFloat(order.discount).toLocaleString()}
                                </td>
                                <td><strong style="color: var(--color-admin-primary);">Rs. ${parseFloat(order.total_amount).toLocaleString()}</strong></td>
                                <td>
                                    <div style="margin-bottom: 0.5rem;"><span class="status-badge ${order.status}">${order.status}</span></div>
                                    ${selectorHtml}
                                </td>
                            </tr>
                        `;
                    });
                }
            })
            .catch(err => console.error(err));
    };

    // Submits Order Status update
    window.updateOrderStatus = function(orderId, newStatus) {
        fetch('api/admin_orders.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'update_status', id: orderId, status: newStatus })
        })
        .then(res => res.json())
        .then(res => {
            if (res.status === 'success') {
                if (typeof showToast === 'function') showToast(`Order #${orderId} status changed to ${newStatus.toUpperCase()}.`);
                loadOrdersList();
            } else {
                alert(res.message);
            }
        })
        .catch(err => console.error(err));
    };

    // 6. Messages Inbox loading
    window.loadMessagesList = function() {
        fetch('api/admin_messages.php')
            .then(res => res.json())
            .then(res => {
                if (res.status === 'success') {
                    const messages = res.data;
                    const listElement = document.getElementById('admin-messages-list');
                    listElement.innerHTML = '';

                    if (messages.length === 0) {
                        listElement.innerHTML = `<div class="panel-card text-center" style="color: var(--color-admin-text-muted); padding: 3rem;">No customer messages received yet.</div>`;
                        return;
                    }

                    messages.forEach(msg => {
                        const dateFormatted = new Date(msg.created_at).toLocaleDateString(undefined, {
                            year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
                        });

                        listElement.innerHTML += `
                            <div class="message-card">
                                <div class="message-meta">
                                    <div>
                                        <span class="sender-name">${escapeHtml(msg.full_name)}</span>
                                        <span class="sender-email">&lt;${escapeHtml(msg.email)}&gt;</span>
                                    </div>
                                    <div>
                                        <span class="message-type" style="text-transform: capitalize;">Topic: ${escapeHtml(msg.inquiry_type)}</span>
                                        <span style="color: rgba(0,0,0,0.1); margin: 0 0.5rem;">|</span>
                                        <span class="message-date">${dateFormatted}</span>
                                    </div>
                                </div>
                                <div class="message-text">
                                    ${escapeHtml(msg.message).replace(/\n/g, '<br>')}
                                </div>
                            </div>
                        `;
                    });
                }
            })
            .catch(err => console.error(err));
    };

    // 7. Logout operation
    document.getElementById('btn-admin-logout').addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm("Are you sure you want to log out of the admin panel?")) {
            fetch('api/logout.php')
                .then(res => res.json())
                .then(data => {
                    alert("Admin logged out successfully.");
                    window.location.href = 'login.html';
                })
                .catch(err => {
                    console.error("Logout failed:", err);
                    window.location.href = 'login.html';
                });
        }
    });

    // Helper functions
    function escapeHtml(str) {
        if (!str) return '';
        return str
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
});
