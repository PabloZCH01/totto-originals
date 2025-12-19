/**
 * TOTTO ORIGINALS - Aplicación Principal
 * =======================================
 * Lógica principal del catálogo público
 */

// ============================================
// ESTADO DE LA APLICACIÓN
// ============================================
const state = {
    products: [],
    categories: [],
    brands: [],
    filters: {
        category: '',
        brand: '',
        search: '',
        sort: 'newest'
    },
    currentProduct: null
};

// ============================================
// ELEMENTOS DEL DOM
// ============================================
const elements = {
    // Productos
    productsGrid: document.getElementById('productsGrid'),
    productsCount: document.getElementById('productsCount'),
    loadingSpinner: document.getElementById('loadingSpinner'),
    noProducts: document.getElementById('noProducts'),
    
    // Filtros
    filterCategory: document.getElementById('filterCategory'),
    filterBrand: document.getElementById('filterBrand'),
    filterSort: document.getElementById('filterSort'),
    searchInput: document.getElementById('searchInput'),
    clearFilters: document.getElementById('clearFilters'),
    
    // Modal de producto
    productModal: document.getElementById('productModal'),
    closeProductModal: document.getElementById('closeProductModal'),
    modalProductImage: document.getElementById('modalProductImage'),
    modalProductBrand: document.getElementById('modalProductBrand'),
    modalProductName: document.getElementById('modalProductName'),
    modalProductDescription: document.getElementById('modalProductDescription'),
    modalProductPrice: document.getElementById('modalProductPrice'),
    modalProductStock: document.getElementById('modalProductStock'),
    modalProductBadge: document.getElementById('modalProductBadge'),
    modalSizesGrid: document.getElementById('modalSizesGrid'),
    modalQuantity: document.getElementById('modalQuantity'),
    qtyMinus: document.getElementById('qtyMinus'),
    qtyPlus: document.getElementById('qtyPlus'),
    modalAddToCart: document.getElementById('modalAddToCart'),
    
    // Modal del carrito
    cartBtn: document.getElementById('cartBtn'),
    cartModal: document.getElementById('cartModal'),
    closeCartModal: document.getElementById('closeCartModal'),
    checkoutBtn: document.getElementById('checkoutBtn'),
    
    // Modal de checkout
    checkoutModal: document.getElementById('checkoutModal'),
    closeCheckoutModal: document.getElementById('closeCheckoutModal'),
    checkoutForm: document.getElementById('checkoutForm'),
    
    // Modal de confirmación
    orderConfirmModal: document.getElementById('orderConfirmModal'),
    orderCode: document.getElementById('orderCode'),
    orderWhatsApp: document.getElementById('orderWhatsApp'),
    continueShopping: document.getElementById('continueShopping'),
    
    // Modal de seguimiento
    trackModal: document.getElementById('trackModal'),
    closeTrackModal: document.getElementById('closeTrackModal'),
    trackOrderBtn: document.getElementById('trackOrderBtn'),
    trackOrderCode: document.getElementById('trackOrderCode'),
    searchOrderBtn: document.getElementById('searchOrderBtn'),
    trackResult: document.getElementById('trackResult'),
    footerTrackOrder: document.getElementById('footerTrackOrder')
};

// ============================================
// INICIALIZACIÓN
// ============================================
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 Iniciando TOTTO ORIGINALS...');
    
    // Cargar datos iniciales
    await loadInitialData();
    
    // Configurar event listeners
    setupEventListeners();
    
    // Actualizar UI del carrito
    cart.updateUI();
    
    console.log('✅ Aplicación iniciada correctamente');
});

/**
 * Carga los datos iniciales (categorías, marcas, productos)
 */
async function loadInitialData() {
    try {
        showLoading(true);
        
        // Cargar en paralelo
        const [categories, brands, products] = await Promise.all([
            db.getCategories(),
            db.getBrands(),
            db.getProducts({ available: true })
        ]);
        
        state.categories = categories;
        state.brands = brands;
        state.products = products;
        
        // Renderizar filtros
        renderFilters();
        
        // Renderizar productos
        renderProducts();
        
    } catch (error) {
        console.error('Error cargando datos:', error);
        showToast(CONFIG.MESSAGES.loadingError, 'error');
    } finally {
        showLoading(false);
    }
}

/**
 * Configura todos los event listeners
 */
