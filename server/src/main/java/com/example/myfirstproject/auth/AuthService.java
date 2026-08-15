package com.example.myfirstproject.auth;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.myfirstproject.user.User;
import com.example.myfirstproject.user.UserRepository;

/** 认证服务：注册（BCrypt 哈希）、登录（密码校验）、当前用户查询 */
@Service
public class AuthService {

    private static final String EMAIL_REGEX = "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$";
    private static final int MIN_PASSWORD_LENGTH = 8;

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public UserResponse register(String nickname, String email, String password) {
        validateRegisterInput(nickname, email, password);
        if (userRepository.existsByEmail(email)) {
            throw new EmailTakenException();
        }
        String hash = passwordEncoder.encode(password);
        User user = new User(nickname, email, hash);
        userRepository.save(user);
        return new UserResponse(user.getNickname(), user.getEmail());
    }

    public UserResponse login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(InvalidCredentialsException::new);
        if (!passwordEncoder.matches(password, user.getPasswordHash())) {
            throw new InvalidCredentialsException();
        }
        return new UserResponse(user.getNickname(), user.getEmail());
    }

    public UserResponse me(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(UnauthorizedException::new);
        return new UserResponse(user.getNickname(), user.getEmail());
    }

    public User findUserByEmail(String email) {
        return userRepository.findByEmail(email).orElse(null);
    }

    private void validateRegisterInput(String nickname, String email, String password) {
        if (nickname == null || nickname.isBlank()) {
            throw new IllegalArgumentException("昵称不能为空");
        }
        if (email == null || !email.matches(EMAIL_REGEX)) {
            throw new IllegalArgumentException("邮箱格式非法");
        }
        if (password == null || password.length() < MIN_PASSWORD_LENGTH) {
            throw new IllegalArgumentException("密码长度不少于 " + MIN_PASSWORD_LENGTH + " 位");
        }
    }
}
