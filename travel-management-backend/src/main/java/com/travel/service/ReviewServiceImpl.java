package com.travel.service;

import java.util.List;
import java.util.stream.Collectors;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import com.travel.dto.ReviewDTO;
import com.travel.entity.Review;
import com.travel.entity.TourPackage;
import com.travel.entity.User;
import com.travel.repository.ReviewRepository;
import com.travel.repository.TourPackageRepository;
import com.travel.repository.UserRepository;

@Service
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final TourPackageRepository tourPackageRepository;
    private final ModelMapper modelMapper;
    
    public ReviewServiceImpl(ReviewRepository reviewRepository,
            UserRepository userRepository,
            TourPackageRepository tourPackageRepository,
            ModelMapper modelMapper) {

		this.reviewRepository = reviewRepository;
		this.userRepository = userRepository;
		this.tourPackageRepository = tourPackageRepository;
		this.modelMapper = modelMapper;
		}

    @Override
    public ReviewDTO createReview(ReviewDTO reviewDTO) {
    	
    	if (reviewRepository.existsByUserIdAndTourPackageId(
    	        reviewDTO.getUserId(),
    	        reviewDTO.getPackageId())) {

    	    throw new RuntimeException("You have already reviewed this package.");
    	}

        User user = userRepository.findById(reviewDTO.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        TourPackage tourPackage = tourPackageRepository.findById(reviewDTO.getPackageId())
                .orElseThrow(() -> new RuntimeException("Package not found"));

        Review review = modelMapper.map(reviewDTO, Review.class);
        review.setUser(user);
        review.setTourPackage(tourPackage);

        return mapToDTO(reviewRepository.save(review));
    }

    @Override
    public List<ReviewDTO> getAllReviews() {
        return reviewRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public ReviewDTO getReviewById(Long id) {

        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        return mapToDTO(review);
    }

    @Override
    public ReviewDTO updateReview(Long id, ReviewDTO reviewDTO) {

        Review review = reviewRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Review not found"));

        User user = userRepository.findById(reviewDTO.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        TourPackage tourPackage = tourPackageRepository.findById(reviewDTO.getPackageId())
                .orElseThrow(() -> new RuntimeException("Package not found"));

        modelMapper.map(reviewDTO, review);
        review.setUser(user);
        review.setTourPackage(tourPackage);

        return mapToDTO(reviewRepository.save(review));
    }

    @Override
    public List<ReviewDTO> getReviewsByPackage(Long packageId) {

        return reviewRepository.findByTourPackageId(packageId)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }
    
    @Override
    public String deleteReview(Long id) {

        reviewRepository.deleteById(id);
        return "Review deleted successfully";
    }

    private ReviewDTO mapToDTO(Review review) {

        ReviewDTO dto = modelMapper.map(review, ReviewDTO.class);

        dto.setUserId(review.getUser().getId());
        dto.setPackageId(review.getTourPackage().getId());

        return dto;
    }
    
    @Override
    public List<ReviewDTO> getReviewsByUser(Long userId) {

        return reviewRepository.findByUserId(userId)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }
    
    @Override
    public Double getAverageRating(Long packageId) {

        Double average = reviewRepository.getAverageRating(packageId);

        return average != null ? average : 0.0;
    }
}