function setupEventListeners() {
    // Filtros
    elements.filterCategory?.addEventListener('change', handleFilterChange);
    elements.filterBrand?.addEventListener('change', handleFilterChange);
    elements.filterSort?.addEventListener('change', handleFilterChange);
    elements.clearFilters?.addEventListener('click', clearFilters);
    
    // Búsqueda con debounce
    let searchTimeout;
    elements.searchInput?.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            state.filters.search = e.target.value;
            filterAndRenderProducts();
        }, 300);
    });
    
    // Modal de producto
    elements.closeProductModal?.addEventListener('click', () => closeModal(elements.productModal));
    elements.productModal?.addEventListener('click', (e) => {
        if (e.target === elements.productModal) closeModal(elements.productModal);
    });
    
    // Cantidad en modal
    elements.qtyMinus?.addEventListener('click', () => updateModalQuantity(-1));
    elements.qtyPlus?.addEventListener('click', () => updateModalQuantity(1));
    elements.modalQuantity?.addEventListener('change', validateModalQuantity);
    
    // Agregar al carrito desde modal
    elements.modalAddToCart?.addEventListener('click', addToCartFromModal);
    
    // Modal del carrito
    elements.cartBtn?.addEventListener('click', () => openModal(elements.cartModal));
    elements.closeCartModal?.addEventListener('click', () => closeModal(elements.cartModal));
    elements.cartModal?.addEventListener('click', (e) => {
        if (e.target === elements.cartModal) closeModal(elements.cartModal);
    });
    
    // Checkout
    elements.checkoutBtn?.addEventListener('click', openCheckout);
    elements.closeCheckoutModal?.addEventListener('click', () => closeModal(elements.checkoutModal));
    elements.checkoutModal?.addEventListener('click', (e) => {
        if (e.target === elements.checkoutModal) closeModal(elements.checkoutModal);
    });
    elements.checkoutForm?.addEventListener('submit', handleCheckoutSubmit);
    
    // Confirmación de pedido
    elements.continueShopping?.addEventListener('click', () => {
        closeModal(elements.orderConfirmModal);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    // Seguimiento de pedido
    elements.trackOrderBtn?.addEventListener('click', () => openModal(elements.trackModal));
    elements.footerTrackOrder?.addEventListener('click', (e) => {
        e.preventDefault();
        openModal(elements.trackModal);
    });
    elements.closeTrackModal?.addEventListener('click', () => closeModal(elements.trackModal));
    elements.trackModal?.addEventListener('click', (e) => {
        if (e.target === elements.trackModal) closeModal(elements.trackModal);
    });
    elements.searchOrderBtn?.addEventListener('click', searchOrder);
    elements.trackOrderCode?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchOrder();
    });
    
    // Cerrar modales con Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });
}

// ============================================
// RENDERIZADO DE PRODUCTOS
// ============================================

/**
 * Renderiza los filtros de categorías y marcas
 */
function renderFilters() {
    // Categorías
    if (elements.filterCategory) {
        elements.filterCategory.innerHTML = `
            <option value="">Todas las categorías</option>
            ${state.categories.map(cat => `
                <option value="${cat.id}">${cat.nombre}</option>
            `).join('')}
        `;
    }
    
    // Marcas
    if (elements.filterBrand) {
        elements.filterBrand.innerHTML = `
            <option value="">Todas las marcas</option>
            ${state.brands.map(brand => `
                <option value="${brand.id}">${brand.nombre}</option>
            `).join('')}
        `;
    }
}

/**
 * Renderiza los productos en el grid
 */
function renderProducts() {
    let products = [...state.products];
    
    // Aplicar filtros
    if (state.filters.category) {
        products = products.filter(p => p.categoria_id == state.filters.category);
    }
    if (state.filters.brand) {
        products = products.filter(p => p.marca_id == state.filters.brand);
    }
    if (state.filters.search) {
        const search = state.filters.search.toLowerCase();
        products = products.filter(p => 
            p.nombre.toLowerCase().includes(search) ||
            p.descripcion?.toLowerCase().includes(search) ||
            p.marcas?.nombre.toLowerCase().includes(search)
        );
    }
    
    // Aplicar ordenamiento
    switch (state.filters.sort) {
        case 'price-low':
            products.sort((a, b) => a.precio - b.precio);
            break;
        case 'price-high':
            products.sort((a, b) => b.precio - a.precio);
            break;
        case 'name':
            products.sort((a, b) => a.nombre.localeCompare(b.nombre));
            break;
        default: // newest
            // Ya vienen ordenados por fecha
            break;
    }
    
    // Actualizar contador
    elements.productsCount.textContent = products.length;
    
    // Renderizar
    if (products.length === 0) {
        elements.productsGrid.innerHTML = '';
        elements.noProducts.style.display = 'block';
    } else {
        elements.noProducts.style.display = 'none';
        elements.productsGrid.innerHTML = products.map(product => createProductCard(product)).join('');
        
        // Agregar event listeners a las tarjetas
        attachProductCardListeners();
        
        // Cargar imágenes con fade in
        loadProductImages();
    }
}

