INSERT INTO brands (name) VALUES
('Apple'), ('Samsung'), ('Redmi'), ('Vivo'), ('OPPO');

INSERT INTO products (brand_id, name, category, stock, min_qty, price, auto_order_enabled, auto_order_qty)
SELECT b.id, 'iPhone 17 Pro Max', 'Flagship', 210, 80, 1399.00, b'0', 0 FROM brands b WHERE b.name = 'Apple'
UNION ALL
SELECT b.id, 'iPhone 16 Pro', 'Flagship', 168, 70, 1249.00, b'0', 0 FROM brands b WHERE b.name = 'Apple'
UNION ALL
SELECT b.id, 'iPhone 16', 'Core', 145, 65, 999.00, b'0', 0 FROM brands b WHERE b.name = 'Apple'
UNION ALL
SELECT b.id, 'iPhone 15 Pro', 'Premium', 118, 60, 1149.00, b'0', 0 FROM brands b WHERE b.name = 'Apple'
UNION ALL
SELECT b.id, 'AirPods Pro', 'Accessories', 54, 25, 249.00, b'0', 0 FROM brands b WHERE b.name = 'Apple'
UNION ALL
SELECT b.id, 'Galaxy S24 Ultra', 'Flagship', 176, 70, 1199.00, b'0', 0 FROM brands b WHERE b.name = 'Samsung'
UNION ALL
SELECT b.id, 'Galaxy S24', 'Flagship', 132, 60, 899.00, b'0', 0 FROM brands b WHERE b.name = 'Samsung'
UNION ALL
SELECT b.id, 'Galaxy A55', 'Mid Range', 146, 55, 399.00, b'0', 0 FROM brands b WHERE b.name = 'Samsung'
UNION ALL
SELECT b.id, 'Galaxy Z Flip 5', 'Foldable', 68, 30, 999.00, b'0', 0 FROM brands b WHERE b.name = 'Samsung'
UNION ALL
SELECT b.id, 'Galaxy Buds FE', 'Accessories', 61, 30, 109.00, b'0', 0 FROM brands b WHERE b.name = 'Samsung'
UNION ALL
SELECT b.id, 'Redmi Note 13 Pro+', 'Mid Range', 158, 65, 349.00, b'0', 0 FROM brands b WHERE b.name = 'Redmi'
UNION ALL
SELECT b.id, 'Redmi Note 13 Pro', 'Mid Range', 141, 60, 309.00, b'0', 0 FROM brands b WHERE b.name = 'Redmi'
UNION ALL
SELECT b.id, 'Redmi 13C', 'Budget', 174, 80, 169.00, b'0', 0 FROM brands b WHERE b.name = 'Redmi'
UNION ALL
SELECT b.id, 'Redmi K70', 'Flagship', 72, 35, 499.00, b'0', 0 FROM brands b WHERE b.name = 'Redmi'
UNION ALL
SELECT b.id, 'Redmi Buds 5', 'Accessories', 49, 22, 49.00, b'0', 0 FROM brands b WHERE b.name = 'Redmi'
UNION ALL
SELECT b.id, 'Vivo X100 Pro', 'Flagship', 88, 40, 799.00, b'0', 0 FROM brands b WHERE b.name = 'Vivo'
UNION ALL
SELECT b.id, 'Vivo X100', 'Flagship', 94, 42, 699.00, b'0', 0 FROM brands b WHERE b.name = 'Vivo'
UNION ALL
SELECT b.id, 'Vivo V30 Pro', 'Mid Range', 136, 58, 499.00, b'0', 0 FROM brands b WHERE b.name = 'Vivo'
UNION ALL
SELECT b.id, 'Vivo Y200', 'Budget', 128, 55, 299.00, b'0', 0 FROM brands b WHERE b.name = 'Vivo'
UNION ALL
SELECT b.id, 'Vivo TWS Air', 'Accessories', 46, 20, 59.00, b'0', 0 FROM brands b WHERE b.name = 'Vivo'
UNION ALL
SELECT b.id, 'OPPO Find X7', 'Flagship', 104, 46, 749.00, b'0', 0 FROM brands b WHERE b.name = 'OPPO'
UNION ALL
SELECT b.id, 'OPPO Reno 11 Pro', 'Premium', 96, 40, 579.00, b'0', 0 FROM brands b WHERE b.name = 'OPPO'
UNION ALL
SELECT b.id, 'OPPO Reno 11', 'Mid Range', 122, 52, 429.00, b'0', 0 FROM brands b WHERE b.name = 'OPPO'
UNION ALL
SELECT b.id, 'OPPO A79 5G', 'Budget', 134, 60, 299.00, b'0', 0 FROM brands b WHERE b.name = 'OPPO'
UNION ALL
SELECT b.id, 'OPPO Enco Air3', 'Accessories', 58, 24, 69.00, b'0', 0 FROM brands b WHERE b.name = 'OPPO';
