-- ===========================================
-- TOTTO ORIGINALS - Esquema de Base de Datos
-- ===========================================
-- Ejecutar este script en el SQL Editor de Supabase
-- Proyecto: Catálogo de Zapatería Online
-- ===========================================

-- Tabla de Categorías
CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    icono VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Tabla de Marcas
CREATE TABLE marcas (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    logo VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Tabla de Productos
CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10, 2) NOT NULL,
    stock INTEGER DEFAULT 0,
    imagen VARCHAR(500),
    categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
    marca_id INTEGER REFERENCES marcas(id) ON DELETE SET NULL,
    tallas TEXT[], -- Array de tallas disponibles
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Tabla de Pedidos
CREATE TABLE pedidos (
    id SERIAL PRIMARY KEY,
    codigo VARCHAR(20) UNIQUE NOT NULL,
    cliente_nombre VARCHAR(200) NOT NULL,
    cliente_telefono VARCHAR(20) NOT NULL,
    cliente_email VARCHAR(200),
    direccion TEXT,
    notas TEXT,
    subtotal DECIMAL(10, 2),
    total DECIMAL(10, 2) NOT NULL,
    estado VARCHAR(20) DEFAULT 'pending',
    items JSONB NOT NULL, -- Array de items del pedido
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Tabla de Administradores
CREATE TABLE admins (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(200) NOT NULL,
    email VARCHAR(200) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL, -- Hashear con bcrypt
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- ===========================================
-- ÍNDICES PARA OPTIMIZAR CONSULTAS
-- ===========================================

CREATE INDEX idx_productos_categoria ON productos(categoria_id);
CREATE INDEX idx_productos_marca ON productos(marca_id);
CREATE INDEX idx_productos_activo ON productos(activo);
CREATE INDEX idx_pedidos_estado ON pedidos(estado);
CREATE INDEX idx_pedidos_codigo ON pedidos(codigo);
CREATE INDEX idx_pedidos_created_at ON pedidos(created_at DESC);

-- ===========================================
-- ROW LEVEL SECURITY (RLS)
-- ===========================================

-- Habilitar RLS
ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE marcas ENABLE ROW LEVEL SECURITY;
ALTER TABLE pedidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Políticas para productos (lectura pública, escritura autenticada)
CREATE POLICY "Productos visibles públicamente" ON productos
    FOR SELECT USING (activo = true);

CREATE POLICY "Admins pueden gestionar productos" ON productos
    FOR ALL USING (auth.role() = 'authenticated');

-- Políticas para categorías (lectura pública)
CREATE POLICY "Categorías visibles públicamente" ON categorias
    FOR SELECT USING (true);

CREATE POLICY "Admins pueden gestionar categorías" ON categorias
    FOR ALL USING (auth.role() = 'authenticated');

-- Políticas para marcas (lectura pública)
CREATE POLICY "Marcas visibles públicamente" ON marcas
    FOR SELECT USING (true);

CREATE POLICY "Admins pueden gestionar marcas" ON marcas
    FOR ALL USING (auth.role() = 'authenticated');

-- Políticas para pedidos (solo autenticados)
CREATE POLICY "Insertar pedidos públicamente" ON pedidos
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Ver pedidos por código" ON pedidos
    FOR SELECT USING (true);

CREATE POLICY "Admins pueden gestionar pedidos" ON pedidos
    FOR ALL USING (auth.role() = 'authenticated');

-- Políticas para admins (solo autenticados)
CREATE POLICY "Admins pueden ver admins" ON admins
    FOR SELECT USING (auth.role() = 'authenticated');

-- ===========================================
-- DATOS DE EJEMPLO
-- ===========================================

-- Insertar categorías
INSERT INTO categorias (nombre, descripcion, icono) VALUES
('Running', 'Zapatillas para correr', 'fa-running'),
('Casual', 'Zapatillas casuales para el día a día', 'fa-shoe-prints'),
('Deportivo', 'Zapatillas para deportes', 'fa-basketball-ball'),
('Infantil', 'Zapatillas para niños', 'fa-child');

-- Insertar marcas
INSERT INTO marcas (nombre, descripcion, logo) VALUES
('Nike', 'Just Do It', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100'),
('Adidas', 'Impossible is Nothing', 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=100'),
('Puma', 'Forever Faster', 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=100'),
('New Balance', 'Fearlessly Independent', 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=100');

-- Insertar productos de ejemplo
INSERT INTO productos (nombre, descripcion, precio, stock, imagen, categoria_id, marca_id, tallas, activo) VALUES
('Nike Air Max 270', 'Zapatillas con unidad Air de 270 grados para máxima comodidad', 599.00, 25, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600', 1, 1, ARRAY['38', '39', '40', '41', '42', '43', '44'], true),
('Adidas Ultraboost 22', 'Máxima amortiguación con tecnología Boost', 699.00, 18, 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=600', 1, 2, ARRAY['39', '40', '41', '42', '43', '44'], true),
('Puma RS-X³', 'Estilo retro-futurista con diseño atrevido', 459.00, 30, 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=600', 2, 3, ARRAY['38', '39', '40', '41', '42'], true),
('New Balance 574', 'Clásico atemporal con comodidad excepcional', 399.00, 22, 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=600', 2, 4, ARRAY['37', '38', '39', '40', '41', '42', '43'], true),
('Nike React Vision', 'Diseño futurista con espuma React suave', 549.00, 15, 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=600', 2, 1, ARRAY['38', '39', '40', '41', '42', '43'], true),
('Adidas NMD R1', 'Estilo urbano con tecnología Boost', 529.00, 20, 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=600', 2, 2, ARRAY['39', '40', '41', '42', '43', '44'], true);

-- Insertar admin de ejemplo (password: admin123 - hasheado)
-- NOTA: En producción, usar bcrypt para hashear passwords
INSERT INTO admins (nombre, email, password) VALUES
('Administrador', 'admin@totto.com', '$2a$10$XOPbrlUPQdwdJUpSrIF6X.LbE14qsMmKGhM1A8W9iqaG3vv1BD7WC');

-- ===========================================
-- FUNCIONES ÚTILES
-- ===========================================

-- Función para generar código de pedido
CREATE OR REPLACE FUNCTION generate_order_code()
RETURNS TEXT AS $$
DECLARE
    code TEXT;
BEGIN
    code := 'TOTTO-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
    RETURN code;
END;
$$ LANGUAGE plpgsql;

-- Trigger para generar código automáticamente
CREATE OR REPLACE FUNCTION set_order_code()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.codigo IS NULL OR NEW.codigo = '' THEN
        NEW.codigo := generate_order_code();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_order_code
    BEFORE INSERT ON pedidos
    FOR EACH ROW
    EXECUTE FUNCTION set_order_code();

-- Función para contar productos por categoría
CREATE OR REPLACE FUNCTION get_category_product_count(cat_id INTEGER)
RETURNS INTEGER AS $$
BEGIN
    RETURN (SELECT COUNT(*) FROM productos WHERE categoria_id = cat_id AND activo = true);
END;
$$ LANGUAGE plpgsql;

-- Función para contar productos por marca
CREATE OR REPLACE FUNCTION get_brand_product_count(brand_id INTEGER)
RETURNS INTEGER AS $$
BEGIN
    RETURN (SELECT COUNT(*) FROM productos WHERE marca_id = brand_id AND activo = true);
END;
$$ LANGUAGE plpgsql;

-- ===========================================
-- VISTAS ÚTILES
-- ===========================================

-- Vista de productos con información de categoría y marca
CREATE OR REPLACE VIEW v_productos AS
SELECT 
    p.*,
    c.nombre as categoria_nombre,
    c.icono as categoria_icono,
    m.nombre as marca_nombre,
    m.logo as marca_logo
FROM productos p
LEFT JOIN categorias c ON p.categoria_id = c.id
LEFT JOIN marcas m ON p.marca_id = m.id;

-- Vista de estadísticas de pedidos
CREATE OR REPLACE VIEW v_pedidos_stats AS
SELECT 
    estado,
    COUNT(*) as total,
    SUM(total) as monto_total
FROM pedidos
GROUP BY estado;

-- ===========================================
-- PERMISOS PARA API ANÓNIMA (Supabase)
-- ===========================================

-- Permitir lectura anónima de productos activos
GRANT SELECT ON productos TO anon;
GRANT SELECT ON categorias TO anon;
GRANT SELECT ON marcas TO anon;
GRANT INSERT ON pedidos TO anon;

-- Permitir todas las operaciones a usuarios autenticados
GRANT ALL ON productos TO authenticated;
GRANT ALL ON categorias TO authenticated;
GRANT ALL ON marcas TO authenticated;
GRANT ALL ON pedidos TO authenticated;
GRANT SELECT ON admins TO authenticated;

-- Permitir uso de secuencias
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
