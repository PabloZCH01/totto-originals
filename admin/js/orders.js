/**
 * TOTTO ORIGINALS - Orders Management
 * =====================================
 * Gestión de pedidos en el panel de administración
 */

// Estado
let orders = [];
let products = [];
let currentOrderId = null;

// Elementos del DOM
const elements = {
    ordersTable: document.getElementById('ordersTable'),
    emptyState: document.getElementById('emptyState'),
    orderModal: document.getElementById('orderModal'),
    
    // Filtros
    searchOrders: document.getElementById('searchOrders'),
    filterStatus: document.getElementById('filterStatus'),
    filterDate: document.getElementById('filterDate'),
    
    // Stats
    statPending: document.getElementById('statPending'),
    statConfirmed: document.getElementById('statConfirmed'),
    statProcessing: document.getElementById('statProcessing'),
    statShipped: document.getElementById('statShipped'),
    statDelivered: document.getElementById('statDelivered')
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
        showLoading(true);
        [orders, products] = await Promise.all([
            db.getOrders(),
            db.getProducts()
        ]);
        
        renderStats();
        renderOrders();
        showLoading(false);
        
    } catch (error) {
        console.error('Error cargando datos:', error);
        showToast('Error al cargar los pedidos', 'error');
        showLoading(false);
    }
}

/**
 * Mostrar/ocultar loading
 */
function showLoading(show) {
    if (show) {
        elements.ordersTable.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 40px;">
                    <i class="fas fa-spinner fa-spin fa-2x"></i>
                    <p style="margin-top: 10px;">Cargando pedidos...</p>
                </td>
            </tr>
        `;
    }
}

/**
 * Configurar event listeners
 */
function setupEventListeners() {
    // Filtros
    elements.searchOrders?.addEventListener('input', debounce(filterOrders, 300));
    elements.filterStatus?.addEventListener('change', filterOrders);
    elements.filterDate?.addEventListener('change', filterOrders);
    
    // Botón actualizar
    document.getElementById('refreshOrders')?.addEventListener('click', loadData);
    
    // Modal - cerrar
    document.getElementById('closeModal')?.addEventListener('click', () => closeModal(elements.orderModal));
    document.getElementById('closeOrderModal')?.addEventListener('click', () => closeModal(elements.orderModal));
    elements.orderModal?.addEventListener('click', (e) => {
        if (e.target === elements.orderModal) closeModal(elements.orderModal);
    });
    
    // Botón guardar cambios de estado
    document.getElementById('updateOrderStatus')?.addEventListener('click', handleUpdateStatus);
    
    // Botones de imprimir y descargar PDF
    document.getElementById('printOrderBtn')?.addEventListener('click', printOrder);
    document.getElementById('downloadPdfBtn')?.addEventListener('click', downloadOrderPdf);
}

/**
 * Renderizar estadísticas
 */
function renderStats() {
    const statusCounts = {
        pending: 0,
        confirmed: 0,
        processing: 0,
        shipped: 0,
        delivered: 0,
        cancelled: 0
    };
    
    orders.forEach(order => {
        if (statusCounts.hasOwnProperty(order.estado)) {
            statusCounts[order.estado]++;
        }
    });
    
    if (elements.statPending) elements.statPending.textContent = statusCounts.pending;
    if (elements.statConfirmed) elements.statConfirmed.textContent = statusCounts.confirmed;
    if (elements.statProcessing) elements.statProcessing.textContent = statusCounts.processing;
    if (elements.statShipped) elements.statShipped.textContent = statusCounts.shipped;
    if (elements.statDelivered) elements.statDelivered.textContent = statusCounts.delivered;
}

/**
 * Renderizar pedidos en la tabla
 */
function renderOrders() {
    let filteredOrders = [...orders];
    
    // Aplicar filtros
    const search = elements.searchOrders?.value.toLowerCase() || '';
    const statusFilter = elements.filterStatus?.value || '';
    const dateFilter = elements.filterDate?.value || '';
    
    if (search) {
        filteredOrders = filteredOrders.filter(o => 
            o.codigo?.toLowerCase().includes(search) ||
            o.cliente_nombre?.toLowerCase().includes(search) ||
            o.cliente_telefono?.includes(search)
        );
    }
    
    if (statusFilter) {
        filteredOrders = filteredOrders.filter(o => o.estado === statusFilter);
    }
    
    if (dateFilter) {
        filteredOrders = filteredOrders.filter(o => {
            const orderDate = new Date(o.created_at).toISOString().split('T')[0];
            return orderDate === dateFilter;
        });
    }
    
    // Ordenar por fecha descendente
    filteredOrders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    // Mostrar estado vacío o tabla
    if (filteredOrders.length === 0) {
        elements.ordersTable.innerHTML = '';
        elements.emptyState.style.display = 'block';
    } else {
        elements.emptyState.style.display = 'none';
        elements.ordersTable.innerHTML = filteredOrders.map(order => {
            const itemsCount = order.items?.length || 0;
            return `
                <tr>
                    <td><strong class="order-code">${order.codigo || '-'}</strong></td>
                    <td>
                        <div class="customer-info">
                            <span class="customer-name">${order.cliente_nombre || '-'}</span>
                        </div>
                    </td>
                    <td>
                        <a href="https://wa.me/${(order.cliente_telefono || '').replace(/\D/g, '')}" 
                           target="_blank" class="phone-link">
                            <i class="fab fa-whatsapp"></i> ${order.cliente_telefono || '-'}
                        </a>
                    </td>
                    <td class="truncate" title="${order.direccion || ''}">${order.direccion || '-'}</td>
                    <td><strong>${formatPrice(order.total)}</strong></td>
                    <td>${getStatusBadge(order.estado)}</td>
                    <td>${formatDate(order.created_at)}</td>
                    <td>
                        <div class="action-buttons">
                            <button class="btn-icon view" onclick="viewOrder(${order.id})" title="Ver detalles">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="btn-icon whatsapp" onclick="sendWhatsApp(${order.id})" title="Enviar WhatsApp">
                                <i class="fab fa-whatsapp"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }
}

