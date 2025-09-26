//  package com.tumolow.service;

//  import com.tumolow.dto.*;
//  import com.tumolow.enums.OrderType;
//  import com.tumolow.enums.PriceType;
//  import com.tumolow.enums.Side;
//  import com.tumolow.enums.StockDataType;
//  import com.tumolow.repository.EmitterRepositoryImpl;
//  import org.junit.jupiter.api.*;
//  import org.junit.jupiter.api.extension.ExtendWith;
//  import org.mockito.*;
//  import org.mockito.junit.jupiter.MockitoExtension;
//  import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

//  import static org.assertj.core.api.Assertions.assertThat;
//  import static org.mockito.ArgumentMatchers.*;
//  import static org.mockito.Mockito.*;

//  import java.io.IOException;
//  import java.util.Collections;
//  import java.util.HashMap;
//  import java.util.Map;
//  import java.util.Optional;
//  import java.util.concurrent.CompletableFuture;
//  import java.util.concurrent.TimeUnit;
//  import java.time.OffsetDateTime;

//  @ExtendWith(MockitoExtension.class)
//  public class StockSSEServiceTest {

//      @InjectMocks
//      private StockSSEServiceImpl stockSSEService;

//      @Mock
//      private EmitterRepositoryImpl emitterRepository;

//      @Mock
//      private SseEmitter mockEmitter;

//      private String sessionId;
//      private String stockCode;
//      private StockDataType stockDataType;
//      private String expectedTopic;
//      private String expectedEmitterId;

//      @BeforeEach
//      void setUp() {
//          sessionId = "session123";
//          stockCode = "005930";
//          stockDataType = StockDataType.QUOTES;
//          expectedTopic = stockCode + ":" + stockDataType;
//          expectedEmitterId = expectedTopic + ":" + sessionId;
//      }

//      @Test
//      @DisplayName("stockCode와 type으로 topic을 생성한다.")
//      void shouldGenerateTopicFromStockCodeAndType() {
//          // Given & When
//          String topic = stockSSEService.generateTopic(stockCode, stockDataType);

//          // Then
//          assertThat(topic).isEqualTo(expectedTopic);
//      }

//      @Test
//      @DisplayName("topic과 sessionId로 emitterId를 생성한다.")
//      void shouldGenerateEmitterIdFromTopicAndSessionId() {
//          // Given
//          String topic = expectedTopic;

//          // When
//          String emitterId = stockSSEService.generateEmitterId(topic, sessionId);

//          // Then
//          assertThat(emitterId).isEqualTo(expectedEmitterId);
//      }

//      @Test
//      @DisplayName("구독 요청이 오면 SseEmitter를 생성하여 반환한다.")
//      void shouldCreateSseEmitterWhenSubscribeStockInfo() {
//          // Given
//          when(emitterRepository.findByTopicAndEmitterId(anyString(), anyString()))
//                  .thenReturn(Optional.empty());

//          // When
//          SseEmitter result = stockSSEService.subscribeStockInfo(sessionId, stockCode, stockDataType);

//          // Then
//          assertThat(result).isNotNull();
//          assertThat(result).isInstanceOf(SseEmitter.class);
//      }

//      @Test
//      @DisplayName("구독 요청이 오면 생성된 Emitter를 Repository에 저장한다.")
//      void shouldSaveEmitterToRepositoryWhenSubscribeStockInfo() {
//          // Given
//          when(emitterRepository.findByTopicAndEmitterId(anyString(), anyString()))
//                  .thenReturn(Optional.empty());

//          // When
//          SseEmitter result = stockSSEService.subscribeStockInfo(sessionId, stockCode, stockDataType);

//          // Then
//          verify(emitterRepository).addSseEmitter(eq(expectedTopic), eq(expectedEmitterId), eq(result));
//      }

//     @Test
//     @DisplayName("기존 연결이 있으면 삭제 후 새로운 연결을 생성한다.")
//     void shouldDeleteExistingEmitterBeforeCreatingNew() {
//         // Given
//         when(emitterRepository.findByTopicAndEmitterId(expectedTopic, expectedEmitterId))
//                 .thenReturn(Optional.of(mockEmitter));

//         // When
//         SseEmitter result = stockSSEService.subscribeStockInfo(userId, stockCode, stockDataType);

//         // Then
//         verify(emitterRepository).deleteByTopicAndEmitterId(expectedTopic, expectedEmitterId);
//         verify(emitterRepository).addSseEmitter(eq(expectedTopic), eq(expectedEmitterId), eq(result));
//     }

