/**
 * TOTTO ORIGINALS - Brands Management
 * =====================================
 * Gestión de marcas en el panel de administración
 */

// Estado
let brands = [];
let currentBrandId = null;
let deleteBrandId = null;

// Elementos del DOM
const elements = {
    brandsGrid: document.getElementById('brandsGrid'),
    emptyState: document.getElementById('emptyState'),
    brandModal: document.getElementById('brandModal'),
    deleteModal: document.getElementById('deleteModal'),
    brandForm: document.getElementById('brandForm'),
    modalTitle: document.getElementById('modalTitle'),
    
    // Búsqueda
    searchBrands: document.getElementById('searchBrands'),
    
    // Campos del formulario
    brandId: document.getElementById('brandId'),
    brandName: document.getElementById('brandName'),
    brandDescription: document.getElementById('brandDescription'),
    brandLogo: document.getElementById('brandLogo'),
    logoPreview: document.getElementById('logoPreview')
};

// Inicialización
document.addEventListener('DOMContentLoaded', async function() {
    await loadData();
    setupEventListeners();
    loadPendingOrdersCount();
});

/**
 * Cargar datos iniciales
 */
async function loadData() {
    try {
        brands = await db.getBrands();
        renderBrands();
        
    } catch (error) {
        console.error('Error cargando marcas:', error);
        showToast('Error al cargar las marcas', 'error');
    }
}

/**
 * Configurar event listeners
 */
function setupEventListeners() {
    // Botones de agregar
    document.getElementById('addBrandBtn')?.addEventListener('click', openNewBrandModal);
    document.getElementById('addFirstBrand')?.addEventListener('click', openNewBrandModal);
    
    // Búsqueda
    elements.searchBrands?.addEventListener('input', debounce(filterBrands, 300));
    
    // Modal
    document.getElementById('closeModal')?.addEventListener('click', () => closeModal(elements.brandModal));
    document.getElementById('cancelBtn')?.addEventListener('click', () => closeModal(elements.brandModal));
    elements.brandModal?.addEventListener('click', (e) => {
        if (e.target === elements.brandModal) closeModal(elements.brandModal);
    });
    
    // Formulario
    elements.brandForm?.addEventListener('submit', handleSubmit);
    
    // Preview de logo
    elements.brandLogo?.addEventListener('input', updateLogoPreview);
    
    // Modal de eliminación
    document.getElementById('cancelDelete')?.addEventListener('click', () => closeModal(elements.deleteModal));
    document.getElementById('confirmDelete')?.addEventListener('click', handleDelete);
    elements.deleteModal?.addEventListener('click', (e) => {
        if (e.target === elements.deleteModal) closeModal(elements.deleteModal);
    });
}

/**
 * Renderizar marcas
 */
