package com.dulceshop.backend.exception;

public class CategoryInUseException extends RuntimeException {

    public CategoryInUseException(Long id) {
        super("Impossible de supprimer la catégorie " + id
                + " : des produits l'utilisent encore");
    }
}
