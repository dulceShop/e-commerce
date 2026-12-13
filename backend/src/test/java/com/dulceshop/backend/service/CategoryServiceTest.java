package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.CategoryRequest;
import com.dulceshop.backend.dto.CategoryResponse;
import com.dulceshop.backend.entity.Category;
import com.dulceshop.backend.exception.CategoryAlreadyExistsException;
import com.dulceshop.backend.exception.CategoryInUseException;
import com.dulceshop.backend.exception.CategoryNotFoundException;
import com.dulceshop.backend.repository.CategoryRepository;
import com.dulceshop.backend.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private CategoryService categoryService;

    @Test
    void create_savesCategory_whenNameIsNew() {
        when(categoryRepository.existsByNameIgnoreCase("Sacs"))
                .thenReturn(false);
        when(categoryRepository.save(any(Category.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        CategoryResponse response = categoryService.create(
                new CategoryRequest("  Sacs  ", "  Sacs à main  ")
        );

        ArgumentCaptor<Category> captor = ArgumentCaptor.forClass(Category.class);
        verify(categoryRepository).save(captor.capture());

        assertEquals("Sacs", captor.getValue().getName());
        assertEquals("Sacs à main", captor.getValue().getDescription());
        assertEquals("Sacs", response.name());
    }

    @Test
    void create_storesNullDescription_whenDescriptionIsBlank() {
        when(categoryRepository.existsByNameIgnoreCase("Sacs"))
                .thenReturn(false);
        when(categoryRepository.save(any(Category.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        categoryService.create(new CategoryRequest("Sacs", "   "));

        ArgumentCaptor<Category> captor = ArgumentCaptor.forClass(Category.class);
        verify(categoryRepository).save(captor.capture());

        assertNull(captor.getValue().getDescription());
    }

    @Test
    void create_throwsConflict_whenNameAlreadyExistsIgnoringCase() {
        when(categoryRepository.existsByNameIgnoreCase("sacs"))
                .thenReturn(true);

        assertThrows(
                CategoryAlreadyExistsException.class,
                () -> categoryService.create(new CategoryRequest("sacs", null))
        );

        verify(categoryRepository, never()).save(any(Category.class));
    }

    @Test
    void update_changesNameAndDescription() {
        Category category = category(3L, "Sacs");

        when(categoryRepository.findById(3L))
                .thenReturn(Optional.of(category));
        when(categoryRepository.findByNameIgnoreCase("Maroquinerie"))
                .thenReturn(Optional.of(category));

        CategoryResponse response = categoryService.update(
                3L,
                new CategoryRequest(" Maroquinerie ", "Sacs et ceintures")
        );

        assertEquals("Maroquinerie", category.getName());
        assertEquals("Sacs et ceintures", category.getDescription());
        assertEquals("Maroquinerie", response.name());
    }

    @Test
    void update_throwsConflict_whenAnotherCategoryUsesTheName() {
        Category category = category(3L, "Sacs");
        Category other = category(4L, "Maroquinerie");

        when(categoryRepository.findById(3L))
                .thenReturn(Optional.of(category));
        when(categoryRepository.findByNameIgnoreCase("Maroquinerie"))
                .thenReturn(Optional.of(other));

        assertThrows(
                CategoryAlreadyExistsException.class,
                () -> categoryService.update(
                        3L,
                        new CategoryRequest("Maroquinerie", null)
                )
        );
    }

    @Test
    void update_throwsNotFound_whenCategoryDoesNotExist() {
        when(categoryRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                CategoryNotFoundException.class,
                () -> categoryService.update(99L, new CategoryRequest("Sacs", null))
        );
    }

    @Test
    void delete_removesCategory_whenNoProductUsesIt() {
        Category category = category(3L, "Sacs");

        when(categoryRepository.findById(3L))
                .thenReturn(Optional.of(category));
        when(productRepository.existsByCategoryId(3L))
                .thenReturn(false);

        categoryService.delete(3L);

        verify(categoryRepository).delete(category);
    }

    @Test
    void delete_throwsConflict_whenProductsUseTheCategory() {
        Category category = category(3L, "Sacs");

        when(categoryRepository.findById(3L))
                .thenReturn(Optional.of(category));
        when(productRepository.existsByCategoryId(3L))
                .thenReturn(true);

        assertThrows(
                CategoryInUseException.class,
                () -> categoryService.delete(3L)
        );

        verify(categoryRepository, never()).delete(any(Category.class));
    }

    @Test
    void delete_throwsNotFound_whenCategoryDoesNotExist() {
        when(categoryRepository.findById(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                CategoryNotFoundException.class,
                () -> categoryService.delete(99L)
        );
    }

    private Category category(Long id, String name) {
        Category category = new Category(name, null);
        category.setId(id);
        return category;
    }
}
