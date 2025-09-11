package com.example.realtimestock.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "simulation")
public class SimulationProperties {
    
    private TickFrequency tickFrequency = new TickFrequency();
    private DataSize dataSize = new DataSize();
    private int virtualUsers = 100;

    public static class TickFrequency {
        private int execution = 1000; // milliseconds
        private int orderbook = 5000;  // milliseconds
        
        public int getExecution() { return execution; }
        public void setExecution(int execution) { this.execution = execution; }
        
        public int getOrderbook() { return orderbook; }
        public void setOrderbook(int orderbook) { this.orderbook = orderbook; }
    }
    
    public static class DataSize {
        private int orderbookLevels = 5; // number of price levels
        private int executionBatchSize = 10; // number of executions per batch
        
        public int getOrderbookLevels() { return orderbookLevels; }
        public void setOrderbookLevels(int orderbookLevels) { this.orderbookLevels = orderbookLevels; }
        
        public int getExecutionBatchSize() { return executionBatchSize; }
        public void setExecutionBatchSize(int executionBatchSize) { this.executionBatchSize = executionBatchSize; }
    }

    public TickFrequency getTickFrequency() { return tickFrequency; }
    public void setTickFrequency(TickFrequency tickFrequency) { this.tickFrequency = tickFrequency; }

    public DataSize getDataSize() { return dataSize; }
    public void setDataSize(DataSize dataSize) { this.dataSize = dataSize; }

    public int getVirtualUsers() { return virtualUsers; }
    public void setVirtualUsers(int virtualUsers) { this.virtualUsers = virtualUsers; }
}