/**
 * Crea el HTML de una tarjeta de producto
 */
function createProductCard(product) {
    const isAvailable = product.stock > 0;
    
    return `
        <div class="product-card" data-product-id="${product.id}">
            <div class="product-card-image">
                <img data-src="${product.imagen}" alt="${product.nombre}" loading="lazy">
                <span class="product-badge ${isAvailable ? '' : 'out-of-stock'}">
                    ${isAvailable ? 'DISPONIBLE' : 'AGOTADO'}
                </span>
            </div>
            <div class="product-card-info">
                <span class="product-brand">${product.marcas?.nombre || ''}</span>
                <h3 class="product-name">${product.nombre}</h3>
                <div class="product-price">${formatPrice(product.precio)}</div>
                <div class="product-stock">
                    <i class="fas fa-check-circle"></i>
                    ${product.stock} disponibles
                </div>
                <button class="btn-add-to-cart" ${!isAvailable ? 'disabled' : ''}>
                    <i class="fas fa-shopping-cart"></i>
                    ${isAvailable ? 'Agregar al carrito' : 'Sin stock'}
                </button>
            </div>
        </div>
    `;
}

/**
 * Agrega event listeners a las tarjetas de producto
 */
function attachProductCardListeners() {
    document.querySelectorAll('.product-card').forEach(card => {
        // Click en la tarjeta (excepto el botón)
        card.addEventListener('click', (e) => {
            if (!e.target.closest('.btn-add-to-cart')) {
                const productId = card.dataset.productId;
                openProductModal(productId);
            }
        });
        
        // Click en el botón de agregar
        const addBtn = card.querySelector('.btn-add-to-cart');
        addBtn?.addEventListener('click', (e) => {
            e.stopPropagation();
            const productId = card.dataset.productId;
            openProductModal(productId);
        });
    });
}

/**
 * Carga las imágenes de productos con lazy loading
 */
function loadProductImages() {
    const images = document.querySelectorAll('.product-card-image img[data-src]');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.onload = () => img.classList.add('loaded');
                img.onerror = () => {
                    img.src = 'https://via.placeholder.com/300x300?text=Imagen+no+disponible';
                    img.classList.add('loaded');
                };
                observer.unobserve(img);
            }
        });
    });
    
    images.forEach(img => observer.observe(img));
}

// ============================================
// FILTROS
// ============================================

function handleFilterChange() {
    state.filters.category = elements.filterCategory?.value || '';
    state.filters.brand = elements.filterBrand?.value || '';
    state.filters.sort = elements.filterSort?.value || 'newest';
    
    filterAndRenderProducts();
}

function clearFilters() {
    state.filters = {
        category: '',
        brand: '',
        search: '',
        sort: 'newest'
    };
    
    if (elements.filterCategory) elements.filterCategory.value = '';
    if (elements.filterBrand) elements.filterBrand.value = '';
    if (elements.filterSort) elements.filterSort.value = 'newest';
    if (elements.searchInput) elements.searchInput.value = '';
    
    filterAndRenderProducts();
}

function filterAndRenderProducts() {
    renderProducts();
}

// ============================================
// MODAL DE PRODUCTO
// ============================================

