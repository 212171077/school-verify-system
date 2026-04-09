package com.sibiya.c.service;

import com.sibiya.c.exeption.UserNotException;
import com.sibiya.c.model.dto.RoleResponse;
import com.sibiya.c.model.entities.Role;
import com.sibiya.c.model.entities.User;
import com.sibiya.c.model.entities.UserRole;
import com.sibiya.c.model.enums.UsersStatusEnum;
import com.sibiya.c.repository.entities.UserRepository;
import com.sibiya.c.repository.entities.UserRoleRepository;
import com.sibiya.c.repository.lookups.GenderRepository;
import com.sibiya.c.repository.lookups.RoleRepository;
import com.sibiya.c.utils.CommonUtil;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.stream.Collectors;
import lombok.AllArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@AllArgsConstructor
@Service
public class UserService {

    private static final Logger LOGGER = LoggerFactory.getLogger(UserService.class);
    private final BCryptPasswordEncoder bCryptPasswordEncoder = new BCryptPasswordEncoder();
    private UserRepository repository;
    private RoleRepository roleRepository;
    private GenderRepository genderRepository;
    private UserRoleRepository userRoleRepository;
    private AsyncService asyncService;


    @Cacheable("users")
    public List<User> findAllUser() {
        return repository.findByDeleted(false);
    }


    public User findByEmailAndDeleted(String email, boolean deleted) {
        return repository.findByEmailAndDeleted(email, deleted);
    }

    @Cacheable("roles")
    public List<RoleResponse> findAllRoles() {
        return roleRepository.findAll().stream()
                .map(role -> new RoleResponse(role.getId(),  role.getCode(),role.getDescription()))
                .collect(Collectors.toList());
    }



    public User findByIdAndDeleted(Long id, boolean deleted) {
        List<User> list = repository.findByDeleted(false);
        if (!list.isEmpty() && id != null) {
            return list.stream()
                    .filter(user -> Objects.equals(id, user.getId()) && deleted == user.getDeleted())
                    .findAny()
                    .orElse(null);
        } else {
            return null;
        }
    }

    @CacheEvict(value = "users", allEntries = true)
    public void deleteUser(User user) {
        user.setDeleted(true);
        user.setStatus(UsersStatusEnum.IN_ACTIVE);
        repository.save(user);
    }

    @CacheEvict(value = "users", allEntries = true)
    public void saveUser(User user) throws Exception {

        if (user.getId() == null) {
            user.setDeleted(false);
            user.setCreateDate(new Date());
            if (user.getPassword() == null) {
                user.setPassword(CommonUtil.generatePassword());
                user.setChangePassword(true);
            }

            String plainPass = user.getPassword();
            // Setting gender and date of birth
            user.setDob(new SimpleDateFormat("yyMMdd", Locale.ENGLISH).parse(user.getRsaId().substring(0, 6)));
            if(user.getGender() ==null) {
                if (Integer.parseInt(user.getRsaId().substring(6, 7)) > 4) {
                    user.setGender(genderRepository.findByDescription("Male"));
                } else {
                    user.setGender(genderRepository.findByDescription("Female"));
                }
            }

            if (user.getPassword() != null) {
                String encodedPassword = bCryptPasswordEncoder.encode(user.getPassword());
                user.setPassword(encodedPassword);
            }

            // Send login email notification
            try {
                asyncService.registrationNotification(user, plainPass);
            } catch (Exception e) {
                LOGGER.error("Sending Email Error: ", e);
            }

        } else {
            user.setLastUpdateDate(new Date());
        }

        user.setUsername(user.getEmail());
        repository.save(user);

    }



}
