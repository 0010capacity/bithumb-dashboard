import { useState, useEffect } from "react";
import {
  Drawer,
  Box,
  Typography,
  TextField,
  Button,
  Tabs,
  Tab,
  InputAdornment,
  Stack,
  Divider,
  Alert,
  IconButton,
  Chip,
  Slider,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import useApiKeyStore from "../../store/apiKeyStore";
import usePortfolioStore from "../../store/portfolioStore";
import useMarketStore from "../../store/marketStore";
import { createOrder, getOrdersChance } from "../../services/privateApi";
import {
  formatKRW,
  formatPrice,
  formatVolume,
  isValidNumber,
} from "../../utils/apiHelpers";

function QuickOrderPanel({ open, onClose, market, initialOrderType = "buy" }) {
  const { hasKeys } = useApiKeyStore();
  const { getBalanceForCurrency } = usePortfolioStore();
  const { getTicker } = useMarketStore();

  const [orderType, setOrderType] = useState(
    initialOrderType === "buy" ? 0 : 1,
  );
  const [priceType, setPriceType] = useState("market");
  const [price, setPrice] = useState("");
  const [amount, setAmount] = useState("");
  const [total, setTotal] = useState("");
  const [percentage, setPercentage] = useState(100);
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [orderResult, setOrderResult] = useState(null);
  const [error, setError] = useState(null);

  const ticker = getTicker(market);
  const isBuy = orderType === 0;
  const currency = market ? market.split("-")[1] : null;
  const krwBalance = getBalanceForCurrency("KRW");
  const coinBalance = currency ? getBalanceForCurrency(currency) : null;

  // initialOrderType이 변경되면 orderType 업데이트
  useEffect(() => {
    setOrderType(initialOrderType === "buy" ? 0 : 1);
  }, [initialOrderType]);

  // 현재가로 초기화
  useEffect(() => {
    if (priceType === "limit" && ticker && open) {
      setPrice(ticker.trade_price.toString());
    }
  }, [priceType, ticker, open]);

  // 총액 자동 계산
  useEffect(() => {
    if (priceType === "limit" && price && amount) {
      const p = parseFloat(price);
      const a = parseFloat(amount);
      if (!isNaN(p) && !isNaN(a)) {
        setTotal((p * a).toString());
      }
    }
  }, [price, amount, priceType]);

  // 슬라이더로 퍼센트 조절
  useEffect(() => {
    if (!ticker || !open) return;

    if (isBuy) {
      const available = krwBalance?.balance || 0;
      const buyAmount = available * (percentage / 100);

      if (priceType === "market") {
        setTotal(buyAmount.toFixed(0));
        setAmount("");
      } else {
        const p = parseFloat(price) || ticker.trade_price;
        const calculatedAmount = buyAmount / p;
        setAmount(calculatedAmount.toFixed(8));
      }
    } else {
      const available = coinBalance?.balance || 0;
      const sellAmount = available * (percentage / 100);
      setAmount(sellAmount.toFixed(8));

      if (priceType === "limit" && price) {
        const p = parseFloat(price);
        setTotal((sellAmount * p).toFixed(0));
      }
    }
  }, [
    percentage,
    priceType,
    price,
    isBuy,
    krwBalance,
    coinBalance,
    ticker,
    open,
  ]);

  const handleOrderTypeChange = (event, newValue) => {
    setOrderType(newValue);
    setPrice("");
    setAmount("");
    setTotal("");
    setPercentage(100);
    setError(null);
  };

  const handlePriceTypeChange = (type) => {
    setPriceType(type);
    setPrice("");
    setAmount("");
    setTotal("");
    setPercentage(100);
    setError(null);
  };

  const handlePercentageChange = (event, newValue) => {
    setPercentage(newValue);
  };

  const validateOrder = () => {
    if (!market) {
      setError("마켓을 선택해주세요.");
      return false;
    }

    if (!hasKeys()) {
      setError("API 키를 설정해주세요.");
      return false;
    }

    if (priceType === "limit") {
      if (!isValidNumber(price)) {
        setError("올바른 가격을 입력해주세요.");
        return false;
      }
      if (!isValidNumber(amount)) {
        setError("올바른 수량을 입력해주세요.");
        return false;
      }
    } else {
      if (isBuy) {
        if (!isValidNumber(total)) {
          setError("올바른 금액을 입력해주세요.");
          return false;
        }
      } else {
        if (!isValidNumber(amount)) {
          setError("올바른 수량을 입력해주세요.");
          return false;
        }
      }
    }

    // 잔액 확인
    if (isBuy) {
      const requiredAmount =
        priceType === "market"
          ? parseFloat(total)
          : parseFloat(total) || parseFloat(price) * parseFloat(amount);
      if (requiredAmount > (krwBalance?.balance || 0)) {
        setError("보유 KRW가 부족합니다.");
        return false;
      }
    } else {
      const requiredAmount = parseFloat(amount);
      if (requiredAmount > (coinBalance?.balance || 0)) {
        setError("보유 코인이 부족합니다.");
        return false;
      }
    }

    setError(null);
    return true;
  };

  const handleOrderClick = () => {
    if (!validateOrder()) return;
    setConfirmOpen(true);
  };

  const handleOrderConfirm = async () => {
    setLoading(true);
    setOrderResult(null);

    try {
      const orderParams = {
        market,
        side: isBuy ? "bid" : "ask",
        // 공식 문서: limit(지정가), price(시장가 매수), market(시장가 매도)
        ord_type: priceType === "limit" ? "limit" : isBuy ? "price" : "market",
      };

      if (priceType === "limit") {
        orderParams.price = parseFloat(price);
        orderParams.volume = parseFloat(amount);
      } else {
        if (isBuy) {
          // 시장가 매수: price에 매수 금액(KRW) 전달
          orderParams.price = parseFloat(total);
        } else {
          // 시장가 매도: volume에 매도 수량 전달
          orderParams.volume = parseFloat(amount);
        }
      }

      const result = await createOrder(orderParams);
      setOrderResult({
        success: true,
        message: "주문이 성공적으로 접수되었습니다.",
        data: result,
      });

      // 입력 필드 초기화
      setPrice("");
      setAmount("");
      setTotal("");
      setPercentage(100);
    } catch (err) {
      setOrderResult({
        success: false,
        message: err.message || "주문에 실패했습니다.",
      });
    } finally {
      setLoading(false);
      setConfirmOpen(false);
    }
  };

  const handleClose = () => {
    setOrderResult(null);
    setError(null);
    onClose();
  };

  const currentPrice = ticker?.trade_price || 0;
  const marketName = market ? market.split("-")[1] : "";

  return (
    <>
      <Drawer
        anchor="right"
        open={open}
        onClose={handleClose}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: 480 },
            bgcolor: "background.default",
          },
        }}
      >
        <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
          {/* 헤더 */}
          <Box
            sx={{
              p: 3,
              borderBottom: 1,
              borderColor: "divider",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <Typography variant="h5" fontWeight={700}>
                빠른 주문
              </Typography>
              {market && (
                <Chip
                  label={marketName}
                  size="small"
                  sx={{
                    bgcolor: "primary.main",
                    color: "white",
                    fontWeight: 600,
                  }}
                />
              )}
            </Box>
            <IconButton onClick={handleClose}>
              <CloseIcon />
            </IconButton>
          </Box>

          {/* 주문 타입 탭 */}
          <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
            <Tabs
              value={orderType}
              onChange={handleOrderTypeChange}
              variant="fullWidth"
              sx={{
                "& .MuiTab-root": {
                  fontSize: "1.1rem",
                  fontWeight: 700,
                  py: 2,
                },
              }}
            >
              <Tab
                icon={<TrendingUpIcon />}
                iconPosition="start"
                label="매수"
                sx={{
                  color: orderType === 0 ? "success.main" : "text.secondary",
                }}
              />
              <Tab
                icon={<TrendingDownIcon />}
                iconPosition="start"
                label="매도"
                sx={{
                  color: orderType === 1 ? "error.main" : "text.secondary",
                }}
              />
            </Tabs>
          </Box>

          {/* 주문 폼 */}
          <Box sx={{ flex: 1, overflow: "auto", p: 3 }}>
            <Stack spacing={3}>
              {/* 현재가 정보 */}
              <Box
                sx={{
                  p: 3,
                  bgcolor: "background.paper",
                  borderRadius: 2,
                  border: 1,
                  borderColor: "divider",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 2,
                  }}
                >
                  <Typography variant="body2" color="text.tertiary">
                    현재가
                  </Typography>
                  <Typography variant="h6" fontWeight={700}>
                    ₩{formatPrice(currentPrice)}
                  </Typography>
                </Box>
                <Divider sx={{ my: 2 }} />
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <Typography variant="body2" color="text.tertiary">
                    {isBuy ? "보유 KRW" : `보유 ${marketName}`}
                  </Typography>
                  <Typography variant="body1" fontWeight={600}>
                    {isBuy
                      ? formatKRW(krwBalance?.balance || 0)
                      : formatVolume(coinBalance?.balance || 0)}
                  </Typography>
                </Box>
              </Box>

              {/* 주문 타입 선택 */}
              <Stack direction="row" spacing={1}>
                <Button
                  variant={priceType === "market" ? "contained" : "outlined"}
                  onClick={() => handlePriceTypeChange("market")}
                  fullWidth
                  size="large"
                  sx={{
                    fontWeight: 600,
                    py: 1.5,
                  }}
                >
                  시장가
                </Button>
                <Button
                  variant={priceType === "limit" ? "contained" : "outlined"}
                  onClick={() => handlePriceTypeChange("limit")}
                  fullWidth
                  size="large"
                  sx={{
                    fontWeight: 600,
                    py: 1.5,
                  }}
                >
                  지정가
                </Button>
              </Stack>

              {/* 가격 입력 (지정가만) */}
              {priceType === "limit" && (
                <TextField
                  label="주문 가격"
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  fullWidth
                  size="large"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Typography variant="body2" fontWeight={600}>
                          KRW
                        </Typography>
                      </InputAdornment>
                    ),
                    sx: { fontSize: "1.1rem" },
                  }}
                />
              )}

              {/* 수량/금액 슬라이더 */}
              <Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    mb: 2,
                  }}
                >
                  <Typography variant="body2" color="text.tertiary">
                    {isBuy
                      ? priceType === "market"
                        ? "주문 금액"
                        : "주문 수량"
                      : "주문 수량"}
                  </Typography>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    color="primary.main"
                  >
                    {percentage}%
                  </Typography>
                </Box>
                <Slider
                  value={percentage}
                  onChange={handlePercentageChange}
                  min={0}
                  max={100}
                  step={1}
                  marks={[
                    { value: 0, label: "0%" },
                    { value: 25, label: "25%" },
                    { value: 50, label: "50%" },
                    { value: 75, label: "75%" },
                    { value: 100, label: "100%" },
                  ]}
                  sx={{
                    "& .MuiSlider-mark": {
                      backgroundColor: "divider",
                    },
                    "& .MuiSlider-markLabel": {
                      fontSize: "0.75rem",
                      color: "text.tertiary",
                    },
                    "& .MuiSlider-thumb": {
                      width: 24,
                      height: 24,
                    },
                    "& .MuiSlider-rail": {
                      height: 8,
                    },
                    "& .MuiSlider-track": {
                      height: 8,
                    },
                  }}
                />
              </Box>

              {/* 수량 입력 */}
              {(priceType === "limit" || !isBuy) && (
                <TextField
                  label="주문 수량"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  fullWidth
                  size="large"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Typography variant="body2" fontWeight={600}>
                          {currency}
                        </Typography>
                      </InputAdornment>
                    ),
                    sx: { fontSize: "1.1rem" },
                  }}
                />
              )}

              {/* 총액 입력/표시 */}
              {priceType === "market" && isBuy ? (
                <TextField
                  label="주문 금액"
                  type="number"
                  value={total}
                  onChange={(e) => setTotal(e.target.value)}
                  fullWidth
                  size="large"
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Typography variant="body2" fontWeight={600}>
                          KRW
                        </Typography>
                      </InputAdornment>
                    ),
                    sx: { fontSize: "1.1rem" },
                  }}
                />
              ) : (
                <Box
                  sx={{
                    p: 3,
                    bgcolor: "background.paper",
                    borderRadius: 2,
                    border: 1,
                    borderColor: "divider",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.tertiary"
                    gutterBottom
                  >
                    총 주문금액
                  </Typography>
                  <Typography variant="h5" fontWeight={700}>
                    {formatKRW(
                      parseFloat(total) ||
                        parseFloat(price) * parseFloat(amount) ||
                        0,
                    )}
                  </Typography>
                </Box>
              )}

              {/* 에러 메시지 */}
              {error && (
                <Alert severity="error" sx={{ borderRadius: 2 }}>
                  {error}
                </Alert>
              )}

              {/* 주문 결과 */}
              {orderResult && (
                <Alert
                  severity={orderResult.success ? "success" : "error"}
                  onClose={() => setOrderResult(null)}
                  sx={{ borderRadius: 2 }}
                >
                  {orderResult.message}
                </Alert>
              )}
            </Stack>
          </Box>

          {/* 하단 주문 버튼 */}
          <Box
            sx={{
              p: 3,
              borderTop: 1,
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            <Button
              variant="contained"
              size="large"
              fullWidth
              onClick={handleOrderClick}
              disabled={loading || !market}
              sx={{
                bgcolor: isBuy ? "success.main" : "error.main",
                "&:hover": {
                  bgcolor: isBuy ? "success.dark" : "error.dark",
                },
                fontWeight: 700,
                py: 2,
                fontSize: "1.1rem",
              }}
            >
              {loading ? (
                <CircularProgress size={24} color="inherit" />
              ) : isBuy ? (
                "매수 주문"
              ) : (
                "매도 주문"
              )}
            </Button>
          </Box>
        </Box>
      </Drawer>

      {/* 주문 확인 다이얼로그 */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        PaperProps={{
          sx: {
            bgcolor: "background.paper",
            borderRadius: 3,
            minWidth: 360,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, fontSize: "1.25rem" }}>
          주문 확인
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <Box>
              <Typography variant="caption" color="text.tertiary" gutterBottom>
                주문 종류
              </Typography>
              <Typography variant="h6" fontWeight={700}>
                {isBuy ? "매수" : "매도"} (
                {priceType === "market" ? "시장가" : "지정가"})
              </Typography>
            </Box>
            <Divider />
            <Box>
              <Typography variant="caption" color="text.tertiary" gutterBottom>
                마켓
              </Typography>
              <Typography variant="h6" fontWeight={700}>
                {market}
              </Typography>
            </Box>
            {priceType === "limit" && (
              <Box>
                <Typography
                  variant="caption"
                  color="text.tertiary"
                  gutterBottom
                >
                  주문 가격
                </Typography>
                <Typography variant="h6" fontWeight={700}>
                  ₩{formatPrice(parseFloat(price))}
                </Typography>
              </Box>
            )}
            <Box>
              <Typography variant="caption" color="text.tertiary" gutterBottom>
                주문 수량
              </Typography>
              <Typography variant="h6" fontWeight={700}>
                {priceType === "market" && isBuy
                  ? "시장가 매수"
                  : formatVolume(parseFloat(amount))}
              </Typography>
            </Box>
            <Box
              sx={{
                p: 2,
                bgcolor: isBuy ? "success.dark" : "error.dark",
                borderRadius: 2,
              }}
            >
              <Typography variant="caption" color="white" gutterBottom>
                총 주문금액
              </Typography>
              <Typography variant="h5" fontWeight={700} color="white">
                {formatKRW(
                  parseFloat(total) || parseFloat(price) * parseFloat(amount),
                )}
              </Typography>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button
            onClick={() => setConfirmOpen(false)}
            disabled={loading}
            size="large"
            sx={{ fontWeight: 600 }}
          >
            취소
          </Button>
          <Button
            onClick={handleOrderConfirm}
            variant="contained"
            disabled={loading}
            size="large"
            sx={{
              bgcolor: isBuy ? "success.main" : "error.main",
              "&:hover": {
                bgcolor: isBuy ? "success.dark" : "error.dark",
              },
              fontWeight: 600,
              minWidth: 120,
            }}
          >
            {loading ? <CircularProgress size={24} /> : "확인"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default QuickOrderPanel;
