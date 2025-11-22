import { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Typography,
  Paper,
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
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import RefreshIcon from "@mui/icons-material/Refresh";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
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
  getCoinSymbol,
} from "../utils/apiHelpers";

function Portfolio() {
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

      // 계좌 정보 조회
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
        setTickers(tickersData);

        // 티커 데이터를 객체로 변환
        const tickersMap = {};
        tickersData.forEach((ticker) => {
          tickersMap[ticker.market] = ticker;
        });

        // 총 자산 가치 계산
        calculateTotalValue(tickersMap);

        // 자산별 상세 정보 계산
        const assetsData = calculateAssetsByTickers(tickersMap);
        setAssets(assetsData);
      } else {
        // 보유 코인이 없으면 KRW만 계산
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

  if (!hasKeys()) {
    return (
      <Box>
        <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
          포트폴리오
        </Typography>
        <Card
          sx={{
            p: 4,
            textAlign: "center",
            cursor: "pointer",
            "&:hover": {
              bgcolor: "action.hover",
            },
          }}
          onClick={() => navigate("/settings")}
        >
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
            API 키를 설정해주세요
          </Typography>
          <Typography variant="body2" color="text.secondary">
            포트폴리오를 조회하려면 빗썸 API 키가 필요합니다.
          </Typography>
          <Button
            variant="contained"
            sx={{ mt: 3 }}
            onClick={() => navigate("/settings")}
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
        <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
          포트폴리오
        </Typography>
        <Card sx={{ p: 4 }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              minHeight: 300,
            }}
          >
            <CircularProgress size={48} />
            <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
              포트폴리오 데이터를 불러오는 중...
            </Typography>
          </Box>
        </Card>
      </Box>
    );
  }

  return (
    <Box>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 600 }}>
          포트폴리오
        </Typography>
        <Button
          variant="outlined"
          startIcon={
            refreshing ? <CircularProgress size={16} /> : <RefreshIcon />
          }
          onClick={handleRefresh}
          disabled={refreshing}
        >
          {refreshing ? "새로고침 중..." : "새로고침"}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* 총 자산 가치 */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: "100%" }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              총 자산 가치
            </Typography>
            <Typography variant="h3" sx={{ mb: 2, fontWeight: 600 }}>
              {formatKRW(totalAssetValue)}
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              {totalProfit >= 0 ? (
                <TrendingUpIcon sx={{ fontSize: 20, color: "success.main" }} />
              ) : (
                <TrendingDownIcon sx={{ fontSize: 20, color: "error.main" }} />
              )}
              <Typography
                variant="body2"
                fontWeight={600}
                sx={{
                  color: totalProfit >= 0 ? "success.main" : "error.main",
                }}
              >
                {formatChangeRate(profitRate / 100)}
              </Typography>
              <Typography
                variant="body2"
                sx={{
                  color: totalProfit >= 0 ? "success.main" : "error.main",
                }}
              >
                {totalProfit >= 0 ? "+" : ""}
                {formatKRW(totalProfit)}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        {/* 보유 현금 */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: "100%" }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              보유 현금 (KRW)
            </Typography>
            <Typography variant="h3" sx={{ mb: 2, fontWeight: 600 }}>
              {formatKRW(krwBalance.balance)}
            </Typography>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                mt: 2,
              }}
            >
              <Box>
                <Typography variant="caption" color="text.tertiary">
                  주문 중
                </Typography>
                <Typography variant="body2" fontWeight={500}>
                  {formatKRW(krwBalance.locked)}
                </Typography>
              </Box>
              <Box sx={{ textAlign: "right" }}>
                <Typography variant="caption" color="text.tertiary">
                  총 보유
                </Typography>
                <Typography variant="body2" fontWeight={500}>
                  {formatKRW(krwBalance.total)}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* 투자 통계 */}
        <Grid item xs={12} md={4}>
          <Paper
            sx={{
              p: 3,
              display: "flex",
              flexDirection: "column",
              height: 140,
            }}
          >
            <Typography variant="body2" color="text.secondary" gutterBottom>
              총 투자금액
            </Typography>
            <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>
              {formatKRW(totalInvestment)}
            </Typography>
            <Typography variant="body2" color="text.tertiary">
              평균 매수가 기준
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper
            sx={{
              p: 3,
              display: "flex",
              flexDirection: "column",
              height: 140,
            }}
          >
            <Typography variant="body2" color="text.secondary" gutterBottom>
              보유 종목
            </Typography>
            <Typography variant="h5" sx={{ mb: 1, fontWeight: 600 }}>
              {assets.length}
            </Typography>
            <Typography variant="body2" color="text.tertiary">
              개
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper
            sx={{
              p: 3,
              display: "flex",
              flexDirection: "column",
              height: 140,
            }}
          >
            <Typography variant="body2" color="text.secondary" gutterBottom>
              평가 손익
            </Typography>
            <Typography
              variant="h5"
              sx={{
                mb: 1,
                fontWeight: 600,
                color: totalProfit >= 0 ? "success.main" : "error.main",
              }}
            >
              {totalProfit >= 0 ? "+" : ""}
              {formatKRW(totalProfit)}
            </Typography>
            <Typography variant="body2" color="text.tertiary">
              수익률 {formatChangeRate(profitRate / 100)}
            </Typography>
          </Paper>
        </Grid>

        {/* 보유 코인 리스트 */}
        <Grid item xs={12}>
          <Card>
            <Box sx={{ p: 2, borderBottom: 1, borderColor: "divider" }}>
              <Typography variant="h6" fontWeight={600}>
                보유 코인
              </Typography>
            </Box>
            {assets.length === 0 ? (
              <Box sx={{ p: 4, textAlign: "center" }}>
                <Typography variant="body1" color="text.tertiary">
                  보유 중인 코인이 없습니다
                </Typography>
              </Box>
            ) : (
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>코인</TableCell>
                      <TableCell align="right">보유 수량</TableCell>
                      <TableCell align="right">평균 매수가</TableCell>
                      <TableCell align="right">현재가</TableCell>
                      <TableCell align="right">평가금액</TableCell>
                      <TableCell align="right">수익률</TableCell>
                      <TableCell align="right">평가 손익</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {assets.map((asset) => (
                      <TableRow
                        key={asset.currency}
                        hover
                        sx={{ cursor: "pointer" }}
                        onClick={() => {
                          navigate("/trading");
                          // 마켓 선택 로직은 추후 추가
                        }}
                      >
                        <TableCell>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>
                              {asset.currency}
                            </Typography>
                            <Typography variant="caption" color="text.tertiary">
                              {asset.marketCode}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">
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
                              }}
                            />
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2">
                            ₩{formatPrice(asset.avgBuyPrice)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={500}>
                            ₩{formatPrice(asset.currentPrice)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" fontWeight={600}>
                            {formatKRW(asset.currentValue)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography
                            variant="body2"
                            fontWeight={600}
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
                        <TableCell align="right">
                          <Typography
                            variant="body2"
                            fontWeight={600}
                            sx={{
                              color:
                                asset.profit >= 0
                                  ? "success.main"
                                  : "error.main",
                            }}
                          >
                            {asset.profit >= 0 ? "+" : ""}
                            {formatKRW(asset.profit)}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Portfolio;
