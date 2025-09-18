package com.tumolow.enums;

public enum StockDataType {
    EXECUTIONS("executions"),
    QUOTES("quotes");

    private final String type;

    StockDataType(String type) {
        this.type = type;
    }

    public String getType() {
        return this.type;
    }

    @Override
    public String toString() {
        return this.getType();
    }
}