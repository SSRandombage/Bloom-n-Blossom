// Product Fetching and Filtering (Catalog Page)
const filterButtons = document.querySelectorAll('.filter-btn');
const productsGrid = document.getElementById('products-grid');
const paginationText = document.querySelector('.pagination-text');
const paginationProgress = document.querySelector('.pagination-progress');

function fetchProducts(category = 'all') {
    if (!productsGrid) return;

    fetch(`api/products.php?category=${category}`)
        .then(res => res.json())
        .then(data => {
            if (data.status === 'success') {
                renderCatalog(data.data, category);
            } else {
                console.error("API error:", data.message);
            }
        })
        .catch(err => {
            console.error("Failed to load products:", err);
        });
}

function renderCatalog(products, category) {
    productsGrid.innerHTML = '';

    if (products.length === 0) {
        productsGrid.innerHTML = '<p class="no-products-msg" style="grid-column: 1/-1; text-align: center; color: var(--color-text-light); padding: 3rem;">No products found in this category.</p>';
        return;
    }

    products.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.setAttribute('data-category', product.category);

        card.innerHTML = `
            <div class="product-img-wrapper">
                <img src="${product.image_url}" alt="${product.name} bouquet">
            </div>
            <div class="product-info">
                <div>
                    <span class="product-tag">- ${product.category.toUpperCase()} -</span>
                    <h3 class="product-title" style="font-size: 1.4rem; margin-bottom: 0.25rem;">${product.name}</h3>
                    <p style="font-size: 0.85rem; color: var(--color-text-light); margin-bottom: 1rem; line-height: 1.4;">${product.description}</p>
                </div>
                <div>
                    <p class="product-price" style="margin-bottom: 0;">Rs. ${parseFloat(product.price).toLocaleString()}</p>
                    <button class="btn-add-to-cart product-link">Add to Cart</button>
                </div>
            </div>
        `;

        productsGrid.appendChild(card);
    });

    // Update pagination details dynamically
    const count = products.length;
    const totalMap = {
        'all': 18,
        'roses': 6,
        'lilies': 4,
        'sunflowers': 4,
        'tulips': 4
    };
    const totalInCategory = totalMap[category] || count;

    if (paginationText && paginationProgress) {
        paginationText.textContent = `Showing ${count} of ${totalInCategory} Products`;
        const progressPercent = Math.min(100, (count / totalInCategory) * 100);
        paginationProgress.style.width = `${progressPercent}%`;
    }

    // Bind Add to Cart action handlers
    bindAddToCartActions();
}

function bindAddToCartActions() {
    const buyButtons = productsGrid.querySelectorAll('.btn-add-to-cart');
    buyButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productCard = btn.closest('.product-card');
            const productName = productCard.querySelector('.product-title').textContent;
            
            if (typeof window.updateCart === 'function') {
                window.updateCart();
            }
            if (typeof window.showToast === 'function') {
                window.showToast(`Added "${productName}" to cart!`);
            }
        });
    });
}

// Bind filter click event triggers
if (filterButtons.length > 0) {
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const selectedCategory = btn.getAttribute('data-category');
            fetchProducts(selectedCategory);
        });
    });
}

// Initial fetch on page ready
document.addEventListener('DOMContentLoaded', () => {
    fetchProducts('all');
});
fetchProducts('all'); // Backup immediate call
