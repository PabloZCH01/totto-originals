/**
 * TOTTO ORIGINALS - Products Management
 * ======================================
 * Gestión de productos en el panel de administración
 */

// Estado
let products = [];
let categories = [];
let brands = [];
let currentProductId = null;
let deleteProductId = null;

// Elementos del DOM
const elements = {
    productsTable: document.getElementById('productsTable'),
    emptyState: document.getElementById('emptyState'),
    productModal: document.getElementById('productModal'),
    deleteModal: document.getElementById('deleteModal'),
    productForm: document.getElementById('productForm'),
    modalTitle: document.getElementById('modalTitle'),
    
    // Filtros
    searchProducts: document.getElementById('searchProducts'),
    filterCategory: document.getElementById('filterCategory'),
    filterBrand: document.getElementById('filterBrand'),
    filterStock: document.getElementById('filterStock'),
    
    // Campos del formulario
    productId: document.getElementById('productId'),
    productName: document.getElementById('productName'),
    productPrice: document.getElementById('productPrice'),
    productCategory: document.getElementById('productCategory'),
    productBrand: document.getElementById('productBrand'),
    productStock: document.getElementById('productStock'),
    productStatus: document.getElementById('productStatus'),
    productImage: document.getElementById('productImage'),
    productDescription: document.getElementById('productDescription'),
    sizesCheckboxes: document.getElementById('sizesCheckboxes'),
    imagePreview: document.getElementById('imagePreview')
};

// Inicialización
document.addEventListener('DOMContentLoaded', async function() {
    await loadData();
    setupEventListeners();
    loadPendingOrdersCount();
    
    // Verificar si hay parámetros en la URL
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('action') === 'new') {
        openNewProductModal();
    } else if (urlParams.get('edit')) {
        const productId = urlParams.get('edit');
        openEditProductModal(productId);
    }
});

/**
 * Cargar datos iniciales
 */
async function loadData() {
    try {
        [products, categories, brands] = await Promise.all([
            db.getProducts(),
            db.getCategories(),
            db.getBrands()
        ]);
        
        renderFilters();
        renderProducts();
        renderSizeCheckboxes();
        
    } catch (error) {
        console.error('Error cargando datos:', error);
        showToast('Error al cargar los productos', 'error');
    }
}

/**
 * Configurar event listeners
 */
function setupEventListeners() {
    // Botones de agregar producto
    document.getElementById('addProductBtn')?.addEventListener('click', openNewProductModal);
    document.getElementById('addFirstProduct')?.addEventListener('click', openNewProductModal);
    
    // Modal
    document.getElementById('closeModal')?.addEventListener('click', () => closeModal(elements.productModal));
    document.getElementById('cancelBtn')?.addEventListener('click', () => closeModal(elements.productModal));
    elements.productModal?.addEventListener('click', (e) => {
        if (e.target === elements.productModal) closeModal(elements.productModal);
    });
    
    // Formulario
    elements.productForm?.addEventListener('submit', handleSubmit);
    
    // Preview de imagen
    elements.productImage?.addEventListener('input', updateImagePreview);
    
    // Filtros
    elements.searchProducts?.addEventListener('input', debounce(filterProducts, 300));
    elements.filterCategory?.addEventListener('change', filterProducts);
    elements.filterBrand?.addEventListener('change', filterProducts);
    elements.filterStock?.addEventListener('change', filterProducts);
    
    // Modal de eliminación
    document.getElementById('cancelDelete')?.addEventListener('click', () => closeModal(elements.deleteModal));
    document.getElementById('confirmDelete')?.addEventListener('click', handleDelete);
    elements.deleteModal?.addEventListener('click', (e) => {
        if (e.target === elements.deleteModal) closeModal(elements.deleteModal);
    });
}

/**
 * Renderizar filtros
 */
function renderFilters() {
    // Categorías
    elements.filterCategory.innerHTML = `
        <option value="">Todas las categorías</option>
        ${categories.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('')}
    `;
    
    // Marcas
    elements.filterBrand.innerHTML = `
        <option value="">Todas las marcas</option>
        ${brands.map(b => `<option value="${b.id}">${b.nombre}</option>`).join('')}
    `;
    
    // Selects del formulario
    elements.productCategory.innerHTML = `
        <option value="">Seleccionar...</option>
        ${categories.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('')}
    `;
    
    elements.productBrand.innerHTML = `
        <option value="">Seleccionar...</option>
        ${brands.map(b => `<option value="${b.id}">${b.nombre}</option>`).join('')}
    `;
}

