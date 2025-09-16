package com.tumolow.entity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * Competition
 *
 * 이 클래스는 데이터베이스의 "대회(competitions)" 테이블과 연결되는 엔티티(Entity)입니다.
 * - Entity: JPA가 데이터베이스 테이블과 1:1로 매핑하는 자바 클래스입니다.
 * - 각 필드는 데이터베이스 컬럼과 연결됩니다.
 * - 시간 값(startTime, endTime)은 Long 타입의 epoch millisecond를 그대로 저장/조회합니다.
 */
@Entity // 이 클래스가 JPA 엔티티임을 표시합니다.
@Getter // 각 필드의 값을 읽어오는 getter 메서드를 자동 생성합니다.
@Builder // 유연하고 가독성 좋은 객체 생성을 위해 builder 패턴을 자동 생성합니다.
@AllArgsConstructor // 모든 필드를 매개변수로 받는 생성자를 자동 생성합니다.
@NoArgsConstructor(access = AccessLevel.PROTECTED) // JPA 프레임워크가 사용할 기본 생성자를 제공합니다.
@Table(name = "competitions")
public class Competition {

    /**
     * 대회 고유 식별자
     * - @Id: 기본 키(primary key)
     * - @GeneratedValue: 값 자동 생성 (데이터베이스의 auto-increment 전략 사용)
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long competitionId;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, length = 500)
    private String description;

    /**
     * 대회 시작 시각 (epoch millisecond, 필수)
     * - column 이름을 명시적으로 snake_case로 지정합니다.
     */
    @Column(name = "start_time", nullable = false)
    private Long startTime;

    /**
     * 대회 종료 시각 (epoch millisecond, 선택)
     * - 진행 중인 대회는 값이 없을 수 있습니다(null 허용)
     */
    @Column(name = "end_time")
    private Long endTime;
}