//      @Test
//      @DisplayName("구독 시 연결 확인 메시지를 전송한다.")
//      void shouldSendConnectionMessageWhenSubscribeStockInfo() throws IOException {
//          // Given
//          when(emitterRepository.findByTopicAndEmitterId(anyString(), anyString()))
//                  .thenReturn(Optional.empty());

//          StockSSEServiceImpl spyService = spy(stockSSEService);
//          doNothing().when(spyService).sendSseEmitterData(any(SseEmitter.class), anyString());

//          // When
//          SseEmitter result = spyService.subscribeStockInfo(sessionId, stockCode, stockDataType);

//          // Then
//          verify(spyService).sendSseEmitterData(eq(result), eq("Connected: " + expectedEmitterId));
//      }

//      @Test
//      @DisplayName("연결 메시지 전송 실패 시 emitter를 삭제한다.")
//      void shouldDeleteEmitterWhenConnectionMessageFails() throws IOException {
//          // Given
//          when(emitterRepository.findByTopicAndEmitterId(anyString(), anyString()))
//                  .thenReturn(Optional.empty());

//          StockSSEServiceImpl spyService = spy(stockSSEService);
//          doThrow(new IOException("Connection failed"))
//                  .when(spyService).sendSseEmitterData(any(SseEmitter.class), anyString());

//          // When
//          SseEmitter result = spyService.subscribeStockInfo(sessionId, stockCode, stockDataType);

//          // Then
//          verify(emitterRepository).deleteByTopicAndEmitterId(expectedTopic, expectedEmitterId);
//          assertThat(result).isNotNull();
//      }

//      @Test
//      @DisplayName("SseEmitter를 통해 데이터를 전송한다.")
//      void shouldSendDataThroughSseEmitter() throws IOException {
//          // Given
//          Object testData = "test data";

//          // When
//          stockSSEService.sendSseEmitterData(mockEmitter, testData);

//          // Then
//          verify(mockEmitter).send(testData);
//      }

//      @Test
//      @DisplayName("다른 StockDataType으로 다른 topic이 생성된다.")
//      void shouldGenerateDifferentTopicsForDifferentDataTypes() {
//          // Given & When
//          String quotesTopic = stockSSEService.generateTopic(stockCode, StockDataType.QUOTES);
//          String execTopic = stockSSEService.generateTopic(stockCode, StockDataType.EXECUTIONS);

//          // Then
//          assertThat(quotesTopic).isEqualTo(stockCode + ":" + StockDataType.QUOTES.getType());
//          assertThat(execTopic).isEqualTo(stockCode + ":" + StockDataType.EXECUTIONS.getType());
//          assertThat(quotesTopic).isNotEqualTo(execTopic);
//      }

//      @Test
//      @DisplayName("다른 sessionId로 다른 emitterId가 생성된다.")
//      void shouldGenerateDifferentEmitterIdsForDifferentSessions() {
//          // Given
//          String topic = stockSSEService.generateTopic(stockCode, StockDataType.QUOTES);
//          String sessionId1 = "session1";
//          String sessionId2 = "session2";

//          // When
//          String emitterId1 = stockSSEService.generateEmitterId(topic, sessionId1);
//          String emitterId2 = stockSSEService.generateEmitterId(topic, sessionId2);

//          // Then
//          assertThat(emitterId1).isEqualTo(topic + ":" + sessionId1);
//          assertThat(emitterId2).isEqualTo(topic + ":" + sessionId2);
//          assertThat(emitterId1).isNotEqualTo(emitterId2);
//      }

//      @Test
//      @DisplayName("SseEmitter의 onCompletion 콜백이 등록되어 완료 시 repository에서 삭제된다.")
//      void shouldRegisterOnCompletionCallback() {
//          // Given
//          when(emitterRepository.findByTopicAndEmitterId(anyString(), anyString()))
//                  .thenReturn(Optional.empty());

//          // When
//          SseEmitter result = stockSSEService.subscribeStockInfo(sessionId, stockCode, stockDataType);

//          // Then - SseEmitter가 생성되고 repository에 저장됨을 확인
//          assertThat(result).isNotNull();
//          verify(emitterRepository).addSseEmitter(expectedTopic, expectedEmitterId, result);

//          // 콜백이 등록되었는지 간접적으로 확인 (실제 콜백 실행은 SseEmitter 내부에서 처리)
//          assertThat(result.getTimeout()).isEqualTo(3600L * 1000 * 24);
//      }

