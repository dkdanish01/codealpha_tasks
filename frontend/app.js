const API_URL = 'http://localhost:5000/api';

// Form ko aage-peeche (Login <-> Register) switch karne ka function
function toggleForms() {
    document.getElementById('login-container').classList.toggle('hidden');
    document.getElementById('register-container').classList.toggle('hidden');
}

// 1. REGISTER FUNCTION
async function registerUser() {
    const username = document.getElementById('reg-username').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();
        if (response.ok) {
            alert("Account ban gaya! Ab aap login kar sakte hain.");
            toggleForms(); // Account banne ke baad login form dikhao
        } else {
            alert("Error: " + data.message);
        }
    } catch (err) {
        console.error(err);
        alert("Server se connect nahi ho paya.");
    }
}

// 2. LOGIN FUNCTION
async function loginUser() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        if (response.ok) {
            alert("Login Successful!");
            // Token ko browser ki memory (localStorage) mein save kar lenge
            localStorage.setItem('token', data.token);
            localStorage.setItem('username', data.user.username);
            
            // Login hone ke baad Feed page par bhej denge (Jo hum aage banayenge)
            window.location.href = 'feed.html'; 
        } else {
            alert("Error: " + data.message);
        }
    } catch (err) {
        console.error(err);
        alert("Server se connect nahi ho paya.");
    }
}