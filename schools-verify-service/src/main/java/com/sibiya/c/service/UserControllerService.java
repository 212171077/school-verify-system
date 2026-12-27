package com.sibiya.c.service;

import static com.sibiya.c.utils.ConstantUtil.INVALID_USER_ID;

import com.sibiya.c.exeption.UserNotException;
import com.sibiya.c.model.dto.*;
import com.sibiya.c.model.entities.Address;
import com.sibiya.c.model.entities.Role;
import com.sibiya.c.model.entities.User;
import com.sibiya.c.model.entities.UserRole;
import com.sibiya.c.model.enums.UsersStatusEnum;
import com.sibiya.c.model.lookups.Gender;
import com.sibiya.c.model.lookups.Title;
import com.sibiya.c.repository.entities.AddressRepository;
import com.sibiya.c.repository.entities.UserRoleRepository;
import com.sibiya.c.repository.lookups.GenderRepository;
import com.sibiya.c.repository.lookups.RoleRepository;
import com.sibiya.c.repository.lookups.TitleRepository;
import com.sibiya.c.utils.CommonUtil;
import com.sibiya.c.utils.ConstantUtil;
import java.util.*;
import java.util.stream.Collectors;
import javax.validation.Valid;
import javax.validation.ValidationException;
import lombok.AllArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@AllArgsConstructor
@Service
public class UserControllerService {

  private static final Logger LOGGER = LoggerFactory.getLogger(UserControllerService.class);

  private RoleRepository roleRepository;
  private TitleRepository titleRepository;
  private GenderRepository genderRepository;
  private AddressRepository addressRepository;
  private PasswordEncoder encoder;
  private UserService userService;
  private AsyncService asyncService;
  private UserRoleRepository userRoleRepository;

  public void notifyUserNewPasswordEmail(String email, String idNumber) throws Exception {
    User ul = findByEmailAndIdNumber(email, idNumber);
    if (ul == null || Boolean.FALSE.equals(ul.getEnabled()) || ul.getStatus() == UsersStatusEnum.IN_ACTIVE) {
      throw new UserNotException(
          "User is not registered. Please contact us to register or check your credentials.");
    } else {
      asyncService.notifyUserNewPassword(ul);
    }
  }

  public User findByEmailAndIdNumber(String email, String idNumber) {
    List<User> list = userService.findAllUser();
    if (!list.isEmpty()) {
      User user =
          list.stream()
              .filter(
                  u ->
                      email.equalsIgnoreCase(u.getEmail())
                          && idNumber.equalsIgnoreCase(u.getRsaId()))
              .findAny()
              .orElse(null);

      if (user == null) {
        LOGGER.info("User is not registered. [Email : {}, ID Number: {}]", email, idNumber);
      }

      return user;

    } else {
      return null;
    }
  }

  public ResponseEntity<MessageResponse> deleteUserById(Long id) {
    Optional<User> optionalUser = Optional.ofNullable(userService.findByIdAndDeleted(id, false));
    if (!optionalUser.isPresent()) {
      return ResponseEntity.badRequest().body(new MessageResponse(false, INVALID_USER_ID, null));
    }
    userService.deleteUser(optionalUser.get());
    return ResponseEntity.ok(new MessageResponse(true, "User deleted", null));
  }

