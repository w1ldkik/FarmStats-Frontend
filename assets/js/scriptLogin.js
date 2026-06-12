
// LOGIN BUTTON
async function loginUser(mail, password) {

    console.log("STEP 1 - CLICK");

    try {

        const response = await fetch("https://localhost:7156/api/User/Login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                mail: mail,
                password: password
            })
        });

        console.log("STEP 2 - STATUS:", response.status);

        const data = await response.json();

        console.log("STEP 3 - RESPONSE:", data);

        if (response.ok) {

            localStorage.setItem("user", JSON.stringify({
                mail: data.mail,
                login: data.login,
                id: data.id
            }));

            window.location.href = "dashboard.html";
        }

    } catch (err) {

        console.log("ERROR:", err);
    }
}

// FORM SUBMIT
document.getElementById('form').addEventListener('submit', async function (event) {

    event.preventDefault();

    let isValid = true;

    const mailInput = document.getElementById("mail");
    const passwordInput = document.getElementById("password");

    const mail = mailInput.value;
    const password = passwordInput.value;

    clearErrors();

    // MAIL VALIDATION
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) {
        errorForm('Invalid mail', mailInput);
    }

    // PASSWORD VALIDATION
    if (password.trim().length < 6) {
        errorForm('Use 6 or more characters', passwordInput);
    }

    // IF VALID → LOGIN
    if (isValid) {
        await loginUser(mail, password);
    }

    // CLEAR ERRORS
    function clearErrors() {
        document.querySelectorAll('.errorText').forEach(error => error.remove());
    }

    // CREATE ERROR
    function errorForm(message, input) {

        let errorEl = document.createElement('div');

        errorEl.className = 'errorText';
        errorEl.textContent = message;

        errorEl.style.color = 'red';
        errorEl.style.fontSize = '14px';

        input.parentElement.appendChild(errorEl);

        isValid = false;
    }
});