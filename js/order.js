// Order Form Page Actions
const decrementBtn = document.querySelector('.quantity-btn.decrement');
const incrementBtn = document.querySelector('.quantity-btn.increment');
const quantityInput = document.getElementById('order-quantity');
const customOrderForm = document.getElementById('custom-order-form');

if (decrementBtn && incrementBtn && quantityInput) {
    decrementBtn.addEventListener('click', () => {
        let currentVal = parseInt(quantityInput.value) || 1;
        if (currentVal > 1) {
            quantityInput.value = currentVal - 1;
        }
    });

    incrementBtn.addEventListener('click', () => {
        let currentVal = parseInt(quantityInput.value) || 1;
        quantityInput.value = currentVal + 1;
    });
}

// Form Submission Order Placement
if (customOrderForm && quantityInput) {
    customOrderForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const customerName = document.getElementById('customer-name').value.trim();
        const customerPhone = document.getElementById('phone-number').value.trim();
        const customerEmail = document.getElementById('email-address').value.trim();
        
        const selectArrangement = document.getElementById('flower-selection');
        const selectedText = selectArrangement.options[selectArrangement.selectedIndex].text;
        const productName = selectedText.split(' - ')[0].trim();
        const quantity = parseInt(quantityInput.value) || 1;

        // Pricing lookup mapping
        const priceMap = {
            'blossom-blush': 2900,
            'velvet-rose': 3500,
            'sunflower-glow': 2400,
            'white-serenity': 2700,
            'meadow-whisper': 3100,
            'royal-tulips': 2600
        };
        const productVal = selectArrangement.value;
        const itemPrice = priceMap[productVal] || 2900;
        
        const subtotal = itemPrice * quantity;
        const deliveryFee = 450;
        const discount = 0;
        const totalAmount = subtotal + deliveryFee;

        const payload = {
            customerName: customerName,
            customerEmail: customerEmail,
            customerPhone: customerPhone,
            subtotal: subtotal,
            deliveryFee: deliveryFee,
            discount: discount,
            totalAmount: totalAmount,
            items: [
                { name: productName, qty: quantity }
            ]
        };

        fetch('api/checkout.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                if (typeof showToast === 'function') {
                    showToast(`Thank you, ${customerName}! Your order (ID: #${data.orderId}) for ${quantity}x "${productName}" has been placed successfully.`);
                } else {
                    alert(`Thank you, ${customerName}! Your order has been placed successfully.`);
                }
                customOrderForm.reset();
                quantityInput.value = 1; // reset quantity input state
            } else {
                if (typeof showToast === 'function') {
                    showToast(`Order Failed: ${data.message}`);
                } else {
                    alert(`Order Failed: ${data.message}`);
                }
            }
        })
        .catch(err => {
            console.error(err);
            if (typeof showToast === 'function') {
                showToast("Order submission failed. Please try again.");
            }
        });
    });
}