  public ResponseEntity<MessageResponse> registerUser(PersonalDetailsRequest userDetails) {
    try {
      User user;
      String mssg = "User details updated";
      Optional<User> optionalUser =
          Optional.ofNullable(userService.findByIdAndDeleted(userDetails.getId(), false));

      if (!optionalUser.isPresent()) {
        mssg = "User registered successful";
        Optional<User> optionalExistingUser =
            Optional.ofNullable(userService.findByEmailAndDeleted(userDetails.getEmail(), false));
        if (optionalExistingUser.isPresent()) {
          throw new ValidationException(
              "This email address is already registered. Please use a different email or log in with this email address");
        }
        user = new User();
        user.setEnabled(true);
      } else {
        user = optionalUser.get();
      }

      verifyUniqueEmail(userDetails.getEmail(), user.getId());
      user.setName(userDetails.getName());
      user.setSurname(userDetails.getSurname());
      user.setEmail(userDetails.getEmail());
      user.setCellNumber(userDetails.getCellNumber());
      user.setTitle(titleRepository.findByDescription(userDetails.getTitle().getOption()));
      user.setGender(genderRepository.findByDescription(userDetails.getGender().getOption()));
      user.setRsaId(userDetails.getIdNumber());
      user.setStatus(UsersStatusEnum.ACTIVE);
      userService.saveUser(user);

      updateUserRoles(user, userDetails.getRoles());

      return ResponseEntity.ok().body(new MessageResponse(true, mssg, null));

    } catch (Exception e) {
      LOGGER.error("Error: ", e);
      return ResponseEntity.badRequest().body(new MessageResponse(false, e.getMessage(), null));
    }
  }

  private void verifyUniqueEmail(String email, Long userId) {
    // Some deployments have a case-sensitive collation; apply the same account identity rule everywhere.
    boolean duplicate = userService.findAllUser().stream()
        .anyMatch(user -> email.equalsIgnoreCase(user.getEmail()) && !Objects.equals(userId, user.getId()));
    if (duplicate) {
      throw new ValidationException("This email address is already registered. Please use a different email address");
    }
  }

  public void updateUserRoles(User user, List<String> roles) {
    if (roles == null || roles.isEmpty()) {
      return;
    }

    List<UserRole> oldRoleList = userRoleRepository.findByUser(user);
    Set<String> currentRoleCodes =
        oldRoleList.stream().map(ur -> ur.getRole().getCode()).collect(Collectors.toSet());
    Set<String> newRoleCodes = new HashSet<>(roles);

    if (currentRoleCodes.equals(newRoleCodes)) {
      LOGGER.info("No role update needed for user: {}", user.getId());
      return;
    }

    userRoleRepository.deleteAll(oldRoleList);

    Set<String> updatedRoles = new HashSet<>(roles);
    updatedRoles.add("ROLE_USER"); // Ensure ROLE_USER is always present

    List<UserRole> newRoleList =
        updatedRoles.stream()
            .map(
                code -> {
                  Role role = roleRepository.findByCode(code);
                  if (role == null) return null;
                  UserRole userRole = new UserRole();
                  userRole.setRole(role);
                  userRole.setUser(user);
                  return userRole;
                })
            .filter(Objects::nonNull)
            .collect(Collectors.toList());

    userRoleRepository.saveAll(newRoleList);
    LOGGER.info("User roles updated for user: {}", user.getId());
  }

  public ResponseEntity<MessageResponse> updateUser(PersonalDetailsRequest userDetails) {
    LOGGER.info("Updating user details, User ID: {}", userDetails.getId());
    try {
      Optional<User> optionalUser =
          Optional.ofNullable(userService.findByIdAndDeleted(userDetails.getId(), false));
      if (optionalUser.isPresent()) {

        User user = optionalUser.get();

        verifyUniqueEmail(userDetails.getEmail(), user.getId());
        user.setName(userDetails.getName());
        user.setSurname(userDetails.getSurname());
        user.setEmail(userDetails.getEmail());
        user.setCellNumber(userDetails.getCellNumber());
        user.setTitle(titleRepository.findByDescription(userDetails.getTitle().getOption()));
        user.setGender(genderRepository.findByDescription(userDetails.getGender().getOption()));

        userService.saveUser(user);
        return ResponseEntity.ok().body(new MessageResponse(true, "User details updated", null));
      } else {
        LOGGER.error("Failed to update user details, User Details: {}", userDetails);
        return ResponseEntity.badRequest().body(new MessageResponse(false, INVALID_USER_ID, null));
      }
    } catch (Exception e) {
      LOGGER.error("Error: {}", e.getMessage());
      return ResponseEntity.badRequest()
          .body(new MessageResponse(false, "Unable to update user details", null));
    }
  }

