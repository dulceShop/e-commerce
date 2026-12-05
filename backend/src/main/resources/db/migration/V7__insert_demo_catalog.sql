-- Données de démonstration : catalogue de mode DulceShop.
-- Source des produits et des images : DummyJSON (https://dummyjson.com, licence MIT).
-- Les images restent hébergées chez DummyJSON (URLs) ; les prix sont convertis en MAD (1 USD ~ 10 MAD, arrondi à 5).

INSERT IGNORE INTO categories (name, description) VALUES
    ('Robes', 'Robes et ensembles pour toutes les occasions'),
    ('Hauts et chemises', 'Chemises, t-shirts et hauts'),
    ('Chaussures', 'Baskets, mules et chaussures de ville'),
    ('Sacs', 'Sacs à main et sacs à dos'),
    ('Bijoux', 'Boucles d''oreilles et accessoires'),
    ('Montres', 'Montres pour homme et femme'),
    ('Lunettes', 'Lunettes de soleil et de fantaisie');

-- Compte vendeur de démonstration : le mot de passe est inutilisable (aucune connexion possible).
INSERT INTO users (first_name, last_name, email, password_hash, phone, role, active, created_at)
SELECT 'Boutique', 'DulceShop', 'boutique@dulceshop.example', '$2a$10$dFgTUkKkI90D6v7mVf8FPjV1JgT492f3kI1ZKxRbe0obeSxEB1q92', NULL, 'SELLER', TRUE, NOW(6)
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'boutique@dulceshop.example');

