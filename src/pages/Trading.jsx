import { useState, useEffect } from "react";
import { Box, Grid, Typography, Alert, Card } from "@mui/material";
import { useNavigate } from "react-router-dom";
import useMarketStore from "../store/marketStore";
import useApiKeyStore from "../store/apiKeyStore";
import MarketList from "../components/market/MarketList";
import PriceCard from "../components/market/PriceCard";
import OrderBook from "../components/market/OrderBook";
import TradeHistory from "../components/market/TradeHistory";

function Trading() {
  const navigate = useNavigate();
  const { hasKeys } = useApiKeyStore();
  const { selectedMarket, markets, tickers } = useMarketStore();

  // 선택된 마켓 정보
  const currentMarket = markets.find((m) => m.market === selectedMarket);
  const currentTicker = tickers[selectedMarket];

  useEffect(() => {
    // API 키가 없으면 경고 표시
    if (!hasKeys()) {
      console.warn("API 키가 설정되지 않았습니다.");
    }
  }, [hasKeys]);

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
        거래
      </Typography>

      {!hasKeys() && (
        <Alert
          severity="info"
          sx={{ mb: 3 }}
          action={
            <Box
              component="span"
              sx={{
                cursor: "pointer",
                textDecoration: "underline",
                fontWeight: 600,
              }}
              onClick={() => navigate("/settings")}
            >
              설정하기
            </Box>
          }
        >
          실제 거래를 하려면 API 키를 설정해야 합니다.
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* 왼쪽: 마켓 리스트 */}
        <Grid item xs={12} md={4}>
          <MarketList />
        </Grid>

        {/* 중앙: 가격 정보 및 호가창 */}
        <Grid item xs={12} md={4}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              {selectedMarket ? (
                <PriceCard ticker={currentTicker} market={currentMarket} />
              ) : (
                <Card sx={{ p: 3 }}>
                  <Typography
                    variant="body2"
                    color="text.tertiary"
                    align="center"
                  >
                    왼쪽에서 거래할 코인을 선택해주세요
                  </Typography>
                </Card>
              )}
            </Grid>
            <Grid item xs={12}>
              <OrderBook market={selectedMarket} />
            </Grid>
          </Grid>
        </Grid>

        {/* 오른쪽: 체결 내역 및 거래 패널 */}
        <Grid item xs={12} md={4}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TradeHistory market={selectedMarket} limit={30} />
            </Grid>
            <Grid item xs={12}>
              <Card sx={{ p: 3, minHeight: 200 }}>
                <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
                  주문하기
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: 150,
                  }}
                >
                  <Typography variant="body2" color="text.tertiary">
                    거래 기능을 개발 중입니다...
                  </Typography>
                </Box>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Trading;
