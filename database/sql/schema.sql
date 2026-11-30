CREATE DATABASE IF NOT EXISTS kenangan_kopi
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE kenangan_kopi;

CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(40) NOT NULL,
  description VARCHAR(255) NOT NULL,
  price INT UNSIGNED NOT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 100,
  badge VARCHAR(80) NOT NULL DEFAULT '',
  rating DECIMAL(2,1) NULL DEFAULT NULL,
  image_url VARCHAR(500) NOT NULL,
  menu_order SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  profile_image_url VARCHAR(500) NULL,
  phone VARCHAR(20) NOT NULL,
  address TEXT NULL,
  password_hash VARCHAR(255) NOT NULL,
  loyalty_points INT UNSIGNED NOT NULL DEFAULT 0,
  phone_verified_at TIMESTAMP NULL DEFAULT NULL,
  ai_personalization_enabled TINYINT(1) NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS outlets (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  address VARCHAR(500) NOT NULL,
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  phone VARCHAR(20) NOT NULL DEFAULT '',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_outlets_active (is_active)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED NULL,
  outlet_id BIGINT UNSIGNED NULL,
  loyalty_points_earned INT UNSIGNED NOT NULL DEFAULT 0,
  order_no VARCHAR(32) NOT NULL UNIQUE,
  customer_name VARCHAR(120) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  customer_phone_hash CHAR(64) NOT NULL,
  customer_phone_last4 CHAR(4) NOT NULL,
  customer_email VARCHAR(190) NOT NULL,
  delivery_address TEXT NOT NULL,
  customer_note VARCHAR(500) NULL,
  delivery_method ENUM('regular', 'same_day', 'pickup') NOT NULL,
  payment_method ENUM('gopay', 'ovo', 'dana', 'shopeepay', 'qris', 'va_bca', 'va_bni', 'midtrans_snap', 'cod') NOT NULL,
  subtotal INT UNSIGNED NOT NULL,
  shipping_fee INT UNSIGNED NOT NULL,
  discount INT UNSIGNED NOT NULL DEFAULT 0,
  total INT UNSIGNED NOT NULL,
  promo_code VARCHAR(40) NULL,
  status ENUM('awaiting_payment', 'processing', 'ready_for_pickup', 'shipped', 'completed', 'cancelled') NOT NULL DEFAULT 'awaiting_payment',
  payment_status ENUM('pending', 'paid', 'cash_on_delivery', 'failed') NOT NULL DEFAULT 'pending',
  payment_reference VARCHAR(80) NULL,
  payment_token VARCHAR(100) NULL,
  payment_url VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_orders_customer_phone (customer_phone_hash),
  INDEX idx_orders_customer_email (customer_email),
  INDEX idx_orders_created (created_at),
  INDEX idx_orders_customer (customer_id),
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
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

CREATE TABLE IF NOT EXISTS order_items (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  order_id BIGINT UNSIGNED NOT NULL,
  product_id VARCHAR(64) NOT NULL,
  product_name VARCHAR(120) NOT NULL,
  unit_price INT UNSIGNED NOT NULL,
  quantity TINYINT UNSIGNED NOT NULL,
  line_total INT UNSIGNED NOT NULL,
  options_json JSON NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  INDEX idx_order_items_product (product_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS smart_bundle_redemptions (
  source_order_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
  customer_id BIGINT UNSIGNED NOT NULL,
  redeemed_order_id BIGINT UNSIGNED NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_smart_bundle_customer (customer_id, created_at),
  CONSTRAINT fk_smart_bundle_source_order FOREIGN KEY (source_order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_smart_bundle_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
  CONSTRAINT fk_smart_bundle_redeemed_order FOREIGN KEY (redeemed_order_id) REFERENCES orders(id) ON DELETE CASCADE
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

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS admin_users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO products (id, name, category, description, price, stock, badge, rating, image_url, menu_order) VALUES
  ('favorite-kopi-kenangan-mantan', 'Kopi Kenangan Mantan', 'Favorite', 'Perpaduan espresso dan susu dengan sentuhan manis gula aren yang lembut dan seimbang.', 22000, 100, 'Favorit', NULL, 'https://kopikenangan.menu-kopi.id/img/kopi-kenangan-mantan.png', 1),
  ('favorite-caramel-macchiato', 'Caramel Macchiato', 'Favorite', 'Minuman kopi dengan espresso dan susu yang dipadukan aroma karamel manis yang khas.', 30000, 100, 'Favorit', NULL, 'https://kopikenangan.menu-kopi.id/img/caramel-macchiato.png', 2),
  ('favorite-dua-shot-iced-shaken', 'Dua Shot Iced Shaken', 'Favorite', 'Sajian kopi dingin dengan dua shot espresso untuk rasa yang lebih kuat dan segar.', 28000, 100, 'Favorit', NULL, 'https://kopikenangan.menu-kopi.id/img/dua-shot-iced-shaken.png', 3),
  ('favorite-roti-susu-manis', 'Roti Susu Manis', 'Favorite', 'Roti lembut dengan isian krim susu manis dan taburan susu yang memberikan rasa legit.', 12000, 100, 'Favorit', NULL, 'https://kopikenangan.menu-kopi.id/img/roti-susu-manis.png', 4),
  ('favorite-roti-keju-manis', 'Roti Keju Manis', 'Favorite', 'Roti bantal lembut dengan isi keju serta topping krim butter dan taburan keju parut', 15000, 100, 'Favorit', NULL, 'https://kopikenangan.menu-kopi.id/img/roti-keju-manis.png', 5),
  ('resto-s-picks-kopi-kenangan-mantan', 'Kopi Kenangan Mantan', 'Resto''s Picks', 'Kopi susu dengan gula aren asli Indonesia', 22000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/kopi-kenangan-mantan.png', 6),
  ('resto-s-picks-creamy-aren-latte', 'Creamy Aren Latte', 'Resto''s Picks', 'Perpaduan espresso, susu creamy dan gula aren asli', 24000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/creamy-aren-latte.png', 7),
  ('toffee-nut-buy-3-get-1', 'Buy 3 Get 1', 'Toffee Nut', 'Pilih 2 Minuman Toffee Nut Series dan 1 Makanan Kopi Kenangan x Martin Praja Series, GRATIS 1 Americano!', 75000, 100, 'Promo', NULL, 'https://kopikenangan.menu-kopi.id/img/buy-3-get-1.png', 8),
  ('toffee-nut-toffee-nut-choco-macchiato', 'Toffee Nut Choco Macchiato', 'Toffee Nut', 'Perpaduan susu, dutch chocolate, saus toffee nut & macchiato cream', 25000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/toffee-nut-choco-macchiato.png', 9),
  ('toffee-nut-toffee-nut-latte', 'Toffee Nut Latte', 'Toffee Nut', 'Perpaduan Espresso, Saus Toffee Nut dan Fresh Milk', 22000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/toffee-nut-latte.png', 10),
  ('toffee-nut-toffee-nut-aren-latte', 'Toffee Nut Aren Latte', 'Toffee Nut', 'Latte berbasis espresso dengan rasa toffee nut yang dipadukan manis alami gula aren dan susu segar.', 24000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/toffee-nut-aren-latte.png', 11),
  ('toffee-nut-toffee-nut-oat-latte', 'Toffee Nut Oat Latte', 'Toffee Nut', 'Minuman espresso dengan aroma toffee nut dan tekstur creamy dari oat milk yang ringan.', 25000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/toffee-nut-oat-latte.png', 12),
  ('dubai-royal-pistachio-pistachio-frappe', 'Pistachio Frappe', 'Dubai Royal Pistachio', 'Minuman ice blended dengan rasa pistachio yang creamy, dilengkapi whipped cream dan sentuhan cokelat.', 35000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/pistachio-frappe.png', 13),
  ('dubai-royal-pistachio-dubai-pistachio-chocolate', 'Dubai Pistachio Chocolate', 'Dubai Royal Pistachio', 'Minuman cokelat dengan perpaduan rasa pistachio yang rich dan tekstur susu yang lembut.', 30000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/dubai-pistachio-chocolate.png', 14),
  ('dubai-royal-pistachio-dubai-pistachio-latte', 'Dubai Pistachio Latte', 'Dubai Royal Pistachio', 'Latte espresso dengan rasa pistachio yang halus dan lapisan creamy yang khas.', 29000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/dubai-pistachio-latte.png', 15),
  ('dubai-royal-pistachio-pistachio-latte', 'Pistachio Latte', 'Dubai Royal Pistachio', 'Sajian latte dengan espresso dan rasa pistachio yang ringan serta seimbang.', 25000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/pistachio-latte.png', 16),
  ('dubai-royal-pistachio-pistachio-aren-latte', 'Pistachio Aren Latte', 'Dubai Royal Pistachio', 'Perpaduan espresso dan pistachio dengan manis alami gula aren yang lembut.', 22000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/pistachio-aren-latte.png', 17),
  ('little-kenangan-babyccino', 'Babyccino', 'Little Kenangan', 'Minuman susu dengan rasa karamel lembut, dilengkapi foam ringan dan saus karamel.', 22000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/babyccino.png', 18),
  ('little-kenangan-milk-oreo-crumble', 'Milk Oreo Crumble', 'Little Kenangan', 'Ice blended susu dengan tekstur creamy dan taburan remahan biskuit cokelat.', 29000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/milk-oreo-crumble.png', 19),
  ('little-kenangan-butterscotch-sea-salt-crumble', 'Butterscotch Sea Salt Crumble', 'Little Kenangan', 'Susu dengan rasa butterscotch manis dan sentuhan sea salt, dilengkapi topping crumble karamel.', 25000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/butterscotch-sea-salt-crumble.png', 20),
  ('signature-bake-roti-sisir-coklat', 'Roti Sisir Coklat', 'Signature Bake', 'Roti sisir lembut dengan olesan butter dan taburan meses cokelat manis.', 15000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/roti-sisir-coklat.jpg', 21),
  ('signature-bake-dirty-croissant-matcha', 'Dirty Croissant Matcha', 'Signature Bake', 'Croissant cokelat dengan isian krim matcha dan aroma matcha yang khas.', 22000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/dirty-croissant-matcha.jpg', 22),
  ('signature-bake-roti-gulung-abon', 'Roti Gulung Abon', 'Signature Bake', 'Roti gulung lembut dengan topping abon sapi gurih dan rasa yang seimbang.', 19000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/roti-gulung-abon.jpg', 23),
  ('signature-bake-roti-gulung-aren', 'Roti Gulung Aren', 'Signature Bake', 'Roti gulung lembut dengan parutan kelapa dan manis alami gula aren.', 16000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/roti-gulung-aren.jpg', 24),
  ('signature-bake-donut-almond', 'Donut Almond', 'Signature Bake', 'Donut dengan white chocolate dan topping almonds', 15000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/donut-almond.jpg', 25),
  ('signature-bake-donut-matcha', 'Donut Matcha', 'Signature Bake', 'Donut dengan glaze rasa matcha', 15000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/donut-matcha.jpg', 26),
  ('signature-bake-donut-pink-confetti', 'Donut Pink Confetti', 'Signature Bake', 'Donut dengan pink icing dan rainbow sprinkles', 13000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/donut-pink-confetti.jpg', 27),
  ('signature-bake-sandwich-chicken-tartar', 'Sandwich Chicken TarTar', 'Signature Bake', 'Sandwich dengan isian daging ayam dan saus tartar', 23000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/sandwich-chicken-tar-tart.jpg', 28),
  ('signature-bake-donut-abon', 'Donut Abon', 'Signature Bake', 'Donut lembut dengan topping abon sapi gurih dan sentuhan saus mayo.', 15000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/donut-abon.jpg', 29),
  ('signature-bake-croissant-abon', 'Croissant Abon', 'Signature Bake', 'Croissant pastry berlapis dengan isian abon sapi dan saus mayo yang creamy.', 19000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/croissant-abon.jpg', 30),
  ('signature-bake-roti-sisir-original', 'Roti Sisir Original', 'Signature Bake', 'Roti sisir lembut dengan olesan butter dan rasa manis yang ringan.', 13000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/roti-sisir-original.jpg', 31),
  ('signature-bake-roti-sisir-keju', 'Roti Sisir Keju', 'Signature Bake', 'Roti sisir lembut dengan olesan butter dan taburan keju gurih.', 16000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/roti-sisir-keju.jpg', 32),
  ('signature-bake-pizza-cakalang', 'Pizza Cakalang', 'Signature Bake', 'Pizza dengan topping ikan cakalang asap dan sambal khas yang gurih pedas.', 23000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/pizza-cakalang.jpg', 33),
  ('signature-bake-pizza-cheeseburger', 'Pizza Cheeseburger', 'Signature Bake', 'Pizza dengan topping daging cincang dan saus keju yang berpadu rasa gurih.', 21000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/pizza-cheeseburger.jpg', 34),
  ('signature-bake-sandwich-smoked-beef-cheese', 'Sandwich Smoked Beef & Cheese', 'Signature Bake', 'Sandwich dengan isian daging sapi asap dan keju', 23000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/sandwich-smoked-beef-cheese.jpg', 35),
  ('signature-bake-canele-original', 'Canelé Original', 'Signature Bake', 'Kue canelé khas Prancis dengan lapisan luar yang caramelized
      dan renyah (harga 1pc)', 15000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/canele-original.jpg', 36),
  ('signature-bake-canele-toffee-nut-crumble', 'Canelé Toffee Nut Crumble', 'Signature Bake', 'Kue canelé khas Prancis dengan topping saus toffee nut
      dan caramel crumble (harga 1pc)', 17000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/canele-toffee-nut-crumble.jpg', 37),
  ('signature-bake-pasta-mentai', 'Pasta Mentai', 'Signature Bake', 'Pasta fusilli dengan saus a la spicy mentai dan crab stick bertabur nori', 26000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/pasta-mentai.jpg', 38),
  ('signature-bake-pasta-indoghetti', 'Pasta Indoghetti', 'Signature Bake', 'Pasta spaghetti dengan bumbu mie goreng dan daging sapi asap', 24000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/pasta-indoghetti.jpg', 39),
  ('signature-bake-chicken-pad-kra-pao-rice', 'Chicken Pad Kra Pao Rice', 'Signature Bake', 'Nasi dengan tumisan ayam dan bumbu daun kemangi khas Thailand', 24000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/chicken-pad-kra-pao-rice.jpg', 40),
  ('signature-bake-chicken-japanese-curry-rice', 'Chicken Japanese Curry Rice', 'Signature Bake', 'Nasi dengan potongan ayam dan saus kari khas Jepang', 26000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/chicken-japanese-curry-rice.jpg', 41),
  ('kenangan-frappe-butterscotch-kenangan-frappe', 'Butterscotch Kenangan Frappe', 'Kenangan Frappe', 'Frappe kopi susu dengan rasa butterscotch yang creamy, dilengkapi whipped cream dan crumble karamel.', 33000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/butterscotch-kenangan-frappe.png', 42),
  ('kenangan-frappe-matcha-kenangan-frappe', 'Matcha Kenangan Frappe', 'Kenangan Frappe', 'Frappe matcha dengan rasa teh hijau yang halus dan topping whipped cream yang ringan.', 35000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/matcha-kenangan-frappe.png', 43),
  ('kenangan-frappe-vanilla-kenangan-frappe', 'Vanilla Kenangan Frappe', 'Kenangan Frappe', 'Ice blended dengan aroma vanilla yang lembut dan tekstur creamy dari whipped cream.', 29000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/vanilla-kenangan-frappe.png', 44),
  ('kenangan-frappe-kopi-kenangan-mantan-frappe', 'Kopi Kenangan Mantan Frappe', 'Kenangan Frappe', 'Frappe kopi susu gula aren dengan rasa manis seimbang dan lapisan whipped cream.', 31000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/kopi-kenangan-mantan-frappe.png', 45),
  ('kenangan-frappe-dutch-choco-kenangan-frappe', 'Dutch Choco Kenangan Frappe', 'Kenangan Frappe', 'Frappe cokelat dengan rasa dutch chocolate yang rich dan sentuhan saus cokelat.', 33000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/dutch-choco-kenangan-frappe.png', 46),
  ('oatside-series-beli-3-hanya-60rb', 'Beli 3 Hanya 60rb!', 'Oatside Series', 'Paket hemat beli tiga varian Kopi Kenangan dengan pilihan mix & match.', 60000, 100, 'Promo', NULL, 'https://kopikenangan.menu-kopi.id/img/beli-3-hanya-60-rb.png', 47),
  ('oatside-series-oatside-matcha-latte', 'Oatside Matcha Latte', 'Oatside Series', 'Latte matcha dengan susu Oatside yang creamy dan rasa teh hijau yang halus.', 27000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/oatside-matcha-latte.png', 48),
  ('oatside-series-oatside-kopi-kenangan-mantan', 'Oatside Kopi Kenangan Mantan', 'Oatside Series', 'Perpaduan kopi espresso dengan susu Oatside dan manis gula aren yang seimbang.', 25000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/oatside-kopi-kenangan-mantan.png', 49),
  ('oatside-series-oatside-latte', 'Oatside Latte', 'Oatside Series', 'Espresso dengan susu Oatside yang dipanaskan untuk tekstur lembut dan ringan.', 27000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/oatside-latte.png', 50),
  ('pasal-hemat-pahe-1', 'PaHe 1', 'Pasal Hemat', 'Americano dengan Keju Manis / Chocolate Croissant / Cheese Donut', 32000, 100, 'Promo', NULL, 'https://kopikenangan.menu-kopi.id/img/pahe-1.png', 51),
  ('pasal-hemat-pahe-2', 'PaHe 2', 'Pasal Hemat', 'Kopi Kenangan Mantan dengan Roti Coklat Klasik / Butter Croissant / Chocolate Donut', 31000, 100, 'Promo', NULL, 'https://kopikenangan.menu-kopi.id/img/pahe-2.png', 52),
  ('pasal-hemat-pahe-3', 'PaHe 3', 'Pasal Hemat', 'Milo Dinosaurus dengan Roti Coklat Klasik / Butter Croissant / Sugar Donut', 32000, 100, 'Promo', NULL, 'https://kopikenangan.menu-kopi.id/img/pahe-3.png', 53),
  ('coffee-category-sparks-americano', 'Sparks Americano', 'Coffee Category', 'Americano dengan sentuhan soda rasa peach atau lychee yang segar.', 21000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/smarks-americano.png', 54),
  ('coffee-category-cafe-malt-latte', 'Café Malt Latte', 'Coffee Category', 'Latte espresso dengan susu Oatside dan aroma hazelnut yang lembut.', 26000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/cafe-malt-latte.png', 55),
  ('coffee-category-caramel-macchiato', 'Caramel Macchiato', 'Coffee Category', 'Espresso dan susu dengan lapisan karamel yang manis dan creamy.', 30000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/caramel-macchiato.png', 56),
  ('coffee-category-pandan-aren-latte', 'Pandan Aren Latte', 'Coffee Category', 'Latte dengan gula aren dan aroma pandan yang khas dan harum.', 26000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/pandan-aren-latte.png', 57),
  ('coffee-category-kopi-kenangan-mantan', 'Kopi Kenangan Mantan', 'Coffee Category', 'Perpaduan kopi espresso dan susu dengan manis gula aren yang seimbang.', 22000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/kopi-kenangan-mantan.png', 58),
  ('coffee-category-spanish-latte', 'Spanish Latte', 'Coffee Category', 'Perpaduan antara Fresh Milk, espresso & Susu Kental Manis', 21000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/spanish-latte.png', 59),
  ('coffee-category-creamy-aren-latte', 'Creamy Aren Latte', 'Coffee Category', 'Perpaduan espresso, susu creamy dan gula aren asli', 24000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/creamy-aren-latte.png', 60),
  ('coffee-category-kopi-susu-black-aren', 'Kopi Susu Black Aren', 'Coffee Category', 'Racikan kopi susu dengan kemewahan rasa gula aren yang lebih kuat & nikmat', 23000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/kopi-susu-black-aren.png', 61),
  ('coffee-category-butterscotch-aren-latte', 'Butterscotch Aren Latte', 'Coffee Category', 'Perpaduan Susu, Espresso, Sea Salt, Gula Aren Asli dan Sirup Butterscotch', 22000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/butterscotch-aren-latte.png', 62),
  ('coffee-category-butterscotch-sea-salt-latte', 'Butterscotch Sea Salt Latte', 'Coffee Category', 'Perpaduan Susu, Espresso, Sea Salt dan Sirup Butterscotch
          dengan topping Sea Salt Macchiato Cream', 27000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/butterscotch-sea-salt-latte.png', 63),
  ('coffee-category-matcha-espresso', 'Matcha Espresso', 'Coffee Category', 'Perpaduan espresso, fresh milk dan high quality matcha powder', 28000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/matcha-espresso.png', 64),
  ('coffee-category-americano', 'Americano', 'Coffee Category', 'Espresso yang dicampur air mineral', 20000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/americano.png', 65),
  ('coffee-category-avocado-coffee', 'Avocado Coffee', 'Coffee Category', 'Perpaduan alpukat yang creamy dengan espresso untuk rasa manis yang lembut.', 34000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/avocado-coffee.png', 66),
  ('coffee-category-mocha-latte', 'Mocha Latte', 'Coffee Category', 'Latte dengan sentuhan cokelat yang berpadu seimbang dengan espresso.', 31000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/mocha-latte.png', 67),
  ('coffee-category-cappucino', 'Cappucino', 'Coffee Category', 'Sajian klasik espresso dengan susu dan buih lembut di atasnya.', 24000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/cappucino.png', 68),
  ('coffee-category-caramel-latte', 'Caramel Latte', 'Coffee Category', 'Latte espresso dengan rasa karamel yang manis dan lembut.', 28000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/caramel-latte.png', 69),
  ('coffee-category-dua-shot-iced-shaken', 'Dua Shot Iced Shaken', 'Coffee Category', 'Kopi dingin dengan dua shot espresso untuk rasa yang lebih bold.', 28000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/dua-shot-iced-shaken.png', 70),
  ('coffee-category-hazelnut-latte', 'Hazelnut Latte', 'Coffee Category', 'Latte espresso dengan aroma hazelnut yang ringan dan creamy.', 28000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/hazelnut-latte.png', 71),
  ('coffee-category-latte', 'Latte', 'Coffee Category', 'Perpaduan espresso dan susu dengan rasa yang halus dan seimbang.', 24000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/latte.png', 72),
  ('coffee-category-vanilla-latte', 'Vanilla Latte', 'Coffee Category', 'Latte espresso dengan sentuhan vanilla yang manis dan lembut.', 28000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/vanilla-latte.png', 73),
  ('coffee-category-seliter-kenangan-americano', 'Seliter Kenangan - Americano', 'Coffee Category', 'Espresso yang dicampur air mineral dengan gula terpisah dalam ukuran 1L', 80000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/seliter-kenangan-americano.png', 74),
  ('coffee-category-seliter-kenangan-kopi-kenangan-mantan', 'Seliter Kenangan - Kopi Kenangan Mantan', 'Coffee Category', 'Kopi Susu dengan gula aren asli Indonesia dalam ukuran 1L', 100000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/seliter-kenangan-kopi-kenangan-mantan.png', 75),
  ('coffee-category-seliter-kenangan-latte', 'Seliter Kenangan - Latte', 'Coffee Category', 'Espresso yang dicampur dengan susu segar dalam ukuran 1L', 100000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/seliter-kenangan-latte.png', 76),
  ('coffee-category-seliter-kenangan-matcha-espresso', 'Seliter Kenangan - Matcha Espresso', 'Coffee Category', 'Perpaduan espresso, fresh milk dan high quality matcha powder 1L', 120000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/seliter-kenangan-matcha-espresso.png', 77),
  ('coffee-category-seliter-kenangan-kopi-susu-black-aren', 'Seliter Kenangan - Kopi Susu Black Aren', 'Coffee Category', 'Racikan kopi susu dengan kemewahan rasa gula aren yang lebih kuat & nikmat
      dalam ukuran 1 liter', 105000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/seliter-kenangan-kopi-susu-black-aren.png', 78),
  ('coffee-category-seliter-kenangan-caramel-macchiato', 'Seliter Kenangan - Caramel Macchiato', 'Coffee Category', 'Espresso, susu dan saus salted caramel dalam ukuran 1L', 110000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/seliter-kenangan-caramel-macchiato.png', 79),
  ('non-coffee-kenangan-sparks-lychee-punch', 'Kenangan Sparks - Lychee Punch', 'Non Coffee', 'Fresh Fruit Soda dengan Niacinamide dan BEBAS GULA', 15000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/kenangan-sparks-lychee-punch.png', 80),
  ('non-coffee-kenangan-sparks-refreshing-peach', 'Kenangan Sparks - Refreshing Peach', 'Non Coffee', 'Fresh Fruit Soda dengan Niacinamide dan BEBAS GULA', 15000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/kenangan-sparks-refreshing-peach.png', 81),
  ('non-coffee-pandan-aren-thai-tea', 'Pandan Aren Thai Tea', 'Non Coffee', 'Perpaduan Thai tea dengan gula aren, fresh milk, dan pandan syrup
          yang menghadirkan aroma pandan yang khas!', 24000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/pandan-aren-thai-tea.png', 82),
  ('non-coffee-fresh-lemonade', 'Fresh Lemonade', 'Non Coffee', 'Minuman rasa lemon dengan potongan lemon segar', 20000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/fresh-lemonade.png', 83),
  ('non-coffee-raspberry-hibiscus', 'Raspberry Hibiscus', 'Non Coffee', 'Teh buah raspberry hibiscus dan lemon', 22000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/raspberry-hibiscus.png', 84),
  ('non-coffee-lemon-black-tea', 'Lemon Black Tea', 'Non Coffee', 'Black tea dengan lemon', 19000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/lemon-black-tea.png', 85),
  ('non-coffee-matcha-latte', 'Matcha Latte', 'Non Coffee', 'Perpaduan fresh milk dan high quality matcha powder', 27000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/matcha-latte.png', 86),
  ('non-coffee-dutch-chocolate', 'Dutch Chocolate', 'Non Coffee', 'Perpaduan cokelat asli Belanda dengan creamy-nya susu yang nikmat', 26000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/dutch-chocolate.png', 87),
  ('non-coffee-avocado-milk', 'Avocado Milk', 'Non Coffee', 'Rasakan kelembutan Alpukat dipadu dengan susu untuk menemani harimu', 26000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/avocado-milk.png', 88),
  ('non-coffee-avocado-caramel', 'Avocado Caramel', 'Non Coffee', 'Rasakan kelembutan Alpukat dipadu dengan saus Caramel yang gurih dan manis
          di dalam minumanmu', 30000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/avocado-caramel.png', 89),
  ('non-coffee-hazelnut-dutch-choco', 'Hazelnut Dutch Choco', 'Non Coffee', 'Cokelat hazelnut dengan sensasi hangat yang nikmat', 31000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/hazelnut-dutch-choco.png', 90),
  ('non-coffee-caramel-dutch-choco', 'Caramel Dutch Choco', 'Non Coffee', 'Kombinasi Cokelat dan Salted Caramel menghadirkan kejutan rasa seperti saat dekat denganmu', 31000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/caramel-dutch-choco.png', 91),
  ('non-coffee-milo-dinosaurus', 'Milo Dinosaurus', 'Non Coffee', 'Susu milo dengan taburan bubuk milo', 23000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/milo-dinosaurus.png', 92),
  ('non-coffee-oreo-shake', 'Oreo Shake', 'Non Coffee', 'Susu vanilla dengan remah oreo', 26000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/oreo-shake.png', 93),
  ('non-coffee-hazelnut-choco-milk-tea', 'Hazelnut Choco Milk Tea', 'Non Coffee', 'Sensasi rasa manis pahit (kaya hidup) yang balanced, dari cokelat premium, hazelnut dan milk tea.', 23000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/hazelnut-choco-milk-tea.png', 94),
  ('non-coffee-kenangan-milk-tea', 'Kenangan Milk Tea', 'Non Coffee', 'Resep orisinil milk tea yang famous, pasti langsung akrab buat siapa saja.', 21000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/kenangan-milk-tea.png', 95),
  ('non-coffee-thai-tea', 'Thai Tea', 'Non Coffee', 'Teh Thailand dan susu', 22000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/thai-tea.png', 96),
  ('non-coffee-susu-grass-jelly', 'Susu Grass Jelly', 'Non Coffee', 'Susu dengan gula aren asli Indonesia dengan tambahan grass jelly', 24000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/susu-grass-jelly.png', 97),
  ('non-coffee-seliter-kenangan-matcha-latte', 'Seliter Kenangan - Matcha Latte', 'Non Coffee', 'Perpaduan fresh milk dan high quality matcha powder dalam ukuran 1L', 110000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/seliter-kenangan-matcha-latte.png', 98),
  ('non-coffee-seliter-kenangan-thai-tea', 'Seliter Kenangan - Thai Tea', 'Non Coffee', 'Teh Thailand dan susu dalam ukuran 1L', 90000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/seliter-kenangan-thai-tea.png', 99),
  ('food-kenangan-toast-wahyu-sapi', 'Kenangan Toast Wahyu Sapi', 'Food', 'Wahyu Sapi janji bakalan kasih kalian roti panggang, isi daging luncheon sapi,
          keju slice, ditambah topping saus keju dan mayonnaise', 21000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/kenangan-toast-wahyu-sapi.png', 100),
  ('food-kenangan-toast-adam-ayam', 'Kenangan Toast Adam Ayam', 'Food', 'Adam Ayam janji bakalan kasih kalian roti panggang, isi daging luncheon ayam,
          keju slice, ditambah topping saus keju dan mayonnaise', 21000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/kenangan-toast-adam-ayam.png', 101),
  ('food-kenangan-toast-bambang-choco-cheese', 'Kenangan Toast Bambang Choco Cheese', 'Food', 'Bambang janji bakalan kasih kalian roti panggang, isi filling coklat,
          keju slice, ditambah topping susu kental manis', 19000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/kenangan-toast-bambang-choco-cheese.png', 102),
  ('food-roti-srikaya', 'Roti Srikaya', 'Food', 'Roti bantal lembut isi selai srikaya', 17000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/roti-srikaya.png', 103),
  ('food-roti-keju-manis', 'Roti Keju Manis', 'Food', 'Roti bantal lembut dengan isi keju serta topping krim butter dan taburan keju parut', 15000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/roti-keju-manis.png', 104),
  ('food-roti-coklat-klasik', 'Roti Coklat Klasik', 'Food', 'Roti bantal lembut dengan isi krim coklat dan taburan coklat meses', 12000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/roti-coklat-klasik.png', 105),
  ('food-roti-susu-manis', 'Roti Susu Manis', 'Food', 'Roti bantal lembut dengan isi krim susu dan remahan susu manis', 12000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/roti-susu-manis.png', 106),
  ('food-join-the-dark-side', 'Join The Dark Side', 'Food', 'Soft cookie dark chocolate dengan filling selai kacang dan taburan sea salt', 23000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/join-the-dark-side.png', 107),
  ('food-friend-chip', 'Friend-Chip', 'Food', 'Soft cookie cokelat dengan paduan choco chips dan taburan sea salt', 19000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/friend-chip.png', 108),
  ('food-butter-croissant', 'Butter Croissant', 'Food', 'Croissant pastry yang renyah dengan lapisan butter', 17000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/buttercroissant.png', 109),
  ('food-chocolate-croissant', 'Chocolate Croissant', 'Food', 'Croissant pastry yang renyah dengan lapisan butter dan isian cokelat', 21000, 100, '', NULL, 'https://kopikenangan.menu-kopi.id/img/chocolate-croissant.png', 110)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  category = VALUES(category),
  description = VALUES(description),
  price = VALUES(price),
  badge = VALUES(badge),
  rating = VALUES(rating),
  image_url = VALUES(image_url),
  menu_order = VALUES(menu_order),
  is_active = 1;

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
