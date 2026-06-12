// ============================
// LOAD
// ============================

document.addEventListener("DOMContentLoaded", () => {
    loadDashboard();
});

let dateFilter = {
    from: null,
    to: null
};

function applyDateFilter() {

    const from = document.getElementById("fromDate").value;
    const to = document.getElementById("toDate").value;

    dateFilter.from = from || null;
    dateFilter.to = to || null;

    closeDateModal();
    loadDashboard();
}

function resetDateFilter() {

    document.getElementById("fromDate").value = "";
    document.getElementById("toDate").value = "";

    dateFilter.from = null;
    dateFilter.to = null;

    closeDateModal();
    loadDashboard();
}

function filterDropsByDate(drops) {

    if (!dateFilter.from && !dateFilter.to) {
        return drops;
    }

    return drops.filter(d => {
        const date = new Date(d.dateReceived);

        if (dateFilter.from && date < new Date(dateFilter.from)) {
            return false;
        }

        if (dateFilter.to && date > new Date(dateFilter.to)) {
            return false;
        }

        return true;
    });
}

function applyDateFilter() {

    const from = document.getElementById("fromDate").value;
    const to = document.getElementById("toDate").value;

    dateFilter.from = from || null;
    dateFilter.to = to || null;

    loadDashboard();
}

function resetDateFilter() {

    document.getElementById("fromDate").value = "";
    document.getElementById("toDate").value = "";

    dateFilter.from = null;
    dateFilter.to = null;

    loadDashboard();
}

// ============================
// GLOBAL STATE
// ============================

let editingAccountId = null;
let currentSteamAccountId = null;

// ============================
// MODALS (ACCOUNT)
// ============================

function openModal() {
    document.getElementById("modal").classList.remove("hidden");
}

function closeModal() {
    document.getElementById("modal").classList.add("hidden");
}

// ============================
// MODALS (EDIT ACCOUNT)
// ============================

function openEditModal(id, login) {
    editingAccountId = id;

    document.getElementById("editLogin").value = login;
    document.getElementById("editModal").classList.remove("hidden");
}

function closeEditModal() {
    editingAccountId = null;
    document.getElementById("editModal").classList.add("hidden");
}

// ============================
// MODALS (DROP)
// ============================

function openAddDropModal(accountId) {
    currentSteamAccountId = accountId;
    document.getElementById("dropModal").classList.remove("hidden");
}

function closeDropModal() {
    currentSteamAccountId = null;
    document.getElementById("dropModal").classList.add("hidden");
}

// ============================
// LOAD DASHBOARD
// ============================

async function loadDashboard() {

    const user = JSON.parse(localStorage.getItem("user"));

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    const response = await fetch(
        `https://localhost:7156/api/SteamAccount/GetAllByUserId?userId=${user.id}`
    );

    const data = await response.json();

    renderDashboard(data);
    renderDashboard(data);
    updateStats(data);
}

// ============================
// RENDER DASHBOARD
// ============================

