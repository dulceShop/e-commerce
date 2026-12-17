package com.dulceshop.backend.service;

import com.dulceshop.backend.dto.CreateOrderRequest;
import com.dulceshop.backend.dto.OrderResponse;
import com.dulceshop.backend.dto.OrderSummaryResponse;
import com.dulceshop.backend.dto.PageResponse;
import com.dulceshop.backend.entity.Cart;
import com.dulceshop.backend.entity.CartItem;
import com.dulceshop.backend.entity.Coupon;
import com.dulceshop.backend.entity.CustomerOrder;
import com.dulceshop.backend.entity.OrderItem;
import com.dulceshop.backend.entity.Product;
import com.dulceshop.backend.entity.Role;
import com.dulceshop.backend.entity.User;
import com.dulceshop.backend.exception.BadRequestException;
import com.dulceshop.backend.exception.OrderNotFoundException;
import com.dulceshop.backend.repository.CartRepository;
import com.dulceshop.backend.repository.OrderRepository;
import com.dulceshop.backend.repository.ProductRepository;
import com.dulceshop.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderService {

    private static final int MAX_PAGE_SIZE = 50;

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final StockAlertService stockAlertService;
    private final CouponService couponService;
    private final EmailService emailService;

    /**
     * Transforme le panier du client en commande, dans une seule transaction :
     * si une Ã©tape Ã©choue, rien n'est enregistrÃ© (ni commande, ni stock modifiÃ©).
     */
    @Transactional
    public OrderResponse create(String email, CreateOrderRequest request) {
        User customer = findCustomer(email);

        Cart cart = cartRepository.findByUserId(customer.getId())
                .orElseThrow(() -> new BadRequestException("Cart is empty"));
        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Cart is empty");
        }

        // Les produits sont verrouillÃ©s : deux clients ne peuvent pas acheter
        // le dernier article en mÃªme temps.
        List<Long> productIds = cart.getItems().stream()
                .map(item -> item.getProduct().getId())
                .toList();
        Map<Long, Product> products = productRepository.findAllByIdForUpdate(productIds)
                .stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));

        // 1) Tout vÃ©rifier avant de modifier quoi que ce soit.
        for (CartItem item : cart.getItems()) {
            Product product = products.get(item.getProduct().getId());
            if (product == null || !product.isActive()) {
                throw new BadRequestException(
                        "Product no longer available: " + item.getProduct().getId());
            }
            if (item.getQuantity() > product.getStockQuantity()) {
                throw new BadRequestException(
                        "Not enough stock for product " + product.getId()
                                + " (available: " + product.getStockQuantity() + ")");
            }
        }

        // Code promotionnel (facultatif) : vÃ©rifiÃ© avant toute modification.
        String couponCode = request.couponCode() == null ? "" : request.couponCode().trim();
        Coupon coupon = couponCode.isEmpty() ? null : couponService.findUsable(couponCode);

        // 2) CrÃ©er la commande et dÃ©compter le stock.
        CustomerOrder order = new CustomerOrder();
        order.setUser(customer);
        order.setShippingAddress(request.shippingAddress().trim());

        BigDecimal total = BigDecimal.ZERO;
        for (CartItem item : cart.getItems()) {
            Product product = products.get(item.getProduct().getId());

            OrderItem orderItem = new OrderItem();
            orderItem.setProduct(product);
            orderItem.setProductName(product.getName());
            orderItem.setUnitPrice(product.getPrice());
            orderItem.setQuantity(item.getQuantity());
            order.addItem(orderItem);

            product.setStockQuantity(product.getStockQuantity() - item.getQuantity());
            total = total.add(product.getPrice()
                    .multiply(BigDecimal.valueOf(item.getQuantity())));
        }

        BigDecimal discount = BigDecimal.ZERO;
        if (coupon != null) {
            discount = couponService.discountFor(coupon, total);
            order.setCouponCode(coupon.getCode());
        }
        order.setDiscountAmount(discount);
        order.setTotalAmount(total.subtract(discount));

        CustomerOrder saved = orderRepository.save(order);

        // 3) Alerte de stock bas pour les vendeurs, puis panier vide.
        products.values().forEach(stockAlertService::checkStock);
        cart.getItems().clear();
        cartRepository.save(cart);

        emailService.sendOrderConfirmation(
                customer.getEmail(),
                customer.getFirstName(),
                saved.getId(),
                saved.getTotalAmount().toPlainString(),
                saved.getShippingAddress());

        return OrderResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderSummaryResponse> findMine(String email, int page, int size) {
        findCustomer(email);

        if (page < 0 || size < 1) {
            throw new BadRequestException("page must be >= 0 and size must be >= 1");
        }

        return PageResponse.from(orderRepository
                .findByUserEmail(email, PageRequest.of(
                        page,
                        Math.min(size, MAX_PAGE_SIZE),
                        Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(OrderSummaryResponse::from));
    }

    @Transactional(readOnly = true)
    public OrderResponse findMine(String email, Long orderId) {
        findCustomer(email);

        return orderRepository.findByIdAndUserEmail(orderId, email)
                .map(OrderResponse::from)
                .orElseThrow(() -> new OrderNotFoundException(orderId));
    }

    private User findCustomer(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException(
                        "Authenticated user not found: " + email));

        if (user.getRole() != Role.CUSTOMER) {
            throw new BadRequestException("Only customers can place orders");
        }

        return user;
    }
}
