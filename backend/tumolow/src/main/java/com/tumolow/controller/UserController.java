package com.tumolow.controller;

import com.tumolow.common.CommonApiResponse;
import com.tumolow.dto.response.UserProfileResponse;
import com.tumolow.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.tumolow.annotation.LoginUser;
import com.tumolow.entity.User;
import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<CommonApiResponse<UserProfileResponse>> getUserInfo(@LoginUser Long userId) {
        User user = userService.findById(userId);
        return ResponseEntity.ok(CommonApiResponse.ok(new UserProfileResponse(user.getUserId(), user.getNickname())));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@LoginUser Long userId, HttpServletResponse response) {
        return userService.logout(userId, response);
    }
}
