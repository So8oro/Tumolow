package com.tumolow.repository;

import com.tumolow.entity.Competition;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * CompetitionRepository
 *
 * 이 인터페이스는 데이터베이스에서 "대회" 정보를 읽어오기 위한 저장소(Repository)입니다.
 * - JpaRepository<Competition, Long> 를 상속하면, 기본적인 CRUD 메서드를 자동으로 제공받습니다.
 * - 여기서는 전체 목록을 조회하는 용도로 사용합니다.
 */
public interface CompetitionRepository extends JpaRepository<Competition, Long> {
}
