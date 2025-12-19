/**
 * TOTTO ORIGINALS - Categories Management
 * =========================================
 * Gestión de categorías en el panel de administración
 */

// Estado
let categories = [];
let currentCategoryId = null;
let deleteCategoryId = null;

// Elementos del DOM
const elements = {
    categoriesGrid: document.getElementById('categoriesGrid'),
    emptyState: document.getElementById('emptyState'),
    categoryModal: document.getElementById('categoryModal'),
    deleteModal: document.getElementById('deleteModal'),
    categoryForm: document.getElementById('categoryForm'),
    modalTitle: document.getElementById('modalTitle'),
    
    // Búsqueda
    searchCategories: document.getElementById('searchCategories'),
    
    // Campos del formulario
    categoryId: document.getElementById('categoryId'),
    categoryName: document.getElementById('categoryName'),
    categoryDescription: document.getElementById('categoryDescription'),
    categoryIcon: document.getElementById('categoryIcon'),
    iconPreview: document.getElementById('iconPreview')
};

// Íconos disponibles
const availableIcons = [
    'fa-running', 'fa-shoe-prints', 'fa-hiking', 'fa-child', 
    'fa-female', 'fa-male', 'fa-tshirt', 'fa-socks',
    'fa-heart', 'fa-star', 'fa-fire', 'fa-bolt',
    'fa-futbol', 'fa-basketball-ball', 'fa-volleyball-ball', 'fa-football-ball'
];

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
        categories = await db.getCategories();
        renderCategories();
        
    } catch (error) {
        console.error('Error cargando categorías:', error);
        showToast('Error al cargar las categorías', 'error');
    }
}

/**
 * Configurar event listeners
 */
function setupEventListeners() {
    // Botones de agregar
    document.getElementById('addCategoryBtn')?.addEventListener('click', openNewCategoryModal);
    document.getElementById('addFirstCategory')?.addEventListener('click', openNewCategoryModal);
    
    // Búsqueda
    elements.searchCategories?.addEventListener('input', debounce(filterCategories, 300));
    
    // Modal
    document.getElementById('closeModal')?.addEventListener('click', () => closeModal(elements.categoryModal));
    document.getElementById('cancelBtn')?.addEventListener('click', () => closeModal(elements.categoryModal));
    elements.categoryModal?.addEventListener('click', (e) => {
        if (e.target === elements.categoryModal) closeModal(elements.categoryModal);
    });
    
    // Formulario
    elements.categoryForm?.addEventListener('submit', handleSubmit);
    
    // Preview de ícono
    elements.categoryIcon?.addEventListener('change', updateIconPreview);
    
    // Modal de eliminación
    document.getElementById('cancelDelete')?.addEventListener('click', () => closeModal(elements.deleteModal));
    document.getElementById('confirmDelete')?.addEventListener('click', handleDelete);
    elements.deleteModal?.addEventListener('click', (e) => {
        if (e.target === elements.deleteModal) closeModal(elements.deleteModal);
    });
    
    // Renderizar opciones de íconos
    renderIconOptions();
}

/**
 * Renderizar opciones de íconos
 */
function renderIconOptions() {
    const select = elements.categoryIcon;
    if (!select) return;
    
    select.innerHTML = `
        <option value="">Sin ícono</option>
        ${availableIcons.map(icon => `
            <option value="${icon}">${icon.replace('fa-', '').replace(/-/g, ' ')}</option>
        `).join('')}
    `;
}

/**
 * Renderizar categorías
 */
