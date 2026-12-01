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
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AddressService {

    static final int MAX_ADDRESSES = 10;

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<AddressResponse> findMine(String email) {
        User user = findCustomer(email);

        return addressRepository.findByUserId(user.getId()).stream()
                .sorted(Comparator.comparing(Address::isPrimary).reversed()
                        .thenComparing(Address::getId))
                .map(AddressResponse::from)
                .toList();
    }

    @Transactional
    public AddressResponse add(String email, AddressRequest request) {
        User user = findCustomer(email);
        List<Address> existing = addressRepository.findByUserId(user.getId());

        if (existing.size() >= MAX_ADDRESSES) {
            throw new BadRequestException(
                    "You can save at most " + MAX_ADDRESSES + " addresses");
        }

        Address address = new Address();
        address.setUser(user);
        fill(address, request);
        // La première adresse enregistrée devient l'adresse principale.
        address.setPrimary(existing.isEmpty());

        return AddressResponse.from(addressRepository.save(address));
    }

    @Transactional
    public AddressResponse update(String email, Long addressId, AddressRequest request) {
        Address address = findOwned(findCustomer(email), addressId);
        fill(address, request);

        return AddressResponse.from(address);
    }

    @Transactional
    public AddressResponse setPrimary(String email, Long addressId) {
        User user = findCustomer(email);
        Address target = findOwned(user, addressId);

        addressRepository.findByUserId(user.getId())
                .forEach(a -> a.setPrimary(a.getId().equals(target.getId())));

        return AddressResponse.from(target);
    }

    @Transactional
    public void delete(String email, Long addressId) {
        User user = findCustomer(email);
        Address address = findOwned(user, addressId);
        boolean wasPrimary = address.isPrimary();

        addressRepository.delete(address);

        // Si on supprime l'adresse principale, la plus ancienne restante la remplace.
        if (wasPrimary) {
            addressRepository.findByUserId(user.getId()).stream()
                    .filter(a -> !a.getId().equals(address.getId()))
                    .min(Comparator.comparing(Address::getId))
                    .ifPresent(a -> a.setPrimary(true));
        }
    }

    private void fill(Address address, AddressRequest request) {
        address.setStreet(request.street().trim());
        address.setCity(request.city().trim());
        address.setPostalCode(request.postalCode().trim());
        address.setCountry(request.country().trim());
    }

    private Address findOwned(User user, Long addressId) {
        return addressRepository.findByIdAndUserId(addressId, user.getId())
                .orElseThrow(() -> new AddressNotFoundException(addressId));
    }

    private User findCustomer(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user not found: " + email));

        if (user.getRole() != Role.CUSTOMER) {
            throw new BadRequestException("Only customers have delivery addresses");
        }

        return user;
    }
}