INSERT INTO seller_profiles (user_id, shop_name, shop_description, approved)
SELECT id, 'DulceShop Boutique', 'Boutique officielle DulceShop : mode et accessoires.', TRUE
FROM users WHERE email = 'boutique@dulceshop.example'
AND NOT EXISTS (SELECT 1 FROM seller_profiles WHERE user_id = users.id);

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Robe de soirée noire', 'Robe de soirée noire élégante, parfaite pour les grandes occasions.', 1300.00, 25, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Robes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/black-women''s-gown/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Robe de soirée noire';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/black-women''s-gown/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe de soirée noire';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/black-women''s-gown/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe de soirée noire';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/black-women''s-gown/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe de soirée noire';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Corset en simili cuir avec jupe', 'Ensemble audacieux alliant corset et jupe, pour un look affirmé.', 900.00, 30, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Robes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/corset-leather-with-skirt/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Corset en simili cuir avec jupe';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/corset-leather-with-skirt/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Corset en simili cuir avec jupe';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/corset-leather-with-skirt/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Corset en simili cuir avec jupe';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/corset-leather-with-skirt/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Corset en simili cuir avec jupe';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Corset avec jupe noire', 'Ensemble chic et polyvalent composé d''un corset et d''une jupe noire.', 800.00, 33, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Robes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/corset-with-black-skirt/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Corset avec jupe noire';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/corset-with-black-skirt/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Corset avec jupe noire';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/corset-with-black-skirt/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Corset avec jupe noire';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/corset-with-black-skirt/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Corset avec jupe noire';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Robe à petits pois', 'Robe confortable et stylée à motif petits pois.', 500.00, 6, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Robes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Robe à petits pois';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe à petits pois';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe à petits pois';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-dresses/dress-pea/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe à petits pois';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Robe bleue', 'Robe bleue élégante pour de nombreuses occasions.', 300.00, 52, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Robes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/blue-frock/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Robe bleue';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/blue-frock/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe bleue';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/blue-frock/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe bleue';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/blue-frock/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe bleue';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Robe d''été fille', 'Robe d''été légère et fraîche pour les beaux jours.', 200.00, 43, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Robes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Robe d''été fille';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe d''été fille';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe d''été fille';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe d''été fille';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Robe grise', 'Robe grise chic et polyvalente.', 350.00, 55, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Robes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/gray-dress/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Robe grise';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/gray-dress/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe grise';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/gray-dress/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe grise';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/gray-dress/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe grise';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Robe courte', 'Robe courte et tendance, pleine de fantaisie.', 250.00, 22, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Robes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/short-frock/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Robe courte';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/short-frock/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe courte';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/short-frock/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe courte';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/short-frock/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe courte';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Robe écossaise', 'Robe au motif écossais classique, pour un style intemporel.', 400.00, 73, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Robes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/tartan-dress/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Robe écossaise';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/tartan-dress/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe écossaise';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/tartan-dress/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe écossaise';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/tops/tartan-dress/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Robe écossaise';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Chemise à carreaux bleu et noir', 'Chemise confortable à carreaux bleu et noir, idéale pour le quotidien.', 300.00, 38, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Hauts et chemises'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Chemise à carreaux bleu et noir';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Chemise à carreaux bleu et noir';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Chemise à carreaux bleu et noir';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Chemise à carreaux bleu et noir';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'T-shirt gaming homme', 'T-shirt décontracté pour les passionnés de jeux vidéo.', 250.00, 90, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Hauts et chemises'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/gigabyte-aorus-men-tshirt/1.webp', TRUE, MAX(id) FROM products WHERE name = 'T-shirt gaming homme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/gigabyte-aorus-men-tshirt/2.webp', FALSE, MAX(id) FROM products WHERE name = 'T-shirt gaming homme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/gigabyte-aorus-men-tshirt/3.webp', FALSE, MAX(id) FROM products WHERE name = 'T-shirt gaming homme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/gigabyte-aorus-men-tshirt/4.webp', FALSE, MAX(id) FROM products WHERE name = 'T-shirt gaming homme';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Chemise à carreaux écossais', 'Chemise intemporelle au motif écossais, facile à associer.', 350.00, 82, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Hauts et chemises'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Chemise à carreaux écossais';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Chemise à carreaux écossais';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Chemise à carreaux écossais';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Chemise à carreaux écossais';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Chemise manches courtes', 'Chemise légère à manches courtes pour les journées chaudes.', 200.00, 2, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Hauts et chemises'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Chemise manches courtes';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Chemise manches courtes';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Chemise manches courtes';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Chemise manches courtes';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Chemise à carreaux homme', 'Chemise à carreaux classique et polyvalente.', 280.00, 95, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Hauts et chemises'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Chemise à carreaux homme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Chemise à carreaux homme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Chemise à carreaux homme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shirts/men-check-shirt/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Chemise à carreaux homme';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Baskets rétro', 'Baskets au style rétro et au confort moderne.', 900.00, 90, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Chaussures'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Baskets rétro';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Baskets rétro';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Baskets rétro';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Baskets rétro';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Baskets blanc cassé et rouge', 'Baskets sport alliant style et confort.', 1200.00, 17, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Chaussures'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Baskets blanc cassé et rouge';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Baskets blanc cassé et rouge';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Baskets blanc cassé et rouge';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-&-red/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Baskets blanc cassé et rouge';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Baskets sport blanc cassé', 'Baskets légères, parfaites pour toutes les occasions.', 1100.00, 62, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Chaussures'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Baskets sport blanc cassé';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Baskets sport blanc cassé';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Baskets sport blanc cassé';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Baskets sport blanc cassé';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Mules noir et marron', 'Mules confortables et stylées pour la maison ou la ville.', 200.00, 3, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Chaussures'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Mules noir et marron';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Mules noir et marron';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Mules noir et marron';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Mules noir et marron';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Chaussures dorées femme', 'Chaussures dorées pour briller lors des grandes occasions.', 500.00, 88, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Chaussures'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/golden-shoes-woman/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Chaussures dorées femme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/golden-shoes-woman/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Chaussures dorées femme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/golden-shoes-woman/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Chaussures dorées femme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/golden-shoes-woman/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Chaussures dorées femme';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Chaussures confort', 'Chaussures alliant confort et style pour tous les jours.', 300.00, 49, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Chaussures'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/pampi-shoes/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Chaussures confort';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/pampi-shoes/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Chaussures confort';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/pampi-shoes/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Chaussures confort';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/pampi-shoes/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Chaussures confort';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Chaussures rouges', 'Chaussures rouge vif qui font toute la différence.', 350.00, 7, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Chaussures'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/red-shoes/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Chaussures rouges';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/red-shoes/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Chaussures rouges';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/red-shoes/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Chaussures rouges';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-shoes/red-shoes/4.webp', FALSE, MAX(id) FROM products WHERE name = 'Chaussures rouges';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Sac à main bleu', 'Sac à main bleu élégant et spacieux pour tous les jours.', 500.00, 76, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Sacs'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-bags/blue-women''s-handbag/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Sac à main bleu';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-bags/blue-women''s-handbag/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Sac à main bleu';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-bags/blue-women''s-handbag/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Sac à main bleu';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Sac en cuir femme', 'Sac en cuir de belle qualité, durable et élégant.', 1300.00, 99, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Sacs'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women''s-leather-bag/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Sac en cuir femme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women''s-leather-bag/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Sac en cuir femme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-bags/heshe-women''s-leather-bag/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Sac en cuir femme';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Sac à dos blanc', 'Sac à dos blanc tendance et pratique en simili cuir.', 400.00, 39, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Sacs'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Sac à dos blanc';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Sac à dos blanc';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-bags/white-faux-leather-backpack/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Sac à dos blanc';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Sac à main noir', 'Sac à main noir classique, assorti à toutes les tenues.', 600.00, 11, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Sacs'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Sac à main noir';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Sac à main noir';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Sac à main noir';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Boucles d''oreilles cristal vert', 'Boucles d''oreilles ornées d''un cristal vert éclatant.', 300.00, 54, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Bijoux'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-jewellery/green-crystal-earring/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Boucles d''oreilles cristal vert';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-jewellery/green-crystal-earring/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Boucles d''oreilles cristal vert';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-jewellery/green-crystal-earring/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Boucles d''oreilles cristal vert';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Boucles d''oreilles ovales vertes', 'Boucles d''oreilles ovales élégantes et faciles à porter.', 250.00, 73, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Bijoux'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-jewellery/green-oval-earring/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Boucles d''oreilles ovales vertes';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-jewellery/green-oval-earring/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Boucles d''oreilles ovales vertes';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-jewellery/green-oval-earring/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Boucles d''oreilles ovales vertes';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Boucles d''oreilles tropicales', 'Boucles d''oreilles ludiques inspirées des couleurs tropicales.', 200.00, 1, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Bijoux'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-jewellery/tropical-earring/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Boucles d''oreilles tropicales';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-jewellery/tropical-earring/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Boucles d''oreilles tropicales';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-jewellery/tropical-earring/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Boucles d''oreilles tropicales';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Montre bracelet cuir marron', 'Montre élégante à bracelet en cuir marron, au design classique.', 900.00, 32, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Montres'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Montre bracelet cuir marron';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Montre bracelet cuir marron';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/mens-watches/brown-leather-belt-watch/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Montre bracelet cuir marron';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Montre dorée femme', 'Montre dorée élégante pour femme.', 8000.00, 15, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Montres'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-watches/watch-gold-for-women/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Montre dorée femme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-watches/watch-gold-for-women/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Montre dorée femme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-watches/watch-gold-for-women/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Montre dorée femme';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Montre bracelet femme', 'Montre polyvalente et à la mode pour toutes les occasions.', 1300.00, 12, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Montres'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-watches/women''s-wrist-watch/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Montre bracelet femme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-watches/women''s-wrist-watch/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Montre bracelet femme';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/womens-watches/women''s-wrist-watch/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Montre bracelet femme';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Lunettes de soleil noires', 'Lunettes de soleil noires au style classique.', 300.00, 60, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Lunettes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Lunettes de soleil noires';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Lunettes de soleil noires';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Lunettes de soleil noires';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Lunettes de soleil classiques', 'Lunettes de soleil intemporelles à monture neutre.', 250.00, 1, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Lunettes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Lunettes de soleil classiques';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Lunettes de soleil classiques';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Lunettes de soleil classiques';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Lunettes vertes et noires', 'Lunettes audacieuses aux tons verts et noirs.', 350.00, 24, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Lunettes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/green-and-black-glasses/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Lunettes vertes et noires';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/green-and-black-glasses/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Lunettes vertes et noires';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/green-and-black-glasses/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Lunettes vertes et noires';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Lunettes de fête', 'Lunettes fantaisie pour ajouter une touche d''originalité à votre tenue.', 200.00, 86, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Lunettes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/party-glasses/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Lunettes de fête';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/party-glasses/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Lunettes de fête';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/party-glasses/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Lunettes de fête';

INSERT INTO products (name, description, price, stock_quantity, low_stock_threshold, active, created_at, category_id, seller_id)
SELECT 'Lunettes de soleil simples', 'Lunettes de soleil au design simple et pratique.', 230.00, 27, 5, TRUE, NOW(6),
       (SELECT id FROM categories WHERE name = 'Lunettes'),
       (SELECT id FROM users WHERE email = 'boutique@dulceshop.example');
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/sunglasses/1.webp', TRUE, MAX(id) FROM products WHERE name = 'Lunettes de soleil simples';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/sunglasses/2.webp', FALSE, MAX(id) FROM products WHERE name = 'Lunettes de soleil simples';
INSERT INTO product_images (url, is_main, product_id)
SELECT 'https://cdn.dummyjson.com/product-images/sunglasses/sunglasses/3.webp', FALSE, MAX(id) FROM products WHERE name = 'Lunettes de soleil simples';
