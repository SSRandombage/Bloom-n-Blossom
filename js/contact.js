// Contact Form Submission Actions
const contactMessageForm = document.getElementById('contact-message-form');
if (contactMessageForm) {
    contactMessageForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fullName = document.getElementById('contact-name').value.trim();
        const email = document.getElementById('contact-email').value.trim();
        const inquiryType = document.getElementById('inquiry-type').value;
        const message = document.getElementById('contact-message').value.trim();

        fetch('api/contact.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fullName, email, inquiryType, message })
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                if (typeof showToast === 'function') {
                    showToast(`Thank you, ${fullName}! Your message has been sent successfully.`);
                } else {
                    alert(`Thank you, ${fullName}! Your message has been sent successfully.`);
                }
                contactMessageForm.reset();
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
                showToast("Failed to send message. Please try again.");
            }
        });
    });
}
