// Register Form Interactions
const registerForm = document.getElementById('register-form');

if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const fullName = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;
        const confirmPassword = document.getElementById('register-confirm-password').value;

        // Verify password matching
        if (password !== confirmPassword) {
            if (typeof showToast === 'function') {
                showToast("Passwords do not match. Please verify your entries.");
            } else {
                alert("Passwords do not match. Please verify your entries.");
            }
            return;
        }

        // Send registration request to backend
        const phone = document.getElementById('register-phone').value.trim();

        fetch('api/register.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fullName, email, phone, password })
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                if (typeof showToast === 'function') {
                    showToast(`Thank you, ${fullName}! Your account has been created successfully.`);
                } else {
                    alert(`Thank you, ${fullName}! Your account has been created successfully.`);
                }
                registerForm.reset();
                // Redirect to login page after successful registration
                setTimeout(() => {
                    window.location.href = 'login.html';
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
                showToast("Registration failed. Please try again.");
            }
        });
    });
}
