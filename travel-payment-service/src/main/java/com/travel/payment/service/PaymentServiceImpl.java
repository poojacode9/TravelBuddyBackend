package com.travel.payment.service;

import java.time.LocalDateTime;
import java.util.List;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.Utils;

import com.travel.payment.dto.CreateOrderRequestDTO;
import com.travel.payment.dto.CreateOrderResponseDTO;
import com.travel.payment.dto.PaymentResponseDTO;
import com.travel.payment.dto.VerifyPaymentRequestDTO;

import com.travel.payment.entity.Payment;
import com.travel.payment.enums.PaymentMethod;
import com.travel.payment.enums.PaymentStatus;
import com.travel.payment.repository.PaymentRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;

    private final RazorpayClient razorpayClient;

    // RestClient instead of RestTemplate
    private final RestClient restClient;

    @Value("${razorpay.key.id}")
    private String razorpayKey;

    @Value("${razorpay.key.secret}")
    private String razorpaySecret;


    // ================= CREATE RAZORPAY ORDER =================

    @Override
    public CreateOrderResponseDTO createOrder(CreateOrderRequestDTO request) {

        try {

            JSONObject orderRequest = new JSONObject();

            // Razorpay accepts amount in paise
            orderRequest.put(
                    "amount",
                    request.getAmount() * 100
            );

            orderRequest.put(
                    "currency",
                    "INR"
            );

            orderRequest.put(
                    "receipt",
                    "BOOKING_" + request.getBookingId()
            );

            Order razorpayOrder =
                    razorpayClient.orders.create(orderRequest);


            Payment payment = new Payment();

            payment.setBookingId(
                    request.getBookingId()
            );

            payment.setUserId(
                    request.getUserId()
            );

            payment.setAmount(
                    request.getAmount()
            );

            payment.setPaymentStatus(
                    PaymentStatus.PENDING
            );

            payment.setPaymentMethod(
                    PaymentMethod.UPI
            );

            payment.setRazorpayOrderId(
                    razorpayOrder.get("id")
            );

            paymentRepository.save(payment);


            return new CreateOrderResponseDTO(
                    razorpayOrder.get("id"),
                    request.getAmount(),
                    razorpayKey
            );

        } catch (Exception e) {

            throw new RuntimeException(
                    "Unable to create Razorpay order",
                    e
            );
        }
    }


    // ================= VERIFY PAYMENT =================

    @Override
    public PaymentResponseDTO verifyPayment(
            VerifyPaymentRequestDTO request) {

        try {

            JSONObject options = new JSONObject();

            options.put(
                    "razorpay_order_id",
                    request.getRazorpayOrderId()
            );

            options.put(
                    "razorpay_payment_id",
                    request.getRazorpayPaymentId()
            );

            options.put(
                    "razorpay_signature",
                    request.getRazorpaySignature()
            );


            boolean isValid =
                    Utils.verifyPaymentSignature(
                            options,
                            razorpaySecret
                    );


            if (!isValid) {

                throw new RuntimeException(
                        "Invalid Razorpay Signature"
                );
            }


            Payment payment =
                    paymentRepository
                            .findByRazorpayOrderId(
                                    request.getRazorpayOrderId()
                            )
                            .orElseThrow(
                                    () -> new RuntimeException(
                                            "Payment not found"
                                    )
                            );


            payment.setRazorpayPaymentId(
                    request.getRazorpayPaymentId()
            );

            payment.setRazorpaySignature(
                    request.getRazorpaySignature()
            );

            payment.setPaymentStatus(
                    PaymentStatus.SUCCESS
            );

            payment.setPaymentDate(
                    LocalDateTime.now()
            );


            Payment savedPayment =
                    paymentRepository.save(payment);


            // ================= CONFIRM BOOKING =================

            try {

                System.out.println(
                        "Calling booking confirmation..."
                );

                restClient
                        .put()
                        .uri(
                                "http://localhost:8080/bookings/"
                                        + payment.getBookingId()
                                        + "/confirm"
                        )
                        .retrieve()
                        .toBodilessEntity();

                System.out.println(
                        "Booking confirmed successfully."
                );

            } catch (Exception e) {

                System.out.println(
                        "Booking confirmation failed!"
                );

                e.printStackTrace();
            }


            return convertToDTO(savedPayment);


        } catch (Exception e) {

            throw new RuntimeException(
                    "Payment verification failed",
                    e
            );
        }
    }


    // ================= GET PAYMENT BY ID =================

    @Override
    public PaymentResponseDTO getPaymentById(
            Long paymentId) {

        Payment payment =
                paymentRepository
                        .findById(paymentId)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "Payment not found"
                                )
                        );

        return convertToDTO(payment);
    }


    // ================= GET PAYMENTS BY USER =================

    @Override
    public List<PaymentResponseDTO> getPaymentsByUserId(
            Long userId) {

        return paymentRepository
                .findByUserId(userId)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }


    // ================= GET PAYMENTS BY BOOKING =================

    @Override
    public List<PaymentResponseDTO> getPaymentsByBookingId(
            Long bookingId) {

        return paymentRepository
                .findByBookingId(bookingId)
                .stream()
                .map(this::convertToDTO)
                .toList();
    }

    
    
 // ================= GET ALL PAYMENTS (ADMIN) =================


    @Override
    public List<PaymentResponseDTO> getAllPayments() {

        return paymentRepository
                .findAll()
                .stream()
                .map(this::convertToDTO)
                .toList();

    }

    // ================= ENTITY TO DTO =================

    private PaymentResponseDTO convertToDTO(
            Payment payment) {

        return new PaymentResponseDTO(
                payment.getId(),
                payment.getBookingId(),
                payment.getUserId(),
                payment.getAmount(),
                payment.getPaymentMethod(),
                payment.getPaymentStatus(),
                payment.getRazorpayOrderId(),
                payment.getRazorpayPaymentId(),
                payment.getPaymentDate()
        );
    }
}