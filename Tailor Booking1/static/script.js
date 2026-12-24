// =====================================
// TAILORBOOKING - MAIN JAVASCRIPT
// =====================================

// Get saved information
function getData(key) {
    return JSON.parse(localStorage.getItem(key) || "[]");
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem("currentUser") || "null");
}

function showMessage(message) {
    alert(message);
}

// =====================================
// CUSTOMER REGISTRATION
// =====================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const phone = document.getElementById("phone").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (password !== confirmPassword) {
            showMessage("Passwords do not match!");
            return;
        }

        const users = getData("users");

        if (users.some(user => user.email === email)) {
            showMessage("This email is already registered!");
            return;
        }

        users.push({
            name,
            email,
            phone,
            password
        });

        saveData("users", users);

        showMessage("Registration successful! Please login.");

        window.location.href = "login.html";
    });
}

// =====================================
// CUSTOMER LOGIN
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        const users = getData("users");

        const user = users.find(item =>
            item.email === email && item.password === password
        );

        if (user) {
            localStorage.setItem("currentUser", JSON.stringify(user));

            showMessage("Login successful! Welcome " + user.name);

            window.location.href = "dashboard.html";
        } else {
            showMessage("Invalid email or password. Please register first.");
        }
    });
}

// =====================================
// CUSTOMER DASHBOARD
// =====================================

const customerName = document.getElementById("customerName");

if (customerName) {
    const user = getCurrentUser();

    if (!user) {
        window.location.href = "login.html";
    } else {
        customerName.textContent = user.name;
        const nameField = document.getElementById("bookingName");

        if (nameField) {
            nameField.value = user.name;
        }
    }

    const recentBookings = document.getElementById("recentBookings");

    if (recentBookings && user) {
        const bookings = getData("bookings").filter(
            booking => booking.email === user.email
        );

        if (bookings.length === 0) {
            recentBookings.textContent = "No bookings yet. Book your first appointment!";
        } else {
            recentBookings.innerHTML = bookings.slice(-3).reverse().map(booking => `
                <p class="booking-row">
                    <strong>${booking.service}</strong>
                    — ${booking.date}
                    — ${booking.status}
                </p>
            `).join("");
        }
    }
}

// =====================================
// APPOINTMENT BOOKING
// =====================================

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
    const user = getCurrentUser();

    if (user) {
        document.getElementById("bookingName").value = user.name;
    }

    const dateInput = document.getElementById("appointmentDate");

    if (dateInput) {
        const today = new Date();
        const localToday = new Date(
            today.getTime() - today.getTimezoneOffset() * 60000
        ).toISOString().split("T")[0];

        dateInput.min = localToday;
    const tailorSelect = document.getElementById("selectedTailor");

const tailors = JSON.parse(
    localStorage.getItem("tailorProfiles") || "[]"
);

const availableTailors = tailors.filter(
    tailor => tailor.availability === "Available"
);

availableTailors.forEach(tailor => {
    const option = document.createElement("option");

    option.value = tailor.id;
    option.textContent =
        tailor.name + " - " +
        tailor.specialization + " (₹" + tailor.price + " onwards)";

    tailorSelect.appendChild(option);
});    
    }

    bookingForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const currentUser = getCurrentUser();

        if (!currentUser) {
            showMessage("Please login before booking.");
            window.location.href = "login.html";
            return;
        }

        const bookings = getData("bookings");

        const date = document.getElementById("appointmentDate").value;
        const time = document.getElementById("appointmentTime").value;

        if (date < new Date().toLocaleDateString("en-CA")) {
            showMessage("Please choose a future date.");
            return;
        }

        const conflict = bookings.some(booking =>
            booking.date === date &&
            booking.time === time &&
            booking.status !== "Cancelled"
        );

        if (conflict) {
            showMessage("This appointment slot is already booked. Please select another time.");
            return;
        }

        const booking = {
            id: "TB" + Date.now(),
            name: document.getElementById("bookingName").value,
            email: currentUser.email,
            category: document.getElementById("category").value,
            service: document.getElementById("service").value,
            date: date,
            time: time,
            requirements: document.getElementById("requirements").value,
            status: "Pending"
        };

        bookings.push(booking);
        saveData("bookings", bookings);

        showMessage("Your appointment has been booked successfully!");

        window.location.href = "orders.html";
    });
}

