USE kenangan_kopi;

ALTER TABLE order_items
  ADD COLUMN IF NOT EXISTS options_json JSON NULL AFTER line_total;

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
