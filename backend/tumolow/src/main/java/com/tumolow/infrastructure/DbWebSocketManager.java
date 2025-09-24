package com.tumolow.infrastructure;

import com.tumolow.constants.StockSymbols;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

@Slf4j
@Profile("!test")
@Component
@RequiredArgsConstructor
public class DbWebSocketManager {
    private final List<Thread> clientThreads = new ArrayList<>();
    private final List<DbWebSocketClient> clients = new ArrayList<>();

    private final DbAuthenticationManager dbAuthenticationManager;
    private final ApplicationEventPublisher eventPublisher;

    @PostConstruct
    void init() {
        for (int i = 0; i < StockSymbols.ALL_GROUPS.size(); i++) {
            List<String> symbols = StockSymbols.ALL_GROUPS.get(i);
            if (!symbols.isEmpty()) {
                if (i > 0) {
                    try {
                        log.info("Waiting 1 minute before starting WebSocket-Group-{}", i);
                        Thread.sleep(60000); // 1분 대기
                    } catch (InterruptedException e) {
                        Thread.currentThread().interrupt();
                        log.error("Interrupted while waiting to start WebSocket-Group-{}", i, e);
                        return;
                    }
                }

                log.info("Starting WebSocket-Group-{}", i);
                DbWebSocketClient client = new DbWebSocketClient(
                        i, symbols,
                        dbAuthenticationManager,
                        eventPublisher
                );
                clients.add(client);

                Thread clientThread = new Thread(client, "WebSocket-Group-" + i);
                clientThread.setDaemon(false); // 애플리케이션 종료시 정상 종료 대기
                clientThreads.add(clientThread);
                clientThread.start();
            }
        }
        log.info("All WebSocket client threads started");
    }

    @PreDestroy
    void shutdown() {
        log.info("Shutting down WebSocket clients...");

        // 모든 클라이언트에 종료 신호
        clients.forEach(DbWebSocketClient::shutdown);

        // 스레드 종료 대기
        clientThreads.forEach(thread -> {
            try {
                thread.join(5000); // 5초 대기
                log.info("Thread {} terminated", thread.getName());
            } catch (InterruptedException e) {
                thread.interrupt();
                log.warn("Thread {} interrupted", thread.getName());
            }
        });
    }
}
