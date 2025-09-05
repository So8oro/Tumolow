package com.tumolow.repository;

import com.tumolow.entity.User;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findBySubAndDeletedFalse(String sub);
}