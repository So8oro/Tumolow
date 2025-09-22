//package com.tumolow.config;
//
//import org.springframework.boot.test.context.TestConfiguration;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Primary;
//import org.springframework.core.task.SyncTaskExecutor;
//
//import java.util.concurrent.Executor;
//
//@TestConfiguration
//public class TestAsyncConfig {
//
//    /**
//     * 테스트 환경에서는 동기 실행기를 사용하여 비동기 처리를 동기적으로 변경
//     */
//    @Bean(name = "tradeExecutor")
//    @Primary
//    public Executor tradeExecutor() {
//        return new SyncTaskExecutor();
//    }
//}