// ============================
// GROUP DROPS (2 per card)
// ============================

function groupDrops(drops) {
    const result = [];

    for (let i = 0; i < drops.length; i += 2) {
        result.push(drops.slice(i, i + 2));
    }

    return result;
}

// ============================
// ADD DROP (CASE + DROP)
// ============================

async function addDrop() {

    // CASE
    const caseTitle = document.getElementById("caseTitle").value;
    const casePrice = parseFloat(document.getElementById("casePrice").value);

    // SKIN
    const title = document.getElementById("dropTitle").value;
    const rarity = document.getElementById("dropRarity").value;
    const floatValue = document.getElementById("dropFloat").value;
    const price = parseFloat(document.getElementById("dropPrice").value);
    const dateReceived = document.getElementById("dropDate").value;

    if (!currentSteamAccountId) return;

    await fetch("https://localhost:7156/api/Drop/AddCaseAndDrop", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            steamAccountId: currentSteamAccountId,

            case: {
                title: caseTitle,
                price: casePrice,
                dateReceived: dateReceived
            },

            drop: {
                title,
                rarity,
                floatValue,
                price,
                dateReceived
            }
        })
    });

    closeDropModal();
    loadDashboard();
}

async function deleteDrop(id) {

    await fetch(`https://localhost:7156/api/Drop/DeleteById?dropId=${id}`, {
        method: "DELETE"
    });

    loadDashboard();
}

function openEditDropModal(dropId) {

    const drop = allDrops.find(d => d.id === dropId);

    if (!drop) return;

    editingDropId = drop.id;

    document.getElementById("editDropTitle").value = drop.title;
    document.getElementById("editDropRarity").value = drop.rarity;
    document.getElementById("editDropFloat").value = drop.floatValue;
    document.getElementById("editDropPrice").value = drop.price;

    document.getElementById("editDropModal").classList.remove("hidden");
}

function closeEditDropModal() {
    editingDropId = null;
    document.getElementById("editDropModal").classList.add("hidden");
}

async function saveEditDrop() {

    const updatedDrop = {
        id: editingDropId,
        title: document.getElementById("editDropTitle").value,
        rarity: document.getElementById("editDropRarity").value,
        floatValue: document.getElementById("editDropFloat").value,
        price: parseFloat(document.getElementById("editDropPrice").value)
    };

    const res = await fetch("https://localhost:7156/api/Drop/Update", {
        method: "PUT",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(updatedDrop)
    });

    if (!res.ok) {
        console.log(await res.text());
        return;
    }

    closeEditDropModal();
    loadDashboard();
}