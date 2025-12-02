import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  Button,
  Chip,
  Stack,
  IconButton,
  Tooltip,
  LinearProgress,
  Divider,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import RefreshIcon from "@mui/icons-material/Refresh";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import PieChartIcon from "@mui/icons-material/PieChart";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import useApiKeyStore from "../store/apiKeyStore";
import usePortfolioStore from "../store/portfolioStore";
import useMarketStore from "../store/marketStore";
import { getAccounts } from "../services/privateApi";
import { getTicker } from "../services/publicApi";
import {
  formatKRW,
  formatPrice,
  formatVolume,
  formatChangeRate,
} from "../utils/apiHelpers";

function Portfolio() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const navigate = useNavigate();
  const { hasKeys } = useApiKeyStore();
  const {
    accounts,
    totalAssetValue,
    totalInvestment,
    totalProfit,
    profitRate,
    isLoading,
    error,
    setAccounts,
    setLoading,
    setError,
    calculateTotalValue,
    calculateAssetsByTickers,
    getKRWBalance,
  } = usePortfolioStore();
  const { tickers, setTickers } = useMarketStore();

  const [refreshing, setRefreshing] = useState(false);
  const [assets, setAssets] = useState([]);

  // 데이터 로드
  const loadPortfolioData = async () => {
    if (!hasKeys()) {
      setError("API 키가 설정되지 않았습니다.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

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
        setTickers(tickersData);

        const tickersMap = {};
        tickersData.forEach((ticker) => {
          tickersMap[ticker.market] = ticker;
        });

        calculateTotalValue(tickersMap);
        const assetsData = calculateAssetsByTickers(tickersMap);
        setAssets(assetsData);
      } else {
        calculateTotalValue({});
        setAssets([]);
      }
    } catch (err) {
      console.error("포트폴리오 데이터 로드 실패:", err);
      setError(err.message || "데이터를 불러오는데 실패했습니다.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortfolioData();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPortfolioData();
    setRefreshing(false);
  };

  const krwBalance = getKRWBalance();

  // 자산 비율 계산
  const assetRatios = assets.map((asset) => ({
    ...asset,
    ratio:
      totalAssetValue > 0 ? (asset.currentValue / totalAssetValue) * 100 : 0,
  }));

  if (!hasKeys()) {
    return (
      <Box>
        <Typography
          variant={{ xs: "h5", md: "h4" }}
          sx={{ mb: { xs: 2, md: 3 }, fontWeight: 800 }}
        >
          포트폴리오
        </Typography>
        <Card
          sx={{
            p: { xs: 3, md: 6 },
            textAlign: "center",
            background:
              "linear-gradient(135deg, rgba(33, 150, 243, 0.15) 0%, rgba(33, 150, 243, 0.05) 100%)",
            border: "2px solid",
            borderColor: "primary.main",
            cursor: "pointer",
            transition: "all 0.3s ease",
            "&:hover": {
              transform: "translateY(-4px)",
              boxShadow: 4,
            },
          }}
          onClick={() => navigate("/settings")}
        >
          <AccountBalanceWalletIcon
            sx={{ fontSize: { xs: 48, md: 64 }, color: "primary.main", mb: 2 }}
          />
          <Typography
            variant={{ xs: "body1", md: "h6" }}
            sx={{ mb: 2, fontWeight: 700 }}
          >
            API 키를 설정해주세요
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            포트폴리오를 조회하려면 빗썸 API 키가 필요합니다.
          </Typography>
          <Button
            variant="contained"
            size="large"
            endIcon={<ArrowForwardIcon />}
            sx={{ fontWeight: 600 }}
          >
            설정하러 가기
          </Button>
        </Card>
      </Box>
    );
  }

  if (isLoading && accounts.length === 0) {
    return (
      <Box>
        <Typography
          variant={{ xs: "h5", md: "h4" }}
          sx={{ mb: { xs: 2, md: 3 }, fontWeight: 800 }}
        >
          포트폴리오
        </Typography>
        <Card sx={{ p: { xs: 3, md: 6 } }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minHeight: 300,
            }}
          >
            <CircularProgress size={56} thickness={4} />
            <Typography
              variant="body1"
              color="text.secondary"
              sx={{ mt: 3, fontWeight: 500 }}
            >
              포트폴리오 데이터를 불러오는 중...
            </Typography>
          </Box>
        </Card>
      </Box>
    );
  }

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
            포트폴리오
          </Typography>
          <Typography
            variant="body2"
            color="text.tertiary"
            sx={{ display: { xs: "none", sm: "block" } }}
          >
            내 자산 현황 및 수익률
          </Typography>
        </Box>
        <Tooltip title="새로고침">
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
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: { xs: 2, md: 3 } }}>
          {error}
        </Alert>
      )}

      {/* 메인 통계 카드 */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" },
          gap: { xs: 2, md: 3 },
          mb: { xs: 3, md: 4 },
        }}
      >
        {/* 총 자산 대형 카드 */}
        <Card
          sx={{
            p: 4,
            background:
              totalProfit >= 0
                ? "linear-gradient(135deg, rgba(76, 175, 80, 0.15) 0%, rgba(76, 175, 80, 0.05) 100%)"
                : "linear-gradient(135deg, rgba(244, 67, 54, 0.15) 0%, rgba(244, 67, 54, 0.05) 100%)",
            border: "2px solid",
            borderColor: totalProfit >= 0 ? "success.main" : "error.main",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <Box
            sx={{
              position: "absolute",
              top: -50,
              right: -50,
              width: 200,
              height: 200,
              borderRadius: "50%",
              bgcolor: totalProfit >= 0 ? "success.main" : "error.main",
              opacity: 0.1,
            }}
          />
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              mb: { xs: 1.5, md: 2 },
            }}
          >
            <AccountBalanceWalletIcon
              sx={{
                fontSize: { xs: 24, md: 28 },
                color: "primary.main",
                mr: 1.5,
              }}
            />
            <Typography variant="body2" color="text.tertiary" fontWeight={600}>
              총 자산 가치
            </Typography>
          </Box>
          <Typography
            variant={{ xs: "h4", md: "h3" }}
            fontWeight={800}
            gutterBottom
          >
            {formatKRW(totalAssetValue)}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mt: 3 }}>
            {totalProfit >= 0 ? (
              <TrendingUpIcon sx={{ fontSize: 28, color: "success.main" }} />
            ) : (
              <TrendingDownIcon sx={{ fontSize: 28, color: "error.main" }} />
            )}
            <Box>
              <Typography
                variant="h5"
                fontWeight={800}
                sx={{
                  color: totalProfit >= 0 ? "success.main" : "error.main",
                }}
              >
                {totalProfit >= 0 ? "+" : ""}
                {formatChangeRate(profitRate / 100)}
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: totalProfit >= 0 ? "success.main" : "error.main",
                }}
              >
                {totalProfit >= 0 ? "+" : ""}
                {formatKRW(totalProfit)}
              </Typography>
            </Box>
          </Box>
        </Card>

        {/* 우측 통계 스택 */}
        <Stack spacing={3}>
          {/* 보유 현금 */}
          <Card
            sx={{
              p: { xs: 2, md: 3 },
              background:
                "linear-gradient(135deg, rgba(33, 150, 243, 0.1) 0%, rgba(33, 150, 243, 0.05) 100%)",
              border: "1px solid",
              borderColor: "primary.main",
            }}
          >
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mb: { xs: 1, md: 1.5 },
              }}
            >
              <AttachMoneyIcon
                sx={{ fontSize: 24, color: "primary.main", mr: 1 }}
              />
              <Typography
                variant="body2"
                color="text.tertiary"
                fontWeight={600}
              >
                보유 현금 (KRW)
              </Typography>
            </Box>
            <Typography variant="h5" fontWeight={800} gutterBottom>
              {formatKRW(krwBalance.balance)}
            </Typography>
            <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
              <Box>
                <Typography variant="caption" color="text.tertiary">
                  주문 중
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {formatKRW(krwBalance.locked)}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.tertiary">
                  총 보유
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {formatKRW(krwBalance.total)}
                </Typography>
              </Box>
            </Box>
          </Card>

          {/* 보유 종목 */}
          <Card sx={{ p: { xs: 2, md: 3 } }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                mb: { xs: 1, md: 1.5 },
              }}
            >
              <PieChartIcon
                sx={{ fontSize: 24, color: "text.primary", mr: 1 }}
              />
              <Typography
                variant="body2"
                color="text.tertiary"
                fontWeight={600}
              >
                보유 종목
              </Typography>
            </Box>
            <Typography variant="h5" fontWeight={800} gutterBottom>
              {assets.length}
            </Typography>
            <Typography variant="caption" color="text.tertiary">
              개 코인 보유 중
            </Typography>
          </Card>
        </Stack>
      </Box>

      {/* 투자 통계 */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
          gap: { xs: 2, md: 3 },
          mb: { xs: 3, md: 4 },
        }}
      >
        <Card sx={{ p: { xs: 2, md: 3 } }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              mb: { xs: 1, md: 1.5 },
            }}
          >
            <ShowChartIcon
              sx={{ fontSize: 24, color: "text.primary", mr: 1 }}
            />
            <Typography variant="body2" color="text.tertiary" fontWeight={600}>
              총 투자금액
            </Typography>
          </Box>
          <Typography variant="h6" fontWeight={800} gutterBottom>
            {formatKRW(totalInvestment)}
          </Typography>
          <Typography variant="caption" color="text.tertiary">
            평균 매수가 기준
          </Typography>
        </Card>

        <Card sx={{ p: { xs: 2, md: 3 } }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              mb: { xs: 1, md: 1.5 },
            }}
          >
            <TrendingUpIcon
              sx={{
                fontSize: 24,
                color: totalProfit >= 0 ? "success.main" : "error.main",
                mr: 1,
              }}
            />
            <Typography variant="body2" color="text.tertiary" fontWeight={600}>
              평가 손익
            </Typography>
          </Box>
          <Typography
            variant="h6"
            fontWeight={800}
            sx={{
              color: totalProfit >= 0 ? "success.main" : "error.main",
            }}
            gutterBottom
          >
            {totalProfit >= 0 ? "+" : ""}
            {formatKRW(totalProfit)}
          </Typography>
          <Typography variant="caption" color="text.tertiary">
            수익률 {formatChangeRate(profitRate / 100)}
          </Typography>
        </Card>

        <Card sx={{ p: { xs: 2, md: 3 } }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              mb: { xs: 1, md: 1.5 },
            }}
          >
            <PieChartIcon sx={{ fontSize: 24, color: "text.primary", mr: 1 }} />
            <Typography variant="body2" color="text.tertiary" fontWeight={600}>
              수익률
            </Typography>
          </Box>
          <Typography
            variant="h6"
            fontWeight={800}
            sx={{
              color: totalProfit >= 0 ? "success.main" : "error.main",
            }}
            gutterBottom
          >
            {formatChangeRate(profitRate / 100)}
          </Typography>
          <LinearProgress
            variant="determinate"
            value={Math.min(Math.abs(profitRate), 100)}
            sx={{
              height: 8,
              borderRadius: 4,
              bgcolor: "divider",
              "& .MuiLinearProgress-bar": {
                bgcolor: totalProfit >= 0 ? "success.main" : "error.main",
              },
            }}
          />
        </Card>
      </Box>

      {/* 보유 코인 리스트 */}
      <Card>
        <Box
          sx={{
            p: 3,
            borderBottom: 1,
            borderColor: "divider",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Typography variant="h6" fontWeight={700}>
            보유 코인 상세
          </Typography>
          {assets.length > 0 && (
            <Chip
              label={`${assets.length}개`}
              size="small"
              sx={{
                bgcolor: "primary.main",
                color: "white",
                fontWeight: 700,
              }}
            />
          )}
        </Box>
        {assets.length === 0 ? (
          <Box sx={{ p: { xs: 4, md: 8 }, textAlign: "center" }}>
            <PieChartIcon
              sx={{
                fontSize: { xs: 48, md: 64 },
                color: "text.tertiary",
                mb: 2,
              }}
            />
            <Typography
              variant={{ xs: "body1", md: "h6" }}
              color="text.tertiary"
              gutterBottom
            >
              보유 중인 코인이 없습니다
            </Typography>
            <Typography variant="body2" color="text.tertiary" sx={{ mb: 3 }}>
              거래 페이지에서 코인을 매수해보세요
            </Typography>
            <Button
              variant="contained"
              endIcon={<ArrowForwardIcon />}
              onClick={() => navigate("/trading")}
              sx={{ fontWeight: 600 }}
            >
              거래하러 가기
            </Button>
          </Box>
        ) : (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 700 }}>코인</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    비율
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    보유 수량
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    평균 매수가
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    현재가
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    평가금액
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    수익률
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    평가 손익
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {assetRatios.map((asset) => (
                  <TableRow
                    key={asset.currency}
                    sx={{
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        bgcolor:
                          asset.profit >= 0
                            ? "rgba(76, 175, 80, 0.08)"
                            : "rgba(244, 67, 54, 0.08)",
                      },
                    }}
                    onClick={() => navigate("/trading")}
                  >
                    <TableCell sx={{ py: 2 }}>
                      <Box>
                        <Typography variant="body2" fontWeight={700}>
                          {asset.currency}
                        </Typography>
                        <Typography variant="caption" color="text.tertiary">
                          {asset.marketCode}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Box>
                        <Typography variant="body2" fontWeight={700}>
                          {asset.ratio.toFixed(1)}%
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={asset.ratio}
                          sx={{
                            height: 4,
                            borderRadius: 2,
                            mt: 0.5,
                            bgcolor: "divider",
                            "& .MuiLinearProgress-bar": {
                              bgcolor: "primary.main",
                            },
                          }}
                        />
                      </Box>
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Typography variant="body2" fontWeight={600}>
                        {formatVolume(asset.totalAmount)}
                      </Typography>
                      {asset.locked > 0 && (
                        <Chip
                          label={`주문중 ${formatVolume(asset.locked)}`}
                          size="small"
                          sx={{
                            height: 18,
                            fontSize: "0.65rem",
                            mt: 0.5,
                            fontWeight: 600,
                          }}
                        />
                      )}
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Typography variant="body2" fontWeight={600}>
                        ₩{formatPrice(asset.avgBuyPrice)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Typography variant="body2" fontWeight={700}>
                        ₩{formatPrice(asset.currentPrice)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Typography variant="body1" fontWeight={800}>
                        {formatKRW(asset.currentValue)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Typography
                        variant="body2"
                        fontWeight={800}
                        sx={{
                          color:
                            asset.profitRate >= 0
                              ? "success.main"
                              : "error.main",
                        }}
                      >
                        {asset.profitRate >= 0 ? "+" : ""}
                        {formatChangeRate(asset.profitRate / 100)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right" sx={{ py: 2 }}>
                      <Box
                        sx={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.5,
                          px: 1.5,
                          py: 0.5,
                          borderRadius: 1,
                          bgcolor:
                            asset.profit >= 0
                              ? "rgba(76, 175, 80, 0.15)"
                              : "rgba(244, 67, 54, 0.15)",
                        }}
                      >
                        {asset.profit >= 0 ? (
                          <TrendingUpIcon
                            sx={{ fontSize: 16, color: "success.main" }}
                          />
                        ) : (
                          <TrendingDownIcon
                            sx={{ fontSize: 16, color: "error.main" }}
                          />
                        )}
                        <Typography
                          variant="body2"
                          fontWeight={800}
                          sx={{
                            color:
                              asset.profit >= 0 ? "success.main" : "error.main",
                          }}
                        >
                          {asset.profit >= 0 ? "+" : ""}
                          {formatKRW(asset.profit)}
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Card>
    </Box>
  );
}

export default Portfolio;
