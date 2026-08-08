package com.travel.payment.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateOrderResponseDTO {

    private String razorpayOrderId;

    private Double amount;

    private String key;
}