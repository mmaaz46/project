const API = "http://localhost:3000";

/* TOAST NOTIFICATIONS */
function showToast(type, title, message) {
    const container = document.getElementById('toastContainer');
    if (!container) {
        console.warn('Toast container not found');
        alert(`${title}: ${message}`);
        return;
    }

    const toastId = 'toast-' + Date.now();
    const icons = {
        success: '✓',
        error: '✕',
        warning: '⚠',
        info: 'ℹ'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.id = toastId;
    toast.innerHTML = `
        <span class="toast-icon">${icons[type]}</span>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close" onclick="removeToast('${toastId}')">&times;</button>
    `;

    container.appendChild(toast);

    setTimeout(() => removeToast(toastId), 5000);
}

function removeToast(toastId) {
    const toast = document.getElementById(toastId);
    if (toast) {
        toast.classList.add('removing');
        setTimeout(() => toast.remove(), 400);
    }
}

// Make functions globally available for inline onclick handlers
window.showToast = showToast;
window.removeToast = removeToast;

/* SIGN UP */
async function signup() {
    const first_name = document.getElementById("first_name").value.trim();
    const last_name = document.getElementById("last_name").value.trim();
    const number = document.getElementById("number").value.trim();
    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!first_name || !last_name || !number || !username || !email || !password) {
        showToast('warning', 'Validation', 'Please fill all fields');
        return;
    }

    if (!email.includes('@')) {
        showToast('warning', 'Validation', 'Please enter a valid email');
        return;
    }

    if (password.length < 6) {
        showToast('warning', 'Validation', 'Password must be at least 6 characters');
        return;
    }

    try {
        const res = await fetch(API + "/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, email, password, first_name, last_name, number })
        });

        if (res.ok) {
            showToast('success', 'Success', 'Account created! Redirecting to login...');
            setTimeout(() => window.location.href = "signin.html", 2000);
        } else {
            const data = await res.json();
            showToast('error', 'Error', data.error || 'Registration failed');
        }
    } catch (err) {
        console.error(err);
        showToast('error', 'Connection Error', 'Cannot connect to backend. Is the server running?');
    }
}

/* SIGN IN */
async function signin() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !password) {
        showToast('warning', 'Validation', 'Please fill all fields');
        return;
    }

    try {
        const res = await fetch(API + "/signin", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (data.success) {
            showToast('success', 'Success', 'Logging in...');
            setTimeout(() => window.location.href = "dashboard.html", 1500);
        } else {
            showToast('error', 'Login Failed', 'Invalid username or password');
        }
    } catch (err) {
        console.error(err);
        showToast('error', 'Connection Error', 'Cannot connect to backend. Is the server running?');
    }
}

/* DASHBOARD: Load Users */
async function loadUsers() {
    try {
        const res = await fetch(API + "/users");
        const users = await res.json();

        const tableBody = document.getElementById("userTableBody");
        
        if (users.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-state">
                        <p>📭 No users found in the system</p>
                    </td>
                </tr>
            `;
            return;
        }
        tableBody.innerHTML = users.map(user => `
            <tr>
                <td><strong>${escapeHtml(user.username)}</strong></td>
                <td>${escapeHtml(user.first_name || '')}</td>
                <td>${escapeHtml(user.last_name || '')}</td>
                <td>${escapeHtml(user.number || '')}</td>
                <td>${escapeHtml(user.email)}</td>
                <td>
                    <div class="action-buttons">
                        <button type="button" class="edit-btn" onclick="openEditModal(${user.id}, '${escapeHtml(user.username)}', '${escapeHtml(user.first_name || '')}', '${escapeHtml(user.last_name || '')}', '${escapeHtml(user.number || '')}', '${escapeHtml(user.email)}')">✏️ Edit</button>
                        <button type="button" class="delete-btn" onclick="deleteUser(${user.id})">🗑️ Delete</button>
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error(err);
        document.getElementById("userTableBody").innerHTML = `
            <tr>
                <td colspan="3" class="empty-state">
                    <p>❌ Error loading users</p>
                </td>
            </tr>
        `;
        showToast('error', 'Error', 'Failed to load users');
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/* DELETE USER */
async function deleteUser(id) {
    if (!confirm('⚠️ Are you sure you want to delete this user? This action cannot be undone.')) {
        return;
    }

    try {
        const res = await fetch(API + "/users/" + id, { method: "DELETE" });
        
        if (res.ok) {
            showToast('success', 'Deleted', 'User has been deleted successfully');
            loadUsers();
        } else {
            const data = await res.json();
            showToast('error', 'Error', data.error || 'Failed to delete user');
        }
    } catch (err) {
        console.error(err);
        showToast('error', 'Error', 'Cannot delete user');
    }
}

// Make functions globally available for inline onclick handlers
window.deleteUser = deleteUser;
window.loadUsers = loadUsers;
