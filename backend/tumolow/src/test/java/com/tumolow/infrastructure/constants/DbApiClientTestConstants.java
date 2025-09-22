package com.tumolow.infrastructure.constants;

import com.tumolow.dto.external.DbRestMultiPriceResponse.MultiPriceItem;
import java.util.List;

public class DbApiClientTestConstants {
    public static final List<String> TEST_SYMBOLS = List.of(
            "005930", "003780", "000660"
    );

    public static final List<MultiPriceItem> TEST_DB_MULTIPRICE_RESPONSE = List.of(
            createMultiPriceItem("005930", 54500L, 55000L, 54000L, 54200L, 54000L, 500L, 0.92),
            createMultiPriceItem("000660", 120000L, 122000L, 119000L, 120500L, 119500L, 1500L, 1.26),
            createMultiPriceItem("035420", 85000L, 86000L, 84000L, 84500L, 84500L, 500L, 0.59),
            createMultiPriceItem("207940", 32000L, 33000L, 31500L, 32200L, 31800L, 200L, 0.63),
            createMultiPriceItem("005380", 45000L, 46000L, 44500L, 45200L, 44800L, 200L, 0.45)
    );

    private static MultiPriceItem createMultiPriceItem(String stockCode, Long price, Long high, Long low, Long open,
                                                       Long standard, Long change, Double changeRate) {
        try {
            var constructor = MultiPriceItem.class.getDeclaredConstructor();
            constructor.setAccessible(true);
            var item = constructor.newInstance();

            var stockCodeField = MultiPriceItem.class.getDeclaredField("stockCode");
            stockCodeField.setAccessible(true);
            stockCodeField.set(item, stockCode);

            var priceField = MultiPriceItem.class.getDeclaredField("price");
            priceField.setAccessible(true);
            priceField.set(item, price);

            var highField = MultiPriceItem.class.getDeclaredField("high");
            highField.setAccessible(true);
            highField.set(item, high);

            var lowField = MultiPriceItem.class.getDeclaredField("low");
            lowField.setAccessible(true);
            lowField.set(item, low);

            var openField = MultiPriceItem.class.getDeclaredField("open");
            openField.setAccessible(true);
            openField.set(item, open);

            var standardField = MultiPriceItem.class.getDeclaredField("standard");
            standardField.setAccessible(true);
            standardField.set(item, standard);

            var changeField = MultiPriceItem.class.getDeclaredField("change");
            changeField.setAccessible(true);
            changeField.set(item, change);

            var changeRateField = MultiPriceItem.class.getDeclaredField("changeRate");
            changeRateField.setAccessible(true);
            changeRateField.set(item, changeRate);

            return item;
        } catch (Exception e) {
            throw new RuntimeException("Failed to create MultiPriceItem", e);
        }
    }