//      @Test
//      @DisplayName("SseEmitter의 onTimeout 콜백이 등록되어 타임아웃 시 repository에서 삭제된다.")
//      void shouldRegisterOnTimeoutCallback() {
//          // Given
//          when(emitterRepository.findByTopicAndEmitterId(anyString(), anyString()))
//                  .thenReturn(Optional.empty());

//          // When
//          SseEmitter result = stockSSEService.subscribeStockInfo(sessionId, stockCode, stockDataType);

//          // Then - SseEmitter가 생성되고 repository에 저장됨을 확인
//          assertThat(result).isNotNull();
//          verify(emitterRepository).addSseEmitter(expectedTopic, expectedEmitterId, result);

//          // 타임아웃 설정이 올바른지 확인
//          assertThat(result.getTimeout()).isEqualTo(3600L * 1000 * 24);
//      }

//      @Test
//      @DisplayName("ExecEvent를 처리하여 EXECUTIONS 구독자들에게 메시지를 전송한다.")
//      void shouldHandleExecEventAndSendToSubscribers() throws Exception {
//          // Given
//          ExecInfo execInfo = ExecInfo.builder()
//                  .stockCode(stockCode)
//                  .price(60100L)
//                  .high(61000L)
//                  .low(59900L)
//                  .open(60000L)
//                  .standard(60100L)
//                  .change(0L)
//                  .changeRate(0.0)
//                  .volume(18432021L)
//                  .amount(1329480000000L)
//                  .baseTime(1649519654379L)
//                  .build();

//          ExecEvent execEvent = new ExecEvent(stockCode, execInfo);

//          String expectedTopic = stockCode + ":" + StockDataType.EXECUTIONS.getType();
//          SseEmitter mockEmitter1 = mock(SseEmitter.class);
//          SseEmitter mockEmitter2 = mock(SseEmitter.class);

//          Map<String, SseEmitter> subscriberMap = Map.of(
//                  "emitter1", mockEmitter1,
//                  "emitter2", mockEmitter2
//          );
//          when(emitterRepository.findAllByTopic(expectedTopic)).thenReturn(subscriberMap);

//          // When
//          stockSSEService.handleExecEvent(execEvent);

//          // Then - 비동기 처리 완료 대기
//          Thread.sleep(100);

//          verify(mockEmitter1).send(execInfo);
//          verify(mockEmitter2).send(execInfo);
//      }

//      @Test
//      @DisplayName("QuoteEvent를 처리하여 QUOTES 구독자들에게 메시지를 전송한다.")
//      void shouldHandleQuoteEventAndSendToSubscribers() throws Exception {
//          // Given

//          // Ask 호가 정보 생성
//          Map<String, QuoteItem> askQuotes = new HashMap<>();
//          askQuotes.put("1", new QuoteItem(70500L, 1500L, 200L));
//          askQuotes.put("2", new QuoteItem(70600L, 2300L, -150L));
//          askQuotes.put("3", new QuoteItem(70700L, 1800L, 500L));

//          // Buy 호가 정보 생성
//          Map<String, QuoteItem> buyQuotes = new HashMap<>();
//          buyQuotes.put("1", new QuoteItem(70400L, 2200L, 300L));
//          buyQuotes.put("2", new QuoteItem(70300L, 1900L, -200L));
//          buyQuotes.put("3", new QuoteItem(70200L, 2700L, 600L));

//          QuoteInfo quoteInfo = new QuoteInfo(stockCode, 1649519654379L, askQuotes, buyQuotes);
//          QuoteEvent quoteEvent = new QuoteEvent(stockCode, quoteInfo);

//          String expectedTopic = stockCode + ":" + StockDataType.QUOTES.getType();
//          SseEmitter mockEmitter1 = mock(SseEmitter.class);
//          SseEmitter mockEmitter2 = mock(SseEmitter.class);

//          Map<String, SseEmitter> subscriberMap = Map.of(
//                  "emitter1", mockEmitter1,
//                  "emitter2", mockEmitter2
//          );
//          when(emitterRepository.findAllByTopic(expectedTopic)).thenReturn(subscriberMap);

//          // When
//          stockSSEService.handleQuoteEvent(quoteEvent);

//          // Then - 비동기 처리 완료 대기
//          Thread.sleep(100);

//          verify(mockEmitter1).send(quoteInfo);
//          verify(mockEmitter2).send(quoteInfo);
//      }

