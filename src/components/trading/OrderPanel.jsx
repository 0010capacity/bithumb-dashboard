import { useState, useEffect } from "react";
import {
  Box,
  Card,
  Typography,
  TextField,
  Button,
  Tabs,
  Tab,
  InputAdornment,
  Stack,
  Divider,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
} from "@mui/material";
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

function OrderPanel({ market }) {
  const { hasKeys } = useApiKeyStore();
  const { getBalanceForCurrency } = usePortfolioStore();
  const { getTicker } = useMarketStore();

  const [orderType, setOrderType] = useState(0); // 0: 매수, 1: 매도
  const [priceType, setPriceType] = useState("market"); // market, limit
  const [price, setPrice] = useState("");
  const [amount, setAmount] = useState("");
  const [total, setTotal] = useState("");
  const [ordersChance, setOrdersChance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [orderResult, setOrderResult] = useState(null);
  const [error, setError] = useState(null);

  const ticker = getTicker(market);
  const isBuy = orderType === 0;
  const currency = market ? market.split("-")[1] : null;
  const krwBalance = getBalanceForCurrency("KRW");
  const coinBalance = currency ? getBalanceForCurrency(currency) : null;

  // 주문 가능 정보 조회
  useEffect(() => {
    if (!market || !hasKeys()) return;

    const fetchOrdersChance = async () => {
      try {
        const data = await getOrdersChance(market);
        setOrdersChance(data);
      } catch (err) {
        console.error("주문 가능 정보 조회 실패:", err);
      }
    };

    fetchOrdersChance();
  }, [market, hasKeys]);

  // 현재가로 초기화 (지정가 선택 시)
  useEffect(() => {
    if (priceType === "limit" && ticker && !price) {
      setPrice(ticker.trade_price.toString());
    }
  }, [priceType, ticker]);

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

  const handleOrderTypeChange = (event, newValue) => {
    setOrderType(newValue);
    setPrice("");
    setAmount("");
    setTotal("");
    setError(null);
  };

  const handlePriceTypeChange = (type) => {
    setPriceType(type);
    setPrice("");
    setAmount("");
    setTotal("");
    setError(null);
  };

  const handleQuickAmount = (percentage) => {
    if (!ticker) return;

    if (isBuy) {
      // 매수: 보유 KRW의 일정 비율
      const available = krwBalance?.balance || 0;
      const buyAmount = available * percentage;

      if (priceType === "market") {
        setTotal(buyAmount.toString());
        // 시장가 매수는 금액만 입력
        setAmount("");
      } else {
        // 지정가 매수
        const p = parseFloat(price) || ticker.trade_price;
        const calculatedAmount = buyAmount / p;
        setAmount(calculatedAmount.toString());
      }
    } else {
      // 매도: 보유 코인의 일정 비율
      const available = coinBalance?.balance || 0;
      const sellAmount = available * percentage;
      setAmount(sellAmount.toString());

      if (priceType === "limit" && price) {
        const p = parseFloat(price);
        setTotal((sellAmount * p).toString());
      }
    }
  };

  const handleQuickPrice = (krwAmount) => {
    if (!ticker) return;

    if (priceType === "market") {
      setTotal(krwAmount.toString());
      setAmount("");
    } else {
      const p = parseFloat(price) || ticker.trade_price;
      const calculatedAmount = krwAmount / p;
      setAmount(calculatedAmount.toString());
    }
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
      // 시장가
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
        // 시장가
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

  if (!market) {
    return (
      <Card sx={{ p: 3 }}>
        <Typography variant="body2" color="text.tertiary" align="center">
          거래할 코인을 선택해주세요
        </Typography>
      </Card>
    );
  }

  if (!hasKeys()) {
    return (
      <Card sx={{ p: 3 }}>
        <Alert severity="warning">주문하려면 API 키를 설정해주세요.</Alert>
      </Card>
    );
  }

  const currentPrice = ticker?.trade_price || 0;

  return (
    <Card>
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={orderType}
          onChange={handleOrderTypeChange}
          variant="fullWidth"
        >
          <Tab
            label="매수"
            sx={{
              color: orderType === 0 ? "success.main" : "text.secondary",
              fontWeight: 600,
            }}
          />
          <Tab
            label="매도"
            sx={{
              color: orderType === 1 ? "error.main" : "text.secondary",
              fontWeight: 600,
            }}
          />
        </Tabs>
      </Box>

      <Box sx={{ p: 3 }}>
        {/* 주문 타입 선택 */}
        <Stack direction="row" spacing={1} sx={{ mb: 3 }}>
          <Button
            variant={priceType === "market" ? "contained" : "outlined"}
            onClick={() => handlePriceTypeChange("market")}
            fullWidth
            size="small"
          >
            시장가
          </Button>
          <Button
            variant={priceType === "limit" ? "contained" : "outlined"}
            onClick={() => handlePriceTypeChange("limit")}
            fullWidth
            size="small"
          >
            지정가
          </Button>
        </Stack>

        {/* 주문 가능 정보 */}
        <Box
          sx={{ mb: 3, p: 2, bgcolor: "background.default", borderRadius: 1 }}
        >
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
            <Typography variant="caption" color="text.tertiary">
              {isBuy ? "주문 가능 (KRW)" : "주문 가능 (수량)"}
            </Typography>
            <Typography variant="caption" fontWeight={600}>
              {isBuy
                ? formatKRW(krwBalance?.balance || 0)
                : formatVolume(coinBalance?.balance || 0)}
            </Typography>
          </Box>
          {priceType === "limit" && (
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography variant="caption" color="text.tertiary">
                현재가
              </Typography>
              <Typography variant="caption" fontWeight={600}>
                ₩{formatPrice(currentPrice)}
              </Typography>
            </Box>
          )}
        </Box>

        <Stack spacing={2}>
          {/* 가격 입력 (지정가만) */}
          {priceType === "limit" && (
            <TextField
              label="주문 가격"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              fullWidth
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">KRW</InputAdornment>
                ),
              }}
            />
          )}

          {/* 수량 입력 */}
          {(priceType === "limit" || !isBuy) && (
            <>
              <TextField
                label="주문 수량"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                fullWidth
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">{currency}</InputAdornment>
                  ),
                }}
              />

              {/* 퍼센트 버튼 */}
              <Stack direction="row" spacing={1}>
                {[0.25, 0.5, 0.75, 1.0].map((percent) => (
                  <Button
                    key={percent}
                    variant="outlined"
                    size="small"
                    onClick={() => handleQuickAmount(percent)}
                    fullWidth
                  >
                    {percent * 100}%
                  </Button>
                ))}
              </Stack>
            </>
          )}

          {/* 총액 입력/표시 */}
          {priceType === "market" && isBuy ? (
            <>
              <TextField
                label="주문 금액"
                type="number"
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                fullWidth
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">KRW</InputAdornment>
                  ),
                }}
              />

              {/* 금액 버튼 */}
              <Stack direction="row" spacing={1}>
                {[10000, 50000, 100000, 500000].map((amount) => (
                  <Button
                    key={amount}
                    variant="outlined"
                    size="small"
                    onClick={() => handleQuickPrice(amount)}
                    fullWidth
                  >
                    {amount >= 10000 ? `${amount / 10000}만` : amount}
                  </Button>
                ))}
              </Stack>
            </>
          ) : (
            <TextField
              label="총 주문금액"
              type="number"
              value={total}
              onChange={(e) => setTotal(e.target.value)}
              fullWidth
              disabled={priceType === "limit"}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">KRW</InputAdornment>
                ),
              }}
            />
          )}

          {error && (
            <Alert severity="error" sx={{ mt: 1 }}>
              {error}
            </Alert>
          )}

          {orderResult && (
            <Alert
              severity={orderResult.success ? "success" : "error"}
              onClose={() => setOrderResult(null)}
            >
              {orderResult.message}
            </Alert>
          )}

          <Button
            variant="contained"
            size="large"
            fullWidth
            onClick={handleOrderClick}
            disabled={loading}
            sx={{
              bgcolor: isBuy ? "success.main" : "error.main",
              "&:hover": {
                bgcolor: isBuy ? "success.dark" : "error.dark",
              },
              fontWeight: 600,
              py: 1.5,
            }}
          >
            {isBuy ? "매수" : "매도"}
          </Button>
        </Stack>
      </Box>

      {/* 주문 확인 다이얼로그 */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>주문 확인</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ minWidth: 300 }}>
            <Box>
              <Typography variant="caption" color="text.tertiary">
                주문 종류
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {isBuy ? "매수" : "매도"} (
                {priceType === "market" ? "시장가" : "지정가"})
              </Typography>
            </Box>
            <Divider />
            <Box>
              <Typography variant="caption" color="text.tertiary">
                마켓
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {market}
              </Typography>
            </Box>
            {priceType === "limit" && (
              <Box>
                <Typography variant="caption" color="text.tertiary">
                  주문 가격
                </Typography>
                <Typography variant="body1" fontWeight={600}>
                  ₩{formatPrice(parseFloat(price))}
                </Typography>
              </Box>
            )}
            <Box>
              <Typography variant="caption" color="text.tertiary">
                주문 수량
              </Typography>
              <Typography variant="body1" fontWeight={600}>
                {priceType === "market" && isBuy
                  ? "시장가 매수"
                  : formatVolume(parseFloat(amount))}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.tertiary">
                총 주문금액
              </Typography>
              <Typography
                variant="body1"
                fontWeight={600}
                color={isBuy ? "success.main" : "error.main"}
              >
                {formatKRW(
                  parseFloat(total) || parseFloat(price) * parseFloat(amount),
                )}
              </Typography>
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} disabled={loading}>
            취소
          </Button>
          <Button
            onClick={handleOrderConfirm}
            variant="contained"
            disabled={loading}
            sx={{
              bgcolor: isBuy ? "success.main" : "error.main",
              "&:hover": {
                bgcolor: isBuy ? "success.dark" : "error.dark",
              },
            }}
          >
            {loading ? <CircularProgress size={24} /> : "확인"}
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}

export default OrderPanel;