  public ResponseEntity<MessageResponse> updateAddress(
      AddressDetailsRequest addressDetailsRequest) {
    LOGGER.info("Updating address details, User ID: {}", addressDetailsRequest.getUserId());
    Optional<User> optionalUser =
        Optional.ofNullable(
            userService.findByIdAndDeleted(addressDetailsRequest.getUserId(), false));
    if (!optionalUser.isPresent()) {
      LOGGER.error("Failed to update user details, User Details: {}", addressDetailsRequest);
      return ResponseEntity.badRequest().body(new MessageResponse(false, INVALID_USER_ID, null));
    }

    try {
      User user = optionalUser.get();
      Address address =
          addressDetailsRequest.getAddressType() == AddressTypeEnum.RESIDENTIAL_ADDRESS
              ? user.getResidentialAddress()
              : user.getPostalAddress();

      // A newly registered user may not have an address yet.
      Address updatedAddress = buildAddress(addressDetailsRequest, address);
      if (addressDetailsRequest.getAddressType() == AddressTypeEnum.RESIDENTIAL_ADDRESS) {
        user.setResidentialAddress(updatedAddress);
      } else {
        user.setPostalAddress(updatedAddress);
      }

      userService.saveUser(user);
      return ResponseEntity.ok()
          .body(new MessageResponse(true, "Address details updated successful!", null));
    } catch (Exception e) {
      LOGGER.error("Error: ", e);
      return ResponseEntity.badRequest()
          .body(new MessageResponse(false, ConstantUtil.SERVICE_UNAVAILABLE_MSSG, null));
    }
  }

  public ResponseEntity<MessageResponse> changePassword(ChangePassRequest changePassRequest) {
    LOGGER.info("Changing password, User ID: {}", changePassRequest.getUserId());
    try {
      if (changePassRequest
          .getConfirmPassword()
          .equals(changePassRequest.getNewPassword())) {
        Optional<User> optionalUser =
            Optional.ofNullable(
                userService.findByIdAndDeleted(changePassRequest.getUserId(), false));

        if (optionalUser.isPresent()) {
          User user = optionalUser.get();
          if (!Boolean.TRUE.equals(user.getChangePassword())) {
            return ResponseEntity.status(403).body(
                new MessageResponse(false, "Password change requires your current password", null));
          }
          user.setChangePassword(false);
          user.setPassword(encoder.encode(changePassRequest.getNewPassword()));
          userService.saveUser(user);
          LOGGER.info("Password updated, User ID: {}", changePassRequest.getUserId());

          asyncService.notifyUserPasswordChange(user);

          return ResponseEntity.ok(new MessageResponse(false, "Password updated successful", null));

        } else {
          LOGGER.error("User not found, User ID: {}", changePassRequest.getUserId());
          return ResponseEntity.badRequest()
              .body(new MessageResponse(false, INVALID_USER_ID, null));
        }
      } else {
        LOGGER.error("Password mismatch, User ID: {}", changePassRequest.getUserId());
        return ResponseEntity.badRequest()
            .body(
                new MessageResponse(
                    false,
                    "The password and confirm password fields do not match. Please make sure you enter the same password in both fields.",
                    null));
      }
    } catch (Exception e) {
      LOGGER.error("Error: ", e);
      return ResponseEntity.badRequest()
          .body(new MessageResponse(false, ConstantUtil.SERVICE_UNAVAILABLE_MSSG, null));
    }
  }

