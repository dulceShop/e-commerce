-- Attributs produit facultatifs (matière, couleurs, tailles).
ALTER TABLE products
    ADD COLUMN material VARCHAR(200) NULL,
    ADD COLUMN colors VARCHAR(500) NULL,
    ADD COLUMN sizes VARCHAR(500) NULL;

-- Commande passée en tant que visiteur (sans compte) : le client est identifié
-- par un jeton secret renvoyé une seule fois à la création de la commande.
ALTER TABLE orders
    MODIFY COLUMN user_id BIGINT NULL,
    ADD COLUMN guest_token VARCHAR(64) NULL,
    ADD COLUMN contact_name VARCHAR(200) NULL,
    ADD COLUMN contact_email VARCHAR(150) NULL,
    ADD CONSTRAINT uk_orders_guest_token UNIQUE (guest_token);
