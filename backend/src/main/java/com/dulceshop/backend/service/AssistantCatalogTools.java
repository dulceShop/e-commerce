package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.ProductResponse;
import com.dulceshop.backend.exception.ProductNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Locale;

// Outils de lecture seule, limités aux produits actifs. Aucun accès aux commandes,
// utilisateurs, adresses ou paiements.
@Component
@RequiredArgsConstructor
@ConditionalOnProperty(name = "app.assistant.enabled", havingValue = "true")
public class AssistantCatalogTools {

    private static final int MAX_RESULTS = 8;
    private static final int MAX_DESCRIPTION_LENGTH = 180;

    private final ProductService productService;
    private final CategoryService categoryService;

    @Tool(description = "Rechercher des produits actifs de la boutique DulceShop par texte, prix maximum en MAD ou catégorie.")
    public String searchProducts(
            @ToolParam(description = "Texte à rechercher dans le nom des produits", required = false) String texte,
            @ToolParam(description = "Prix maximum en dirhams marocains (MAD)", required = false) Double prixMax,
            @ToolParam(description = "Nom de la catégorie (ex. sacs, vêtements)", required = false) String categorie
    ) {
        Long categoryId = resolveCategoryId(categorie);
        if (categorie != null && !categorie.isBlank() && categoryId == null) {
            return "Aucune catégorie correspondante dans le catalogue.";
        }

        BigDecimal maxPrice = null;
        if (prixMax != null) {
            if (!Double.isFinite(prixMax) || prixMax <= 0 || prixMax > 1_000_000) {
                return "Prix maximum invalide.";
            }
            maxPrice = BigDecimal.valueOf(prixMax).setScale(2, RoundingMode.HALF_UP);
        }

        var page = productService.search(
                texte,
                categoryId,
                null,
                maxPrice,
                0,
                MAX_RESULTS,
                null
        );

        var results = page.content().stream()
                .filter(ProductResponse::active)
                .map(AssistantCatalogTools::formatProduct)
                .toList();

        if (results.isEmpty()) {
            return "Aucun produit actif trouvé pour ces critères.";
        }

        return String.join("\n", results);
    }

    @Tool(description = "Obtenir les détails d'un produit actif de DulceShop à partir de son identifiant numérique.")
    public String getProduct(
            @ToolParam(description = "Identifiant numérique du produit") Long id
    ) {
        if (id == null || id <= 0) {
            return "Identifiant de produit invalide.";
        }

        try {
            ProductResponse product = productService.findById(id);
            if (!product.active()) {
                return "Produit introuvable ou indisponible.";
            }
            return formatProduct(product);
        } catch (ProductNotFoundException ex) {
            return "Produit introuvable ou indisponible.";
        }
    }

    // Les données produit sont du contenu non fiable : on les condense et on supprime
    // les retours à la ligne pour limiter le risque d'injection dans la réponse.
    private static String formatProduct(ProductResponse product) {
        String description = product.description() == null ? "" : product.description()
                .replaceAll("\\s+", " ")
                .trim();
        if (description.length() > MAX_DESCRIPTION_LENGTH) {
            description = description.substring(0, MAX_DESCRIPTION_LENGTH) + "…";
        }

        return "id=" + product.id()
                + " | " + product.name()
                + " | " + product.price().toPlainString() + " MAD"
                + " | catégorie=" + (product.categoryName() != null ? product.categoryName() : "non précisée")
                + " | " + (product.inStock() ? "en stock" : "rupture de stock")
                + (description.isEmpty() ? "" : " | " + description);
    }

    private Long resolveCategoryId(String categorie) {
        if (categorie == null || categorie.isBlank()) {
            return null;
        }

        String normalized = categorie.trim().toLowerCase(Locale.ROOT);
        return categoryService.findAll().stream()
                .filter(category -> category.name() != null
                        && category.name().trim().toLowerCase(Locale.ROOT).equals(normalized))
                .map(category -> category.id())
                .findFirst()
                .orElse(null);
    }
}