  public ResponseEntity<MessageResponse> updatePassword(UpdatePassRequest changePassRequest) {
    LOGGER.info("Updating password, User ID: {}", changePassRequest.getUserId());
    try {
      if (changePassRequest
          .getConfirmPassword()
          .equals(changePassRequest.getNewPassword())) {
        Optional<User> optionalUser =
            Optional.ofNullable(
                userService.findByIdAndDeleted(changePassRequest.getUserId(), false));
        if (optionalUser.isPresent()) {
          User user = optionalUser.get();
          if (encoder.matches(changePassRequest.getOldPassword(), user.getPassword())) {
            user.setChangePassword(false);
            user.setPassword(encoder.encode(changePassRequest.getNewPassword()));
            userService.saveUser(user);
            LOGGER.info("Password updated, User ID: {}", changePassRequest.getUserId());
            asyncService.notifyUserPasswordChange(user);
            return ResponseEntity.ok(
                new MessageResponse(false, "Password updated successful", null));
          } else {
            LOGGER.error("Invalid old password, User ID: {}", changePassRequest.getUserId());
            return ResponseEntity.badRequest()
                .body(new MessageResponse(false, "Invalid old password", null));
          }
        } else {
          LOGGER.error("User not found, User ID: {}", changePassRequest.getUserId());
          return ResponseEntity.badRequest()
              .body(new MessageResponse(false, INVALID_USER_ID, null));
        }
      } else {
        LOGGER.error("Password mismatch, User ID: {}", changePassRequest.getUserId());
        return ResponseEntity.badRequest()
            .body(
                new MessageResponse(
                    false,
                    "The password and confirm password fields do not match. Please make sure you enter the same password in both fields.",
                    null));
      }
    } catch (Exception e) {
      LOGGER.error("Error: ", e);
      return ResponseEntity.badRequest()
          .body(new MessageResponse(false, ConstantUtil.SERVICE_UNAVAILABLE_MSSG, null));
    }
  }

  private Address buildAddress(AddressDetailsRequest addressDetailsRequest, Address address) {
    if (address == null) {
      address = new Address();
    }
    address.setAddressLine1(addressDetailsRequest.getAddressLine1());
    address.setAddressLine2(addressDetailsRequest.getAddressLine2());
    address.setAddressLine3(addressDetailsRequest.getAddressLine3());
    address.setAddressLine4(addressDetailsRequest.getAddressLine4());
    address.setPostCode(addressDetailsRequest.getCode());
    addressRepository.save(address);
    return address;
  }

  public List<UserDetailsResponse> findAllUserDetails() {
    List<User> list = userService.findAllUser();
    return list.stream().map(this::buildUserDetails).collect(Collectors.toList());
  }

  private UserDetailsResponse buildUserDetails(User user) {

    List<RoleResponse> roles =
        user.getRoles().stream()
            .map(role -> new RoleResponse(role.getId(), role.getCode(), role.getDescription()))
            .collect(Collectors.toList());

    UserDetailsResponse userDetailsResponse = new UserDetailsResponse();
    userDetailsResponse.setId(user.getId());
    userDetailsResponse.setCreateDate(user.getCreateDate());
    userDetailsResponse.setRsaId(user.getRsaId());
    userDetailsResponse.setDob(user.getDob());
    userDetailsResponse.setTitle(
        Optional.ofNullable(user.getTitle()).map(Title::getDescription).orElse(""));
    userDetailsResponse.setGender(
        Optional.ofNullable(user.getGender()).map(Gender::getDescription).orElse(""));
    userDetailsResponse.setName(user.getName());
    userDetailsResponse.setSurname(user.getSurname());
    userDetailsResponse.setCellNumber(user.getCellNumber());
    userDetailsResponse.setEmail(user.getEmail());
    userDetailsResponse.setEnabled(user.getEnabled());
    userDetailsResponse.setStatus(
        Optional.ofNullable(user.getStatus())
            .map(UsersStatusEnum::getFriendlyName)
            .orElse(UsersStatusEnum.ACTIVE.getFriendlyName()));
    userDetailsResponse.setResidentialAddress(buildAddressResponse(user.getResidentialAddress()));
    userDetailsResponse.setPostalAddress(buildAddressResponse(user.getPostalAddress()));
    userDetailsResponse.setCreatorUserId(
        Optional.ofNullable(user.getCreatorUser()).map(User::getId).orElse(null));
    userDetailsResponse.setChangePassword(user.getChangePassword());
    userDetailsResponse.setLastLoginDate(user.getLastLoginDate());
    userDetailsResponse.setRoles(roles);
    userDetailsResponse.setImage(user.getImage());
    userDetailsResponse.setUsername(user.getUsername());
    userDetailsResponse.setMainRole(
        determineMainRoleDescription(
            roles.stream().map(RoleResponse::getName).collect(Collectors.toList())));

    return userDetailsResponse;
  }

