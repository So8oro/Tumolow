package com.tumolow.repository;


import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;

@ExtendWith(MockitoExtension.class)
public class RankingRepositoryTest {

    @InjectMocks
    private RankingRepository rankingRepository;

    @BeforeEach
    void setup() {

    }

    @Test
    @DisplayName("스냅샷 인덱스 업데이트 테스트")
    void whenRequestConvertSnapshotIndex_ConvertSnapshotIndex() {
        // Given
        // When
        // Then
//        assertThat(false).isEqualTo(true);
    }

    @Test
    @DisplayName("스냅 샷 map 스냅 샷 캡쳐 테스트")
    void whenCapture_CaptureSnapshotIndex() {
        // Given
        // When
        // Then
//        assertThat(false);
    }


}