function renderDashboard(accounts) {

    const container = document.getElementById("dashboard");
    container.innerHTML = "";
    allDrops = accounts.flatMap(acc => acc.drops || []);

    accounts.forEach(acc => {

        const filtered = filterDropsByDate(acc.drops || []);
        const groupedDrops = groupDrops(filtered);

        const dropsHtml = groupedDrops.map(group => {

            const itemsHtml = group.map(drop => {

                const isCase = drop.title?.toLowerCase().includes("case");

                return `
                    <div class="dropItem ${isCase ? 'caseItem' : ''}">

                        <div class="dropTop">
                            <span class="dropName ${drop.rarity}">
                                ${drop.title}
                            </span>

                            <div class="dropActions">
                                <button class="dropEditBtn"
                                    onclick="openEditDropModal(${drop.id})">
                                    Edit
                                </button>

                                <button class="dropDeleteBtn"
                                    onclick="deleteDrop(${drop.id})">
                                    Remove
                                </button>
                            </div>
                        </div>

                        <span class="dropMeta">
                            ${drop.floatValue}
                        </span>

                        <span class="dropPrice">
                            ₴${drop.price}
                        </span>

                    </div>
                `;
            }).join("");

            const date = group[0]?.dateReceived
                ? new Date(group[0].dateReceived).toLocaleDateString()
                : "";

            return `
                <div class="dropCard">

                    <div class="dropDate">
                        ${date}
                    </div>

                    ${itemsHtml}

                </div>
            `;
        }).join("");

        container.innerHTML += `
            <div class="accountRow">

                <div class="accountCard">

                    <div class="accountLogin">
                        <i class='bx bxl-steam steamIcon'></i>
                        ${acc.login}
                    </div>

                    <div class="accountActions">

                        <button class="editBtn"
                            onclick="openEditModal(${acc.id}, '${acc.login}')">
                            Edit
                        </button>

                        <button class="deleteBtn"
                            onclick="deleteAccount(${acc.id})">
                            Delete
                        </button>

                    </div>

                </div>

                <div class="dropsContainer">

                    ${dropsHtml}

                    <div class="dropCard addDropCard"
                         onclick="openAddDropModal(${acc.id})">
                        <i class='bx bx-plus'></i>
                    </div>

                </div>

            </div>
        `;
    });
}

// ============================
// ADD ACCOUNT
// ============================

async function addAccount() {

    const login = document.getElementById("steamLogin").value;
    const user = JSON.parse(localStorage.getItem("user"));

    if (!login) return;

    await fetch("https://localhost:7156/api/SteamAccount/AddNew", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            userId: user.id,
            login: login
        })
    });

    document.getElementById("steamLogin").value = "";

    closeModal();
    loadDashboard();
}

// ============================
// DELETE ACCOUNT
// ============================

async function deleteAccount(id) {

    const user = JSON.parse(localStorage.getItem("user"));

    await fetch(
        `https://localhost:7156/api/SteamAccount/DeleteById?steamAccountId=${id}&userId=${user.id}`,
        {
            method: "DELETE"
        }
    );

    loadDashboard();
}

// ============================
// EDIT ACCOUNT
// ============================

async function saveEdit() {

    const login = document.getElementById("editLogin").value;

    if (!editingAccountId) return;

    const response = await fetch(
        "https://localhost:7156/api/SteamAccount/Update",
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: editingAccountId,
                login: login
            })
        }
    );

    if (!response.ok) {
        console.log(await response.text());
        return;
    }

    closeEditModal();
    loadDashboard();
}

function updateStats(accounts) {

    let totalAccounts = accounts.length;
    let totalDrops = 0;
    let totalValue = 0;

    accounts.forEach(acc => {
        const drops = acc.drops || [];

        totalDrops += drops.length;

        drops.forEach(d => {
            totalValue += d.price || 0;
        });
    });

    document.getElementById("totalAccounts").innerText =
        "Accounts: " + totalAccounts;

    document.getElementById("totalDrops").innerText =
        "Drops: " + totalDrops;

    document.getElementById("totalValue").innerText =
        "Total value: ₴" + totalValue.toFixed(2);
}

function openDateModal() {
    document.getElementById("dateModal").classList.remove("hidden");
}

function closeDateModal() {
    document.getElementById("dateModal").classList.add("hidden");
}

function filterDropsByDate(drops) {

    if (!dateFilter.from && !dateFilter.to) {
        return drops;
    }

    const fromDate = dateFilter.from
        ? new Date(dateFilter.from + "T00:00:00")
        : null;

    const toDate = dateFilter.to
        ? new Date(dateFilter.to + "T23:59:59.999")
        : null;

    return drops.filter(d => {

        const date = new Date(d.dateReceived);

        if (fromDate && date < fromDate) {
            return false;
        }

        if (toDate && date > toDate) {
            return false;
        }

        return true;
    });
}

document.getElementById("dateModal").addEventListener("click", function (e) {
    if (e.target === this) {
        closeDateModal();
    }
});