    public static final String TEST_DB_QUOTE_DATA = """
            {
                "body": {
                		"ShrnIscd": "005930",
                		"BsopHour": "100647",
                		"HourClscode": "0",
                		"Askp1": "54500",
                		"Askp1Clr": "",
                		"Askp2": "54600",
                		"Askp2Clr": "+",
                		"Askp3": "54700",
                		"Askp3Clr": "+",
                		"Askp4": "54800",
                		"Askp4Clr": "+",
                		"Askp5": "54900",
                		"Askp5Clr": "+",
                		"Askp6": "55000",
                		"Askp6Clr": "+",
                		"Askp7": "55100",
                		"Askp7Clr": "+",
                		"Askp8": "55200",
                		"Askp8Clr": "+",
                		"Askp9": "55300",
                		"Askp9Clr": "+",
                		"Askp10": "55400",
                		"Askp10Clr": "+",
                		"Bidp1": "54400",
                		"Bidp1Clr": "-",
                		"Bidp2": "54300",
                		"Bidp2Clr": "-",
                		"Bidp3": "54200",
                		"Bidp3Clr": "-",
                		"Bidp4": "54100",
                		"Bidp4Clr": "-",
                		"Bidp5": "54000",
                		"Bidp5Clr": "-",
                		"Bidp6": "53900",
                		"Bidp6Clr": "-",
                		"Bidp7": "53800",
                		"Bidp7Clr": "-",
                		"Bidp8": "53700",
                		"Bidp8Clr": "-",
                		"Bidp9": "53600",
                		"Bidp9Clr": "-",
                		"Bidp10": "53500",
                		"Bidp10Clr": "-",
                		"AskpRsqn1": "154160",
                		"AskpRsqn2": "113021",
                		"AskpRsqn3": "95821",
                		"AskpRsqn4": "93312",
                		"AskpRsqn5": "97575",
                		"AskpRsqn6": "98454",
                		"AskpRsqn7": "30218",
                		"AskpRsqn8": "35020",
                		"AskpRsqn9": "43949",
                		"AskpRsqn10": "48100",
                		"BidpRsqn1": "126822",
                		"BidpRsqn2": "171696",
                		"BidpRsqn3": "217699",
                		"BidpRsqn4": "176394",
                		"BidpRsqn5": "278707",
                		"BidpRsqn6": "367892",
                		"BidpRsqn7": "240543",
                		"BidpRsqn8": "212033",
                		"BidpRsqn9": "157221",
                		"BidpRsqn10": "244298",
                		"AskpRsqnicdc1": "0",
                		"AskpRsqnicdc1clr": "",
                		"AskpRsqnicdc2": "0",
                		"AskpRsqnicdc2clr": "",
                		"AskpRsqnicdc3": "0",
                		"AskpRsqnicdc3clr": "",
                		"AskpRsqnicdc4": "0",
                		"AskpRsqnicdc4clr": "",
                		"AskpRsqnicdc5": "0",
                		"AskpRsqnicdc5clr": "",
                		"AskpRsqnicdc6": "0",
                		"AskpRsqnicdc6clr": "",
                		"AskpRsqnicdc7": "0",
                		"AskpRsqnicdc7clr": "",
                		"AskpRsqnicdc8": "0",
                		"AskpRsqnicdc8clr": "",
                		"AskpRsqnicdc9": "0",
                		"AskpRsqnicdc9clr": "",
                		"AskpRsqnicdc10": "0",
                		"AskpRsqnicdc10clr": "",
                		"BidpRsqnicdc1": "0",
                		"BidpRsqnicdc1clr": "",
                		"BidpRsqnicdc2": "0",
                		"BidpRsqnicdc2clr": "",
                		"BidpRsqnicdc3": "0",
                		"BidpRsqnicdc3clr": "",
                		"BidpRsqnicdc4": "0",
                		"BidpRsqnicdc4clr": "",
                		"BidpRsqnicdc5": "0",
                		"BidpRsqnicdc5clr": "",
                		"BidpRsqnicdc6": "0",
                		"BidpRsqnicdc6clr": "",
                		"BidpRsqnicdc7": "100",
                		"BidpRsqnicdc7clr": "+",
                		"BidpRsqnicdc8": "0",
                		"BidpRsqnicdc8clr": "",
                		"BidpRsqnicdc9": "0",
                		"BidpRsqnicdc9clr": "",
                		"BidpRsqnicdc10": "0",
                		"BidpRsqnicdc10clr": "",
                		"TotalAskprsqn": "809630",
                		"TotalBidprsqn": "2193305",
                		"TotalAskprsqnicdc": "0",
                		"TotalAskprsqnicdcclr": "",
                		"TotalBidprsqnicdc": "100",
                		"TotalBidprsqnicdcclr": "+",
                		"OvtmTotalaskprsqn": "106331",
                		"OvtmTotalbidprsqn": "0",
                		"AntcCnpr": "0",
                		"AntcCnprclr": "",
                		"AntcCnqn": "0",
                		"AcmlVol": "6663379",
                		"CompClscode": "0",
                		"CnccAsprclscode": "",
                		"LpAskprsqn1": "0",
                		"LpAskprsqn2": "0",
                		"LpAskprsqn3": "0",
                		"LpAskprsqn4": "0",
                		"LpAskprsqn5": "0",
                		"LpAskprsqn6": "0",
                		"LpAskprsqn7": "0",
                		"LpAskprsqn8": "0",
                		"LpAskprsqn9": "0",
                		"LpAskprsqn10": "0",
                		"LpBidprsqn1": "0",
                		"LpBidprsqn2": "0",
                		"LpBidprsqn3": "0",
                		"LpBidprsqn4": "0",
                		"LpBidprsqn5": "0",
                		"LpBidprsqn6": "0",
                		"LpBidprsqn7": "0",
                		"LpBidprsqn8": "0",
                		"LpBidprsqn9": "0",
                		"LpBidprsqn10": "0",
                		"LpAskprsqnicdc1": "0",
                		"LpAskprsqnicdc1clr": "",
                		"LpAskprsqnicdc2": "0",
                		"LpAskprsqnicdc2clr": "",
                		"LpAskprsqnicdc3": "0",
                		"LpAskprsqnicdc3clr": "",
                		"LpAskprsqnicdc4": "0",
                		"LpAskprsqnicdc4clr": "",
                		"LpAskprsqnicdc5": "0",
                		"LpAskprsqnicdc5clr": "",
                		"LpAskprsqnicdc6": "0",
                		"LpAskprsqnicdc6clr": "",
                		"LpAskprsqnicdc7": "0",
                		"LpAskprsqnicdc7clr": "",
                		"LpAskprsqnicdc8": "0",
                		"LpAskprsqnicdc8clr": "",
                		"LpAskprsqnicdc9": "0",
                		"LpAskprsqnicdc9clr": "",
                		"LpAskprsqnicdc10": "0",
                		"LpAskprsqnicdc10clr": "",
                		"LpBidprsqnicdc1": "0",
                		"LpBidprsqnicdc1clr": "",
                		"LpBidprsqnicdc2": "0",
                		"LpBidprsqnicdc2clr": "",
                		"LpBidprsqnicdc3": "0",
                		"LpBidprsqnicdc3clr": "",
                		"LpBidprsqnicdc4": "0",
                		"LpBidprsqnicdc4clr": "",
                		"LpBidprsqnicdc5": "0",
                		"LpBidprsqnicdc5clr": "",
                		"LpBidprsqnicdc6": "0",
                		"LpBidprsqnicdc6clr": "",
                		"LpBidprsqnicdc7": "0",
                		"LpBidprsqnicdc7clr": "",
                		"LpBidprsqnicdc8": "0",
                		"LpBidprsqnicdc8clr": "",
                		"LpBidprsqnicdc9": "0",
                		"LpBidprsqnicdc9clr": "",
                		"LpBidprsqnicdc10": "0",
                		"LpBidprsqnicdc10clr": "",
                		"LpTotalaskprsqn": "0",
                		"LpTotalbidprsqn": "0",
                		"LpTotalaskprsqnicdc": "0",
                		"LpTotalaskprsqnicdcclr": "",
                		"LpTotalbidprsqnicdc": "0",
                		"LpTotalbidprsqnicdcclr": "",
                		"NewMkopclscode": "20",
                		"AntcIssyn": "N",
                		"OvtmTotalaskpicdc": "0",
                		"OvtmTotalaskpicdcclr": "",
                		"OvtmTotalbidpicdc": "0",
                		"OvtmTotalbidpicdcclr": "",
                		"TotalRsqnGap": "1383675",
                		"TotalRsqnGapcclr": "+",
                		"MidPrc": "54450",
                		"MidpTotalAskpRsqn": "0",
                		"MidpTotalAskpRsqncclr": "",
                		"MidpTotalBidpRsqn": "0",
                		"MidpTotalBidpRsqncclr": "",
                		"MidpTotalAskpRsqnIcdc": "0",
                		"MidpTotalAskpRsqnIcdccclr": "",
                		"MidpTotalBidpRsqnIcdc": "0",
                		"MidpTotalBidpRsqnIcdccclr": ""
                	}
            }
            """;

