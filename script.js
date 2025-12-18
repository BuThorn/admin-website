/* =======================
   AUTH / LOGIN
======================= */

const ADMIN_USER = "admin";
const ADMIN_PASS = "1234";

function login() {
    const username = document.getElementById("username")?.value;
    const password = document.getElementById("password")?.value;
    const error = document.getElementById("error");

    const user = users.find(u => u.username === username && u.password === password && (u.status === "Active" || !u.status) && (u.role === "Admin" || u.role === "Manager"));
    if (user) {
        localStorage.setItem("loggedIn", "true");
        localStorage.setItem("currentUser", JSON.stringify(user));
        window.location.href = "index.html";
    } else if (error) {
        error.innerText = "Invalid username or password!";
    }
}

/* ================= LOGIN ================= */

function checkLogin() {
    if (localStorage.getItem("loggedIn") !== "true") {
        window.location.href = "login.html";
    }
}

function requireAdmin() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    if (user.role !== 'Admin' && user.role !== 'Manager') {
        alert('Access denied: admin or manager only');
        window.location.href = 'index.html';
    }
}

function logout() {
    localStorage.removeItem("loggedIn");
    window.location.href = "login.html";
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', document.body.classList.contains('dark-mode'));
    const darkBtn = document.querySelector('.header-actions button[title="Toggle Dark Mode"]');
    if (darkBtn) {
        darkBtn.innerHTML = document.body.classList.contains('dark-mode') ? '☀️ Light Mode' : '🌙 Dark Mode';
    }
}

// Load dark mode on page load
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark-mode');
}
const darkBtn = document.querySelector('.header-actions button[title="Toggle Dark Mode"]');
if (darkBtn) {
    darkBtn.innerHTML = document.body.classList.contains('dark-mode') ? '☀️ Light Mode' : '🌙 Dark Mode';
}

/* ================= USER ================= */

function getCurrentUser() {
    return JSON.parse(localStorage.getItem("currentUser"));
}

function applyDashboardRolePermission() {
    const user = getCurrentUser();
    if (!user) return;

    document.getElementById("userRole").innerText = user.role;

    if (user.role === "Editor") {
        document.querySelectorAll(".manager-only").forEach(el => {
            el.style.display = "none";
        });
        const promoSection = document.getElementById("promoSection");
        if (promoSection) promoSection.style.display = "none";
        // Hide users link
        const usersLink = document.querySelector('a[href="users.html"]');
        if (usersLink) usersLink.style.display = "none";
    } else if (user.role === "Staff") {
        // Assuming Staff is old, but keep for compatibility
        document.querySelectorAll(".manager-only").forEach(el => {
            el.style.display = "none";
        });
        const promoSection = document.getElementById("promoSection");
        if (promoSection) promoSection.style.display = "none";
        const usersLink = document.querySelector('a[href="users.html"]');
        if (usersLink) usersLink.style.display = "none";
    }
}



/* ================= FILTER ================= */

let filteredReports = [];

function applyQuickFilter() {
    const reports = JSON.parse(localStorage.getItem("reports")) || [];
    const today = new Date();

    const type = document.getElementById("quickFilter").value;

    filteredReports = reports.filter(r => {
        const d = new Date(r.date);

        if (type === "today") {
            return d.toDateString() === today.toDateString();
        }
        if (type === "week") {
            const weekAgo = new Date();
            weekAgo.setDate(today.getDate() - 7);
            return d >= weekAgo;
        }
        if (type === "month") {
            return d.getMonth() === today.getMonth() &&
                   d.getFullYear() === today.getFullYear();
        }
        return true;
    });

    loadDashboardCards(filteredReports);
}

function applyCustomFilter() {
    const reports = JSON.parse(localStorage.getItem("reports")) || [];
    const start = new Date(document.getElementById("startDate").value);
    const end = new Date(document.getElementById("endDate").value);

    filteredReports = reports.filter(r => {
        const d = new Date(r.date);
        return d >= start && d <= end;
    });

    loadDashboardCards(filteredReports);
}






/* ================= DASHBOARD ================= */

