package com.travel.payment.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VerifyPaymentRequestDTO {

    @NotBlank(message = "Razorpay Order Id is required")
    private String razorpayOrderId;

    @NotBlank(message = "Razorpay Payment Id is required")
    private String razorpayPaymentId;

    @NotBlank(message = "Razorpay Signature is required")
    private String razorpaySignature;
}