/**
 * TOTTO ORIGINALS - Carrito de Compras
 * =====================================
 * Manejo del carrito de compras con persistencia local
 */

class ShoppingCart {
    constructor() {
        this.items = [];
        this.loadFromStorage();
    }

    /**
     * Carga el carrito desde localStorage
     */
    loadFromStorage() {
        const saved = localStorage.getItem('totto_cart');
        if (saved) {
            try {
                this.items = JSON.parse(saved);
            } catch (e) {
                this.items = [];
            }
        }
    }

    /**
     * Guarda el carrito en localStorage
     */
    saveToStorage() {
        localStorage.setItem('totto_cart', JSON.stringify(this.items));
    }

    /**
     * Agrega un producto al carrito
     */
    addItem(product, size, quantity = 1) {
        // Buscar si ya existe el mismo producto con la misma talla
        const existingIndex = this.items.findIndex(
            item => item.productId === product.id && item.size === size
        );

        if (existingIndex > -1) {
            // Actualizar cantidad
            const newQty = this.items[existingIndex].quantity + quantity;
            if (newQty <= product.stock) {
                this.items[existingIndex].quantity = newQty;
            } else {
                return { success: false, message: CONFIG.MESSAGES.maxStock };
            }
        } else {
            // Agregar nuevo item
            this.items.push({
                productId: product.id,
                name: product.nombre,
                brand: product.marcas?.nombre || '',
                price: product.precio,
                image: product.imagen,
                size: size,
                quantity: quantity,
                stock: product.stock
            });
        }

        this.saveToStorage();
        this.updateUI();
        return { success: true, message: CONFIG.MESSAGES.addedToCart };
    }

    /**
     * Elimina un item del carrito
     */
    removeItem(productId, size) {
        this.items = this.items.filter(
            item => !(item.productId === productId && item.size === size)
        );
        this.saveToStorage();
        this.updateUI();
    }

    /**
     * Actualiza la cantidad de un item
     */
    updateQuantity(productId, size, quantity) {
        const item = this.items.find(
            item => item.productId === productId && item.size === size
        );
        
        if (item) {
            if (quantity <= 0) {
                this.removeItem(productId, size);
            } else if (quantity <= item.stock) {
                item.quantity = quantity;
                this.saveToStorage();
                this.updateUI();
            }
        }
    }

    /**
     * Obtiene el total de items en el carrito
     */
    getTotalItems() {
        return this.items.reduce((sum, item) => sum + item.quantity, 0);
    }

    /**
     * Obtiene el total a pagar
     */
    getTotal() {
        return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }

    /**
     * Vacía el carrito
     */
    clear() {
        this.items = [];
        this.saveToStorage();
        this.updateUI();
    }

    /**
     * Verifica si el carrito está vacío
     */
    isEmpty() {
        return this.items.length === 0;
    }

    /**
     * Actualiza la UI del carrito
     */
    updateUI() {
        // Actualizar contador del carrito
        const cartCount = document.getElementById('cartCount');
        if (cartCount) {
            const total = this.getTotalItems();
            cartCount.textContent = total;
            cartCount.classList.toggle('pulse', total > 0);
        }

        // Actualizar contenido del modal del carrito
        this.renderCartModal();
    }

    /**
     * Renderiza el contenido del modal del carrito
     */
    renderCartModal() {
        const cartBody = document.getElementById('cartBody');
        const cartEmpty = document.getElementById('cartEmpty');
        const cartFooter = document.getElementById('cartFooter');
        const cartTotal = document.getElementById('cartTotal');

        if (!cartBody) return;

        if (this.isEmpty()) {
            cartBody.style.display = 'none';
            cartEmpty.style.display = 'block';
            cartFooter.style.display = 'none';
        } else {
            cartBody.style.display = 'block';
            cartEmpty.style.display = 'none';
            cartFooter.style.display = 'block';

            cartBody.innerHTML = this.items.map(item => `
                <div class="cart-item" data-product-id="${item.productId}" data-size="${item.size}">
                    <div class="cart-item-image">
                        <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/80x80?text=Imagen'">
                    </div>
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>${item.brand} - Talla: ${item.size}</p>
                        <span class="item-price">${formatPrice(item.price)}</span>
                    </div>
                    <div class="cart-item-actions">
                        <div class="cart-item-qty">
                            <button class="qty-decrease" data-product-id="${item.productId}" data-size="${item.size}">
                                <i class="fas fa-minus"></i>
                            </button>
                            <span>${item.quantity}</span>
                            <button class="qty-increase" data-product-id="${item.productId}" data-size="${item.size}">
                                <i class="fas fa-plus"></i>
                            </button>
                        </div>
                        <button class="btn-remove-item" data-product-id="${item.productId}" data-size="${item.size}">
                            <i class="fas fa-trash-alt"></i> Eliminar
                        </button>
                    </div>
                </div>
            `).join('');

            cartTotal.textContent = formatPrice(this.getTotal());

            // Agregar event listeners
            this.attachCartEventListeners();
        }
    }

    /**
     * Agrega event listeners a los elementos del carrito
     */
    attachCartEventListeners() {
        // Botones de disminuir cantidad
        document.querySelectorAll('.qty-decrease').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(btn.dataset.productId);
                const size = btn.dataset.size;
                const item = this.items.find(i => i.productId === productId && i.size === size);
                if (item) {
                    this.updateQuantity(productId, size, item.quantity - 1);
                }
            });
        });

        // Botones de aumentar cantidad
        document.querySelectorAll('.qty-increase').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(btn.dataset.productId);
                const size = btn.dataset.size;
                const item = this.items.find(i => i.productId === productId && i.size === size);
                if (item && item.quantity < item.stock) {
                    this.updateQuantity(productId, size, item.quantity + 1);
                } else {
                    showToast(CONFIG.MESSAGES.maxStock, 'warning');
                }
            });
        });

        // Botones de eliminar
        document.querySelectorAll('.btn-remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const productId = parseInt(btn.dataset.productId);
                const size = btn.dataset.size;
                this.removeItem(productId, size);
                showToast(CONFIG.MESSAGES.removedFromCart, 'info');
            });
        });
    }

    /**
     * Renderiza el resumen del pedido en checkout
     */
    renderOrderSummary() {
        const summaryItems = document.getElementById('summaryItems');
        const summarySubtotal = document.getElementById('summarySubtotal');
        const summaryTotal = document.getElementById('summaryTotal');

        if (!summaryItems) return;

        summaryItems.innerHTML = this.items.map(item => `
            <div class="summary-item">
                <span>${item.name} (${item.size}) x${item.quantity}</span>
                <span>${formatPrice(item.price * item.quantity)}</span>
            </div>
        `).join('');

        const total = this.getTotal();
        summarySubtotal.textContent = formatPrice(total);
        summaryTotal.textContent = formatPrice(total);
    }
}

// Crear instancia global del carrito
const cart = new ShoppingCart();
window.cart = cart;

/**
 * Muestra una notificación toast
 */
function showToast(message, type = 'success') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const icons = {
        success: 'check-circle',
        error: 'exclamation-circle',
        warning: 'exclamation-triangle',
        info: 'info-circle'
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas fa-${icons[type]}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    // Eliminar después de 3 segundos
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

window.showToast = showToast;
