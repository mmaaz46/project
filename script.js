const API = "http://localhost:3000";

/* SIGN UP */
async function signup() {
    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !email || !password) {
        alert("Please fill all fields");
        return;
    }

    try {
        const res = await fetch(API + "/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, email, password })
        });

        if (res.ok) {
            alert("User Registered Successfully");
            window.location.href = "signin.html";
        } else {
            const data = await res.json();
            alert("Error: " + data.error);
        }
    } catch (err) {
        console.error(err);
        alert("Cannot connect to backend. Is the server running?");
    }
}

/* SIGN IN */
async function signin() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !password) {
        alert("Please fill all fields");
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
            window.location.href = "dashboard.html";
        } else {
            alert("Invalid username or password");
        }
    } catch (err) {
        console.error(err);
        alert("Cannot connect to backend. Is the server running?");
    }
}

/* DASHBOARD: Load Users */
async function loadUsers() {
    try {
        const res = await fetch(API + "/users");
        const users = await res.json();

        const table = document.getElementById("userTable");
        table.innerHTML = `
            <tr>
                <th>Username</th>
                <th>Email</th>
                <th>Action</th>
            </tr>
        `;

        users.forEach(user => {
            table.innerHTML += `
                <tr>
                    <td>${user.username}</td>
                    <td>${user.email}</td>
                    <td>
                        <button type="button" onclick="deleteUser(${user.id})">Delete</button>
                    </td>
                </tr>
            `;
        });
    } catch (err) {
        console.error(err);
    }
}

/* DELETE USER */
async function deleteUser(id) {
    try {
        await fetch(API + "/users/" + id, { method: "DELETE" });
        loadUsers();
    } catch (err) {
        console.error(err);
    }
}