/**
 * Filtrar pedidos
 */
function filterOrders() {
    renderOrders();
}

/**
 * Ver detalles del pedido
 */
function viewOrder(orderId) {
    const order = orders.find(o => o.id == orderId);
    if (!order) return;
    
    currentOrderId = orderId;
    
    // Información del pedido
    document.getElementById('orderCode').textContent = order.codigo || '-';
    document.getElementById('orderDate').textContent = formatDate(order.created_at);
    document.getElementById('orderStatus').value = order.estado || 'pending';
    
    // Información del cliente
    document.getElementById('customerName').textContent = order.cliente_nombre || '-';
    document.getElementById('customerDNI').textContent = order.cliente_dni || '-';
    document.getElementById('customerPhone').textContent = order.cliente_telefono || '-';
    document.getElementById('customerEmail').textContent = order.cliente_email || '-';
    
    // Link de WhatsApp
    const whatsappLink = document.getElementById('whatsappLink');
    if (whatsappLink && order.cliente_telefono) {
        whatsappLink.href = `https://wa.me/${order.cliente_telefono.replace(/\D/g, '')}`;
    }
    
    // Dirección
    document.getElementById('customerAddress').textContent = order.direccion || '-';
    
    // Campos opcionales de dirección (pueden no existir en tu esquema)
    const districtEl = document.getElementById('customerDistrict');
    const departmentEl = document.getElementById('customerDepartment');
    const referenceEl = document.getElementById('customerReference');
    
    if (districtEl) districtEl.textContent = order.cliente_distrito || '-';
    if (departmentEl) departmentEl.textContent = order.cliente_departamento || '-';
    if (referenceEl) referenceEl.textContent = order.cliente_referencia || '-';
    
    // Productos del pedido
    const productsContainer = document.getElementById('orderProducts');
    const items = order.items || [];
    
    if (items.length > 0) {
        productsContainer.innerHTML = items.map(item => `
            <div class="order-product-item">
                <img src="${item.imagen || 'https://via.placeholder.com/60x60?text=IMG'}" 
                     alt="${item.nombre || 'Producto'}"
                     onerror="this.src='https://via.placeholder.com/60x60?text=IMG'">
                <div class="product-details">
                    <h4>${item.nombre || 'Producto'}</h4>
                    <p>Talla: ${item.talla || '-'} | Cantidad: ${item.cantidad || 1}</p>
                </div>
                <div class="product-price">
                    ${formatPrice((item.precio || 0) * (item.cantidad || 1))}
                </div>
            </div>
        `).join('');
    } else {
        productsContainer.innerHTML = '<p style="color: #666;">No hay productos en este pedido</p>';
    }
    
    // Total
    document.getElementById('orderTotal').textContent = formatPrice(order.total);
    
    // Notas
    const notesSection = document.getElementById('orderNotesSection');
    const notesEl = document.getElementById('orderNotes');
    if (order.notas) {
        if (notesSection) notesSection.style.display = 'block';
        if (notesEl) notesEl.textContent = order.notas;
    } else {
        if (notesSection) notesSection.style.display = 'none';
    }
    
    openModal(elements.orderModal);
}

