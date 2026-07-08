// Login Page Interactions
const passwordInput = document.getElementById('login-password');
const passwordToggleBtn = document.getElementById('password-toggle');
const loginForm = document.getElementById('login-form');

// SVG constants for password eye toggle states
const eyeIconSVG = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"></circle><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path></svg>`;
const eyeOffIconSVG = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;

// Password visibility toggler
if (passwordInput && passwordToggleBtn) {
    passwordToggleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        passwordToggleBtn.innerHTML = type === 'password' ? eyeIconSVG : eyeOffIconSVG;
    });
}

// Form Submission Login Request
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = passwordInput.value;

        fetch('api/login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                if (typeof showToast === 'function') {
                    showToast(`Welcome back, ${data.user.fullName}! Successfully logged in.`);
                } else {
                    alert(`Welcome back, ${data.user.fullName}! Successfully logged in.`);
                }
                loginForm.reset();
                if (passwordInput && passwordToggleBtn) {
                    passwordInput.setAttribute('type', 'password');
                    passwordToggleBtn.innerHTML = eyeIconSVG;
                }
                // Redirect to homepage after successful login
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } else {
                if (typeof showToast === 'function') {
                    showToast(`Error: ${data.message}`);
                } else {
                    alert(`Error: ${data.message}`);
                }
            }
        })
        .catch(err => {
            console.error(err);
            if (typeof showToast === 'function') {
                showToast("Failed to authenticate. Please try again.");
            }
        });
    });
}
