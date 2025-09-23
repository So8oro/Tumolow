package com.tumolow.repository;

import com.tumolow.dto.StockInfo;
import com.tumolow.exception.stock.StockException;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Repository;

import java.time.Clock;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Repository
@RequiredArgsConstructor
public class RankingRepository {

    private final Clock clock;
    /*
        조회는 활성 스냅샷, 업데이트는 비활성 스냅샷
     */
    private final int SNAPSHOT_SIZE = 2;
    private final Snapshot[] snapshots = new Snapshot[SNAPSHOT_SIZE];


    private int activeSnapshotIndex = 0;

    {
        // SNAPSHOT 초기화 로직
        for (int i = 0; i < SNAPSHOT_SIZE; i++) {
            snapshots[i] = new Snapshot();
        }
    }

    // snapIndex 교체 메서드 (정렬 로직 제거됨)
    public void swapActiveSnapshot() {
        snapshots[getInactiveSnapshotIndex()].baseTime = ZonedDateTime.now(clock.withZone(ZoneId.of("Asia/Seoul"))).toInstant().toEpochMilli();
        activeSnapshotIndex = getInactiveSnapshotIndex();
    }

    // get-amountlist
    public List<StockInfo> findTopStocksByAmount() {
        return new ArrayList<>(getRankingSafely(getActiveSnapshot().amountRanking));
    }

    // get-volumelist
    public List<StockInfo> findTopStocksByVolume() {
        return new ArrayList<>(getRankingSafely(getActiveSnapshot().volumeRanking));
    }

    // get-gainerlist
    public List<StockInfo> findTopStocksByGainers() {
        return new ArrayList<>(getRankingSafely(getActiveSnapshot().gainersRanking));
    }

    // get-loserlist
    public List<StockInfo> findTopStocksByLosers() {
        return new ArrayList<>(getRankingSafely(getActiveSnapshot().losersRanking));
    }

    public long findBaseTime(){
        return getActiveSnapshot().baseTime;
    }

    // 정렬된 랭킹 데이터를 저장하는 메서드들 (Service에서 호출)
    public void saveAmountRanking(List<StockInfo> ranking) {
        getInactiveSnapshot().amountRanking = new ArrayList<>(ranking);
    }

    public void saveVolumeRanking(List<StockInfo> ranking) {
        getInactiveSnapshot().volumeRanking = new ArrayList<>(ranking);
    }

    public void saveGainersRanking(List<StockInfo> ranking) {
        getInactiveSnapshot().gainersRanking = new ArrayList<>(ranking);
    }

    public void saveLosersRanking(List<StockInfo> ranking) {
        getInactiveSnapshot().losersRanking = new ArrayList<>(ranking);
    }

   private int getInactiveSnapshotIndex() {
        return activeSnapshotIndex + 1 >= SNAPSHOT_SIZE ? 0 : activeSnapshotIndex + 1;
    }

    private Snapshot getActiveSnapshot() {
        return snapshots[activeSnapshotIndex];
    }

    private Snapshot getInactiveSnapshot() {
        return snapshots[getInactiveSnapshotIndex()];
    }


    private List<StockInfo> getRankingSafely(List<StockInfo> ranking) {
        if (ranking == null || ranking.isEmpty()) {
            throw StockException.emptyRankList();
        }
        return new ArrayList<>(ranking);
    }



    @Data
    static class Snapshot {
        long baseTime = 0L;
        Map<String, StockInfo> snapMap = new ConcurrentHashMap<>();
        List<StockInfo> amountRanking = new ArrayList<>();
        List<StockInfo> volumeRanking = new ArrayList<>();
        List<StockInfo> gainersRanking = new ArrayList<>();
        List<StockInfo> losersRanking = new ArrayList<>();
    }
}