    public static final String TEST_DB_EXEC_DATA = """
            {
                "body": {
                 		"ShrnIscd": "U-005930",
                 		"BsopDate": "20250827",
                 		"StckCntghour": "142230",
                 		"HourClscode": "0",
                 		"AntcNmixclscode": "1",
                 		"StckPrpr": "143300",
                 		"StckPrprclr": "+",
                 		"PrdyVrsssign": "1",
                 		"PrdyVrss": "33000",
                 		"PrdyVrssclr": "+",
                 		"PrdyCtrt": "29.92",
                 		"PrdyCtrtclr": "+",
                 		"StckOprc": "140000",
                 		"StckOprcclr": "+",
                 		"StckHgpr": "143300",
                 		"StckHgprclr": "+",
                 		"StckLwpr": "77300",
                 		"StckLwprclr": "-",
                 		"StckSdpr": "110300",
                 		"StckMxpr": "143300",
                 		"StckMxprclr": "+",
                 		"StckLlam": "77300",
                 		"StckLlamclr": "-",
                 		"CntgClscode": "1",
                 		"CntgVol": "100",
                 		"CntgVolclr": "-",
                 		"AcmlVol": "405039",
                 		"AcmlTrpbmn": "39198911700",
                 		"Askp1": "140200",
                 		"Askp1Clr": "+",
                 		"Bidp1": "143300",
                 		"Bidp1Clr": "+",
                 		"AskpRsqn1": "100",
                 		"BidpRsqn1": "54911789",
                 		"TotalAskprsqn": "100",
                 		"TotalBidprsqn": "54911913",
                 		"TrhtYn": "N",
                 		"MangIssuyn": "N",
                 		"PrstClscode": "0",
                 		"WarnYn": "N",
                 		"NewMkopclscode": "20",
                 		"RgbfCntgclscode": "1",
                 		"Rltv": "101.73",
                 		"RltvClr": "+",
                 		"SelnCntgcsnu": "35090",
                 		"ShnuCntgcsnu": "5035",
                 		"WghnAvrgprpr": "96778",
                 		"SelnCntgsmtn": "200785",
                 		"ShnuCntgsmtn": "204254",
                 		"CntgPrgs": "0040430000",
                 		"RgbfAntcsdpr": "0",
                 		"RgbfAntcsdprclr": "",
                 		"RgbfAntcvrsssign": "",
                 		"RgbfAntcvrss": "0",
                 		"RgbfAntcvrssclr": "",
                 		"RgbfAntcctrt": "0.00",
                 		"RgbfAntcctrtclr": "",
                 		"PrprCntgclscode": "1",
                 		"PrprSelncntgsmtn": "250010",
                 		"PrprShnucntgsmtn": "155029",
                 		"PrprCttr": "62.01",
                 		"PrprCttrclr": "-",
                 		"ExmrClsCode": "1"
                 	}
            }
            """;
}