function loadDashboardCards(data = null) {

    const reportsData = data || JSON.parse(localStorage.getItem("reports")) || [];
    const usersData = JSON.parse(localStorage.getItem("users")) || [];
    const promotionsData = JSON.parse(localStorage.getItem("promotions")) || [];

    let totalCost = 0;
    let totalRevenue = 0;
    let totalProfit = 0;

    reportsData.forEach(r => {
        const cost = Number(r.cost || 0);
        const revenue = Number(r.revenue || 0);
        totalCost += cost;
        totalRevenue += revenue;
        totalProfit += (revenue - cost);
    });

    const today = new Date().toISOString().split("T")[0];

    const todayReports = reportsData.filter(r => r.date === today);
    const activePromos = promotionsData.filter(p => p.status === "Active");

    const cardUsersEl = document.getElementById("cardUsers");
    if (cardUsersEl) cardUsersEl.innerText = usersData.length;

    const cardReportsEl = document.getElementById("cardReports");
    if (cardReportsEl) cardReportsEl.innerText = reportsData.length;

    const cardRevenueEl = document.getElementById("cardRevenue");
    if (cardRevenueEl) cardRevenueEl.innerText = "$" + totalRevenue;

    const cardCostEl = document.getElementById("cardCost");
    if (cardCostEl) cardCostEl.innerText = "$" + totalCost;

    const cardProfitEl = document.getElementById("cardProfit");
    if (cardProfitEl) cardProfitEl.innerText = "$" + totalProfit;

    const cardPromotionsEl = document.getElementById("cardPromotions");
    if (cardPromotionsEl) cardPromotionsEl.innerText = activePromos.length;

    const cardTodayEl = document.getElementById("cardToday");
    if (cardTodayEl) cardTodayEl.innerText = todayReports.length;

    applyDashboardRolePermission();
}





/* Sidebar active menu */
const menus = document.querySelectorAll(".menu");
const currentPage = location.pathname.split("/").pop();

menus.forEach(menu => {
    const link = menu.getAttribute("href");

    if (link === currentPage) {
        menu.classList.add("active");
    } else {
        menu.classList.remove("active");
    }
});





/* =======================
   USER MANAGEMENT
======================= */

let users = JSON.parse(localStorage.getItem("users")) || [
    { username: "admin", password: "1234", role: "Admin", status: "Active", permissions: ["view", "edit", "delete", "approve"] }
];

function saveUsers() {
    localStorage.setItem("users", JSON.stringify(users));
}

function loadUsers() {
    const table = document.getElementById("userTable");
    if (!table) return;

    table.innerHTML = `
        <tr>
            <th>Username</th>
            <th>Role</th>
            <th>Status</th>
            <th>Permissions</th>
            <th>Action</th>
        </tr>
    `;

    users.forEach((user, index) => {
        const row = table.insertRow();
        row.insertCell(0).innerText = user.username;
        row.insertCell(1).innerText = user.role;
        row.insertCell(2).innerText = user.status || "Active";
        row.insertCell(3).innerText = (user.permissions || []).join(", ");
        row.insertCell(4).innerHTML = `
            <button onclick="editUser(${index})">Edit</button>
            <button onclick="deleteUser(${index})">Delete</button>
        `;
    });
}

function addUser() {
    const username = document.getElementById("newUser").value;
    const password = document.getElementById("newPass").value;
    const role = document.getElementById("newRole").value;
    const status = document.getElementById("newStatus").value;
    const permissions = [];
    if (document.getElementById("permView").checked) permissions.push("view");
    if (document.getElementById("permEdit").checked) permissions.push("edit");
    if (document.getElementById("permDelete").checked) permissions.push("delete");
    if (document.getElementById("permApprove").checked) permissions.push("approve");

    if (!username || !password) {
        alert("Please fill all fields");
        return;
    }

    users.push({ username, password, role, status, permissions });
    saveUsers();
    loadUsers();

    document.getElementById("newUser").value = "";
    document.getElementById("newPass").value = "";
    document.getElementById("permView").checked = true;
    document.getElementById("permEdit").checked = false;
    document.getElementById("permDelete").checked = false;
    document.getElementById("permApprove").checked = false;
}

function deleteUser(index) {
    if (confirm("Delete this user?")) {
        users.splice(index, 1);
        saveUsers();
        loadUsers();
    }
}

let editingIndex = -1;