// =====================================
// MEASUREMENT MANAGEMENT
// =====================================

const measurementForm = document.getElementById("measurementForm");

if (measurementForm) {
    measurementForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const user = getCurrentUser();

        if (!user) {
            showMessage("Please login first.");
            window.location.href = "login.html";
            return;
        }

        const measurements = getData("measurements");

        const measurement = {
            email: user.email,
            garment: document.getElementById("garment").value,
            shoulder: document.getElementById("shoulder").value,
            chest: document.getElementById("chest").value,
            waist: document.getElementById("waist").value,
            hip: document.getElementById("hip").value,
            sleeve: document.getElementById("sleeve").value,
            length: document.getElementById("length").value,
            notes: document.getElementById("measurementNotes").value,
            updatedAt: new Date().toLocaleDateString()
        };

        const updated = measurements.filter(item =>
            !(item.email === user.email && item.garment === measurement.garment)
        );

        updated.push(measurement);

        saveData("measurements", updated);

        showMessage("Measurements saved successfully!");
        measurementForm.reset();
    });
}

// =====================================
// CUSTOMER ORDER TRACKING
// =====================================

const ordersList = document.getElementById("ordersList");

if (ordersList) {
    const user = getCurrentUser();

    if (!user) {
        window.location.href = "login.html";
    } else {
        const bookings = getData("bookings").filter(
            booking => booking.email === user.email
        );

        if (bookings.length === 0) {
            ordersList.innerHTML = `
                <tr>
                    <td colspan="4">No orders available yet.</td>
                </tr>`;
        } else {
            ordersList.innerHTML = bookings.map(booking => `
                <tr>
                    <td>${booking.id}</td>
                    <td>${booking.service}</td>
                    <td>${booking.date}</td>
                    <td><span class="status">${booking.status}</span></td>
                </tr>
            `).join("");
        }
    }
}

// =====================================
// ADMIN DASHBOARD
// =====================================

const adminBookings = document.getElementById("adminBookings");

if (adminBookings) {
    displayAdminData();
}

function displayAdminData() {
    const bookings = getData("bookings");
    const users = getData("users");

    document.getElementById("totalBookings").textContent = bookings.length;

    document.getElementById("pendingOrders").textContent =
        bookings.filter(item => item.status === "Pending" ||
                                item.status === "In Progress").length;

    document.getElementById("totalCustomers").textContent = users.length;

    if (bookings.length === 0) {
        adminBookings.innerHTML = `
            <tr><td colspan="6">No appointments found.</td></tr>`;
        return;
    }

    adminBookings.innerHTML = bookings.map((booking, index) => `
        <tr>
            <td>${booking.id}</td>
            <td>${booking.name}</td>
            <td>${booking.service}</td>
            <td>${booking.date}</td>
            <td>${booking.status}</td>
            <td>
                <select class="status-select"
                    onchange="updateStatus(${index}, this.value)">
                    <option value="Pending" ${booking.status === "Pending" ? "selected" : ""}>Pending</option>
                    <option value="Confirmed" ${booking.status === "Confirmed" ? "selected" : ""}>Confirmed</option>
                    <option value="In Progress" ${booking.status === "In Progress" ? "selected" : ""}>In Progress</option>
                    <option value="Completed" ${booking.status === "Completed" ? "selected" : ""}>Completed</option>
                    <option value="Cancelled" ${booking.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
                </select>
            </td>
        </tr>
    `).join("");
}

// Update order status
function updateStatus(index, newStatus) {
    const bookings = getData("bookings");

    if (!bookings[index]) return;

    bookings[index].status = newStatus;

    saveData("bookings", bookings);

    displayAdminData();

    showMessage("Order status updated successfully!");
}

// =====================================
// LOGOUT
// =====================================

function logout() {
    localStorage.removeItem("currentUser");

    showMessage("You have logged out.");

    window.location.href = "index.html";
}

// =====================================
// END OF TAILORBOOKING
// =====================================