/**
 * Manejar actualización de estado
 */
async function handleUpdateStatus() {
    if (!currentOrderId) return;
    
    const newStatus = document.getElementById('orderStatus').value;
    if (!newStatus) return;
    
    const updateBtn = document.getElementById('updateOrderStatus');
    updateBtn.disabled = true;
    updateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Guardando...';
    
    try {
        await db.updateOrderStatus(currentOrderId, newStatus);
        
        // Actualizar en memoria
        const orderIndex = orders.findIndex(o => o.id == currentOrderId);
        if (orderIndex > -1) {
            orders[orderIndex].estado = newStatus;
        }
        
        const statusName = CONFIG.ORDER.statuses[newStatus]?.label || newStatus;
        showToast(`Estado actualizado a "${statusName}"`, 'success');
        
        // Actualizar vista
        renderStats();
        renderOrders();
        loadPendingOrdersCount();
        closeModal(elements.orderModal);
        
    } catch (error) {
        console.error('Error actualizando estado:', error);
        showToast('Error al actualizar el estado', 'error');
    } finally {
        updateBtn.disabled = false;
        updateBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Cambios';
    }
}

/**
 * Enviar mensaje por WhatsApp
 */
function sendWhatsApp(orderId) {
    const order = orders.find(o => o.id == orderId);
    if (!order) return;
    
    const phone = (order.cliente_telefono || '').replace(/\D/g, '');
    if (!phone) {
        showToast('No hay número de teléfono', 'error');
        return;
    }
    
    const items = order.items || [];
    
    let message = `¡Hola ${order.cliente_nombre}! 👋\n\n`;
    message += `Gracias por tu pedido en *${CONFIG.STORE.name}* 🛒\n\n`;
    message += `📦 *Pedido:* ${order.codigo}\n`;
    message += `📅 *Fecha:* ${formatDate(order.created_at)}\n\n`;
    
    if (items.length > 0) {
        message += `*Productos:*\n`;
        items.forEach(item => {
            message += `• ${item.nombre || 'Producto'} (Talla ${item.talla || '-'}) x${item.cantidad || 1}\n`;
        });
    }
    
    message += `\n💰 *Total:* ${formatPrice(order.total)}\n\n`;
    
    const statusName = CONFIG.ORDER.statuses[order.estado]?.label || order.estado;
    message += `📍 *Estado:* ${statusName}\n\n`;
    message += `¡Gracias por tu compra! 🙏`;
    
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
}

/**
 * Obtener badge de estado
 */
function getStatusBadge(status) {
    const statusConfig = CONFIG.ORDER.statuses[status] || { label: status || 'Desconocido', color: '#666' };
    return `<span class="status-badge" style="background: ${statusConfig.color}20; color: ${statusConfig.color}">
        ${statusConfig.label}
    </span>`;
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
window.viewOrder = viewOrder;
window.sendWhatsApp = sendWhatsApp;
