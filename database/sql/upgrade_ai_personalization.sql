USE kenangan_kopi;

ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS ai_personalization_enabled TINYINT(1) NOT NULL DEFAULT 0;
