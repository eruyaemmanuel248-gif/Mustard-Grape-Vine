// Cart state
let cart = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts('all');
    setupFilterButtons();
    loadCart();
});

// Render products
function renderProducts(category) {
    const grid = document.getElementById('productsGrid');
    const filtered = category === 'all' ? products : products.filter(p => p.category === category);
    
    grid.innerHTML = filtered.map((product, index) => `
        <div class="product-card" style="animation-delay: ${index * 0.1}s" onclick="openProductModal('${product.id}')">
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
                <div class="product-overlay">
                    <button class="overlay-btn" onclick="event.stopPropagation(); addToCart('${product.id}')">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="9" cy="21" r="1"></circle>
                            <circle cx="20" cy="21" r="1"></circle>
                            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                        </svg>
                    </button>
                    <button class="overlay-btn" onclick="event.stopPropagation()">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                        </svg>
                    </button>
                </div>
                <div class="product-badge">${getCategoryName(product.category)}</div>
                <div class="product-tag">New</div>
            </div>
            <div class="product-content">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-rating">
                    <div class="stars">
                        ${generateStars(product.rating)}
                    </div>
                    <span class="rating-text">${product.rating} (${product.reviews})</span>
                </div>
                ${product.colors.length > 0 ? `
                    <div class="product-colors">
                        ${product.colors.map(color => `
                            <div class="color-swatch" style="background-color: ${color}"></div>
                        `).join('')}
                    </div>
                ` : ''}
                <div class="product-footer">
                    <div class="product-price">$${product.price}</div>
                    <button class="add-to-cart-btn" onclick="event.stopPropagation(); addToCart('${product.id}')">
                        Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Generate stars HTML
function generateStars(rating) {
    let html = '';
    for (let i = 1; i <= 5; i++) {
        html += `
            <svg class="star ${i <= Math.floor(rating) ? 'filled' : ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
            </svg>
        `;
    }
    return html;
}

// Get category display name
function getCategoryName(category) {
    const names = {
        'audio': 'Audio',
        'wearables': 'Wearables',
        'tech': 'Tech',
        'accessories': 'Accessories',
        'photography': 'Photography',
        'footwear': 'Footwear'
    };
    return names[category] || category;
}

// Setup filter buttons
function setupFilterButtons() {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const category = btn.dataset.category;
            renderProducts(category);
        });
    });
}

// Cart functions
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveCart();
    renderCart();
    updateCartCount();
    toggleCart(true);
}

function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
    updateCartCount();
}

function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    item.quantity += change;
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        saveCart();
        renderCart();
        updateCartCount();
    }
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cartFooter = document.getElementById('cartFooter');
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="9" cy="21" r="1"></circle>
                    <circle cx="20" cy="21" r="1"></circle>
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                </svg>
                <h3>Your cart is empty</h3>
                <p>Add some products to get started</p>
                <button class="btn btn-primary" onclick="toggleCart()">Start Shopping</button>
            </div>
        `;
        cartFooter.style.display = 'none';
        return;
    }
    
    cartFooter.style.display = 'block';
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-details">
                <h3 class="cart-item-title">${item.name}</h3>
                <p class="cart-item-category">${getCategoryName(item.category)}</p>
                <div class="cart-item-footer">
                    <div class="cart-item-price">$${item.price}</div>
                    <div class="quantity-controls">
                        <button class="qty-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="qty-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
                        <button class="remove-btn" onclick="removeFromCart('${item.id}')">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M3 6h18"></path>
                                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
    
    updateCartSummary();
}

