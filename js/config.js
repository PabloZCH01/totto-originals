/**
 * TOTTO ORIGINALS - Configuración
 * ================================
 * Configuración de Supabase y variables globales
 */

// ============================================
// CONFIGURACIÓN DE SUPABASE
// ============================================
// IMPORTANTE: Debes reemplazar estos valores con los de tu proyecto de Supabase
// 1. Ve a https://supabase.com y crea una cuenta gratuita
// 2. Crea un nuevo proyecto
// 3. Ve a Settings > API y copia los valores

const SUPABASE_CONFIG = {
    url: 'https://ptqazpojzthqzzzmdyqc.supabase.co', // Ejemplo: https://xxxxx.supabase.co
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB0cWF6cG9qenRocXp6em1keXFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjYwMjgwMDksImV4cCI6MjA4MTYwNDAwOX0.zFfKnCukPqBmFj19kmkCqURTe_6hkkK66fyIHscJDnQ' // Tu clave anónima pública
};

// ============================================
// CONFIGURACIÓN DE LA TIENDA
// ============================================
const STORE_CONFIG = {
    name: 'TOTTO ORIGINALS',
    slogan: 'Tu estilo, nuestra pasión',
    currency: 'S/',
    currencyCode: 'PEN',
    whatsappNumber: '51930113336', // Número de WhatsApp para contacto
    email: 'ventas@tottooriginals.com',
    phone: '+51 930 113 336',
    address: 'Lima, Perú',
    socialLinks: {
        facebook: 'https://facebook.com/tottooriginals',
        instagram: 'https://instagram.com/tottooriginals',
        tiktok: 'https://tiktok.com/@tottooriginals'
    }
};

// ============================================
// CONFIGURACIÓN DE PEDIDOS
// ============================================
const ORDER_CONFIG = {
    prefix: 'TTO', // Prefijo para códigos de pedido
    statuses: {
        pending: { label: 'Pendiente', color: '#F59E0B', icon: 'clock' },
        confirmed: { label: 'Confirmado', color: '#3B82F6', icon: 'check-circle' },
        processing: { label: 'En preparación', color: '#8B5CF6', icon: 'box' },
        shipped: { label: 'Enviado', color: '#FF6B35', icon: 'truck' },
        delivered: { label: 'Entregado', color: '#10B981', icon: 'check-double' },
        cancelled: { label: 'Cancelado', color: '#EF4444', icon: 'times-circle' }
    }
};

// ============================================
// TALLAS DISPONIBLES
// ============================================
const AVAILABLE_SIZES = ['35', '36', '37', '38', '39', '40', '41', '42', '43', '44', '45'];

// ============================================
// MENSAJES DEL SISTEMA
// ============================================
const MESSAGES = {
    // Carrito
    addedToCart: '¡Producto agregado al carrito!',
    removedFromCart: 'Producto eliminado del carrito',
    cartUpdated: 'Carrito actualizado',
    selectSize: 'Por favor, selecciona una talla',
    outOfStock: 'Producto sin stock disponible',
    maxStock: 'Has alcanzado el máximo de stock disponible',
    
    // Pedidos
    orderSuccess: '¡Tu pedido ha sido registrado exitosamente!',
    orderError: 'Hubo un error al procesar tu pedido. Intenta nuevamente.',
    orderNotFound: 'No se encontró ningún pedido con ese código',
    
    // Errores
    connectionError: 'Error de conexión. Verifica tu internet.',
    loadingError: 'Error al cargar los datos. Intenta recargar la página.',
    
    // Validaciones
    requiredFields: 'Por favor, completa todos los campos requeridos',
    invalidPhone: 'Por favor, ingresa un número de teléfono válido',
    invalidDNI: 'Por favor, ingresa un DNI válido (8 dígitos)',
    invalidEmail: 'Por favor, ingresa un correo electrónico válido'
};

// ============================================
// DEPARTAMENTOS DEL PERÚ
// ============================================
const PERU_DEPARTMENTS = [
    'Amazonas', 'Ancash', 'Apurímac', 'Arequipa', 'Ayacucho',
    'Cajamarca', 'Callao', 'Cusco', 'Huancavelica', 'Huánuco',
    'Ica', 'Junín', 'La Libertad', 'Lambayeque', 'Lima',
    'Loreto', 'Madre de Dios', 'Moquegua', 'Pasco', 'Piura',
    'Puno', 'San Martín', 'Tacna', 'Tumbes', 'Ucayali'
];

// ============================================
// FUNCIONES AUXILIARES
// ============================================

/**
 * Formatea un precio con la moneda configurada
 */
function formatPrice(price) {
    return `${STORE_CONFIG.currency} ${parseFloat(price).toFixed(2)}`;
}

/**
 * Genera un código de pedido único
 */
function generateOrderCode() {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `${ORDER_CONFIG.prefix}-${timestamp}${random}`;
}

/**
 * Obtiene el mensaje de WhatsApp para un pedido
 */
function getWhatsAppMessage(orderCode, customerName, total) {
    const message = `¡Hola! 👋\n\nAcabo de realizar un pedido en ${STORE_CONFIG.name}.\n\n` +
        `📋 *Código de pedido:* ${orderCode}\n` +
        `👤 *Nombre:* ${customerName}\n` +
        `💰 *Total:* ${formatPrice(total)}\n\n` +
        `Quisiera coordinar el pago y envío. ¡Gracias!`;
    
    return encodeURIComponent(message);
}

/**
 * Obtiene la URL de WhatsApp
 */
function getWhatsAppURL(orderCode, customerName, total) {
    const message = getWhatsAppMessage(orderCode, customerName, total);
    return `https://wa.me/${STORE_CONFIG.whatsappNumber}?text=${message}`;
}

/**
 * Valida un número de teléfono peruano
 */
function validatePhone(phone) {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length === 9 && cleaned.startsWith('9');
}

/**
 * Valida un DNI peruano
 */
function validateDNI(dni) {
    const cleaned = dni.replace(/\D/g, '');
    return cleaned.length === 8;
}

/**
 * Valida un email
 */
function validateEmail(email) {
    if (!email) return true; // Email es opcional
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Exportar configuración para uso global
window.CONFIG = {
    SUPABASE: SUPABASE_CONFIG,
    STORE: STORE_CONFIG,
    ORDER: ORDER_CONFIG,
    SIZES: AVAILABLE_SIZES,
    MESSAGES: MESSAGES,
    DEPARTMENTS: PERU_DEPARTMENTS
};