function editUser(index) {
    const user = users[index];
    editingIndex = index;

    document.getElementById("editUser").value = user.username;
    document.getElementById("editPass").value = "";
    document.getElementById("editRole").value = user.role;
    document.getElementById("editStatus").value = user.status || "Active";

    const perms = user.permissions || [];
    document.getElementById("editPermView").checked = perms.includes("view");
    document.getElementById("editPermEdit").checked = perms.includes("edit");
    document.getElementById("editPermDelete").checked = perms.includes("delete");
    document.getElementById("editPermApprove").checked = perms.includes("approve");

    document.getElementById("editSection").style.display = "block";
}

function saveEdit() {
    if (editingIndex === -1) return;

    const username = document.getElementById("editUser").value;
    const password = document.getElementById("editPass").value;
    const role = document.getElementById("editRole").value;
    const status = document.getElementById("editStatus").value;
    const permissions = [];
    if (document.getElementById("editPermView").checked) permissions.push("view");
    if (document.getElementById("editPermEdit").checked) permissions.push("edit");
    if (document.getElementById("editPermDelete").checked) permissions.push("delete");
    if (document.getElementById("editPermApprove").checked) permissions.push("approve");

    if (!username) {
        alert("Username is required");
        return;
    }

    users[editingIndex].username = username;
    if (password) users[editingIndex].password = password;
    users[editingIndex].role = role;
    users[editingIndex].status = status;
    users[editingIndex].permissions = permissions;

    saveUsers();
    loadUsers();
    cancelEdit();
}

function cancelEdit() {
    editingIndex = -1;
    document.getElementById("editSection").style.display = "none";
}

function filterUsers() {
    const search = document.getElementById("searchUser").value.toLowerCase();
    const table = document.getElementById("userTable");
    const rows = table.getElementsByTagName("tr");

    for (let i = 1; i < rows.length; i++) {
        const username = rows[i].cells[0].innerText.toLowerCase();
        const role = rows[i].cells[1].innerText.toLowerCase();
        if (username.includes(search) || role.includes(search)) {
            rows[i].style.display = "";
        } else {
            rows[i].style.display = "none";
        }
    }
}

function loadSettings() {
    const user = getCurrentUser();
    if (!user) return;

    document.getElementById("accountUsername").innerText = user.username;
    document.getElementById("accountRole").innerText = user.role;
    document.getElementById("accountStatus").innerText = user.status || "Active";
}

function changePassword() {
    const user = getCurrentUser();
    if (!user) return;

    const currentPass = document.getElementById("currentPass").value;
    const newPass = document.getElementById("newPass").value;
    const confirmPass = document.getElementById("confirmPass").value;
    const msgEl = document.getElementById("settingsMessage");

    if (!currentPass || !newPass || !confirmPass) {
        msgEl.innerText = "Please fill all fields.";
        return;
    }

    if (currentPass !== user.password) {
        msgEl.innerText = "Current password is incorrect.";
        return;
    }

    if (newPass !== confirmPass) {
        msgEl.innerText = "New passwords do not match.";
        return;
    }

    // Update password
    const userIndex = users.findIndex(u => u.username === user.username);
    if (userIndex !== -1) {
        users[userIndex].password = newPass;
        saveUsers();
        localStorage.setItem("currentUser", JSON.stringify(users[userIndex]));
        msgEl.innerText = "Password changed successfully.";
    } else {
        msgEl.innerText = "Error updating password.";
    }

    // Clear fields
    document.getElementById("currentPass").value = "";
    document.getElementById("newPass").value = "";
    document.getElementById("confirmPass").value = "";
}

/* =======================
   REPORT MANAGEMENT
======================= */

let reports = JSON.parse(localStorage.getItem("reports")) || [];

function saveReports() {
    localStorage.setItem("reports", JSON.stringify(reports));
}

function loadReports(list = reports) {
    const table = document.getElementById("reportTable");
    if (!table) return;

    table.innerHTML = `
        <tr>
            <th>Date</th>
            <th>Name</th>
            <th>Cost</th>
            <th>Revenue</th>
            <th>Profit</th>
            <th>Status</th>
            <th>Action</th>
        </tr>
    `;

    list.forEach((report, index) => {
        const row = table.insertRow();

        row.insertCell(0).innerText = report.date;
        row.insertCell(1).innerText = report.name;
        row.insertCell(2).innerText = "$" + (report.cost || 0);
        row.insertCell(3).innerText = "$" + (report.revenue || 0);
        row.insertCell(4).innerText = "$" + (report.profit || 0);
        row.insertCell(5).innerText = report.status;

        row.insertCell(6).innerHTML = `
        <button onclick="editReport(${index})">Edit</button>
        <button onclick="deleteReport(${index})">Delete</button>
    `;
    });

}