function renderCategories() {
    let filteredCategories = [...categories];
    
    // Aplicar búsqueda
    const search = elements.searchCategories?.value.toLowerCase() || '';
    if (search) {
        filteredCategories = filteredCategories.filter(c => 
            c.nombre.toLowerCase().includes(search) ||
            c.descripcion?.toLowerCase().includes(search)
        );
    }
    
    // Mostrar estado vacío o grid
    if (filteredCategories.length === 0) {
        elements.categoriesGrid.innerHTML = '';
        elements.emptyState.style.display = 'block';
    } else {
        elements.emptyState.style.display = 'none';
        elements.categoriesGrid.innerHTML = filteredCategories.map(category => `
            <div class="category-card">
                <div class="category-icon">
                    <i class="fas ${category.icono || 'fa-folder'}"></i>
                </div>
                <div class="category-info">
                    <h3>${category.nombre}</h3>
                    <p>${category.descripcion || 'Sin descripción'}</p>
                    <span class="product-count">${category.producto_count || 0} productos</span>
                </div>
                <div class="category-actions">
                    <button class="btn-icon edit" onclick="editCategory(${category.id})" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon delete" onclick="openDeleteModal(${category.id})" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
}

/**
 * Filtrar categorías
 */
function filterCategories() {
    renderCategories();
}

/**
 * Abrir modal para nueva categoría
 */
function openNewCategoryModal() {
    currentCategoryId = null;
    elements.modalTitle.innerHTML = '<i class="fas fa-folder-plus"></i> Nueva Categoría';
    elements.categoryForm.reset();
    updateIconPreview();
    openModal(elements.categoryModal);
}

/**
 * Abrir modal para editar categoría
 */
function editCategory(categoryId) {
    const category = categories.find(c => c.id == categoryId);
    if (!category) return;
    
    currentCategoryId = categoryId;
    elements.modalTitle.innerHTML = '<i class="fas fa-edit"></i> Editar Categoría';
    
    // Llenar formulario
    elements.categoryId.value = category.id;
    elements.categoryName.value = category.nombre;
    elements.categoryDescription.value = category.descripcion || '';
    elements.categoryIcon.value = category.icono || '';
    
    updateIconPreview();
    openModal(elements.categoryModal);
}

/**
 * Abrir modal de eliminación
 */
function openDeleteModal(categoryId) {
    deleteCategoryId = categoryId;
    openModal(elements.deleteModal);
}

/**
 * Actualizar preview del ícono
 */
function updateIconPreview() {
    const icon = elements.categoryIcon.value;
    elements.iconPreview.innerHTML = `<i class="fas ${icon || 'fa-folder'}"></i>`;
}

/**
 * Manejar envío del formulario
 */
async function handleSubmit(e) {
    e.preventDefault();
    
    const categoryData = {
        nombre: elements.categoryName.value,
        descripcion: elements.categoryDescription.value,
        icono: elements.categoryIcon.value || null
    };
    
    const submitBtn = elements.categoryForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
    
    try {
        if (currentCategoryId) {
            // Actualizar
            if (db.data) {
                const index = db.data.categorias.findIndex(c => c.id == currentCategoryId);
                if (index > -1) {
                    db.data.categorias[index] = {
                        ...db.data.categorias[index],
                        ...categoryData
                    };
                }
            } else {
                await db.request('categorias', {
                    method: 'PATCH',
                    query: `id=eq.${currentCategoryId}`,
                    data: categoryData
                });
            }
            showToast('Categoría actualizada correctamente', 'success');
        } else {
            // Crear
            if (db.data) {
                const newCategory = {
                    id: Date.now(),
                    ...categoryData,
                    created_at: new Date().toISOString(),
                    producto_count: 0
                };
                db.data.categorias.push(newCategory);
            } else {
                await db.request('categorias', {
                    method: 'POST',
                    data: categoryData
                });
            }
            showToast('Categoría creada correctamente', 'success');
        }
        
        await loadData();
        closeModal(elements.categoryModal);
        
    } catch (error) {
        console.error('Error guardando categoría:', error);
        showToast('Error al guardar la categoría', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-save"></i> Guardar';
    }
}

/**
 * Manejar eliminación
 */
async function handleDelete() {
    if (!deleteCategoryId) return;
    
    const confirmBtn = document.getElementById('confirmDelete');
    confirmBtn.disabled = true;
    confirmBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Eliminando...';
    
    try {
        if (db.data) {
            db.data.categorias = db.data.categorias.filter(c => c.id != deleteCategoryId);
        } else {
            await db.request('categorias', {
                method: 'DELETE',
                query: `id=eq.${deleteCategoryId}`
            });
        }
        
        showToast('Categoría eliminada correctamente', 'success');
        
        await loadData();
        closeModal(elements.deleteModal);
        
    } catch (error) {
        console.error('Error eliminando categoría:', error);
        showToast('Error al eliminar la categoría', 'error');
    } finally {
        confirmBtn.disabled = false;
        confirmBtn.innerHTML = '<i class="fas fa-trash"></i> Eliminar';
        deleteCategoryId = null;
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
window.editCategory = editCategory;
window.openDeleteModal = openDeleteModal;
