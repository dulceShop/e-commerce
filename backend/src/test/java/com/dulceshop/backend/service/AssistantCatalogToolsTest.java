package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.dto.ProductResponse;
import com.dulceshop.backend.exception.ProductNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AssistantCatalogToolsTest {

    @Mock
    private ProductService productService;

    @Mock
    private CategoryService categoryService;

    @InjectMocks
    private AssistantCatalogTools tools;

    private static ProductResponse product(Long id, String name, boolean active) {
        return new ProductResponse(
                id, name, "Un bel article de mode.", new BigDecimal("250.00"),
                4, true, active, 5, 1L, "Sacs", "Boutique", null, "Cuir",
                List.of(), List.of(), LocalDateTime.now()
        );
    }

    @Test
    void searchProducts_exclutLesProduitsInactifs() {
        when(productService.search(any(), any(), isNull(), any(), eq(0), eq(8), isNull()))
                .thenReturn(new PageResponse<>(
                        List.of(product(1L, "Sac actif", true), product(2L, "Sac inactif", false)),
                        0, 8, 2, 1
                ));

        String result = tools.searchProducts("sac", 500.0, null);

        assertTrue(result.contains("Sac actif"));
        assertTrue(result.contains("250.00 MAD"));
        assertFalse(result.contains("Sac inactif"));
    }

    @Test
    void searchProducts_resoutLaCategorieEtLePrixMaximum() {
        when(categoryService.findAll()).thenReturn(List.of(
                new com.dulceshop.backend.dto.CategoryResponse(7L, "Sacs", null)
        ));
        when(productService.search(eq("cuir"), eq(7L), isNull(), eq(new BigDecimal("300.00")),
                eq(0), eq(8), isNull()))
                .thenReturn(new PageResponse<>(List.of(product(3L, "Sac cuir", true)), 0, 8, 1, 1));

        String result = tools.searchProducts("cuir", 300.0, "sacs");

        assertTrue(result.contains("Sac cuir"));
        verify(productService).search(eq("cuir"), eq(7L), isNull(), eq(new BigDecimal("300.00")),
                eq(0), eq(8), isNull());
    }

    @Test
    void searchProducts_retourneUnMessageClairSiCategorieInconnue() {
        when(categoryService.findAll()).thenReturn(List.of());

        String result = tools.searchProducts("sac", null, "inexistante");

        assertEquals("Aucune catégorie correspondante dans le catalogue.", result);
        verify(productService, never()).search(any(), any(), any(), any(), anyInt(), anyInt(), any());
    }

    @Test
    void getProduct_renvoieLeProduitActif() {
        when(productService.findById(1L)).thenReturn(product(1L, "Sac actif", true));

        String result = tools.getProduct(1L);

        assertTrue(result.contains("id=1"));
        assertTrue(result.contains("Sac actif"));
        assertTrue(result.contains("250.00 MAD"));
    }

    @Test
    void getProduct_exclutUnProduitInactif() {
        when(productService.findById(2L)).thenReturn(product(2L, "Sac inactif", false));

        String result = tools.getProduct(2L);

        assertEquals("Produit introuvable ou indisponible.", result);
    }

    @Test
    void getProduct_renvoieUnMessageClairSiProduitAbsent() {
        when(productService.findById(99L)).thenThrow(new ProductNotFoundException(99L));

        String result = tools.getProduct(99L);

        assertEquals("Produit introuvable ou indisponible.", result);
    }
}