function addReport() {
    const date = document.getElementById("reportDate").value;
    const name = document.getElementById("reportName").value;
    const cost = Number(document.getElementById("reportCost").value);
    const revenue = Number(document.getElementById("reportRevenue").value);
    const status = document.getElementById("reportStatus").value;

    if (!date || !name) {
        alert("Please fill all fields");
        return;
    }

    const profit = revenue - cost;

    reports.push({
        date,
        name,
        cost,
        revenue,
        profit,
        status
    });

    saveReports();
    loadReports();

    document.getElementById("reportCost").value = "";
    document.getElementById("reportRevenue").value = "";
}

function editReport(index) {
    const report = reports[index];
    const newStatus = prompt("Update status:", report.status);
    if (newStatus) {
        reports[index].status = newStatus;
        saveReports();
        loadReports();
    }
}

function deleteReport(index) {
    if (confirm("Delete this report?")) {
        reports.splice(index, 1);
        saveReports();
        loadReports();
    }
}

/* =======================
   EXPORT REPORTS TO EXCEL
======================= */

function exportReportsExcel() {
    if (reports.length === 0) {
        alert("No reports to export");
        return;
    }

    let csv = "Date,Name,Cost,Status\n";

    reports.forEach(r => {
        csv += `${r.date},${r.name},${r.cost},${r.status}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");

    link.href = URL.createObjectURL(blob);
    link.download = "reports.csv";
    link.click();
}






/* =======================
   SEND REPORTS TO TELEGRAM
======================= */

const TELEGRAM_BOT_TOKEN = "8502280035:AAHFWfRsy-FGjYReDj5_72ZmYCOELZ9htok";
const TELEGRAM_CHAT_ID = "-5002130163";

function sendToTelegram() {
    if (reports.length === 0) {
        alert("No reports to send");
        return;
    }

    let message = "📊 *Daily Reports*\n\n";

    reports.forEach((r, i) => {
        message += `${i + 1}. ${r.date} | ${r.name} | ${r.cost} | ${r.status}\n`;
    });

    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

    fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: message,
            parse_mode: "Markdown"
        })
    })
        .then(res => {
            if (res.ok) alert("Reports sent to Telegram ✅");
            else alert("Failed to send ❌");
        })
        .catch(err => {
            console.error(err);
            alert("Telegram error ❌");
        });
}





/* =======================
   PROMOTION MANAGEMENT
======================= */

let promotions = JSON.parse(localStorage.getItem("promotions")) || [];

function savePromotions() {
    localStorage.setItem("promotions", JSON.stringify(promotions));
}

function loadPromotions() {
    renderPromotionTable(promotions);
}

function addPromotion() {
    const name = document.getElementById("promoName").value;
    const discount = Number(document.getElementById("promoDiscount").value || 0);
    const start = document.getElementById("promoStart").value;
    const end = document.getElementById("promoEnd").value;
    const status = document.getElementById("promoStatus").value;

    if (!name || !start || !end) {
        const msgEl = document.getElementById('promoMessage');
        if (msgEl) msgEl.innerText = 'Please fill all required fields (name, start, end).';
        else alert('Please fill all required fields');
        return;
    }

    // discount may be zero, ensure not negative
    if (discount < 0) {
        const msgEl = document.getElementById('promoMessage');
        if (msgEl) msgEl.innerText = 'Discount cannot be negative.';
        else alert('Discount cannot be negative.');
        return;
    }

    // validate date order
    if (new Date(end) < new Date(start)) {
        const msgEl = document.getElementById('promoMessage');
        if (msgEl) msgEl.innerText = 'End date must be the same or after start date.';
        else alert('End date must be the same or after start date.');
        return;
    }

    promotions.push({ name: name.trim(), discount, start, end, status });
    savePromotions();
    loadPromotions();

    document.getElementById("promoName").value = "";
    document.getElementById("promoDiscount").value = "";
    document.getElementById('promoMessage').innerText = 'Promotion added.';
}

function deletePromotion(index) {
    if (confirm("Delete this promotion?")) {
        promotions.splice(index, 1);
        savePromotions();
        loadPromotions();
    }
}

function editPromotion(index) {
    const newStatus = prompt("Update status (Active / Inactive):", promotions[index].status);
    if (newStatus) {
        promotions[index].status = newStatus;
        savePromotions();
        loadPromotions();
    }
}


// EXPORT PROMOTIONS TO EXCEL

function exportPromotionsExcel() {
    if (promotions.length === 0) {
        alert("No promotions to export");
        return;
    }

    let csv = "Name,Discount,Start,End,Status\n";

    promotions.forEach(p => {
        csv += `${p.name},${p.discount}%,${p.start},${p.end},${p.status}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "promotions.csv";
    link.click();
}

function activatePromotion(index) {
    if (!promotions[index]) return;
    promotions[index].status = 'Active';
    savePromotions();
    loadPromotions();
    const msgEl = document.getElementById('promoMessage');
    if (msgEl) msgEl.innerText = 'Promotion activated.';
}

function deactivatePromotion(index) {
    if (!promotions[index]) return;
    promotions[index].status = 'Inactive';
    savePromotions();
    loadPromotions();
    const msgEl = document.getElementById('promoMessage');
    if (msgEl) msgEl.innerText = 'Promotion deactivated.';
}






// PTION 1: FILTER REPORTS BY CUSTOMER NAME = "Apple" (RECOMMENDED)


function filterByCustomer(customerName) {
    const reports = JSON.parse(localStorage.getItem("reports")) || [];

    const filtered = reports.filter(r => r.name === customerName);

    // Reload dashboard or table
    loadDashboardCards(filtered);

    // If you have reports table
    if (typeof loadReports === "function") {
        loadReports(filtered);
    }

    alert(`Filtered by ${customerName}`);
}




// ✅ OPTION 2: QUICK FIX (IF YOU WANT SAME FUNCTION NAME)

function applyCustomerFilter() {
    filterByCustomer("Apple");
}


function filterPromotions() {
    const status = document.getElementById("statusFilter").value;
    const keywords = document.getElementById("searchInput").value.toLowerCase();

    let filtered = promotions.filter(p => 
        p.name.toLowerCase().includes(keywords)

    );

    if (status !== "ALL") {
        filtered = filtered.filter(p => p.status === status);
    }

    renderPromotionTable(filtered);
}


function autoExpirePromotions() {
    const today = new Date().toISOString().split("T")[0];

    promotions.forEach(p => {
        if (p.end < today && p.status === "Active") {
            p.status = "Expired";

        }
    });

    savePromotions();
}


function statusBadge(status) {
    if (status === 'Active') return '<span style="color: green; font-weight: bold;">Active</span>';
    if (status === 'Inactive') return '<span style="color: gray;">Inactive</span>';
    if (status === 'Expired') return '<span style="color: red;">Expired</span>';
    return status;
}

function renderPromotionTable(list) {
    const table = document.getElementById("promotionTable");

    table.innerHTML = `
        <tr>
            <th>Name</th>
            <th>Discount</th>
            <th>Start</th>
            <th>End</th>
            <th>Status</th>
            <th>Action</th>
        </tr>
    `;

    if (list.length === 0) {
        document.getElementById("promoMessage").innerText = "No promotions found";
        return;
    }

    document.getElementById("promoMessage").innerText = "";

    list.forEach((p, index) => {
        const row = table.insertRow();
        if (p.status === 'Active') row.className = 'active-promo';
        row.insertCell(0).innerText = p.name;
        row.insertCell(1).innerText = p.discount + "%";
        row.insertCell(2).innerText = p.start;
        row.insertCell(3).innerText = p.end;
        row.insertCell(4).innerHTML = statusBadge(p.status);

        row.insertCell(5).innerHTML = `
            <button onclick="editPromotion(${index})">Edit</button>
            <button onclick="deletePromotion(${index})">Delete</button>
            ${p.status === 'Active' ? `<button onclick="deactivatePromotion(${index})">Deactivate</button>` : `<button onclick="activatePromotion(${index})">Activate</button>`}
        `;
    });
}
