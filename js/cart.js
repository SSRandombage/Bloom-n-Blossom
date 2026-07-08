// Cart Page Actions and Calculations
let cartItems = [
    { id: 'blossom-blush', name: 'Blossom Blush', category: 'Fresh Bouquets', price: 2900, qty: 1, image: 'assets/blossom-blush.png' },
    { id: 'velvet-romance', name: 'Velvet Romance', category: 'Fresh Bouquets', price: 4500, qty: 1, image: 'assets/velvet-romance.png' }
];

let appliedDiscount = 0;
let isPromoApplied = false;

const cartItemsList = document.getElementById('cart-items-list');
const cartCountSubtext = document.getElementById('cart-count-subtext');
const cartGrid = document.getElementById('cart-grid');
const emptyCartState = document.getElementById('empty-cart-state');

// Summary elements
const summarySubtotal = document.getElementById('summary-subtotal');
const summaryDelivery = document.getElementById('summary-delivery');
const summaryDiscountRow = document.getElementById('summary-discount-row');
const summaryDiscountVal = document.getElementById('summary-discount-val');
const summaryTotal = document.getElementById('summary-total');

// Promo code controls
const promoInput = document.getElementById('promo-code');
const btnApplyPromo = document.getElementById('btn-apply-promo');

// Cart Action buttons
const btnClearCart = document.getElementById('btn-clear-cart');
const checkoutForm = document.getElementById('checkout-form');

// Renders the list of cart cards
function renderCart() {
    if (!cartItemsList) return;
    cartItemsList.innerHTML = '';

    if (cartItems.length === 0) {
        if (cartGrid && emptyCartState) {
            cartGrid.style.display = 'none';
            emptyCartState.style.display = 'block';
        }
        updateGlobalCartBadge(0);
        return;
    }

    if (cartGrid && emptyCartState) {
        cartGrid.style.display = 'grid';
        emptyCartState.style.display = 'none';
    }

    // Update count subtext
    const totalItemsCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
    cartCountSubtext.textContent = `${totalItemsCount} item${totalItemsCount !== 1 ? 's' : ''} in your cart`;

    // Render cards
    cartItems.forEach(item => {
        const card = document.createElement('div');
        card.className = 'cart-item-card';
        card.setAttribute('data-id', item.id);

        card.innerHTML = `
            <div class="cart-item-img-wrapper">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-category">${item.category}</div>
                <div class="qty-controls">
                    <button class="qty-btn dec-btn" data-id="${item.id}">-</button>
                    <span class="qty-val">${item.qty}</span>
                    <button class="qty-btn inc-btn" data-id="${item.id}">+</button>
                </div>
            </div>
            <div class="cart-item-pricing">
                <div class="cart-item-price">Rs. ${(item.price * item.qty).toLocaleString()}</div>
                <button class="btn-delete-item" data-id="${item.id}" aria-label="Delete item">
                    <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2 2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"></path>
                        <line x1="10" y1="11" x2="10" y2="17"></line>
                        <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                </button>
            </div>
        `;

        cartItemsList.appendChild(card);
    });

    // Add button listeners
    bindCardEvents();
    calculateTotals();
}

// Binds actions for dynamically rendered items
function bindCardEvents() {
    const decBtns = document.querySelectorAll('.dec-btn');
    const incBtns = document.querySelectorAll('.inc-btn');
    const deleteBtns = document.querySelectorAll('.btn-delete-item');

    decBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const item = cartItems.find(i => i.id === id);
            if (item && item.qty > 1) {
                item.qty--;
                renderCart();
            }
        });
    });

    incBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const item = cartItems.find(i => i.id === id);
            if (item) {
                item.qty++;
                renderCart();
            }
        });
    });

    deleteBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const item = cartItems.find(i => i.id === id);
            if (item) {
                const card = document.querySelector(`.cart-item-card[data-id="${id}"]`);
                if (card) {
                    card.classList.add('removing');
                    setTimeout(() => {
                        cartItems = cartItems.filter(i => i.id !== id);
                        if (typeof showToast === 'function') {
                            showToast(`Removed "${item.name}" from shopping bag.`);
                        }
                        renderCart();
                    }, 300);
                }
            }
        });
    });
}

// Subtotal calculations
function calculateTotals() {
    const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const delivery = subtotal > 0 ? 450 : 0;
    
    // Apply discount if promo active
    if (isPromoApplied && subtotal > 0) {
        appliedDiscount = 500;
        if (summaryDiscountRow && summaryDiscountVal) {
            summaryDiscountRow.style.display = 'flex';
            summaryDiscountVal.textContent = `Rs. -${appliedDiscount.toLocaleString()}`;
        }
    } else {
        appliedDiscount = 0;
        if (summaryDiscountRow) {
            summaryDiscountRow.style.display = 'none';
        }
    }

    const total = Math.max(0, subtotal + delivery - appliedDiscount);

    // Update UI elements
    if (summarySubtotal) summarySubtotal.textContent = `Rs. ${subtotal.toLocaleString()}`;
    if (summaryDelivery) summaryDelivery.textContent = `Rs. ${delivery.toLocaleString()}`;
    if (summaryTotal) summaryTotal.textContent = `Rs. ${total.toLocaleString()}`;

    // Update global badge
    const totalItemsCount = cartItems.reduce((acc, item) => acc + item.qty, 0);
    updateGlobalCartBadge(totalItemsCount);
}