//      @Test
//      @DisplayName("이벤트 처리 시 IOException 발생하면 해당 emitter를 repository에서 삭제한다.")
//      void shouldDeleteEmitterWhenIOExceptionOccursDuringEventHandling() throws Exception {
//          // Given
//          ExecInfo execInfo = ExecInfo.builder()
//                  .stockCode(stockCode)
//                  .price(60100L)
//                  .high(61000L)
//                  .low(59900L)
//                  .open(60000L)
//                  .standard(60100L)
//                  .change(0L)
//                  .changeRate(0.0)
//                  .volume(18432021L)
//                  .amount(1329480000000L)
//                  .baseTime(1649519654379L)
//                  .build();

//          ExecEvent execEvent = new ExecEvent(stockCode, execInfo);

//          String expectedTopic = stockCode + ":" + StockDataType.EXECUTIONS.getType();
//          String emitterId = "failingEmitter";
//          SseEmitter failingEmitter = mock(SseEmitter.class);

//          Map<String, SseEmitter> subscriberMap = Map.of(emitterId, failingEmitter);
//          when(emitterRepository.findAllByTopic(expectedTopic)).thenReturn(subscriberMap);

//          // IOException 발생하도록 설정
//          doThrow(new IOException("Connection failed")).when(failingEmitter).send(execInfo);

//          // When
//          stockSSEService.handleExecEvent(execEvent);

//          // Then - 비동기 처리 완료 대기
//          Thread.sleep(100);

//          verify(emitterRepository).deleteByTopicAndEmitterId(expectedTopic, emitterId);
//      }

//      @Test
//      @DisplayName("구독자가 없는 topic에 이벤트가 발생해도 예외가 발생하지 않는다.")
//      void shouldHandleEventWithoutSubscribersGracefully() {
//          // Given
//          ExecInfo execInfo = ExecInfo.builder()
//                  .stockCode(stockCode)
//                  .price(60100L)
//                  .build();

//          ExecEvent execEvent = new ExecEvent(stockCode, execInfo);

//          String expectedTopic = stockCode + ":" + StockDataType.EXECUTIONS.getType();
//          when(emitterRepository.findAllByTopic(expectedTopic)).thenReturn(Collections.emptyMap());

//          // When & Then - 예외가 발생하지 않아야 함
//          Assertions.assertDoesNotThrow(() -> stockSSEService.handleExecEvent(execEvent));
//      }

//      @Test
//      @DisplayName("멀티스레드 환경에서 동시에 여러 이벤트를 처리할 수 있다.")
//      void shouldHandleMultipleEventsInParallel() throws Exception {
//          // Given
//          ExecInfo execInfo = ExecInfo.builder()
//                  .stockCode(stockCode)
//                  .price(60100L)
//                  .build();
//          ExecEvent execEvent = new ExecEvent(stockCode, execInfo);

//          Map<String, QuoteItem> askQuotes = Map.of("1", new QuoteItem(70500L, 1500L, 200L));
//          Map<String, QuoteItem> buyQuotes = Map.of("1", new QuoteItem(70400L, 2200L, 300L));
//          QuoteInfo quoteInfo = new QuoteInfo(stockCode, 1649519654379L, askQuotes, buyQuotes);
//          QuoteEvent quoteEvent = new QuoteEvent(stockCode, quoteInfo);

//          SseEmitter mockEmitter = mock(SseEmitter.class);
//          Map<String, SseEmitter> subscriberMap = Map.of("emitter1", mockEmitter);

//          when(emitterRepository.findAllByTopic(stockCode + ":" + StockDataType.EXECUTIONS.getType())).thenReturn(subscriberMap);
//          when(emitterRepository.findAllByTopic(stockCode + ":" + StockDataType.QUOTES.getType())).thenReturn(subscriberMap);

//          // When - 동시에 여러 이벤트 처리
//          CompletableFuture<Void> future1 = CompletableFuture.runAsync(() -> stockSSEService.handleExecEvent(execEvent));
//          CompletableFuture<Void> future2 = CompletableFuture.runAsync(() -> stockSSEService.handleQuoteEvent(quoteEvent));

//          // Then - 모든 비동기 작업 완료 대기
//          CompletableFuture.allOf(future1, future2).get(1, TimeUnit.SECONDS);
//          Thread.sleep(100);

//          verify(mockEmitter).send(execInfo);
//          verify(mockEmitter).send(quoteInfo);
//      }

