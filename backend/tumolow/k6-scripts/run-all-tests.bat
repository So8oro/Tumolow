@echo off
echo Starting Real-time Communication Protocol Performance Tests...
echo ============================================================

REM Create results directory if it doesn't exist
if not exist "results" mkdir results

echo.
echo [1/5] Running Polling Tests...
docker run --rm -i --network realtimetransfertest_app-network -v "%~dp0.:/scripts" grafana/k6:latest run -o experimental-prometheus-rw /scripts/1-polling.js
echo Polling tests completed.

echo.
echo [2/5] Running Long Polling Tests...
docker run --rm -i --network realtimetransfertest_app-network -v "%~dp0.:/scripts" grafana/k6:latest run -o experimental-prometheus-rw /scripts/2-long-polling.js
echo Long polling tests completed.

echo.
echo [3/5] Running SSE Tests...
docker run --rm -i --network realtimetransfertest_app-network -v "%~dp0.:/scripts" grafana/k6:latest run -o experimental-prometheus-rw /scripts/3-sse.js
echo SSE tests completed.

echo.
echo [4/5] Running WebSocket Tests...
docker run --rm -i --network realtimetransfertest_app-network -v "%~dp0.:/scripts" grafana/k6:latest run -o experimental-prometheus-rw /scripts/4-websocket.js
echo WebSocket tests completed.

echo.
echo [5/5] Running Comprehensive Comparison Tests...
docker run --rm -i --network realtimetransfertest_app-network -v "%~dp0.:/scripts" grafana/k6:latest run -o experimental-prometheus-rw /scripts/comprehensive-test.js
echo Comprehensive tests completed.

echo.
echo ============================================================
echo All performance tests completed!
echo.
echo Test Results Summary:
echo - Individual protocol results: /scripts/results/*_summary.json
echo - Comprehensive comparison: /scripts/results/comprehensive_test_summary.json
echo - Prometheus metrics available at: http://localhost:9090
echo - Grafana dashboards available at: http://localhost:3000
echo.
echo Key Metrics Measured:
echo - Throughput/Latency/Error Rate curves
echo - Message Overhead (bytes sent/received)  
echo - Virtual Users (concurrent connections for SSE/WS)
echo - Custom polling_latency for timestamp-based latency
echo.
echo Test Scenarios:
echo - User scaling: 10 → 50 → 100 → 200 users
echo - Message frequency: 1s → 0.5s → 0.2s → 0.1s intervals
echo - Message size: small → medium → large payloads
echo ============================================================

pause