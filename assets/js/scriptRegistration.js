document.getElementById("registerForm")
.addEventListener("submit", async function(event) {

    event.preventDefault(); // ❗ запрещает перезагрузку страницы

    console.log("STEP 1 - REGISTER CLICK");

    // 1. получаем элементы
    const loginInput = document.getElementById("login");
    const mailInput = document.getElementById("mail");
    const passwordInput = document.getElementById("password");

    // 2. берём значения
    const login = loginInput.value;
    const mail = mailInput.value;
    const password = passwordInput.value;

    // 3. очистка старых ошибок
    document.querySelectorAll(".error").forEach(e => e.remove());

    let isValid = true;

    // 4. валидация login
    if (login.trim().length < 3) {
        showError(loginInput, "Login must be at least 3 characters");
        isValid = false;
    }

    // 5. валидация email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
        showError(mailInput, "Invalid email");
        isValid = false;
    }

    // 6. валидация password
    if (password.trim().length < 6) {
        showError(passwordInput, "Password must be at least 6 characters");
        isValid = false;
    }

    if (!isValid) return;

    try {

        // 7. REGISTER REQUEST
        const registerResponse = await fetch("https://localhost:7156/api/User/Registration", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                login: login,
                mail: mail,
                password: password
            })
        });

        console.log("STEP 2 - REGISTER STATUS:", registerResponse.status);

        const registerText = await registerResponse.text();
        console.log("REGISTER RESPONSE:", registerText);

        if (!registerResponse.ok) {
            alert(registerText);
            return;
        }

        // 8. AUTO LOGIN после регистрации
        const loginResponse = await fetch("https://localhost:7156/api/User/Login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                mail: mail,
                password: password
            })
        });

        console.log("STEP 3 - LOGIN STATUS:", loginResponse.status);

        const loginText = await loginResponse.text();
        console.log("LOGIN RESPONSE:", loginText);

        if (loginResponse.ok) {

            // 9. сохраняем пользователя
            localStorage.setItem("user", JSON.stringify({
                login: login,
                mail: mail
            }));

            // 10. переход на профиль
            window.location.href = "dashboard.html";
        }

    } catch (err) {
        console.log("ERROR:", err);
    }
});


// ✔ функция вывода ошибок
function showError(input, message) {

    const error = document.createElement("div");

    error.className = "error";
    error.style.color = "red";
    error.style.fontSize = "12px";
    error.innerText = message;

    input.parentElement.appendChild(error);
}


// LOGOUT
function logout() {

    localStorage.removeItem("user");

    window.location.href = "login.html";
}