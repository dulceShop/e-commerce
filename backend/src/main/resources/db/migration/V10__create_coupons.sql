CREATE TABLE coupons (
    id BIGINT NOT NULL AUTO_INCREMENT,
    code VARCHAR(50) NOT NULL,
    discount_percent INT NOT NULL,
    active BOOLEAN NOT NULL,
    expires_at DATETIME(6) NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT uk_coupons_code UNIQUE (code),
    CONSTRAINT ck_coupons_percent CHECK (discount_percent BETWEEN 1 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- La commande garde une trace du code utilisé et de la remise accordée.
ALTER TABLE orders
    ADD COLUMN coupon_code VARCHAR(50) NULL,
    ADD COLUMN discount_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00;

-- Code promotionnel de démonstration : 10 % de remise.
INSERT INTO coupons (code, discount_percent, active, expires_at, created_at)
VALUES ('DULCE10', 10, TRUE, NULL, NOW(6));
