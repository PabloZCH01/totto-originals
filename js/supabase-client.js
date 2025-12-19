/**
 * TOTTO ORIGINALS - Cliente Supabase
 * ===================================
 * Manejo de conexión y operaciones con la base de datos
 */

class SupabaseClient {
    constructor() {
        this.url = CONFIG.SUPABASE.url;
        this.key = CONFIG.SUPABASE.anonKey;
        this.headers = {
            'apikey': this.key,
            'Authorization': `Bearer ${this.key}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=representation',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
            'Pragma': 'no-cache'
        };
    }

    /**
     * Verifica si Supabase está configurado
     */
    isConfigured() {
        // Verificar que la URL y key existan y no estén vacías
        return this.url && this.url.length > 0 && 
               this.key && this.key.length > 0 &&
               this.url.includes('supabase.co');
    }

    /**
     * Realiza una petición a la API de Supabase
     */
    async request(table, options = {}) {
        const { method = 'GET', data = null, query = '', select = '*' } = options;
        
        let url = `${this.url}/rest/v1/${table}`;
        
        if (method === 'GET') {
            url += `?select=${select}${query ? '&' + query : ''}`;
        } else if (query) {
            url += `?${query}`;
        }

        // Headers con Prefer para que devuelva los datos actualizados
        const headers = { ...this.headers };
        if (method === 'PATCH' || method === 'POST') {
            headers['Prefer'] = 'return=representation';
        }

        const config = {
            method,
            headers
        };

        if (data && (method === 'POST' || method === 'PATCH')) {
            config.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Error response:', errorText);
                throw new Error(errorText || 'Error en la petición');
            }

            if (method === 'DELETE') {
                return { success: true };
            }

            const result = await response.json();
            console.log(`${method} ${table}:`, result);
            return result;
        } catch (error) {
            console.error('Error en Supabase:', error);
            throw error;
        }
    }

    // ============================================
    // PRODUCTOS
    // ============================================

    /**
     * Obtiene todos los productos
     */
    async getProducts(filters = {}) {
        let query = 'order=created_at.desc';
        
        if (filters.category) {
            query += `&categoria_id=eq.${filters.category}`;
        }
        if (filters.brand) {
            query += `&marca_id=eq.${filters.brand}`;
        }
        if (filters.search) {
            query += `&or=(nombre.ilike.%${filters.search}%,descripcion.ilike.%${filters.search}%)`;
        }
        if (filters.available) {
            query += '&stock=gt.0&activo=eq.true';
        }

        return this.request('productos', {
            query,
            select: '*,categorias(id,nombre),marcas(id,nombre)'
        });
    }

    /**
     * Obtiene un producto por ID
     */
    async getProduct(id) {
        const products = await this.request('productos', {
            query: `id=eq.${id}`,
            select: '*,categorias(id,nombre),marcas(id,nombre)'
        });
        return products[0] || null;
    }

    // ============================================
    // CATEGORÍAS
    // ============================================

    /**
     * Obtiene todas las categorías
     */
    async getCategories() {
        return this.request('categorias', {
            query: 'order=nombre.asc'
        });
    }

    // ============================================
    // MARCAS
    // ============================================

    /**
     * Obtiene todas las marcas
     */
    async getBrands() {
        return this.request('marcas', {
            query: 'order=nombre.asc'
        });
    }

    // ============================================
    // PEDIDOS
    // ============================================

    /**
     * Crea un nuevo pedido
     */
    async createOrder(orderData) {
        const order = await this.request('pedidos', {
            method: 'POST',
            data: orderData
        });
        return order[0];
    }

    /**
     * Crea los detalles del pedido
     */
    async createOrderDetails(details) {
        return this.request('detalle_pedidos', {
            method: 'POST',
            data: details
        });
    }

    /**
     * Busca un pedido por código (sin caché)
     */
    async getOrderByCode(code) {
        // Agregar timestamp para evitar caché
        const timestamp = Date.now();
        const orders = await this.request('pedidos', {
            query: `codigo=eq.${code}&_t=${timestamp}`,
            select: '*'
        });
        console.log('Pedido encontrado:', orders[0]);
        return orders[0] || null;
    }

    /**
     * Obtiene todos los pedidos
     */
    async getOrders() {
        return this.request('pedidos', {
            query: 'order=created_at.desc'
        });
    }

    /**
     * Actualiza el estado de un pedido
     */
    async updateOrderStatus(orderId, status) {
        return this.request('pedidos', {
            method: 'PATCH',
            query: `id=eq.${orderId}`,
            data: { estado: status }
        });
    }

    /**
     * Actualiza el stock de un producto
     */
    async updateProductStock(productId, newStock) {
        return this.request('productos', {
            method: 'PATCH',
            query: `id=eq.${productId}`,
            data: { stock: newStock }
        });
    }
}

// ============================================
// DATOS DE DEMOSTRACIÓN
// ============================================
// Estos datos se usan cuando Supabase no está configurado

const DEMO_DATA = {
    categorias: [
        { id: 1, nombre: 'Running', activo: true },
        { id: 2, nombre: 'Casual', activo: true },
        { id: 3, nombre: 'Basketball', activo: true },
        { id: 4, nombre: 'Skateboarding', activo: true },
        { id: 5, nombre: 'Training', activo: true }
    ],
    
    marcas: [
        { id: 1, nombre: 'Nike', activo: true },
        { id: 2, nombre: 'Adidas', activo: true },
        { id: 3, nombre: 'Puma', activo: true },
        { id: 4, nombre: 'Reebok', activo: true },
        { id: 5, nombre: 'New Balance', activo: true },
        { id: 6, nombre: 'Converse', activo: true },
        { id: 7, nombre: 'Vans', activo: true }
    ],
    
    productos: [
        {
            id: 1,
            nombre: 'Nike Air Max 270',
            descripcion: 'Zapatillas con la unidad Air más grande de Nike, proporcionando comodidad durante todo el día con estilo moderno.',
            precio: 450.00,
            stock: 25,
            imagen: 'https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/skwgyqrbfzhu6ez2a2g/air-max-270-mens-shoes-KkLcGR.png',
            categoria_id: 1,
            marca_id: 1,
            tallas: ['38', '39', '40', '41', '42', '43', '44'],
            activo: true,
            categorias: { id: 1, nombre: 'Running' },
            marcas: { id: 1, nombre: 'Nike' }
        },
        {
            id: 2,
            nombre: 'Adidas Superstar',
            descripcion: 'El icónico diseño shell-toe que ha definido la cultura sneaker desde los 80s. Estilo clásico que nunca pasa de moda.',
            precio: 380.00,
            stock: 30,
            imagen: 'https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/7ed0855435194229a525aad6009a0497_9366/Superstar_Shoes_White_EG4958_01_standard.jpg',
            categoria_id: 2,
            marca_id: 2,
            tallas: ['36', '37', '38', '39', '40', '41', '42'],
            activo: true,
            categorias: { id: 2, nombre: 'Casual' },
            marcas: { id: 2, nombre: 'Adidas' }
        },
        {
            id: 3,
            nombre: 'Puma Suede Classic',
            descripcion: 'Zapatillas de gamuza con estilo retro que combinan heritage deportivo con moda urbana contemporánea.',
            precio: 320.00,
            stock: 20,
            imagen: 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_600,h_600/global/374915/01/sv01/fnd/PER/fmt/png/Suede-Classic-XXI-Sneakers',
            categoria_id: 2,
            marca_id: 3,
            tallas: ['38', '39', '40', '41', '42'],
            activo: true,
            categorias: { id: 2, nombre: 'Casual' },
            marcas: { id: 3, nombre: 'Puma' }
        },
        {
            id: 4,
            nombre: 'Reebok Club C 85',
            descripcion: 'Diseño limpio y minimalista inspirado en el tenis clásico. Perfectas para cualquier ocasión.',
            precio: 290.00,
            stock: 15,
            imagen: 'https://assets.reebok.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/3613ebaf6ed04d95b4d2a9e8011a8a84_9366/Club_C_85_Shoes_White_AR0456_01_standard.jpg',
            categoria_id: 2,
            marca_id: 4,
            tallas: ['39', '40', '41', '42', '43'],
            activo: true,
            categorias: { id: 2, nombre: 'Casual' },
            marcas: { id: 4, nombre: 'Reebok' }
        },
        {
            id: 5,
            nombre: 'New Balance 574',
            descripcion: 'El modelo más icónico de New Balance. Combina estilo retro con tecnología de amortiguación ENCAP.',
            precio: 360.00,
            stock: 18,
            imagen: 'https://nb.scene7.com/is/image/NB/ml574evg_nb_02_i?$pdpflexf2$&wid=440&hei=440',
            categoria_id: 1,
            marca_id: 5,
            tallas: ['38', '39', '40', '41', '42', '43', '44'],
            activo: true,
            categorias: { id: 1, nombre: 'Running' },
            marcas: { id: 5, nombre: 'New Balance' }
        },
        {
            id: 6,
            nombre: 'Nike Air Force 1 Low',
            descripcion: 'El clásico que definió una era. Diseño atemporal con máxima comodidad para el día a día.',
            precio: 420.00,
            stock: 22,
            imagen: 'https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/350e7f3a-979a-402b-9396-a21532d876c7/air-force-1-07-mens-shoes-5QFp5Z.png',
            categoria_id: 2,
            marca_id: 1,
            tallas: ['38', '39', '40', '41', '42', '43', '44', '45'],
            activo: true,
            categorias: { id: 2, nombre: 'Casual' },
            marcas: { id: 1, nombre: 'Nike' }
        },
        {
            id: 7,
            nombre: 'Adidas Ultraboost 22',
            descripcion: 'Máximo retorno de energía con tecnología Boost. Perfectas para corredores exigentes.',
            precio: 580.00,
            stock: 12,
            imagen: 'https://assets.adidas.com/images/h_840,f_auto,q_auto,fl_lossy,c_fill,g_auto/fbaf991a78bc4896a3e9ad7800abcec6_9366/Ultraboost_22_Shoes_Black_GZ0127_01_standard.jpg',
            categoria_id: 1,
            marca_id: 2,
            tallas: ['39', '40', '41', '42', '43', '44'],
            activo: true,
            categorias: { id: 1, nombre: 'Running' },
            marcas: { id: 2, nombre: 'Adidas' }
        },
        {
            id: 8,
            nombre: 'Converse Chuck Taylor All Star',
            descripcion: 'El ícono del streetwear mundial. Diseño clásico que ha trascendido generaciones.',
            precio: 250.00,
            stock: 35,
            imagen: 'https://www.converse.com/dw/image/v2/BCZC_PRD/on/demandware.static/-/Sites-cnv-master-catalog/default/dwb9e71e98/images/a_107/M9160_A_107X1.jpg',
            categoria_id: 2,
            marca_id: 6,
            tallas: ['35', '36', '37', '38', '39', '40', '41', '42', '43'],
            activo: true,
            categorias: { id: 2, nombre: 'Casual' },
            marcas: { id: 6, nombre: 'Converse' }
        },
        {
            id: 9,
            nombre: 'Vans Old Skool',
            descripcion: 'El modelo de skate más vendido de todos los tiempos. Estilo auténtico desde 1977.',
            precio: 280.00,
            stock: 28,
            imagen: 'https://images.vans.com/is/image/Vans/VN000D3HY28-HERO?wid=700&hei=700&fmt=jpeg&qlt=85&op_sharpen=0&resMode=sharp2&op_usm=1,1,6,0',
            categoria_id: 4,
            marca_id: 7,
            tallas: ['36', '37', '38', '39', '40', '41', '42', '43'],
            activo: true,
            categorias: { id: 4, nombre: 'Skateboarding' },
            marcas: { id: 7, nombre: 'Vans' }
        },
        {
            id: 10,
            nombre: 'Nike Dunk Low',
            descripcion: 'De las canchas de basketball a las calles. El diseño que conquistó la cultura urbana.',
            precio: 480.00,
            stock: 8,
            imagen: 'https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/c20f2149-8927-4637-b30c-9b8a8f4a5f62/dunk-low-retro-mens-shoes-87q99g.png',
            categoria_id: 2,
            marca_id: 1,
            tallas: ['38', '39', '40', '41', '42', '43'],
            activo: true,
            categorias: { id: 2, nombre: 'Casual' },
            marcas: { id: 1, nombre: 'Nike' }
        },
        {
            id: 11,
            nombre: 'Puma RS-X',
            descripcion: 'Diseño chunky retro-futurista con tecnología Running System. Máximo estilo y comodidad.',
            precio: 399.00,
            stock: 14,
            imagen: 'https://images.puma.com/image/upload/f_auto,q_auto,b_rgb:fafafa,w_600,h_600/global/371008/03/sv01/fnd/PER/fmt/png/RS-X-Efekt-Gradient-Sneakers',
            categoria_id: 1,
            marca_id: 3,
            tallas: ['39', '40', '41', '42', '43', '44'],
            activo: true,
            categorias: { id: 1, nombre: 'Running' },
            marcas: { id: 3, nombre: 'Puma' }
        },
        {
            id: 12,
            nombre: 'New Balance 990v5',
            descripcion: 'La zapatilla premium Made in USA. Calidad excepcional y confort incomparable.',
            precio: 650.00,
            stock: 6,
            imagen: 'https://nb.scene7.com/is/image/NB/m990gl5_nb_02_i?$pdpflexf2$&wid=440&hei=440',
            categoria_id: 1,
            marca_id: 5,
            tallas: ['40', '41', '42', '43', '44'],
            activo: true,
            categorias: { id: 1, nombre: 'Running' },
            marcas: { id: 5, nombre: 'New Balance' }
        }
    ],
    
    pedidos: []
};

/**
 * Clase para manejar datos de demostración
 */
class DemoClient {
    constructor() {
        this.data = JSON.parse(JSON.stringify(DEMO_DATA));
        this.loadLocalData();
    }

    loadLocalData() {
        const savedOrders = localStorage.getItem('totto_demo_orders');
        if (savedOrders) {
            this.data.pedidos = JSON.parse(savedOrders);
        }
    }

    saveLocalData() {
        localStorage.setItem('totto_demo_orders', JSON.stringify(this.data.pedidos));
    }

    async getProducts(filters = {}) {
        let products = [...this.data.productos];
        
        if (filters.category) {
            products = products.filter(p => p.categoria_id == filters.category);
        }
        if (filters.brand) {
            products = products.filter(p => p.marca_id == filters.brand);
        }
        if (filters.search) {
            const search = filters.search.toLowerCase();
            products = products.filter(p => 
                p.nombre.toLowerCase().includes(search) ||
                p.descripcion.toLowerCase().includes(search)
            );
        }
        if (filters.available) {
            products = products.filter(p => p.stock > 0 && p.activo);
        }
        
        return products;
    }

    async getProduct(id) {
        return this.data.productos.find(p => p.id == id) || null;
    }

    async getCategories() {
        return this.data.categorias.filter(c => c.activo);
    }

    async getBrands() {
        return this.data.marcas.filter(b => b.activo);
    }

    async createOrder(orderData) {
        const order = {
            ...orderData,
            id: Date.now(),
            created_at: new Date().toISOString()
        };
        this.data.pedidos.push(order);
        this.saveLocalData();
        return order;
    }

    async createOrderDetails(details) {
        return details;
    }

    async getOrderByCode(code) {
        return this.data.pedidos.find(p => p.codigo === code) || null;
    }

    async updateProductStock(productId, newStock) {
        const product = this.data.productos.find(p => p.id == productId);
        if (product) {
            product.stock = newStock;
        }
        return { success: true };
    }

    isConfigured() {
        return true;
    }
}

// Crear instancia del cliente
let db;

// Verificar si Supabase está configurado correctamente
const supabaseConfigured = CONFIG.SUPABASE.url && 
                           CONFIG.SUPABASE.url.includes('supabase.co') && 
                           CONFIG.SUPABASE.anonKey && 
                           CONFIG.SUPABASE.anonKey.length > 50;

if (supabaseConfigured) {
    db = new SupabaseClient();
    console.log('✅ Conectado a Supabase:', CONFIG.SUPABASE.url);
} else {
    db = new DemoClient();
    console.log('📦 Modo demostración activado (sin Supabase)');
}

// Exportar para uso global
window.db = db;
