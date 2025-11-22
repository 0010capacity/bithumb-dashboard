import { useState, useEffect } from "react";
import { Box, Typography, Alert, Fab, Badge, Zoom } from "@mui/material";
import { useNavigate } from "react-router-dom";
import AddIcon from "@mui/icons-material/Add";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import useMarketStore from "../store/marketStore";
import useApiKeyStore from "../store/apiKeyStore";
import usePortfolioStore from "../store/portfolioStore";
import MarketList from "../components/market/MarketList";
import PriceCard from "../components/market/PriceCard";
import OrderBook from "../components/market/OrderBook";
import TradeHistory from "../components/market/TradeHistory";
import QuickOrderPanel from "../components/trading/QuickOrderPanel";
import { getAccounts } from "../services/privateApi";
import { getTicker } from "../services/publicApi";

function Trading() {
  const navigate = useNavigate();
  const { hasKeys } = useApiKeyStore();
  const { selectedMarket, markets, tickers } = useMarketStore();
  const { accounts, setAccounts, calculateTotalValue, setLoading, setError } =
    usePortfolioStore();

  const [orderDrawerOpen, setOrderDrawerOpen] = useState(false);
  const [quickOrderType, setQuickOrderType] = useState("buy"); // 'buy' or 'sell'

  // 선택된 마켓 정보
  const currentMarket = markets.find((m) => m.market === selectedMarket);
  const currentTicker = tickers[selectedMarket];

  // 계좌 정보 로드
  useEffect(() => {
    if (!hasKeys() || accounts.length > 0) {
      return;
    }

    const loadAccounts = async () => {
      try {
        setLoading(true);
        const accountsData = await getAccounts();
        setAccounts(accountsData);

        // 보유 중인 코인의 현재가 조회
        const holdingCurrencies = accountsData
          .filter((acc) => {
            const balance = parseFloat(acc.balance) || 0;
            const locked = parseFloat(acc.locked) || 0;
            return balance + locked > 0 && acc.currency !== "KRW";
          })
          .map((acc) => `KRW-${acc.currency}`);

        if (holdingCurrencies.length > 0) {
          const tickersData = await getTicker(holdingCurrencies);

          // 티커 데이터를 객체로 변환
          const tickersMap = {};
          tickersData.forEach((ticker) => {
            tickersMap[ticker.market] = ticker;
          });

          calculateTotalValue(tickersMap);
        } else {
          calculateTotalValue({});
        }
      } catch (err) {
        console.error("계좌 정보 로드 실패:", err);
        setError(err.message || "계좌 정보를 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    loadAccounts();
  }, [
    hasKeys(),
    accounts.length,
    setAccounts,
    calculateTotalValue,
    setLoading,
    setError,
  ]);

  const handleQuickOrder = (type) => {
    setQuickOrderType(type);
    setOrderDrawerOpen(true);
  };

  const handleCloseOrderDrawer = () => {
    setOrderDrawerOpen(false);
  };

  return (
    <Box sx={{ pb: 10 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          거래
        </Typography>

        {/* 빠른 주문 버튼 (상단) */}
        {selectedMarket && hasKeys() && (
          <Box sx={{ display: "flex", gap: 1 }}>
            <Fab
              variant="extended"
              size="medium"
              onClick={() => handleQuickOrder("buy")}
              sx={{
                bgcolor: "success.main",
                color: "white",
                "&:hover": {
                  bgcolor: "success.dark",
                },
                textTransform: "none",
                fontWeight: 600,
                px: 3,
              }}
            >
              <TrendingUpIcon sx={{ mr: 1 }} />
              매수
            </Fab>
            <Fab
              variant="extended"
              size="medium"
              onClick={() => handleQuickOrder("sell")}
              sx={{
                bgcolor: "error.main",
                color: "white",
                "&:hover": {
                  bgcolor: "error.dark",
                },
                textTransform: "none",
                fontWeight: 600,
                px: 3,
              }}
            >
              <TrendingDownIcon sx={{ mr: 1 }} />
              매도
            </Fab>
          </Box>
        )}
      </Box>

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

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "400px 1fr",
            lg: "450px 1fr",
          },
          gap: 3,
        }}
      >
        {/* 왼쪽: 마켓 리스트 */}
        <Box>
          <MarketList />
        </Box>

        {/* 오른쪽: 가격 정보, 호가창, 체결 내역 */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "1fr 1fr",
            },
            gap: 3,
          }}
        >
          {/* 상단: 가격 카드 */}
          <Box sx={{ gridColumn: { xs: "1", lg: "1 / -1" } }}>
            {selectedMarket ? (
              <PriceCard ticker={currentTicker} market={currentMarket} />
            ) : (
              <Box
                sx={{
                  p: 8,
                  textAlign: "center",
                  border: "2px dashed",
                  borderColor: "divider",
                  borderRadius: 3,
                  bgcolor: "background.paper",
                }}
              >
                <Typography variant="h6" color="text.tertiary" gutterBottom>
                  거래할 코인을 선택해주세요
                </Typography>
                <Typography variant="body2" color="text.tertiary">
                  왼쪽 목록에서 코인을 클릭하면 상세 정보와 주문이 가능합니다
                </Typography>
              </Box>
            )}
          </Box>

          {/* 호가창 */}
          <Box>
            <OrderBook market={selectedMarket} />
          </Box>

          {/* 체결 내역 */}
          <Box>
            <TradeHistory market={selectedMarket} limit={30} />
          </Box>
        </Box>
      </Box>

      {/* 플로팅 주문 버튼 (하단 우측) */}
      {selectedMarket && hasKeys() && (
        <Zoom in={true}>
          <Fab
            color="primary"
            aria-label="quick-order"
            onClick={() => handleQuickOrder("buy")}
            sx={{
              position: "fixed",
              bottom: 32,
              right: 32,
              width: 64,
              height: 64,
              zIndex: 1000,
              boxShadow: 4,
            }}
          >
            <AddIcon sx={{ fontSize: 32 }} />
          </Fab>
        </Zoom>
      )}

      {/* 주문 패널 (Drawer) */}
      <QuickOrderPanel
        open={orderDrawerOpen}
        onClose={handleCloseOrderDrawer}
        market={selectedMarket}
        initialOrderType={quickOrderType}
      />
    </Box>
  );
}

export default Trading;
