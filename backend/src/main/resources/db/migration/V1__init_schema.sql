CREATE TABLE brands (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(120) NOT NULL UNIQUE,
  is_active BIT(1) NOT NULL DEFAULT b'1',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE products (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  brand_id BIGINT NOT NULL,
  name VARCHAR(140) NOT NULL,
  category VARCHAR(100) NOT NULL,
  stock INT NOT NULL,
  min_qty INT NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  auto_order_enabled BIT(1) NOT NULL DEFAULT b'0',
  auto_order_qty INT NOT NULL DEFAULT 0,
  is_active BIT(1) NOT NULL DEFAULT b'1',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_products_brand FOREIGN KEY (brand_id) REFERENCES brands(id),
  CONSTRAINT uk_products_brand_name UNIQUE (brand_id, name)
);

CREATE TABLE inventory_transactions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT NULL,
  transaction_type VARCHAR(40) NOT NULL,
  brand_name VARCHAR(120) NOT NULL,
  product_name VARCHAR(140) NOT NULL,
  category_name VARCHAR(100) NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(12,2) NULL,
  revenue_amount DECIMAL(14,2) NULL,
  resulting_stock INT NULL,
  note VARCHAR(255) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_transactions_product FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE notification_events (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT NULL,
  notification_type VARCHAR(40) NOT NULL,
  title VARCHAR(180) NOT NULL,
  detail VARCHAR(300) NOT NULL,
  is_read BIT(1) NOT NULL DEFAULT b'0',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_product FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE INDEX idx_products_brand ON products(brand_id);
CREATE INDEX idx_products_stock ON products(stock, min_qty);
CREATE INDEX idx_transactions_type_date ON inventory_transactions(transaction_type, created_at);
CREATE INDEX idx_notifications_read_date ON notification_events(is_read, created_at);
