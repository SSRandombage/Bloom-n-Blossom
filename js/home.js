// Shop Now button click scroll redirect feedback
const heroBtn = document.querySelector('.hero-content .btn');
if (heroBtn) {
    heroBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof showToast === 'function') {
            showToast("Welcome to Bloom & Blossom! Redirecting to products...");
        }
        const productsSec = document.querySelector('#products');
        if (productsSec) {
            productsSec.scrollIntoView({ behavior: 'smooth' });
        }
    });
}
