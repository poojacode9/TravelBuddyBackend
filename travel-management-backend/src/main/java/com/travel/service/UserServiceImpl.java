package com.travel.service;

import java.util.List;
import org.modelmapper.ModelMapper;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.travel.enums.Role;
import com.travel.dto.LoginRequestDTO;
import com.travel.dto.LoginResponseDTO;
import com.travel.dto.UpdateProfileDTO;
import com.travel.dto.UserDTO;
import com.travel.dto.UserResponseDTO;
import com.travel.entity.User;
import com.travel.repository.BookingRepository;
import com.travel.repository.TourPackageRepository;
import com.travel.repository.UserRepository;
import com.travel.security.JwtUtils;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final ModelMapper modelMapper;
    private final TourPackageRepository tourPackageRepository;
    private final BookingRepository bookingRepository;

    public UserServiceImpl(UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtUtils jwtUtils,
            ModelMapper modelMapper,
            TourPackageRepository tourPackageRepository,
            BookingRepository bookingRepository) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtUtils = jwtUtils;
        this.modelMapper = modelMapper;
        this.tourPackageRepository = tourPackageRepository;
        this.bookingRepository = bookingRepository;
    }

    @Override
    public UserDTO createUser(UserDTO userDTO) {

    	User user = modelMapper.map(userDTO, User.class);

    	user.setPassword(passwordEncoder.encode(userDTO.getPassword()));

        User savedUser = userRepository.save(user);

        return mapToDTO(savedUser);
    }

    @Override
    public List<UserDTO> getAllUsers() {

        return userRepository.findAll()
                .stream()
                .map(this::mapToDTO)
                .toList();
    }

    @Override
    public UserDTO getUserById(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return mapToDTO(user);
    }

    @Override
    public UserDTO updateUser(Long id, UserDTO userDTO) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        modelMapper.map(userDTO, user);

        user.setPassword(passwordEncoder.encode(userDTO.getPassword()));

        User updatedUser = userRepository.save(user);

        return mapToDTO(updatedUser);
    }

    @Override
    public String deleteUser(Long id) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"));

        if (user.getRole() == Role.ADMIN) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Admin accounts cannot be deleted.");
        }

        if (user.getRole() == Role.GUIDE &&
                !tourPackageRepository.findByGuideId(id).isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete this guide because they have tour packages.");
        }

        if (user.getRole() == Role.CUSTOMER &&
                !bookingRepository.findByUserId(id).isEmpty()) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cannot delete this customer because they have bookings.");
        }

        userRepository.delete(user);

        return "User deleted successfully";
    }

    @Override
    public LoginResponseDTO login(LoginRequestDTO loginRequestDTO) {

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequestDTO.getEmail(),
                        loginRequestDTO.getPassword()));

        User user = userRepository.findByEmail(loginRequestDTO.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        String token = jwtUtils.generateToken(user.getEmail());

        return new LoginResponseDTO(
                token,
                "Login Successful",
                user.getEmail(),
                user.getRole());
    }
    
    
    @Override
    public UserResponseDTO getCurrentUser() {

        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return mapToResponseDTO(user);
    }
    
    private UserResponseDTO mapToResponseDTO(User user) {
        return modelMapper.map(user, UserResponseDTO.class);
    }
    
    private UserDTO mapToDTO(User user) {
        return modelMapper.map(user, UserDTO.class);
    }
    
    @Override
    public UpdateProfileDTO updateProfile(
            Long id,
            UpdateProfileDTO updateProfileDTO) {

        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setName(updateProfileDTO.getName());
        user.setEmail(updateProfileDTO.getEmail());
        user.setPhone(updateProfileDTO.getPhone());

        User updatedUser = userRepository.save(user);

        return new UpdateProfileDTO(
                updatedUser.getName(),
                updatedUser.getEmail(),
                updatedUser.getPhone()
        );
    }
}