/**
 * Renderizar checkboxes de tallas
 */
function renderSizeCheckboxes() {
    const sizes = CONFIG.SIZES || ['35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45'];
    
    elements.sizesCheckboxes.innerHTML = sizes.map(size => `
        <div class="size-checkbox">
            <input type="checkbox" id="size${size}" name="sizes" value="${size}">
            <label for="size${size}">${size}</label>
        </div>
    `).join('');
}

/**
 * Renderizar productos en la tabla
 */
function renderProducts() {
    let filteredProducts = [...products];
    
    // Aplicar filtros
    const search = elements.searchProducts?.value.toLowerCase() || '';
    const categoryFilter = elements.filterCategory?.value || '';
    const brandFilter = elements.filterBrand?.value || '';
    const stockFilter = elements.filterStock?.value || '';
    
    if (search) {
        filteredProducts = filteredProducts.filter(p => 
            p.nombre.toLowerCase().includes(search) ||
            p.descripcion?.toLowerCase().includes(search)
        );
    }
    
    if (categoryFilter) {
        filteredProducts = filteredProducts.filter(p => p.categoria_id == categoryFilter);
    }
    
    if (brandFilter) {
        filteredProducts = filteredProducts.filter(p => p.marca_id == brandFilter);
    }
    
    if (stockFilter === 'low') {
        filteredProducts = filteredProducts.filter(p => p.stock > 0 && p.stock < 10);
    } else if (stockFilter === 'out') {
        filteredProducts = filteredProducts.filter(p => p.stock === 0);
    }
    
    // Mostrar estado vacío o tabla
    if (filteredProducts.length === 0) {
        elements.productsTable.innerHTML = '';
        elements.emptyState.style.display = 'block';
    } else {
        elements.emptyState.style.display = 'none';
        elements.productsTable.innerHTML = filteredProducts.map(product => `
            <tr>
                <td>
                    <img src="${product.imagen}" alt="${product.nombre}" class="product-thumb"
                        onerror="this.src='https://via.placeholder.com/50x50?text=IMG'">
                </td>
                <td><strong>${product.nombre}</strong></td>
                <td>${product.categorias?.nombre || '-'}</td>
                <td>${product.marcas?.nombre || '-'}</td>
                <td><strong>${formatPrice(product.precio)}</strong></td>
                <td>${getStockBadge(product.stock)}</td>
                <td>
                    <span class="status-badge ${product.activo ? 'active' : 'inactive'}">
                        ${product.activo ? 'Activo' : 'Inactivo'}
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon edit" onclick="openEditProductModal(${product.id})" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon delete" onclick="openDeleteModal(${product.id})" title="Eliminar">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }
}

/**
 * Filtrar productos
 */
function filterProducts() {
    renderProducts();
}

/**
 * Abrir modal para nuevo producto
 */
function openNewProductModal() {
    currentProductId = null;
    elements.modalTitle.innerHTML = '<i class="fas fa-box"></i> Nuevo Producto';
    elements.productForm.reset();
    
    // Limpiar preview
    elements.imagePreview.querySelector('img').classList.remove('visible');
    elements.imagePreview.querySelector('span').style.display = 'block';
    
    // Desmarcar tallas
    document.querySelectorAll('input[name="sizes"]').forEach(cb => cb.checked = false);
    
    openModal(elements.productModal);
}

/**
 * Abrir modal para editar producto
 */
function openEditProductModal(productId) {
    const product = products.find(p => p.id == productId);
    if (!product) return;
    
    currentProductId = productId;
    elements.modalTitle.innerHTML = '<i class="fas fa-edit"></i> Editar Producto';
    
    // Llenar formulario
    elements.productId.value = product.id;
    elements.productName.value = product.nombre;
    elements.productPrice.value = product.precio;
    elements.productCategory.value = product.categoria_id || '';
    elements.productBrand.value = product.marca_id || '';
    elements.productStock.value = product.stock;
    elements.productStatus.value = product.activo ? 'true' : 'false';
    elements.productImage.value = product.imagen || '';
    elements.productDescription.value = product.descripcion || '';
    
    // Actualizar preview
    updateImagePreview();
    
    // Marcar tallas
    const productSizes = product.tallas || [];
    document.querySelectorAll('input[name="sizes"]').forEach(cb => {
        cb.checked = productSizes.includes(cb.value);
    });
    
    openModal(elements.productModal);
}

/**
 * Abrir modal de eliminación
 */
function openDeleteModal(productId) {
    deleteProductId = productId;
    openModal(elements.deleteModal);
}

/**
 * Actualizar preview de imagen
 */
function updateImagePreview() {
    const url = elements.productImage.value;
    const img = elements.imagePreview.querySelector('img');
    const span = elements.imagePreview.querySelector('span');
    
    if (url) {
        img.src = url;
        img.onload = () => {
            img.classList.add('visible');
            span.style.display = 'none';
        };
        img.onerror = () => {
            img.classList.remove('visible');
            span.style.display = 'block';
            span.textContent = 'URL de imagen inválida';
        };
    } else {
        img.classList.remove('visible');
        span.style.display = 'block';
        span.textContent = 'Vista previa de imagen';
    }
}

/**
 * Manejar envío del formulario
 */
async function handleSubmit(e) {
    e.preventDefault();
    
    // Obtener tallas seleccionadas
    const selectedSizes = Array.from(document.querySelectorAll('input[name="sizes"]:checked'))
        .map(cb => cb.value);
    
    const productData = {
        nombre: elements.productName.value,
        descripcion: elements.productDescription.value,
        precio: parseFloat(elements.productPrice.value),
        stock: parseInt(elements.productStock.value),
        imagen: elements.productImage.value,
        categoria_id: parseInt(elements.productCategory.value) || null,
        marca_id: parseInt(elements.productBrand.value) || null,
        tallas: selectedSizes,
        activo: elements.productStatus.value === 'true'
    };
    
    const submitBtn = elements.productForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
    
    try {
        if (currentProductId) {
            // Actualizar producto
            if (db.data) {
                // Modo demo
                const index = db.data.productos.findIndex(p => p.id == currentProductId);
                if (index > -1) {
                    db.data.productos[index] = {
                        ...db.data.productos[index],
                        ...productData,
                        categorias: categories.find(c => c.id == productData.categoria_id),
                        marcas: brands.find(b => b.id == productData.marca_id)
                    };
                }
            } else {
                await db.request('productos', {
                    method: 'PATCH',
                    query: `id=eq.${currentProductId}`,
                    data: productData
                });
            }
            showToast('Producto actualizado correctamente', 'success');
        } else {
            // Crear producto
            if (db.data) {
                // Modo demo
                const newProduct = {
                    id: Date.now(),
                    ...productData,
                    created_at: new Date().toISOString(),
                    categorias: categories.find(c => c.id == productData.categoria_id),
                    marcas: brands.find(b => b.id == productData.marca_id)
                };
                db.data.productos.push(newProduct);
            } else {
                await db.request('productos', {
                    method: 'POST',
                    data: productData
                });
            }
            showToast('Producto creado correctamente', 'success');
        }
        
        // Recargar datos y cerrar modal
        await loadData();
        closeModal(elements.productModal);
        
    } catch (error) {
        console.error('Error guardando producto:', error);
        showToast('Error al guardar el producto', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Producto';
    }
}

/**
 * Manejar eliminación de producto
 */
async function handleDelete() {
    if (!deleteProductId) return;
    
    const confirmBtn = document.getElementById('confirmDelete');
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Eliminando...';
    
    try {
        if (db.data) {
            // Modo demo
            db.data.productos = db.data.productos.filter(p => p.id != deleteProductId);
        } else {
            await db.request('productos', {
                method: 'DELETE',
                query: `id=eq.${deleteProductId}`
            });
        }
        
        showToast('Producto eliminado correctamente', 'success');
        
        // Recargar datos y cerrar modal
        await loadData();
        closeModal(elements.deleteModal);
        
    } catch (error) {
        console.error('Error eliminando producto:', error);
        showToast('Error al eliminar el producto', 'error');
    } finally {
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = '<i class="fas fa-trash"></i> Eliminar';
        deleteProductId = null;
    }
}

/**
 * Función debounce
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Exponer funciones globalmente
window.openEditProductModal = openEditProductModal;
window.openDeleteModal = openDeleteModal;
