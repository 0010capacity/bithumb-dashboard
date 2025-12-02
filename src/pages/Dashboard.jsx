import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  Skeleton,
  Stack,
  Chip,
  Button,
  LinearProgress,
  IconButton,
  Tooltip,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import CurrencyExchangeIcon from "@mui/icons-material/CurrencyExchange";
import StarIcon from "@mui/icons-material/Star";
import RefreshIcon from "@mui/icons-material/Refresh";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import useMarketStore from "../store/marketStore";
import useApiKeyStore from "../store/apiKeyStore";
import usePortfolioStore from "../store/portfolioStore";
import { getAccounts } from "../services/privateApi";
import { getTicker } from "../services/publicApi";
import {
  formatKRW,
  formatPrice,
  formatChangeRate,
  formatCompactNumber,
  getChangeColor,
} from "../utils/apiHelpers";

function Dashboard() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { hasKeys } = useApiKeyStore();
  const { markets, tickers, favorites } = useMarketStore();
  const {
    totalAssetValue,
    totalProfit,
    profitRate,
    setAccounts,
    calculateTotalValue,
  } = usePortfolioStore();

  // 포트폴리오 데이터 로드
  const loadPortfolioData = async () => {
    if (!hasKeys()) return;

    try {
      const accountsData = await getAccounts();
      setAccounts(accountsData);

      const holdingCurrencies = accountsData
        .filter((acc) => {
          const balance = parseFloat(acc.balance) || 0;
          const locked = parseFloat(acc.locked) || 0;
          return balance + locked > 0 && acc.currency !== "KRW";
        })
        .map((acc) => `KRW-${acc.currency}`);

      if (holdingCurrencies.length > 0) {
        const tickersData = await getTicker(holdingCurrencies);
        const tickersMap = {};
        tickersData.forEach((ticker) => {
          tickersMap[ticker.market] = ticker;
        });
        calculateTotalValue(tickersMap);
      } else {
        calculateTotalValue({});
      }
    } catch (err) {
      console.error("포트폴리오 데이터 로드 실패:", err);
    }
  };

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      await loadPortfolioData();
      setLoading(false);
    };
    init();
  }, [hasKeys()]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPortfolioData();
    setRefreshing(false);
  };

  // 시장 통계 계산
  const marketStats = {
    totalMarkets: markets.length,
    risingCount: Object.values(tickers).filter((t) => t.change === "RISE")
      .length,
    fallingCount: Object.values(tickers).filter((t) => t.change === "FALL")
      .length,
    evenCount: Object.values(tickers).filter((t) => t.change === "EVEN").length,
  };

  // 상위 상승/하락 종목
  const sortedByChange = Object.values(tickers)
    .filter((t) => t.market.startsWith("KRW-"))
    .sort(
      (a, b) => Math.abs(b.signed_change_rate) - Math.abs(a.signed_change_rate),
    );

  const topGainers = sortedByChange
    .filter((t) => t.change === "RISE")
    .slice(0, 5);
  const topLosers = sortedByChange
    .filter((t) => t.change === "FALL")
    .slice(0, 5);

  // 즐겨찾기 코인
  const favoriteCoins = markets
    .filter((m) => favorites.includes(m.market))
    .slice(0, 6);

  return (
    <Box sx={{ pb: { xs: 3, md: 4 } }}>
      {/* 헤더 */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: { xs: 3, md: 4 },
        }}
      >
        <Box>
          <Typography
            variant={{ xs: "h5", md: "h4" }}
            fontWeight={800}
            gutterBottom
          >
            대시보드
          </Typography>
          <Typography
            variant="body2"
            color="text.tertiary"
            sx={{ display: { xs: "none", sm: "block" } }}
          >
            실시간 시장 정보와 포트폴리오 요약
          </Typography>
        </Box>
        {hasKeys() && (
          <Tooltip title="포트폴리오 새로고침">
            <IconButton
              onClick={handleRefresh}
              disabled={refreshing}
              sx={{
                bgcolor: "background.paper",
                "&:hover": { bgcolor: "action.hover" },
              }}
            >
              <RefreshIcon
                sx={{
                  animation: refreshing ? "spin 1s linear infinite" : "none",
                  "@keyframes spin": {
                    "0%": { transform: "rotate(0deg)" },
                    "100%": { transform: "rotate(360deg)" },
                  },
                }}
              />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* 메인 통계 그리드 */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(4, 1fr)",
          },
          gap: { xs: 2, md: 3 },
          mb: { xs: 3, md: 4 },
        }}
      >
        {/* 총 자산 카드 */}
        <Card
          sx={{
            p: { xs: 2, md: 3 },
            background: hasKeys()
              ? "linear-gradient(135deg, rgba(33, 150, 243, 0.1) 0%, rgba(33, 150, 243, 0.05) 100%)"
              : "background.paper",
            border: "1px solid",
            borderColor: hasKeys() ? "primary.main" : "divider",
            position: "relative",
            overflow: "hidden",
            cursor: hasKeys() ? "pointer" : "default",
            transition: "all 0.3s ease",
            "&:hover": hasKeys()
              ? {
                  transform: "translateY(-4px)",
                  boxShadow: 4,
                }
              : {},
          }}
          onClick={() => hasKeys() && navigate("/portfolio")}
        >
          <Box
            sx={{
              position: "absolute",
              top: -20,
              right: -20,
              width: 100,
              height: 100,
              borderRadius: "50%",
              bgcolor: "primary.main",
              opacity: 0.1,
            }}
          />
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <AccountBalanceWalletIcon
              sx={{ fontSize: 28, color: "primary.main", mr: 1.5 }}
            />
            <Typography variant="body2" color="text.tertiary" fontWeight={600}>
              총 자산
            </Typography>
          </Box>
          {loading ? (
            <Skeleton variant="text" width="70%" height={48} />
          ) : (
            <Typography
              variant={{ xs: "h5", md: "h4" }}
              fontWeight={800}
              gutterBottom
            >
              {hasKeys() ? formatKRW(totalAssetValue) : "₩0"}
            </Typography>
          )}
          {hasKeys() && !loading && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {totalProfit >= 0 ? (
                <TrendingUpIcon sx={{ fontSize: 18, color: "success.main" }} />
              ) : (
                <TrendingDownIcon sx={{ fontSize: 18, color: "error.main" }} />
              )}
              <Typography
                variant="body2"
                fontWeight={700}
                sx={{
                  color: totalProfit >= 0 ? "success.main" : "error.main",
                }}
              >
                {totalProfit >= 0 ? "+" : ""}
                {formatChangeRate(profitRate / 100)}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: totalProfit >= 0 ? "success.main" : "error.main",
                }}
              >
                {totalProfit >= 0 ? "+" : ""}
                {formatKRW(totalProfit)}
              </Typography>
            </Box>
          )}
          {!hasKeys() && (
            <Typography variant="caption" color="text.tertiary">
              API 키 설정 필요
            </Typography>
          )}
        </Card>

        {/* 상장 코인 카드 */}
        <Card
          sx={{
            p: { xs: 2, md: 3 },
            background:
              "linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(76, 175, 80, 0.05) 100%)",
            border: "1px solid",
            borderColor: "success.main",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -20,
              right: -20,
              width: 100,
              height: 100,
              borderRadius: "50%",
              bgcolor: "success.main",
              opacity: 0.1,
            }}
          />
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <ShowChartIcon
              sx={{ fontSize: 28, color: "success.main", mr: 1.5 }}
            />
            <Typography variant="body2" color="text.tertiary" fontWeight={600}>
              상장 코인
            </Typography>
          </Box>
          {loading ? (
            <Skeleton variant="text" width="50%" height={48} />
          ) : (
            <Typography
              variant={{ xs: "h5", md: "h4" }}
              fontWeight={800}
              gutterBottom
            >
              {marketStats.totalMarkets}
            </Typography>
          )}
          <Typography variant="caption" color="text.tertiary">
            KRW 마켓
          </Typography>
        </Card>

        {/* 상승 종목 카드 */}
        <Card
          sx={{
            p: { xs: 2, md: 3 },
            background:
              "linear-gradient(135deg, rgba(76, 175, 80, 0.15) 0%, rgba(76, 175, 80, 0.05) 100%)",
            border: "1px solid",
            borderColor: "divider",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <TrendingUpIcon
              sx={{ fontSize: 28, color: "success.main", mr: 1.5 }}
            />
            <Typography variant="body2" color="text.tertiary" fontWeight={600}>
              상승 종목
            </Typography>
          </Box>
          {loading ? (
            <Skeleton variant="text" width="50%" height={48} />
          ) : (
            <Typography
              variant="h4"
              fontWeight={800}
              color="success.main"
              gutterBottom
            >
              {marketStats.risingCount}
            </Typography>
          )}
          <Typography variant="caption" color="text.tertiary">
            하락 {marketStats.fallingCount}개 • 보합 {marketStats.evenCount}개
          </Typography>
        </Card>

        {/* 하락 종목 카드 */}
        <Card
          sx={{
            p: { xs: 2, md: 3 },
            background:
              "linear-gradient(135deg, rgba(244, 67, 54, 0.15) 0%, rgba(244, 67, 54, 0.05) 100%)",
            border: "1px solid",
            borderColor: "divider",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <TrendingDownIcon
              sx={{ fontSize: 28, color: "error.main", mr: 1.5 }}
            />
            <Typography variant="body2" color="text.tertiary" fontWeight={600}>
              하락 종목
            </Typography>
          </Box>
          {loading ? (
            <Skeleton variant="text" width="50%" height={48} />
          ) : (
            <Typography
              variant="h4"
              fontWeight={800}
              color="error.main"
              gutterBottom
            >
              {marketStats.fallingCount}
            </Typography>
          )}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 1 }}>
            <LinearProgress
              variant="determinate"
              value={
                marketStats.totalMarkets > 0
                  ? (marketStats.risingCount / marketStats.totalMarkets) * 100
                  : 0
              }
              sx={{
                flex: 1,
                height: 6,
                borderRadius: 3,
                bgcolor: "error.dark",
                "& .MuiLinearProgress-bar": {
                  bgcolor: "success.main",
                },
              }}
            />
          </Box>
        </Card>
      </Box>

      {/* API 키 설정 안내 */}
      {!hasKeys() && (
        <Card
          sx={{
            p: { xs: 2, md: 3 },
            mb: { xs: 3, md: 4 },
            background:
              "linear-gradient(135deg, rgba(33, 150, 243, 0.15) 0%, rgba(33, 150, 243, 0.05) 100%)",
            border: "2px solid",
            borderColor: "primary.main",
            cursor: "pointer",
            transition: "all 0.3s ease",
            "&:hover": {
              transform: "translateY(-4px)",
              boxShadow: 4,
              borderColor: "primary.light",
            },
          }}
          onClick={() => navigate("/settings")}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: "flex", alignItems: "center", mb: 1.5 }}>
                <CurrencyExchangeIcon
                  sx={{ fontSize: 32, color: "primary.main", mr: 2 }}
                />
                <Typography variant="h6" fontWeight={700}>
                  거래를 시작하려면 API 키를 설정하세요
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                설정 페이지에서 빗썸 API 키를 입력하면 포트폴리오 조회 및 거래가
                가능합니다.
              </Typography>
              <Button
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                sx={{ mt: 2, fontWeight: 600 }}
                onClick={(e) => {
                  e.stopPropagation();
                  navigate("/settings");
                }}
              >
                설정하러 가기
              </Button>
            </Box>
          </Box>
        </Card>
      )}

      {/* 즐겨찾기 코인 */}
      {favoriteCoins.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mb: 2,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <StarIcon sx={{ color: "warning.main", fontSize: 24 }} />
              <Typography variant="h6" fontWeight={700}>
                즐겨찾기
              </Typography>
            </Box>
            <Button
              size="small"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate("/trading")}
              sx={{ fontWeight: 600 }}
            >
              전체 보기
            </Button>
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                sm: "repeat(3, 1fr)",
                md: "repeat(6, 1fr)",
              },
              gap: { xs: 1.5, md: 2 },
            }}
          >
            {favoriteCoins.map((market) => {
              const ticker = tickers[market.market];
              if (!ticker) return null;

              const changeColor = getChangeColor(ticker.change);

              return (
                <Card
                  key={market.market}
                  sx={{
                    p: 2,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    border: "1px solid",
                    borderColor: "divider",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: 3,
                      borderColor: changeColor,
                    },
                  }}
                  onClick={() => navigate("/trading")}
                >
                  <Typography
                    variant="caption"
                    color="text.tertiary"
                    display="block"
                    gutterBottom
                    fontWeight={600}
                  >
                    {market.korean_name}
                  </Typography>
                  <Typography variant="h6" fontWeight={700} gutterBottom>
                    ₩{formatPrice(ticker.trade_price)}
                  </Typography>
                  <Chip
                    label={formatChangeRate(ticker.signed_change_rate)}
                    size="small"
                    sx={{
                      bgcolor: changeColor,
                      color: "white",
                      fontWeight: 700,
                      fontSize: "0.7rem",
                      height: 20,
                    }}
                  />
                </Card>
              );
            })}
          </Box>
        </Box>
      )}

      {/* 상위 상승/하락 종목 */}
      {/* 상위 거래 종목 */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: { xs: 2, md: 3 },
        }}
      >
        {/* 상위 상승 */}
        <Card>
          <Box
            sx={{
              p: 2.5,
              borderBottom: 1,
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <TrendingUpIcon sx={{ color: "success.main", fontSize: 24 }} />
              <Typography variant="h6" fontWeight={700}>
                상위 상승
              </Typography>
            </Box>
            <Chip
              label="TOP 5"
              size="small"
              sx={{
                bgcolor: "success.main",
                color: "white",
                fontWeight: 700,
                fontSize: "0.7rem",
              }}
            />
          </Box>
          <Stack
            spacing={0}
            divider={<Box sx={{ borderBottom: 1, borderColor: "divider" }} />}
          >
            {topGainers.map((ticker) => {
              const market = markets.find((m) => m.market === ticker.market);
              return (
                <Box
                  key={ticker.market}
                  sx={{
                    p: 2,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      bgcolor: "rgba(76, 175, 80, 0.08)",
                    },
                  }}
                  onClick={() => navigate("/trading")}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Box>
                      <Typography variant="body2" fontWeight={700}>
                        {market?.korean_name || ticker.market}
                      </Typography>
                      <Typography variant="caption" color="text.tertiary">
                        {ticker.market}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: "right" }}>
                      <Typography variant="body2" fontWeight={700}>
                        ₩{formatPrice(ticker.trade_price)}
                      </Typography>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        sx={{ color: "success.main" }}
                      >
                        {formatChangeRate(ticker.signed_change_rate)}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Stack>
        </Card>

        {/* 상위 하락 */}
        <Card>
          <Box
            sx={{
              p: 2.5,
              borderBottom: 1,
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <TrendingDownIcon sx={{ color: "error.main", fontSize: 24 }} />
              <Typography variant="h6" fontWeight={700}>
                상위 하락
              </Typography>
            </Box>
            <Chip
              label="TOP 5"
              size="small"
              sx={{
                bgcolor: "error.main",
                color: "white",
                fontWeight: 700,
                fontSize: "0.7rem",
              }}
            />
          </Box>
          <Stack
            spacing={0}
            divider={<Box sx={{ borderBottom: 1, borderColor: "divider" }} />}
          >
            {topLosers.map((ticker) => {
              const market = markets.find((m) => m.market === ticker.market);
              return (
                <Box
                  key={ticker.market}
                  sx={{
                    p: 2,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      bgcolor: "rgba(244, 67, 54, 0.08)",
                    },
                  }}
                  onClick={() => navigate("/trading")}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Box>
                      <Typography variant="body2" fontWeight={700}>
                        {market?.korean_name || ticker.market}
                      </Typography>
                      <Typography variant="caption" color="text.tertiary">
                        {ticker.market}
                      </Typography>
                    </Box>
                    <Box sx={{ textAlign: "right" }}>
                      <Typography variant="body2" fontWeight={700}>
                        ₩{formatPrice(ticker.trade_price)}
                      </Typography>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        sx={{ color: "error.main" }}
                      >
                        {formatChangeRate(ticker.signed_change_rate)}
                      </Typography>
                    </Box>
                  </Box>
                </Box>
              );
            })}
          </Stack>
        </Card>
      </Box>
    </Box>
  );
}

export default Dashboard;
