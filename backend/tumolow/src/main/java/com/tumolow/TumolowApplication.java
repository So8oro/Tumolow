package com.tumolow;

import java.time.Clock;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
//@EnableJpaRepositories(basePackages = "com.tumolow.repository", excludeFilters = @ComponentScan.Filter(type = FilterType.REGEX, pattern = "com.tumolow.repository.timescale.*"))
//@EnableJpaAuditing
public class TumolowApplication {

    public static void main(String[] args) {
        SpringApplication.run(TumolowApplication.class, args);
    }

    @Bean
    public Clock clock() {
        return Clock.systemDefaultZone();
    }

}
