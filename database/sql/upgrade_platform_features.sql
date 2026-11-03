USE kenangan_kopi;

CREATE TABLE IF NOT EXISTS outlets (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  address VARCHAR(500) NOT NULL,
  latitude DECIMAL(10,7) NOT NULL,
  longitude DECIMAL(10,7) NOT NULL,
  phone VARCHAR(20) NOT NULL DEFAULT '',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_outlets_active (is_active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS outlet_inventory (
  outlet_id BIGINT UNSIGNED NOT NULL,
  product_id VARCHAR(64) NOT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (outlet_id, product_id),
  CONSTRAINT fk_outlet_inventory_outlet FOREIGN KEY (outlet_id) REFERENCES outlets(id) ON DELETE CASCADE,
  CONSTRAINT fk_outlet_inventory_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

ALTER TABLE outlets
  MODIFY latitude DECIMAL(10,7) NULL,
  MODIFY longitude DECIMAL(10,7) NULL;

INSERT INTO outlets (name, address, latitude, longitude, phone, is_active)
SELECT 'Gerai Online', 'Operasional online - alamat gerai fisik belum ditentukan.', NULL, NULL, '', 1
WHERE NOT EXISTS (
  SELECT 1 FROM outlets
  WHERE name = 'Gerai Online'
    AND address = 'Operasional online - alamat gerai fisik belum ditentukan.'
);

SET @online_outlet_id = (
  SELECT id FROM outlets
  WHERE name = 'Gerai Online'
    AND address = 'Operasional online - alamat gerai fisik belum ditentukan.'
  ORDER BY id
  LIMIT 1
);

INSERT IGNORE INTO outlet_inventory (outlet_id, product_id, stock)
SELECT @online_outlet_id, id, 100 FROM products;

ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS loyalty_points INT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS phone_verified_at TIMESTAMP NULL DEFAULT NULL;

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS outlet_id BIGINT UNSIGNED NULL,
  ADD COLUMN IF NOT EXISTS loyalty_points_earned INT UNSIGNED NOT NULL DEFAULT 0,
  ADD INDEX IF NOT EXISTS idx_orders_outlet_status (outlet_id, status, created_at);

CREATE TABLE IF NOT EXISTS loyalty_transactions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED NOT NULL,
  order_id BIGINT UNSIGNED NOT NULL,
  points INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_loyalty_order (order_id),
  INDEX idx_loyalty_customer (customer_id, created_at),
  CONSTRAINT fk_loyalty_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  CONSTRAINT fk_loyalty_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS push_subscriptions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED NOT NULL,
  endpoint VARCHAR(2048) NOT NULL,
  p256dh VARCHAR(255) NOT NULL,
  auth_secret VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_push_endpoint (endpoint(512)),
  INDEX idx_push_customer (customer_id),
  CONSTRAINT fk_push_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customer_notifications (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED NOT NULL,
  order_id BIGINT UNSIGNED NULL,
  event_key VARCHAR(64) NOT NULL,
  title VARCHAR(120) NOT NULL,
  message VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_notification_event (order_id, event_key),
  INDEX idx_notifications_customer (customer_id, created_at),
  CONSTRAINT fk_notifications_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  CONSTRAINT fk_notifications_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE SET NULL
) ENGINE=InnoDB;
