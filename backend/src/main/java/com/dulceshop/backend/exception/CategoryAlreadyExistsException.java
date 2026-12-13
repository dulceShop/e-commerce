package com.dulceshop.backend.exception;

public class CategoryAlreadyExistsException extends RuntimeException {

    public CategoryAlreadyExistsException(String name) {
        super("Une catégorie nommée \"" + name + "\" existe déjà");
    }
}
