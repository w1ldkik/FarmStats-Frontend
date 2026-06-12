window.addEventListener("load", () => {

    const user = JSON.parse(localStorage.getItem("user"));

    const loginBtn = document.getElementById("loginBtn");
    const btnLogout = document.getElementById("btnLogout");

    // USER LOGGED IN
    if (user) {

        loginBtn.style.display = "none";
        btnLogout.style.display = "block";
    }

    // USER NOT LOGGED IN
    else {

        loginBtn.style.display = "block";
        btnLogout.style.display = "none";
    }
});


// LOGOUT
function logout() {

    localStorage.removeItem("user");

    window.location.href = "login.html";
}