function updateCartSummary() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal > 100 ? 0 : 10;
    const tax = subtotal * 0.1;
    const total = subtotal + shipping + tax;
    
    document.getElementById('subtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('shipping').textContent = shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`;
    document.getElementById('tax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('total').textContent = `$${total.toFixed(2)}`;
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
    document.getElementById('cartCount').style.display = count > 0 ? 'flex' : 'none';
}

function toggleCart(open) {
    const overlay = document.getElementById('cartOverlay');
    const sidebar = document.getElementById('cartSidebar');
    
    if (open === undefined) {
        overlay.classList.toggle('active');
        sidebar.classList.toggle('active');
    } else if (open) {
        overlay.classList.add('active');
        sidebar.classList.add('active');
    } else {
        overlay.classList.remove('active');
        sidebar.classList.remove('active');
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCart() {
    const saved = localStorage.getItem('cart');
    if (saved) {
        cart = JSON.parse(saved);
        updateCartCount();
        renderCart();
    }
}

// Product modal
function openProductModal(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const modal = document.getElementById('productModal');
    const overlay = document.getElementById('modalOverlay');
    
    modal.innerHTML = `
        <button class="close-btn" onclick="closeModal()" style="position: sticky; top: 1rem; right: 1rem; float: right; z-index: 10;">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
        </button>
        <div style="display: grid; grid-template-columns: 1fr; gap: 2rem; padding: 2rem;">
            <div style="perspective: 1000px;">
                <div style="position: relative; aspect-ratio: 1; border-radius: 1rem; overflow: hidden; background: linear-gradient(to bottom right, rgba(88, 28, 135, 0.2), rgba(157, 23, 77, 0.2)); animation: rotate3D 20s ease-in-out infinite;">
                    <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: cover;">
                    <div style="position: absolute; inset: 0; background: linear-gradient(to bottom right, rgba(147, 51, 234, 0.2), rgba(219, 39, 119, 0.2)); mix-blend-mode: overlay;"></div>
                </div>
                <div style="position: absolute; top: 1rem; right: 1rem; padding: 0.5rem 1rem; background: linear-gradient(to right, var(--purple-600), var(--pink-600)); border-radius: 999px; font-size: 0.875rem; animation: floatBadge 3s ease-in-out infinite;">
                    Premium Quality
                </div>
            </div>
            <div style="display: flex; flex-direction: column;">
                <div style="display: inline-block; width: fit-content; padding: 0.25rem 0.75rem; background: rgba(147, 51, 234, 0.2); border: 1px solid rgba(147, 51, 234, 0.3); border-radius: 999px; font-size: 0.875rem; margin-bottom: 1rem;">
                    ${getCategoryName(product.category)}
                </div>
                <h2 style="font-size: 3rem; margin-bottom: 1rem; background: linear-gradient(to right, #fff, #d1d5db); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;">
                    ${product.name}
                </h2>
                <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1.5rem;">
                    <div class="stars">
                        ${generateStars(product.rating)}
                    </div>
                    <span style="color: #9ca3af;">${product.rating} (${product.reviews} reviews)</span>
                </div>
                <p style="font-size: 1.125rem; color: #9ca3af; margin-bottom: 1.5rem;">
                    ${product.description}
                </p>
                ${product.features ? `
                    <div style="margin-bottom: 1.5rem;">
                        <h3 style="font-size: 1.125rem; margin-bottom: 0.75rem;">Key Features</h3>
                        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.75rem;">
                            ${product.features.map(feature => `
                                <div style="display: flex; align-items: center; gap: 0.5rem; padding: 0.75rem; background: rgba(255, 255, 255, 0.05); border-radius: 0.5rem; border: 1px solid rgba(255, 255, 255, 0.1);">
                                    <div style="width: 8px; height: 8px; background: linear-gradient(to right, #a78bfa, #ec4899); border-radius: 999px;"></div>
                                    <span style="font-size: 0.875rem; color: #d1d5db;">${feature}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                ${product.colors.length > 0 ? `
                    <div style="margin-bottom: 1.5rem;">
                        <h3 style="font-size: 1.125rem; margin-bottom: 0.75rem;">Available Colors</h3>
                        <div style="display: flex; gap: 0.75rem;">
                            ${product.colors.map(color => `
                                <div style="width: 40px; height: 40px; background-color: ${color}; border: 2px solid rgba(255, 255, 255, 0.2); border-radius: 999px; cursor: pointer; transition: transform 0.3s;"></div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}
                <div style="margin-top: auto;">
                    <div style="display: flex; align-items: baseline; gap: 0.75rem; margin-bottom: 1.5rem;">
                        <div style="font-size: 3rem; background: linear-gradient(to right, #a78bfa, #ec4899); -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent;">
                            $${product.price}
                        </div>
                        <div style="color: #6b7280; text-decoration: line-through;">
                            $${(product.price * 1.3).toFixed(2)}
                        </div>
                    </div>
                    <div style="display: flex; gap: 0.75rem; margin-bottom: 1.5rem;">
                        <button class="btn btn-primary" style="flex: 1;" onclick="addToCart('${product.id}'); closeModal();">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="9" cy="21" r="1"></circle>
                                <circle cx="20" cy="21" r="1"></circle>
                                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
                            </svg>
                            Add to Cart
                        </button>
                        <button class="btn btn-outline">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                            </svg>
                        </button>
                    </div>
                    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem;">
                        <div style="display: flex; flex-direction: column; align-items: center; padding: 0.75rem; background: rgba(255, 255, 255, 0.05); border-radius: 0.5rem; border: 1px solid rgba(255, 255, 255, 0.1);">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" stroke-width="2" style="margin-bottom: 0.5rem;">
                                <path d="M16 3h5v5"></path>
                                <path d="M8 3H3v5"></path>
                                <path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"></path>
                                <path d="m15 9 6-6"></path>
                            </svg>
                            <span style="font-size: 0.75rem; color: #9ca3af; text-align: center;">Free Shipping</span>
                        </div>
                        <div style="display: flex; flex-direction: column; align-items: center; padding: 0.75rem; background: rgba(255, 255, 255, 0.05); border-radius: 0.5rem; border: 1px solid rgba(255, 255, 255, 0.1);">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#60a5fa" stroke-width="2" style="margin-bottom: 0.5rem;">
                                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                            </svg>
                            <span style="font-size: 0.75rem; color: #9ca3af; text-align: center;">2 Year Warranty</span>
                        </div>
                        <div style="display: flex; flex-direction: column; align-items: center; padding: 0.75rem; background: rgba(255, 255, 255, 0.05); border-radius: 0.5rem; border: 1px solid rgba(255, 255, 255, 0.1);">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" style="margin-bottom: 0.5rem;">
                                <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"></path>
                                <path d="M21 3v5h-5"></path>
                            </svg>
                            <span style="font-size: 0.75rem; color: #9ca3af; text-align: center;">30 Day Returns</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    overlay.classList.add('active');
}

function closeModal() {
    const overlay = document.getElementById('modalOverlay');
    overlay.classList.remove('active');
}

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});
