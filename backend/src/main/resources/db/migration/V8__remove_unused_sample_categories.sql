-- Les catégories d'exemple de V2 ne correspondent pas à DulceShop (mode et accessoires).
-- On ne supprime que celles qui ne contiennent aucun produit.
DELETE FROM categories
WHERE name IN ('Vetements', 'Maison', 'Electronique', 'Beaute')
  AND NOT EXISTS (SELECT 1 FROM products WHERE products.category_id = categories.id);
