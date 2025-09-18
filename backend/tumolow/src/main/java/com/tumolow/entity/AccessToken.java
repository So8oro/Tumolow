package com.tumolow.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "access_tokens")
@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AccessToken {
    @Id
    @Column(name = "group_id")
    private Long groupId;

    @Column(name = "token", nullable = false, columnDefinition = "TEXT")
    private String token;

    @Column(name = "expires_at", nullable = false)
    private Long expiresAt;
}
