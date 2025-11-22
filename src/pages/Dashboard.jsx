import { useEffect, useState } from "react";
import { Box, Grid, Typography, Paper, Card, Skeleton } from "@mui/material";
import { useNavigate } from "react-router-dom";
import useMarketStore from "../store/marketStore";
import useApiKeyStore from "../store/apiKeyStore";
import MarketList from "../components/market/MarketList";
import OrderList from "../components/trading/OrderList";
import { formatKRW, formatChangeRate } from "../utils/apiHelpers";

function Dashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const { hasKeys } = useApiKeyStore();
  const { markets, tickers } = useMarketStore();

  useEffect(() => {
    // 초기화 작업
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // 시장 통계 계산
  const marketStats = {
    totalMarkets: markets.length,
    risingCount: Object.values(tickers).filter((t) => t.change === "RISE")
      .length,
    fallingCount: Object.values(tickers).filter((t) => t.change === "FALL")
      .length,
    evenCount: Object.values(tickers).filter((t) => t.change === "EVEN").length,
  };

  const StatCard = ({
    title,
    value,
    subtitle,
    color = "text.primary",
    loading = false,
  }) => (
    <Paper
      sx={{
        p: 3,
        display: "flex",
        flexDirection: "column",
        height: 140,
      }}
    >
      <Typography variant="body2" color="text.secondary" gutterBottom>
        {title}
      </Typography>
      {loading ? (
        <Skeleton variant="text" width="60%" height={48} />
      ) : (
        <Typography variant="h4" sx={{ mb: 1, fontWeight: 600, color }}>
          {value}
        </Typography>
      )}
      <Typography variant="body2" color="text.tertiary">
        {subtitle}
      </Typography>
    </Paper>
  );

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
        대시보드
      </Typography>

      <Grid container spacing={3}>
        {/* 통계 카드들 */}
        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="총 자산"
            value={hasKeys() ? formatKRW(0) : "₩0"}
            subtitle={
              hasKeys() ? "포트폴리오에서 확인" : "API 키를 설정해주세요"
            }
            loading={loading && hasKeys()}
          />
        </Grid>

        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="상장 코인"
            value={marketStats.totalMarkets}
            subtitle="KRW 마켓"
            loading={loading}
          />
        </Grid>

        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="상승 종목"
            value={marketStats.risingCount}
            subtitle={`하락 ${marketStats.fallingCount}개`}
            color="success.main"
            loading={loading}
          />
        </Grid>

        <Grid item xs={12} md={6} lg={3}>
          <StatCard
            title="보합 종목"
            value={marketStats.evenCount}
            subtitle="변동 없음"
            loading={loading}
          />
        </Grid>

        {/* API 키 안내 */}
        {!hasKeys() && (
          <Grid item xs={12}>
            <Card
              sx={{
                p: 3,
                bgcolor: "primary.dark",
                cursor: "pointer",
                "&:hover": {
                  bgcolor: "primary.main",
                },
              }}
              onClick={() => navigate("/settings")}
            >
              <Typography variant="h6" sx={{ mb: 1, fontWeight: 600 }}>
                거래를 시작하려면 API 키를 설정하세요
              </Typography>
              <Typography variant="body2" color="text.secondary">
                설정 페이지에서 빗썸 API 키를 입력하면 포트폴리오 조회 및 거래가
                가능합니다.
              </Typography>
            </Card>
          </Grid>
        )}

        {/* 최근 주문 내역 */}
        {hasKeys() && (
          <Grid item xs={12}>
            <OrderList limit={10} />
          </Grid>
        )}

        {/* 마켓 리스트 */}
        <Grid item xs={12}>
          <Box sx={{ mb: 2 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              시장 동향
            </Typography>
            <Typography variant="body2" color="text.tertiary">
              실시간 가격 정보 (5초마다 업데이트)
            </Typography>
          </Box>
          <MarketList />
        </Grid>
      </Grid>
    </Box>
  );
}

export default Dashboard;