// Updates shopping bag counts in navbar
function updateGlobalCartBadge(count) {
    const badges = document.querySelectorAll('.cart-badge');
    badges.forEach(badge => {
        if (count > 0) {
            badge.textContent = count;
            badge.style.display = 'flex';
        } else {
            badge.style.display = 'none';
        }
    });
}

// Promo Code Apply Trigger
if (btnApplyPromo && promoInput) {
    btnApplyPromo.addEventListener('click', () => {
        const code = promoInput.value.trim().toUpperCase();

        if (code === 'BLOOM500') {
            if (isPromoApplied) {
                if (typeof showToast === 'function') showToast("Promo code BLOOM500 is already applied!");
                return;
            }
            isPromoApplied = true;
            calculateTotals();
            if (typeof showToast === 'function') {
                showToast("Promo code 'BLOOM500' applied successfully! Rs. 500 has been discounted.");
            }
            promoInput.disabled = true;
            btnApplyPromo.disabled = true;
            btnApplyPromo.textContent = "Applied";
            btnApplyPromo.style.backgroundColor = "#7A8580";
        } else if (code === '') {
            if (typeof showToast === 'function') showToast("Please enter a promo code.");
        } else {
            if (typeof showToast === 'function') showToast("Invalid promo code. Try using 'BLOOM500'.");
        }
    });
}

// Clear all items trigger
if (btnClearCart) {
    btnClearCart.addEventListener('click', () => {
        if (cartItems.length > 0) {
            cartItems = [];
            isPromoApplied = false;
            if (promoInput && btnApplyPromo) {
                promoInput.value = '';
                promoInput.disabled = false;
                btnApplyPromo.disabled = false;
                btnApplyPromo.textContent = "Apply";
                btnApplyPromo.style.backgroundColor = "var(--color-primary)";
            }
            if (typeof showToast === 'function') {
                showToast("Shopping bag has been cleared.");
            }
            renderCart();
        }
    });
}

// Checkout Submit Transaction
if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // 1. Verify user is logged in
        fetch('api/session.php')
            .then(res => res.json())
            .then(sessionData => {
                if (!sessionData.logged_in) {
                    if (typeof showToast === 'function') {
                        showToast("Please sign in to complete your checkout.");
                    } else {
                        alert("Please sign in to complete your checkout.");
                    }
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 1500);
                    return;
                }

                // 2. Build payload details
                const user = sessionData.user;
                const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.qty), 0);
                const deliveryFee = 450;
                const discount = appliedDiscount;
                const totalAmount = Math.max(0, subtotal + deliveryFee - discount);

                const itemsPayload = cartItems.map(item => ({
                    name: item.name,
                    qty: item.qty
                }));

                const payload = {
                    customerName: user.fullName,
                    customerEmail: user.email,
                    customerPhone: user.phone || '000-000-0000',
                    subtotal: subtotal,
                    deliveryFee: deliveryFee,
                    discount: discount,
                    totalAmount: totalAmount,
                    items: itemsPayload
                };

                // 3. Post checkout
                fetch('api/checkout.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                })
                .then(res => res.json())
                .then(data => {
                    if (data.status === 'success') {
                        if (typeof showToast === 'function') {
                            showToast(`Thank you, ${user.fullName}! Your order (ID: #${data.orderId}) has been placed successfully.`);
                        } else {
                            alert(`Thank you, ${user.fullName}! Your order has been placed successfully.`);
                        }
                        
                        // Reset cart states
                        cartItems = [];
                        isPromoApplied = false;
                        if (promoInput && btnApplyPromo) {
                            promoInput.value = '';
                            promoInput.disabled = false;
                            btnApplyPromo.disabled = false;
                            btnApplyPromo.textContent = "Apply";
                            btnApplyPromo.style.backgroundColor = "var(--color-primary)";
                        }
                        renderCart();
                    } else {
                        if (typeof showToast === 'function') {
                            showToast(`Checkout Failed: ${data.message}`);
                        } else {
                            alert(`Checkout Failed: ${data.message}`);
                        }
                    }
                })
                .catch(err => {
                    console.error(err);
                    if (typeof showToast === 'function') {
                        showToast("Checkout failed. Please try again.");
                    }
                });
            })
            .catch(err => {
                console.error(err);
                if (typeof showToast === 'function') {
                    showToast("Checkout failed. Please verify your connection.");
                }
            });
    });
}

// Run render on initial page load
document.addEventListener('DOMContentLoaded', () => {
    renderCart();
});
// Execute immediately in case DOMContentLoaded already fired
renderCart();