//      @Test
//      @DisplayName("TradeEvent를 처리하여 해당 사용자에게 거래 정보를 전송한다.")
//      void shouldHandleTradeEventAndSendToUser() throws IOException {
//          // Given
//          OrderDto orderDto = OrderDto.builder()
//                  .userId(userId)
//                  .stockCode(stockCode)
//                  .side(Side.BUY)
//                  .orderType(OrderType.NORMAL)
//                  .priceType(PriceType.LIMIT)
//                  .orderPrice(70000L)
//                  .orderQty(100L)
//                  .orderId(1L)
//                  .build();

//          TradeEvent tradeEvent = new TradeEvent(
//                  orderDto,
//                  70000L,
//                  PriceType.LIMIT,
//                  1L,
//                  1L,
//                  stockCode,
//                  100L,
//                  7000000L,
//                  OffsetDateTime.now()
//          );

//          String expectedTopic = "trade";
//          String expectedEmitterId = expectedTopic + ":" + String.valueOf(userId);

//          when(emitterRepository.findByTopicAndEmitterId(expectedTopic, expectedEmitterId))
//                  .thenReturn(Optional.of(mockEmitter));

//          StockSSEServiceImpl spyService = spy(stockSSEService);
//          doNothing().when(spyService).sendSseEmitterData(eq(mockEmitter), eq(tradeEvent));

//          // When
//          spyService.handleTradeEvent(tradeEvent);

//          // Then
//          verify(spyService).sendSseEmitterData(mockEmitter, tradeEvent);
//      }

//      @Test
//      @DisplayName("TradeEvent 처리 시 해당 사용자의 구독이 없으면 로그만 남기고 종료한다.")
//      void shouldReturnEarlyWhenNoSubscriptionForTradeEvent() throws IOException {
//          // Given
//          OrderDto orderDto = OrderDto.builder()
//                  .userId(userId)
//                  .stockCode(stockCode)
//                  .side(Side.BUY)
//                  .orderType(OrderType.NORMAL)
//                  .priceType(PriceType.LIMIT)
//                  .orderPrice(70000L)
//                  .orderQty(100L)
//                  .orderId(1L)
//                  .build();

//          TradeEvent tradeEvent = new TradeEvent(
//                  orderDto,
//                  70000L,
//                  PriceType.LIMIT,
//                  1L,
//                  1L,
//                  stockCode,
//                  100L,
//                  7000000L,
//                  OffsetDateTime.now()
//          );

//          String expectedTopic = "trade";
//          String expectedEmitterId = expectedTopic + ":" + String.valueOf(userId);

//          when(emitterRepository.findByTopicAndEmitterId(expectedTopic, expectedEmitterId))
//                  .thenReturn(Optional.empty());
// // 
//          StockSSEServiceImpl spyService = spy(stockSSEService);

//          // When
//          spyService.handleTradeEvent(tradeEvent);

//          // Then
//          verify(spyService, never()).sendSseEmitterData(any(SseEmitter.class), any());
//          verify(emitterRepository, never()).deleteByTopicAndEmitterId(anyString(), anyString());
//      }

//      @Test
//      @DisplayName("TradeEvent 처리 시 IOException 발생하면 해당 emitter를 repository에서 삭제한다.")
//      void shouldDeleteEmitterWhenIOExceptionOccursDuringTradeEventHandling() throws IOException {
//          // Given
//          OrderDto orderDto = OrderDto.builder()
//                  .userId(userId)
//                  .stockCode(stockCode)
//                  .side(Side.BUY)
//                  .orderType(OrderType.NORMAL)
//                  .priceType(PriceType.LIMIT)
//                  .orderPrice(70000L)
//                  .orderQty(100L)
//                  .orderId(1L)
//                  .build();

//          TradeEvent tradeEvent = new TradeEvent(
//                  orderDto,
//                  70000L,
//                  PriceType.LIMIT,
//                  1L,
//                  1L,
//                  stockCode,
//                  100L,
//                  7000000L,
//                  OffsetDateTime.now()
//          );

//          String expectedTopic = "trade";
//          String expectedEmitterId = expectedTopic + ":" + String.valueOf(userId);

//          when(emitterRepository.findByTopicAndEmitterId(expectedTopic, expectedEmitterId))
//                  .thenReturn(Optional.of(mockEmitter));

//          StockSSEServiceImpl spyService = spy(stockSSEService);
//          doThrow(new IOException("Connection failed"))
//                  .when(spyService).sendSseEmitterData(eq(mockEmitter), eq(tradeEvent));

//          // When
//          spyService.handleTradeEvent(tradeEvent);

//          // Then
//          verify(emitterRepository).deleteByTopicAndEmitterId(expectedTopic, expectedEmitterId);
//      }
//  }