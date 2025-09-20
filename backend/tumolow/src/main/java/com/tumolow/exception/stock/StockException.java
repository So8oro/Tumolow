package com.tumolow.exception.stock;

import com.tumolow.exception.CustomRuntimeException;
import com.tumolow.exception.ExceptionCode;

public class StockException extends CustomRuntimeException {

    public StockException(ExceptionCode exceptionCode) { super(exceptionCode); }

    public static StockException stockNotFound(){
        return new StockException(ExceptionCode.STOCK_NOT_FOUND);
    }


}
