/**
 * TOTTO ORIGINALS - Admin Common Functions
 * =========================================
 * Funciones comunes para el panel de administración
 */

// Verificar autenticación
document.addEventListener('DOMContentLoaded', function() {
    const isLogged = sessionStorage.getItem('admin_logged');
    const currentPage = window.location.pathname;
    
    // Si no está en la página de login y no está autenticado, redirigir
    if (!currentPage.includes('login.html') && !isLogged) {
        window.location.href = 'login.html';
        return;
    }
    
    // Si está en login y ya está autenticado, ir al dashboard
    if (currentPage.includes('login.html') && isLogged) {
        window.location.href = 'dashboard.html';
        return;
    }
    
    // Mostrar nombre del admin
    const adminName = document.getElementById('adminName');
    if (adminName) {
        adminName.textContent = sessionStorage.getItem('admin_name') || 'Administrador';
    }
    
    // Configurar sidebar toggle
    setupSidebar();
    
    // Configurar logout
    setupLogout();
});

/**
 * Configurar sidebar
 */
function setupSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }
    
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }
    
    // Cerrar sidebar al hacer click fuera en móvil
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 992) {
            if (!sidebar.contains(e.target) && !mobileMenuBtn?.contains(e.target)) {
                sidebar.classList.remove('open');
            }
        }
    });
}

/**
 * Configurar logout
 */
function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            sessionStorage.clear();
            window.location.href = 'login.html';
        });
    }
}

/**
 * Mostrar toast notification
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

    setTimeout(() => {
        toast.remove();
    }, 3000);
}

/**
 * Abrir modal
 */
function openModal(modal) {
    if (modal) {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

/**
 * Cerrar modal
 */
function closeModal(modal) {
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
}

/**
 * Formatear precio
 */
function formatPrice(price) {
    return `S/ ${parseFloat(price).toFixed(2)}`;
}

/**
 * Formatear fecha
 */
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

/**
 * Formatear fecha y hora
 */
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

/**
 * Obtener estado del pedido
 */
function getStatusBadge(status) {
    const statuses = {
        pending: { label: 'Pendiente', class: 'pending', icon: 'clock' },
        confirmed: { label: 'Confirmado', class: 'confirmed', icon: 'check-circle' },
        processing: { label: 'En preparación', class: 'processing', icon: 'box' },
        shipped: { label: 'Enviado', class: 'shipped', icon: 'truck' },
        delivered: { label: 'Entregado', class: 'delivered', icon: 'check-double' },
        cancelled: { label: 'Cancelado', class: 'cancelled', icon: 'times-circle' }
    };
    
    const s = statuses[status] || statuses.pending;
    return `<span class="status-badge ${s.class}"><i class="fas fa-${s.icon}"></i> ${s.label}</span>`;
}

/**
 * Obtener badge de stock
 */
function getStockBadge(stock) {
    if (stock === 0) {
        return `<span class="stock-badge out">Sin stock</span>`;
    } else if (stock < 10) {
        return `<span class="stock-badge low">${stock} unidades</span>`;
    } else {
        return `<span class="stock-badge ok">${stock} unidades</span>`;
    }
}

/**
 * Cargar contador de pedidos pendientes
 */
async function loadPendingOrdersCount() {
    try {
        const orders = await db.request('pedidos', {
            query: 'estado=eq.pending&select=id'
        });
        
        const badge = document.getElementById('pendingOrdersCount');
        if (badge && Array.isArray(orders)) {
            badge.textContent = orders.length;
            badge.style.display = orders.length > 0 ? 'inline-flex' : 'none';
        }
    } catch (error) {
        console.error('Error cargando pedidos pendientes:', error);
    }
}

// Exportar funciones globalmente
window.showToast = showToast;
window.openModal = openModal;
window.closeModal = closeModal;
window.formatPrice = formatPrice;
window.formatDate = formatDate;
window.formatDateTime = formatDateTime;
window.getStatusBadge = getStatusBadge;
window.getStockBadge = getStockBadge;
window.loadPendingOrdersCount = loadPendingOrdersCount;
