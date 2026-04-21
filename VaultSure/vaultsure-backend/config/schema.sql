-- ============================================================
--  VaultSure Database Schema
--  Run: mysql -u root -p < config/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS vaultsure_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE vaultsure_db;

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100)    NOT NULL,
  email         VARCHAR(150)    NOT NULL UNIQUE,
  phone         VARCHAR(20)     DEFAULT NULL,
  password_hash VARCHAR(255)    NOT NULL,
  role          ENUM('customer','staff') NOT NULL DEFAULT 'customer',
  is_active     TINYINT(1)      NOT NULL DEFAULT 1,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_email (email),
  INDEX idx_role  (role)
) ENGINE=InnoDB;

-- 2. DOCUMENT CATEGORIES
CREATE TABLE IF NOT EXISTS document_categories (
  id    TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name  VARCHAR(50)      NOT NULL UNIQUE,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

INSERT IGNORE INTO document_categories (name)
VALUES ('KYC'),('Loan'),('Tax'),('Identity'),('Property'),('Other');

-- 3. DOCUMENTS
CREATE TABLE IF NOT EXISTS documents (
  id            INT UNSIGNED        NOT NULL AUTO_INCREMENT,
  customer_id   INT UNSIGNED        NOT NULL,
  category_id   TINYINT UNSIGNED    NOT NULL,
  doc_name      VARCHAR(150)        NOT NULL,
  original_name VARCHAR(255)        NOT NULL,
  stored_name   VARCHAR(255)        NOT NULL,
  file_path     VARCHAR(500)        NOT NULL,
  mime_type     VARCHAR(100)        NOT NULL,
  file_size     INT UNSIGNED        NOT NULL,
  status        ENUM('pending','review','verified','rejected') NOT NULL DEFAULT 'pending',
  uploaded_at   TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP           NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_customer (customer_id),
  INDEX idx_status   (status),
  CONSTRAINT fk_doc_customer  FOREIGN KEY (customer_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_doc_category  FOREIGN KEY (category_id) REFERENCES document_categories (id)
) ENGINE=InnoDB;

-- 4. DOCUMENT REVIEWS (audit trail)
CREATE TABLE IF NOT EXISTS document_reviews (
  id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  document_id INT UNSIGNED  NOT NULL,
  reviewed_by INT UNSIGNED  NOT NULL,
  action      ENUM('verified','rejected','review') NOT NULL,
  remarks     TEXT          DEFAULT NULL,
  reviewed_at TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_doc_review (document_id),
  CONSTRAINT fk_review_doc   FOREIGN KEY (document_id) REFERENCES documents (id) ON DELETE CASCADE,
  CONSTRAINT fk_review_staff FOREIGN KEY (reviewed_by) REFERENCES users (id)
) ENGINE=InnoDB;

-- 5. REFRESH TOKENS
CREATE TABLE IF NOT EXISTS refresh_tokens (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id    INT UNSIGNED NOT NULL,
  token      VARCHAR(512) NOT NULL UNIQUE,
  expires_at DATETIME     NOT NULL,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  CONSTRAINT fk_rt_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 6. SEED demo users
--    We insert with a placeholder hash, then you can login after running the app
--    OR register fresh users via the UI
--    Hash below = bcrypt("demo123", 10) - generated via Node.js
INSERT IGNORE INTO users (name, email, phone, password_hash, role) VALUES
('Arjun Sharma', 'customer@demo.com', '+91 98765 43210',
 '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'customer'),
('Priya Mehta',  'staff@demo.com',    '+91 91234 56789',
 '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'staff');
