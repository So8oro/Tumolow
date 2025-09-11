package com.example.realtimestock.service;

import com.example.realtimestock.config.SimulationProperties;
import com.example.realtimestock.model.*;
import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.function.Consumer;

@Service
public class StockDataService {
    
    private final StockDataGenerator dataGenerator;
    private final SimulationProperties simulationProperties;
    
    // Data queues for different communication methods
    private final Queue<StockExecution> executionQueue = new ConcurrentLinkedQueue<>();
    private final Queue<OrderBook> orderBookQueue = new ConcurrentLinkedQueue<>();
    private final List<StockBasicInfo> basicInfoList = new CopyOnWriteArrayList<>();
    
    // Metrics
    private final Counter executionGeneratedCounter;
    private final Counter orderBookGeneratedCounter;
    
    // Event listeners
    private final List<Consumer<List<StockExecution>>> executionListeners = new CopyOnWriteArrayList<>();
    private final List<Consumer<OrderBook>> orderBookListeners = new CopyOnWriteArrayList<>();
    
    @Autowired
    public StockDataService(StockDataGenerator dataGenerator, 
                           SimulationProperties simulationProperties,
                           MeterRegistry meterRegistry) {
        this.dataGenerator = dataGenerator;
        this.simulationProperties = simulationProperties;
        
        this.executionGeneratedCounter = Counter.builder("stock_executions_generated")
            .description("Number of stock executions generated")
            .register(meterRegistry);
            
        this.orderBookGeneratedCounter = Counter.builder("orderbook_snapshots_generated")
            .description("Number of orderbook snapshots generated") 
            .register(meterRegistry);
    }
    
    @Scheduled(fixedRateString = "#{@simulationProperties.tickFrequency.execution}")
    public void generateExecutionData() {
        List<StockExecution> batch = dataGenerator.generateStockExecutionBatch(
            simulationProperties.getDataSize().getExecutionBatchSize()
        );
        
        executionQueue.addAll(batch);
        executionGeneratedCounter.increment(batch.size());
        
        // Notify listeners immediately
        notifyExecutionListeners(batch);
        
        // Keep queue size manageable
        while (executionQueue.size() > 1000) {
            executionQueue.poll();
        }
    }
    
    @Scheduled(fixedRateString = "#{@simulationProperties.tickFrequency.orderbook}")
    public void generateOrderBookData() {
        OrderBook orderBook = dataGenerator.generateOrderBook(
            simulationProperties.getDataSize().getOrderbookLevels()
        );
        
        orderBookQueue.offer(orderBook);
        orderBookGeneratedCounter.increment();
        
        // Notify listeners immediately
        notifyOrderBookListeners(orderBook);
        
        // Keep queue size manageable
        while (orderBookQueue.size() > 100) {
            orderBookQueue.poll();
        }
    }
    
    @Scheduled(fixedRate = 5000) // Update basic info every 5 seconds
    public void updateBasicInfo() {
        basicInfoList.clear();
        for (int i = 0; i < 5; i++) { // Generate for all 5 stocks
            basicInfoList.add(dataGenerator.generateStockBasicInfo());
        }
    }
    
    // Methods for polling
    public List<StockExecution> getLatestExecutions(int count) {
        List<StockExecution> result = new ArrayList<>();
        for (int i = 0; i < count && !executionQueue.isEmpty(); i++) {
            StockExecution execution = executionQueue.poll();
            if (execution != null) {
                result.add(execution);
            }
        }
        return result;
    }
    
    public OrderBook getLatestOrderBook() {
        return orderBookQueue.poll();
    }
    
    public List<StockBasicInfo> getBasicInfo() {
        return new ArrayList<>(basicInfoList);
    }
    
    // For long polling - wait for new data
    public List<StockExecution> waitForExecutions(int count, long timeoutMs) {
        long startTime = System.currentTimeMillis();
        List<StockExecution> result = new ArrayList<>();
        
        while (result.size() < count && (System.currentTimeMillis() - startTime) < timeoutMs) {
            StockExecution execution = executionQueue.poll();
            if (execution != null) {
                result.add(execution);
            } else {
                try {
                    Thread.sleep(50); // Small delay to avoid busy waiting
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    break;
                }
            }
        }
        return result;
    }
    
    public OrderBook waitForOrderBook(long timeoutMs) {
        long startTime = System.currentTimeMillis();
        
        while ((System.currentTimeMillis() - startTime) < timeoutMs) {
            OrderBook orderBook = orderBookQueue.poll();
            if (orderBook != null) {
                return orderBook;
            }
            try {
                Thread.sleep(50);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            }
        }
        return null;
    }
    
    // For streaming (SSE/WebSocket)
    public boolean hasExecutionData() {
        return !executionQueue.isEmpty();
    }
    
    public boolean hasOrderBookData() {
        return !orderBookQueue.isEmpty();
    }
    
    public Queue<StockExecution> getExecutionQueue() {
        return executionQueue;
    }
    
    public Queue<OrderBook> getOrderBookQueue() {
        return orderBookQueue;
    }
    
    // Event listener management
    public void addExecutionListener(Consumer<List<StockExecution>> listener) {
        executionListeners.add(listener);
    }
    
    public void removeExecutionListener(Consumer<List<StockExecution>> listener) {
        executionListeners.remove(listener);
    }
    
    public void addOrderBookListener(Consumer<OrderBook> listener) {
        orderBookListeners.add(listener);
    }
    
    public void removeOrderBookListener(Consumer<OrderBook> listener) {
        orderBookListeners.remove(listener);
    }
    
    private void notifyExecutionListeners(List<StockExecution> executions) {
        for (Consumer<List<StockExecution>> listener : executionListeners) {
            try {
                listener.accept(executions);
            } catch (Exception e) {
                // Log error in production
                e.printStackTrace();
            }
        }
    }
    
    private void notifyOrderBookListeners(OrderBook orderBook) {
        for (Consumer<OrderBook> listener : orderBookListeners) {
            try {
                listener.accept(orderBook);
            } catch (Exception e) {
                // Log error in production
                e.printStackTrace();
            }
        }
    }
}