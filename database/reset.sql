-- ===========================================
-- TOTTO ORIGINALS - REINICIAR BASE DE DATOS
-- ===========================================
-- ⚠️ CUIDADO: Este script ELIMINA TODOS LOS DATOS
-- Ejecuta esto SOLO si quieres empezar desde cero
-- ===========================================

-- Eliminar vistas
DROP VIEW IF EXISTS v_pedidos_stats;
DROP VIEW IF EXISTS v_productos;

-- Eliminar funciones y triggers
DROP TRIGGER IF EXISTS trigger_set_order_code ON pedidos;
DROP FUNCTION IF EXISTS set_order_code();
DROP FUNCTION IF EXISTS generate_order_code();
DROP FUNCTION IF EXISTS get_category_product_count(INTEGER);
DROP FUNCTION IF EXISTS get_brand_product_count(INTEGER);

-- Eliminar tablas (en orden por dependencias)
DROP TABLE IF EXISTS pedidos CASCADE;
DROP TABLE IF EXISTS productos CASCADE;
DROP TABLE IF EXISTS admins CASCADE;
DROP TABLE IF EXISTS marcas CASCADE;
DROP TABLE IF EXISTS categorias CASCADE;

-- ✅ Ahora puedes ejecutar el schema.sql para crear todo de nuevo
