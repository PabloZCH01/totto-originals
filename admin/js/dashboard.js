/**
 * TOTTO ORIGINALS - Dashboard
 * ============================
 * Lógica del dashboard de administración
 */

document.addEventListener('DOMContentLoaded', async function() {
    await loadDashboardData();
});

/**
 * Cargar datos del dashboard
 */
async function loadDashboardData() {
    try {
        // Cargar datos en paralelo
        const [products, orders] = await Promise.all([
            db.getProducts(),
            getOrders()
        ]);
        
        // Calcular estadísticas
        updateStats(products, orders);
        
        // Mostrar pedidos recientes
        renderRecentOrders(orders);
        
        // Mostrar productos con bajo stock
        renderLowStockProducts(products);
        
        // Actualizar contador de pedidos pendientes
        loadPendingOrdersCount();
        
    } catch (error) {
        console.error('Error cargando dashboard:', error);
        showToast('Error al cargar los datos', 'error');
    }
}

/**
 * Obtener pedidos (demo o real)
 */
async function getOrders() {
    if (db.data) {
        // Modo demo
        return db.data.pedidos || [];
    }
    
    try {
        return await db.request('pedidos', {
            query: 'order=created_at.desc'
        });
    } catch (error) {
        return [];
    }
}

/**
 * Actualizar estadísticas
 */
function updateStats(products, orders) {
    // Total de pedidos
    document.getElementById('totalOrders').textContent = orders.length;
    
    // Ingresos totales
    const totalRevenue = orders.reduce((sum, order) => sum + (parseFloat(order.total) || 0), 0);
    document.getElementById('totalRevenue').textContent = formatPrice(totalRevenue);
    
    // Total de productos
    document.getElementById('totalProducts').textContent = products.length;
    
    // Pedidos pendientes
    const pendingOrders = orders.filter(o => o.estado === 'pending').length;
    document.getElementById('pendingOrders').textContent = pendingOrders;
}

/**
 * Renderizar pedidos recientes
 */
function renderRecentOrders(orders) {
    const tbody = document.getElementById('recentOrdersTable');
    
    if (!orders || orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <p>No hay pedidos recientes</p>
                </td>
            </tr>
        `;
        return;
    }
    
    // Mostrar solo los últimos 5 pedidos
    const recentOrders = orders.slice(0, 5);
    
    tbody.innerHTML = recentOrders.map(order => `
        <tr>
            <td><strong>${order.codigo}</strong></td>
            <td>${order.cliente_nombre}</td>
            <td><strong>${formatPrice(order.total)}</strong></td>
            <td>${getStatusBadge(order.estado)}</td>
            <td>${formatDate(order.created_at)}</td>
            <td>
                <div class="action-buttons">
                    <a href="orders.html?id=${order.id}" class="btn-icon view" title="Ver detalle">
                        <i class="fas fa-eye"></i>
                    </a>
                </div>
            </td>
        </tr>
    `).join('');
}

/**
 * Renderizar productos con bajo stock
 */
function renderLowStockProducts(products) {
    const tbody = document.getElementById('lowStockTable');
    
    // Filtrar productos con stock menor a 10
    const lowStock = products.filter(p => p.stock < 10).slice(0, 5);
    
    if (lowStock.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    <i class="fas fa-check-circle"></i>
                    <p>Todos los productos tienen stock suficiente</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = lowStock.map(product => `
        <tr>
            <td>
                <div style="display: flex; align-items: center; gap: 12px;">
                    <img src="${product.imagen}" alt="${product.nombre}" class="product-thumb" 
                        onerror="this.src='https://via.placeholder.com/50x50?text=IMG'">
                    <span>${product.nombre}</span>
                </div>
            </td>
            <td>${product.marcas?.nombre || '-'}</td>
            <td>${getStockBadge(product.stock)}</td>
            <td><strong>${formatPrice(product.precio)}</strong></td>
            <td>
                <div class="action-buttons">
                    <a href="products.html?edit=${product.id}" class="btn-icon edit" title="Editar">
                        <i class="fas fa-edit"></i>
                    </a>
                </div>
            </td>
        </tr>
    `).join('');
}