async function openProductModal(productId) {
    const product = state.products.find(p => p.id == productId);
    if (!product) return;
    
    state.currentProduct = product;
    
    // Llenar datos del modal
    elements.modalProductImage.src = product.imagen;
    elements.modalProductImage.onerror = () => {
        elements.modalProductImage.src = 'https://via.placeholder.com/400x400?text=Imagen+no+disponible';
    };
    elements.modalProductBrand.textContent = product.marcas?.nombre || '';
    elements.modalProductName.textContent = product.nombre;
    elements.modalProductDescription.textContent = product.descripcion || '';
    elements.modalProductPrice.textContent = formatPrice(product.precio);
    elements.modalProductStock.innerHTML = `
        <i class="fas fa-check-circle"></i> Stock disponible: ${product.stock} unidades
    `;
    
    // Badge
    if (product.stock > 0) {
        elements.modalProductBadge.textContent = 'DISPONIBLE';
        elements.modalProductBadge.classList.remove('out-of-stock');
    } else {
        elements.modalProductBadge.textContent = 'AGOTADO';
        elements.modalProductBadge.classList.add('out-of-stock');
    }
    
    // Tallas
    const sizes = product.tallas || CONFIG.SIZES;
    elements.modalSizesGrid.innerHTML = sizes.map(size => `
        <button class="size-btn" data-size="${size}">${size}</button>
    `).join('');
    
    // Event listeners para tallas
    document.querySelectorAll('.size-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    
    // Reset cantidad
    elements.modalQuantity.value = 1;
    elements.modalQuantity.max = product.stock;
    
    // Abrir modal
    openModal(elements.productModal);
}

function updateModalQuantity(delta) {
    const input = elements.modalQuantity;
    let value = parseInt(input.value) + delta;
    const max = state.currentProduct?.stock || 1;
    
    value = Math.max(1, Math.min(value, max));
    input.value = value;
}

function validateModalQuantity() {
    const input = elements.modalQuantity;
    let value = parseInt(input.value);
    const max = state.currentProduct?.stock || 1;
    
    if (isNaN(value) || value < 1) value = 1;
    if (value > max) value = max;
    
    input.value = value;
}

function addToCartFromModal() {
    if (!state.currentProduct) return;
    
    // Verificar talla seleccionada
    const selectedSize = document.querySelector('.size-btn.active');
    if (!selectedSize) {
        showToast(CONFIG.MESSAGES.selectSize, 'warning');
        return;
    }
    
    const size = selectedSize.dataset.size;
    const quantity = parseInt(elements.modalQuantity.value);
    
    // Agregar al carrito
    const result = cart.addItem(state.currentProduct, size, quantity);
    
    if (result.success) {
        showToast(result.message, 'success');
        closeModal(elements.productModal);
    } else {
        showToast(result.message, 'error');
    }
}

// ============================================
// CHECKOUT
// ============================================

function openCheckout() {
    if (cart.isEmpty()) {
        showToast('Tu carrito está vacío', 'warning');
        return;
    }
    
    closeModal(elements.cartModal);
    cart.renderOrderSummary();
    openModal(elements.checkoutModal);
}

async function handleCheckoutSubmit(e) {
    e.preventDefault();
    
    // Validar campos
    const formData = {
        nombre: document.getElementById('customerName').value.trim(),
        dni: document.getElementById('customerDNI').value.trim(),
        telefono: document.getElementById('customerPhone').value.trim(),
        email: document.getElementById('customerEmail').value.trim(),
        departamento: document.getElementById('customerDepartment').value,
        distrito: document.getElementById('customerDistrict').value.trim(),
        direccion: document.getElementById('customerAddress').value.trim(),
        referencia: document.getElementById('customerReference').value.trim(),
        notas: document.getElementById('customerNotes').value.trim()
    };
    
    // Validaciones
    if (!formData.nombre || !formData.dni || !formData.telefono || 
        !formData.departamento || !formData.distrito || !formData.direccion) {
        showToast(CONFIG.MESSAGES.requiredFields, 'error');
        return;
    }
    
    if (!validateDNI(formData.dni)) {
        showToast(CONFIG.MESSAGES.invalidDNI, 'error');
        return;
    }
    
    if (!validatePhone(formData.telefono)) {
        showToast(CONFIG.MESSAGES.invalidPhone, 'error');
        return;
    }
    
    if (!validateEmail(formData.email)) {
        showToast(CONFIG.MESSAGES.invalidEmail, 'error');
        return;
    }
    
    // Deshabilitar botón
    const submitBtn = elements.checkoutForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
    
    try {
        // Generar código de pedido
        const orderCode = generateOrderCode();
        
        // Preparar items del carrito como JSON
        const cartItems = cart.items.map(item => ({
            producto_id: item.productId,
            nombre: item.name,
            imagen: item.image,
            talla: item.size,
            cantidad: item.quantity,
            precio: item.price
        }));
        
        // Construir dirección completa
        const direccionCompleta = `${formData.direccion}, ${formData.distrito}, ${formData.departamento}${formData.referencia ? ' (Ref: ' + formData.referencia + ')' : ''}`;
        
        // Crear pedido (campos que existen en la tabla)
        const orderData = {
            codigo: orderCode,
            cliente_nombre: formData.nombre,
            cliente_telefono: formData.telefono,
            cliente_email: formData.email || null,
            direccion: direccionCompleta,
            notas: formData.notas || null,
            subtotal: cart.getTotal(),
            total: cart.getTotal(),
            estado: 'pending',
            items: cartItems
        };
        
        const order = await db.createOrder(orderData);
        
        // Limpiar carrito
        cart.clear();
        
        // Cerrar checkout y mostrar confirmación
        closeModal(elements.checkoutModal);
        
        // Mostrar modal de confirmación
        elements.orderCode.textContent = orderCode;
        elements.orderWhatsApp.onclick = () => {
            window.open(getWhatsAppURL(orderCode, formData.nombre, orderData.total), '_blank');
        };
        
        openModal(elements.orderConfirmModal);
        
        // Limpiar formulario
        elements.checkoutForm.reset();
        
    } catch (error) {
        console.error('Error al procesar pedido:', error);
        showToast(CONFIG.MESSAGES.orderError, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Confirmar Pedido';
    }
}

// ============================================
// SEGUIMIENTO DE PEDIDO
// ============================================

async function searchOrder() {
    const code = elements.trackOrderCode.value.trim().toUpperCase();
    
    if (!code) {
        showToast('Ingresa un código de pedido', 'warning');
        return;
    }
    
    elements.searchOrderBtn.disabled = true;
    elements.searchOrderBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
    
    try {
        const order = await db.getOrderByCode(code);
        
        if (order) {
            renderOrderTracking(order);
            elements.trackResult.style.display = 'block';
        } else {
            elements.trackResult.style.display = 'none';
            showToast(CONFIG.MESSAGES.orderNotFound, 'error');
        }
    } catch (error) {
        console.error('Error buscando pedido:', error);
        showToast(CONFIG.MESSAGES.connectionError, 'error');
    } finally {
        elements.searchOrderBtn.disabled = false;
        elements.searchOrderBtn.innerHTML = '<i class="fas fa-search"></i> Buscar';
    }
}

function renderOrderTracking(order) {
    const status = CONFIG.ORDER.statuses[order.estado] || CONFIG.ORDER.statuses.pending;
    
    elements.trackResult.innerHTML = `
        <div class="track-status">
            <div class="status-icon ${order.estado}">
                <i class="fas fa-${status.icon}"></i>
            </div>
            <div class="track-info">
                <h4>Pedido ${order.codigo}</h4>
                <p>Estado: <strong style="color: ${status.color}">${status.label}</strong></p>
            </div>
        </div>
        <div class="track-details">
            <p><strong>Cliente:</strong> ${order.cliente_nombre}</p>
            <p><strong>Total:</strong> ${formatPrice(order.total)}</p>
            <p><strong>Fecha:</strong> ${new Date(order.created_at).toLocaleDateString('es-PE')}</p>
        </div>
        <div class="track-timeline">
            ${renderOrderTimeline(order.estado)}
        </div>
    `;
}

function renderOrderTimeline(currentStatus) {
    const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
    const statusNames = ['Pendiente', 'Confirmado', 'En preparación', 'Enviado', 'Entregado'];
    const currentIndex = statuses.indexOf(currentStatus);
    
    return statuses.map((status, index) => `
        <div class="timeline-item">
            <div class="timeline-dot ${index <= currentIndex ? 'active' : ''}"></div>
            <div class="timeline-content">
                <h5>${statusNames[index]}</h5>
            </div>
        </div>
    `).join('');
}

// ============================================
// UTILIDADES
// ============================================

function showLoading(show) {
    if (elements.loadingSpinner) {
        elements.loadingSpinner.style.display = show ? 'flex' : 'none';
    }
    if (elements.productsGrid) {
        elements.productsGrid.style.display = show ? 'none' : 'grid';
    }
}

function openModal(modal) {
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modal) {
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

function closeAllModals() {
    document.querySelectorAll('.modal-overlay.active').forEach(modal => {
        closeModal(modal);
    });
}

// Crear partículas de fondo
function createParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 10 + 5}px;
            height: ${Math.random() * 10 + 5}px;
            background: rgba(255, 107, 53, ${Math.random() * 0.1});
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: float ${Math.random() * 10 + 10}s ease-in-out infinite;
        `;
        container.appendChild(particle);
    }
}

// Inicializar partículas
createParticles();
