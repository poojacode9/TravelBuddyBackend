package com.travel.payment.service;

import java.util.List;

import com.travel.payment.dto.CreateOrderRequestDTO;
import com.travel.payment.dto.CreateOrderResponseDTO;
import com.travel.payment.dto.PaymentResponseDTO;
import com.travel.payment.dto.VerifyPaymentRequestDTO;

public interface PaymentService {

    CreateOrderResponseDTO createOrder(CreateOrderRequestDTO request);

    PaymentResponseDTO verifyPayment(VerifyPaymentRequestDTO request);

    PaymentResponseDTO getPaymentById(Long paymentId);

    List<PaymentResponseDTO> getPaymentsByUserId(Long userId);
  
    List<PaymentResponseDTO> getPaymentsByBookingId(Long bookingId);
    
    List<PaymentResponseDTO> getAllPayments();

}