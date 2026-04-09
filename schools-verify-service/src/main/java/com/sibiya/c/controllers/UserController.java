package com.sibiya.c.controllers;

import com.sibiya.c.model.dto.*;
import com.sibiya.c.service.UserControllerService;
import javax.validation.Valid;
import lombok.AllArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@AllArgsConstructor
@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/user")
public class UserController {
  private static final Logger LOGGER = LoggerFactory.getLogger(UserController.class);
  private UserControllerService userControllerService;

  @GetMapping("/find_user_details_by_id/{id}")
  @PreAuthorize("hasRole('USER')")
  public ResponseEntity<?> findUserDetailsByID(@PathVariable("id") Long id) {
    LOGGER.info("Finding user by ID: {}", id);
    return userControllerService.findUserByID(id);
  }

  @GetMapping("/find_all_user_details")
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<?> findAllUserDetails() {
    return userControllerService.findAllUsers();
  }

  @GetMapping("/find_all_roles")
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<?> findAllRoles() {
    return userControllerService.findRoleList();
  }

  @DeleteMapping("/delete_user_by_id/{id}")
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<?> deleteAppConfig(@PathVariable("id") Long id) {
    LOGGER.info("Deleting aUser, ID: {}", id);
    return userControllerService.deleteUserById(id);
  }

  @PostMapping("/register_user")
  @PreAuthorize("hasRole('ADMIN')")
  public ResponseEntity<?> registerUser(@Valid @RequestBody PersonalDetailsRequest userDetails) {
    LOGGER.info("Registering user, User Details: {}", userDetails);
    return userControllerService.registerUser(userDetails);
  }

  @PostMapping("/update_user_details")
  @PreAuthorize("hasRole('ADMIN') or hasRole('INV') or hasRole('SPVS') or hasRole('USER')")
  public ResponseEntity<?> updateUserDetails(
      @Valid @RequestBody PersonalDetailsRequest userDetails) {
    return userControllerService.updateUser(userDetails);
  }

  @PostMapping("/update_address_details")
  @PreAuthorize("hasRole('ADMIN') or hasRole('INV') or hasRole('SPVS') or hasRole('USER')")
  public ResponseEntity<?> updateAddressDetails(
      @Valid @RequestBody AddressDetailsRequest addressDetailsRequest) {
    return userControllerService.updateAddress(addressDetailsRequest);
  }

  @PostMapping("/change_password")
  @PreAuthorize("hasRole('USER')")
  public ResponseEntity<?> changePassword(@Valid @RequestBody ChangePassRequest changePassRequest) {
    return userControllerService.changePassword(changePassRequest);
  }

  @PostMapping("/update_password")
  @PreAuthorize("hasRole('USER')")
  public ResponseEntity<?> updatePassword(@Valid @RequestBody UpdatePassRequest changePassRequest) {
    return userControllerService.updatePassword(changePassRequest);
  }

  @PostMapping("/update_profile_image")
  @PreAuthorize("hasRole('USER')")
  public ResponseEntity<?> updateProfileImage(@Valid @RequestBody ProfileImgRequest request)
      throws Exception {
    return userControllerService.updateProfileImage(request);
  }
}
