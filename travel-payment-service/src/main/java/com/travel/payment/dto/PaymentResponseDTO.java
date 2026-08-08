package com.travel.payment.dto;

import java.time.LocalDateTime;

import com.travel.payment.enums.PaymentMethod;
import com.travel.payment.enums.PaymentStatus;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponseDTO {

    private Long paymentId;

    private Long bookingId;

    private Long userId;

    private Double amount;

    private PaymentMethod paymentMethod;

    private PaymentStatus paymentStatus;

    private String razorpayOrderId;

    private String razorpayPaymentId;

    private LocalDateTime paymentDate;
}