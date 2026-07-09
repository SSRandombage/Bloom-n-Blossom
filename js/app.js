document.addEventListener('DOMContentLoaded', () => {
    // 1. Sticky Header
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 2. Mobile Menu Navigation
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            
            const isOpen = navLinks.classList.contains('active');
            mobileMenuBtn.innerHTML = isOpen 
                ? `<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"></path></svg>`
                : `<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"></path></svg>`;
        });
    }

    // Close mobile menu when a link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            if (navLinks && navLinks.classList.contains('active')) {
                navLinks.classList.remove('active');
                mobileMenuBtn.innerHTML = `<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"></path></svg>`;
            }
        });
    });

    // 3. Toast Notifications System
    const toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);

    window.showToast = function(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `
            <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                <path d="M5 13l4 4L19 7"></path>
            </svg>
            <span>${message}</span>
        `;
        toastContainer.appendChild(toast);

        // Auto remove toast
        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    };

    // 4. Cart Logic Simulation
    let cartCount = 0;
    const cartBadge = document.querySelector('.cart-badge');
    window.updateCart = function() {
        cartCount++;
        if (cartBadge) {
            cartBadge.textContent = cartCount;
            cartBadge.style.display = 'flex';
            
            // Micro-animation for cart bounce
            cartBadge.style.transform = 'scale(1.3)';
            setTimeout(() => {
                cartBadge.style.transform = 'scale(1)';
            }, 200);
        }
    };

    // Add click listeners to Buy buttons (global handler)
    const buyButtons = document.querySelectorAll('.product-card .btn-add-to-cart');
    buyButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productCard = btn.closest('.product-card');
            const productName = productCard.querySelector('.product-title').textContent;
            window.updateCart();
            window.showToast(`Added "${productName}" to cart!`);
        });
    });

    // 5. Newsletter Form Submission (Footer)
    const newsletterForms = document.querySelectorAll('.newsletter-form');
    newsletterForms.forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const emailInput = form.querySelector('.newsletter-input');
            const email = emailInput.value.trim();
            
            if (email) {
                // Simple validation check
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (emailRegex.test(email)) {
                    window.showToast("Thank you for joining our club!");
                    emailInput.value = '';
                } else {
                    window.showToast("Please enter a valid email address.");
                }
            } else {
                window.showToast("Please enter your email.");
            }
        });
    });

    // 6. Intersection Observer for Scroll Animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Apply animation classes to sections
    const animElements = document.querySelectorAll('.hero-content, .hero-image-wrapper, .feature-item, .product-card, .testimonial-card, .club-banner, .split-content, .split-image-wrapper, .value-card, .order-form-container');
    animElements.forEach((el, index) => {
        el.style.opacity = '0';
        if (el.classList.contains('feature-item') || el.classList.contains('product-card') || el.classList.contains('testimonial-card') || el.classList.contains('value-card')) {
            const delayClass = `delay-${(index % 3) + 1}`;
            el.classList.add(delayClass);
        }
        observer.observe(el);
    });

    // 7. Dynamic User Session Header Integration
    fetch('api/session.php')
        .then(res => res.json())
        .then(sessionData => {
            if (sessionData.logged_in) {
                // Change account link attributes
                const accountLink = document.querySelector('a[aria-label="Account"]');
                if (accountLink) {
                    accountLink.setAttribute('title', `Logged in as ${sessionData.user.fullName}`);
                    accountLink.style.borderColor = "var(--color-primary)";
                    accountLink.style.backgroundColor = "rgba(30, 58, 47, 0.05)";
                }

                // Add logout option to nav-links
                const navLinks = document.querySelector('.nav-links');
                if (navLinks) {
                    if (sessionData.user.role === 'admin') {
                        const adminLi = document.createElement('li');
                        adminLi.innerHTML = `<a href="admin.html" style="color: var(--color-accent); font-weight: 600;">Admin Panel</a>`;
                        navLinks.appendChild(adminLi);
                    }
                    const logoutLi = document.createElement('li');
                    logoutLi.innerHTML = `<a href="#" id="nav-logout-btn">Logout</a>`;
                    navLinks.appendChild(logoutLi);

                    const logoutBtn = document.getElementById('nav-logout-btn');
                    if (logoutBtn) {
                        logoutBtn.addEventListener('click', (e) => {
                            e.preventDefault();
                            fetch('api/logout.php')
                                .then(res => res.json())
                                .then(data => {
                                    if (typeof window.showToast === 'function') {
                                        window.showToast("Logged out successfully.");
                                    } else {
                                        alert("Logged out successfully.");
                                    }
                                    setTimeout(() => {
                                        window.location.reload();
                                    }, 1000);
                                });
                        });
                    }
                }
            }
        })
        .catch(err => console.error("Session check failed:", err));
});
