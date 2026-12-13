package com.dulceshop.backend.repository;

import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);

    // Recherche administrateur : le texte cherché ne doit jamais être null
    // (une chaîne vide renvoie tous les comptes).
    @Query("""
            select u from User u
            where lower(u.email) like lower(concat('%', :q, '%'))
               or lower(u.firstName) like lower(concat('%', :q, '%'))
               or lower(u.lastName) like lower(concat('%', :q, '%'))
            order by u.createdAt desc, u.id desc
            """)
    Page<User> search(@Param("q") String q, Pageable pageable);

    @Query("""
            select u from User u
            where u.role = :role
              and (lower(u.email) like lower(concat('%', :q, '%'))
                or lower(u.firstName) like lower(concat('%', :q, '%'))
                or lower(u.lastName) like lower(concat('%', :q, '%')))
            order by u.createdAt desc, u.id desc
            """)
    Page<User> searchByRole(@Param("role") Role role, @Param("q") String q, Pageable pageable);

    long countByRole(Role role);
}
