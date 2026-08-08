package com.travel.service;

import java.util.List;

import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;

import com.travel.dto.TourPackageDTO;
import com.travel.entity.TourPackage;
import com.travel.entity.User;
import com.travel.enums.PackageStatus;
import com.travel.repository.TourPackageRepository;
import com.travel.repository.UserRepository;

@Service
public class TourPackageServiceImpl implements TourPackageService {

    private final TourPackageRepository tourPackageRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;
    
    public TourPackageServiceImpl(
            TourPackageRepository tourPackageRepository,
            UserRepository userRepository,
            ModelMapper modelMapper) {

        this.tourPackageRepository = tourPackageRepository;
        this.userRepository = userRepository;
        this.modelMapper = modelMapper;
    }

    @Override
    public TourPackageDTO createPackage(TourPackageDTO dto, String email) {

        User guide = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Guide not found"));

        TourPackage tourPackage = modelMapper.map(dto, TourPackage.class);

        // Automatically assign the logged-in guide
        tourPackage.setGuide(guide);

        // Every new package starts as PENDING
        tourPackage.setStatus(PackageStatus.PENDING);

        TourPackage savedPackage = tourPackageRepository.save(tourPackage);

        return mapToDTO(savedPackage);
    }
    
    

    @Override
    public List<TourPackageDTO> getAllPackages() {

        return tourPackageRepository
                .findByStatus(PackageStatus.APPROVED)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public TourPackageDTO getPackageById(Long id) {

        TourPackage tourPackage = tourPackageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Package not found"));

        return mapToDTO(tourPackage);
    }

    @Override
    public TourPackageDTO updatePackage(Long id, TourPackageDTO tourPackageDTO) {

        TourPackage tourPackage = tourPackageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Package not found"));

        modelMapper.map(tourPackageDTO, tourPackage);

        TourPackage updatedPackage = tourPackageRepository.save(tourPackage);

        return mapToDTO(updatedPackage);
    }

    @Override
    public String deletePackage(Long id) {

        TourPackage tourPackage = tourPackageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Package not found"));

        tourPackageRepository.delete(tourPackage);

        return "Package deleted successfully";
    }

    private TourPackageDTO mapToDTO(TourPackage tourPackage) {
        return modelMapper.map(tourPackage, TourPackageDTO.class);
    }
    
    @Override
    public TourPackageDTO approvePackage(Long id) {

        TourPackage tourPackage = tourPackageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Package not found"));

        tourPackage.setStatus(PackageStatus.APPROVED);

        return mapToDTO(tourPackageRepository.save(tourPackage));
    }
    
    
    @Override
    public TourPackageDTO rejectPackage(Long id) {

        TourPackage tourPackage = tourPackageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Package not found"));

        tourPackage.setStatus(PackageStatus.REJECTED);

        return mapToDTO(tourPackageRepository.save(tourPackage));
    }
    
    @Override
    public List<TourPackageDTO> getPendingPackages() {
        return tourPackageRepository.findByStatus(PackageStatus.PENDING)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public List<TourPackageDTO> getApprovedPackages() {
        return tourPackageRepository.findByStatus(PackageStatus.APPROVED)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public List<TourPackageDTO> getPackagesByGuide(Long guideId) {

        return tourPackageRepository.findByGuideId(guideId)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }
    
    @Override
    public List<TourPackageDTO> searchPackages(String destination) {

        return tourPackageRepository
                .findByDestinationContainingIgnoreCase(destination)
                .stream()
                .map(this::mapToDTO)
                .toList();
    }
}