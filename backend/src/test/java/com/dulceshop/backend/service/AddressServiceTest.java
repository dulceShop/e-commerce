package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.AddressRequest;
import com.dulceshop.backend.dto.AddressResponse;
import com.dulceshop.backend.entity.Address;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.AddressNotFoundException;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.repository.AddressRepository;
import com.dulceshop.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AddressServiceTest {

    private static final String EMAIL = "client@example.com";
    private static final AddressRequest REQUEST =
            new AddressRequest(" 12 rue des Fleurs ", "Oujda", "60000", "Maroc");

    @Mock
    private AddressRepository addressRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AddressService addressService;

    private User customer;

    @BeforeEach
    void setUp() {
        customer = new User();
        customer.setId(1L);
        customer.setEmail(EMAIL);
        customer.setRole(Role.CUSTOMER);
    }

    private void loggedCustomer() {
        when(userRepository.findByEmail(EMAIL)).thenReturn(Optional.of(customer));
    }

    private Address address(long id, boolean primary) {
        Address address = new Address();
        address.setId(id);
        address.setUser(customer);
        address.setStreet("Rue " + id);
        address.setPrimary(primary);
        return address;
    }

    @Test
    void add_makesFirstAddressPrimary() {
        loggedCustomer();
        when(addressRepository.findByUserId(1L)).thenReturn(List.of());
        when(addressRepository.save(any(Address.class))).thenAnswer(i -> i.getArgument(0));

        AddressResponse response = addressService.add(EMAIL, REQUEST);

        assertTrue(response.primary());
        assertEquals("12 rue des Fleurs", response.street());
    }

    @Test
    void add_doesNotMakeSecondAddressPrimary() {
        loggedCustomer();
        when(addressRepository.findByUserId(1L)).thenReturn(List.of(address(1L, true)));
        when(addressRepository.save(any(Address.class))).thenAnswer(i -> i.getArgument(0));

        AddressResponse response = addressService.add(EMAIL, REQUEST);

        assertFalse(response.primary());
    }

    @Test
    void add_throwsException_whenLimitIsReached() {
        loggedCustomer();
        when(addressRepository.findByUserId(1L))
                .thenReturn(Collections.nCopies(AddressService.MAX_ADDRESSES, new Address()));

        assertThrows(BadRequestException.class, () -> addressService.add(EMAIL, REQUEST));

        verify(addressRepository, never()).save(any());
    }

    @Test
    void setPrimary_switchesPrimaryAddress() {
        loggedCustomer();
        Address first = address(1L, true);
        Address second = address(2L, false);
        when(addressRepository.findByIdAndUserId(2L, 1L)).thenReturn(Optional.of(second));
        when(addressRepository.findByUserId(1L)).thenReturn(List.of(first, second));

        AddressResponse response = addressService.setPrimary(EMAIL, 2L);

        assertTrue(response.primary());
        assertFalse(first.isPrimary());
        assertTrue(second.isPrimary());
    }

    @Test
    void delete_promotesAnotherAddress_whenPrimaryIsDeleted() {
        loggedCustomer();
        Address first = address(1L, true);
        Address second = address(2L, false);
        when(addressRepository.findByIdAndUserId(1L, 1L)).thenReturn(Optional.of(first));
        when(addressRepository.findByUserId(1L)).thenReturn(List.of(first, second));

        addressService.delete(EMAIL, 1L);

        verify(addressRepository).delete(first);
        assertTrue(second.isPrimary());
    }

    @Test
    void update_throwsException_whenAddressBelongsToAnotherCustomer() {
        loggedCustomer();
        when(addressRepository.findByIdAndUserId(99L, 1L)).thenReturn(Optional.empty());

        assertThrows(AddressNotFoundException.class,
                () -> addressService.update(EMAIL, 99L, REQUEST));
    }

    @Test
    void findMine_throwsException_whenUserIsNotCustomer() {
        customer.setRole(Role.SELLER);
        loggedCustomer();

        assertThrows(BadRequestException.class, () -> addressService.findMine(EMAIL));

        verifyNoInteractions(addressRepository);
    }
}