function renderBrands() {
    let filteredBrands = [...brands];
    
    // Aplicar búsqueda
    const search = elements.searchBrands?.value.toLowerCase() || '';
    if (search) {
        filteredBrands = filteredBrands.filter(b => 
            b.nombre.toLowerCase().includes(search) ||
            b.descripcion?.toLowerCase().includes(search)
        );
    }
    
    // Mostrar estado vacío o grid
    if (filteredBrands.length === 0) {
        elements.brandsGrid.innerHTML = '';
        elements.emptyState.style.display = 'block';
    } else {
        elements.emptyState.style.display = 'none';
        elements.brandsGrid.innerHTML = filteredBrands.map(brand => `
            <div class="brand-card">
                <div class="brand-logo">
                    ${brand.logo 
                        ? `<img src="${brand.logo}" alt="${brand.nombre}" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                           <div class="brand-logo-fallback" style="display:none;"><i class="fas fa-tag"></i></div>`
                        : `<div class="brand-logo-fallback"><i class="fas fa-tag"></i></div>`
                    }
                </div>
                <div class="brand-info">
                    <h3>${brand.nombre}</h3>
                    <p>${brand.descripcion || 'Sin descripción'}</p>
                    <span class="product-count">${brand.producto_count || 0} productos</span>
                </div>
                <div class="brand-actions">
                    <button class="btn-icon edit" onclick="editBrand(${brand.id})" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete" onclick="openDeleteModal(${brand.id})" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
}

/**
 * Filtrar marcas
 */
function filterBrands() {
    renderBrands();
}

/**
 * Abrir modal para nueva marca
 */
function openNewBrandModal() {
    currentBrandId = null;
    elements.modalTitle.innerHTML = '<i class="fas fa-tag"></i> Nueva Marca';
    elements.brandForm.reset();
    
    // Limpiar preview
    const img = elements.logoPreview.querySelector('img');
    const fallback = elements.logoPreview.querySelector('.logo-fallback');
    if (img) img.style.display = 'none';
    if (fallback) fallback.style.display = 'flex';
    
    openModal(elements.brandModal);
}

/**
 * Abrir modal para editar marca
 */
function editBrand(brandId) {
    const brand = brands.find(b => b.id == brandId);
    if (!brand) return;
    
    currentBrandId = brandId;
    elements.modalTitle.innerHTML = '<i class="fas fa-edit"></i> Editar Marca';
    
    // Llenar formulario
    elements.brandId.value = brand.id;
    elements.brandName.value = brand.nombre;
    elements.brandDescription.value = brand.descripcion || '';
    elements.brandLogo.value = brand.logo || '';
    
    updateLogoPreview();
    openModal(elements.brandModal);
}

/**
 * Abrir modal de eliminación
 */
function openDeleteModal(brandId) {
    deleteBrandId = brandId;
    openModal(elements.deleteModal);
}

/**
 * Actualizar preview del logo
 */
function updateLogoPreview() {
    const url = elements.brandLogo.value;
    const img = elements.logoPreview.querySelector('img');
    const fallback = elements.logoPreview.querySelector('.logo-fallback');
    
    if (url) {
        img.src = url;
        img.onload = () => {
            img.style.display = 'block';
            fallback.style.display = 'none';
        };
        img.onerror = () => {
            img.style.display = 'none';
            fallback.style.display = 'flex';
            fallback.innerHTML = '<i class="fas fa-exclamation-triangle"></i>';
        };
    } else {
        img.style.display = 'none';
        fallback.style.display = 'flex';
        fallback.innerHTML = '<i class="fas fa-image"></i>';
    }
}

/**
 * Manejar envío del formulario
 */
async function handleSubmit(e) {
    e.preventDefault();
    
    const brandData = {
        nombre: elements.brandName.value,
        descripcion: elements.brandDescription.value,
        logo: elements.brandLogo.value || null
    };
    
    const submitBtn = elements.brandForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
    
    try {
        if (currentBrandId) {
            // Actualizar
            if (db.data) {
                const index = db.data.marcas.findIndex(b => b.id == currentBrandId);
                if (index > -1) {
                    db.data.marcas[index] = {
                        ...db.data.marcas[index],
                        ...brandData
                    };
                }
            } else {
                await db.request('marcas', {
                    method: 'PATCH',
                    query: `id=eq.${currentBrandId}`,
                    data: brandData
                });
            }
            showToast('Marca actualizada correctamente', 'success');
        } else {
            // Crear
            if (db.data) {
                const newBrand = {
                    id: Date.now(),
                    ...brandData,
                    created_at: new Date().toISOString(),
                    producto_count: 0
                };
                db.data.marcas.push(newBrand);
            } else {
                await db.request('marcas', {
                    method: 'POST',
                    data: brandData
                });
            }
            showToast('Marca creada correctamente', 'success');
        }
        
        await loadData();
        closeModal(elements.brandModal);
        
    } catch (error) {
        console.error('Error guardando marca:', error);
        showToast('Error al guardar la marca', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Guardar';
    }
}

/**
 * Manejar eliminación
 */
async function handleDelete() {
    if (!deleteBrandId) return;
    
    const confirmBtn = document.getElementById('confirmDelete');
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Eliminando...';
    
    try {
        if (db.data) {
            db.data.marcas = db.data.marcas.filter(b => b.id != deleteBrandId);
        } else {
            await db.request('marcas', {
                method: 'DELETE',
                query: `id=eq.${deleteBrandId}`
            });
        }
        
        showToast('Marca eliminada correctamente', 'success');
        
        await loadData();
        closeModal(elements.deleteModal);
        
    } catch (error) {
        console.error('Error eliminando marca:', error);
        showToast('Error al eliminar la marca', 'error');
    } finally {
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = '<i class="fas fa-trash"></i> Eliminar';
        deleteBrandId = null;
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
window.editBrand = editBrand;
window.openDeleteModal = openDeleteModal;