  public String determineMainRoleDescription(List<String> roles) {
    LinkedList<String> priority =
        new LinkedList<>(
            Arrays.asList(
                "ROLE_ADMIN",
                "ROLE_SPVS",
                "ROLE_INV",
                "ROLE_PARENT",
                "ROLE_GUARDIAN",
                "ROLE_STUDENT",
                "ROLE_USER"));

    for (String mainRole : priority) {
      if (roles.contains(mainRole)) {
        Role role = roleRepository.findByCode(mainRole);
        return role != null ? role.getDescription() : null;
      }
    }
    return null;
  }

  private AddressResponse buildAddressResponse(Address address) {
    if (address != null) {
      AddressResponse addressResponse = new AddressResponse();
      addressResponse.setId(address.getId());
      addressResponse.setAddressLine1(address.getAddressLine1());
      addressResponse.setAddressLine2(address.getAddressLine2());
      addressResponse.setAddressLine3(address.getAddressLine3());
      addressResponse.setAddressLine4(address.getAddressLine4());
      addressResponse.setPostCode(address.getPostCode());
      addressResponse.setCreateDate(address.getCreateDate());
      addressResponse.setLastUpdateDate(address.getLastUpdateDate());
      addressResponse.setGisLongitude(address.getGisLongitude());
      addressResponse.setGisLatitude(address.getGisLatitude());
      addressResponse.setGisSource(address.getGisSource());
      addressResponse.setPostAddress(address.getPostAddress());
      return addressResponse;
    } else {
      return null;
    }
  }

  public ResponseEntity<?> findUserByID(Long id) {
    try {
      return ResponseEntity.ok(findUserDetailsByID(id));
    } catch (Exception e) {
      LOGGER.error("Error: ", e);
      return ResponseEntity.badRequest().body(new MessageResponse(false, e.getMessage(), null));
    }
  }

  private UserDetailsResponse findUserDetailsByID(Long id) throws UserNotException {
    Optional<User> optionalUser = Optional.ofNullable(userService.findByIdAndDeleted(id, false));
    if (optionalUser.isPresent()) {
      return buildUserDetails(optionalUser.get());
    } else {
      throw new UserNotException("User not found");
    }
  }

  @Transactional(readOnly = true)
  public ResponseEntity<?> findAllUsers() {
    try {
      return ResponseEntity.ok(findAllUserDetails());
    } catch (Exception e) {
      LOGGER.error("Error: ", e);
      return ResponseEntity.badRequest().body(new MessageResponse(false, e.getMessage(), null));
    }
  }

  public ResponseEntity<?> findRoleList() {
    try {
      return ResponseEntity.ok(userService.findAllRoles());
    } catch (Exception e) {
      LOGGER.error("Error: ", e);
      return ResponseEntity.badRequest().body(new MessageResponse(false, e.getMessage(), null));
    }
  }

  public ResponseEntity<?> updateProfileImage(@Valid ProfileImgRequest request) throws Exception {
    Optional<User> optionalUser =
        Optional.ofNullable(userService.findByIdAndDeleted(request.getUserId(), false));
    if (optionalUser.isPresent()) {
      User user = optionalUser.get();
      user.setImage(CommonUtil.compressBase64ImageToThumbnail(request.getImage(), 100, 100));
      userService.saveUser(user);
      return ResponseEntity.ok().body(new MessageResponse(true, "Profile picture updated", null));
    } else {
      return ResponseEntity.badRequest().body(new MessageResponse(false, "User not found", null));
    }
  }
}
