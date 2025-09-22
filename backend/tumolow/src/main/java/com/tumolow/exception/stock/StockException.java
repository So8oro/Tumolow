package com.tumolow.exception.stock;

import com.tumolow.exception.CustomRuntimeException;
import com.tumolow.exception.ExceptionCode;

public class StockException extends CustomRuntimeException {

    public StockException(ExceptionCode exceptionCode) { super(exceptionCode); }

    public static StockException stockNotFound(){
        return new StockException(ExceptionCode.STOCK_NOT_FOUND);
    }

    public static StockException emptyRankList(){
        return new StockException(ExceptionCode.EMPTY_RANK_LIST);
    }

    public static StockException stockRankingQueryNotFound() {
        return new StockException(ExceptionCode.RANKING_QUERY_NOT_FOUND);
    }

}
