package com.travel.payment.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.travel.payment.dto.CreateOrderRequestDTO;
import com.travel.payment.dto.CreateOrderResponseDTO;
import com.travel.payment.dto.PaymentResponseDTO;
import com.travel.payment.dto.VerifyPaymentRequestDTO;
import com.travel.payment.service.PaymentService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
@Validated
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create-order")
    public ResponseEntity<CreateOrderResponseDTO> createOrder(
            @Valid @RequestBody CreateOrderRequestDTO request) {

        CreateOrderResponseDTO response = paymentService.createOrder(request);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @PostMapping("/verify")
    public ResponseEntity<PaymentResponseDTO> verifyPayment(
            @Valid @RequestBody VerifyPaymentRequestDTO request) {

        PaymentResponseDTO response = paymentService.verifyPayment(request);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{paymentId}")
    public ResponseEntity<PaymentResponseDTO> getPaymentById(
            @PathVariable Long paymentId) {

        return ResponseEntity.ok(paymentService.getPaymentById(paymentId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getPaymentsByUserId(
            @PathVariable Long userId) {

        return ResponseEntity.ok(paymentService.getPaymentsByUserId(userId));
    }
    
    @GetMapping
    public ResponseEntity<?> getAllPayments() {

        return ResponseEntity.ok(paymentService.getAllPayments());
    }

    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<?> getPaymentsByBookingId(
            @PathVariable Long bookingId) {

        return ResponseEntity.ok(paymentService.getPaymentsByBookingId(bookingId));
    }
}