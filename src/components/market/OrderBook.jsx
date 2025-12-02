import { useState, useEffect } from "react";
import {
  Box,
  Card,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { getOrderbook } from "../../services/publicApi";
import { formatPrice, formatVolume } from "../../utils/apiHelpers";

function OrderBook({ market }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [orderbook, setOrderbook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!market) {
      setLoading(false);
      return;
    }

    const fetchOrderbook = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getOrderbook(market);
        if (data && data.length > 0) {
          setOrderbook(data[0]);
        }
      } catch (err) {
        console.error("호가 정보 조회 실패:", err);
        setError("호가 정보를 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrderbook();

    // 1초마다 호가 정보 업데이트
    const interval = setInterval(fetchOrderbook, 1000);

    return () => clearInterval(interval);
  }, [market]);

  if (!market) {
    return (
      <Card sx={{ p: 3 }}>
        <Typography variant="body2" color="text.tertiary" align="center">
          마켓을 선택해주세요
        </Typography>
      </Card>
    );
  }

  if (loading && !orderbook) {
    return (
      <Card sx={{ p: 3 }}>
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress size={32} />
        </Box>
      </Card>
    );
  }

  if (error) {
    return (
      <Card sx={{ p: 3 }}>
        <Alert severity="error">{error}</Alert>
      </Card>
    );
  }

  if (!orderbook || !orderbook.orderbook_units) {
    return (
      <Card sx={{ p: 3 }}>
        <Typography variant="body2" color="text.tertiary" align="center">
          호가 정보가 없습니다
        </Typography>
      </Card>
    );
  }

  const units = orderbook.orderbook_units.slice(0, 15);

  // 최대 수량을 기준으로 바 차트 너비 계산
  const maxSize = Math.max(
    ...units.map((u) => Math.max(u.ask_size, u.bid_size)),
  );

  const getBarWidth = (size) => {
    if (!maxSize || maxSize === 0) return 0;
    return (size / maxSize) * 100;
  };

  return (
    <Card>
      <Box
        sx={{ p: { xs: 2, md: 2.5 }, borderBottom: 1, borderColor: "divider" }}
      >
        <Typography
          variant={{ xs: "body1", md: "h6" }}
          fontWeight={700}
          gutterBottom
        >
          호가
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: { xs: 1.5, md: 2 },
            mt: 2,
            p: { xs: 1.5, md: 2 },
            bgcolor: "background.default",
            borderRadius: 1.5,
          }}
        >
          <Box>
            <Typography
              variant="caption"
              color="text.tertiary"
              display="block"
              gutterBottom
              fontWeight={500}
            >
              매수 총 잔량
            </Typography>
            <Typography
              variant={{ xs: "body2", md: "body1" }}
              fontWeight={700}
              color="success.main"
            >
              {formatVolume(orderbook.total_bid_size)}
            </Typography>
          </Box>
          <Box sx={{ textAlign: "right" }}>
            <Typography
              variant="caption"
              color="text.tertiary"
              display="block"
              gutterBottom
              fontWeight={500}
            >
              매도 총 잔량
            </Typography>
            <Typography
              variant={{ xs: "body2", md: "body1" }}
              fontWeight={700}
              color="error.main"
            >
              {formatVolume(orderbook.total_ask_size)}
            </Typography>
          </Box>
        </Box>
      </Box>

      <TableContainer sx={{ maxHeight: { xs: 400, md: 600 } }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell
                align="left"
                width="30%"
                sx={{
                  fontWeight: 600,
                  fontSize: { xs: "0.75rem", md: "0.875rem" },
                }}
              >
                매도량
              </TableCell>
              <TableCell
                align="center"
                width="40%"
                sx={{
                  fontWeight: 600,
                  fontSize: { xs: "0.75rem", md: "0.875rem" },
                }}
              >
                가격
              </TableCell>
              <TableCell
                align="right"
                width="30%"
                sx={{
                  fontWeight: 600,
                  fontSize: { xs: "0.75rem", md: "0.875rem" },
                }}
              >
                매수량
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {units.map((unit, index) => (
              <TableRow
                key={index}
                sx={{
                  "&:hover": {
                    bgcolor: "action.hover",
                  },
                }}
              >
                {/* 매도 */}
                <TableCell
                  align="left"
                  sx={{
                    position: "relative",
                    bgcolor: "background.paper",
                    py: { xs: 1, md: 1.5 },
                    px: { xs: 1, md: 2 },
                  }}
                >
                  <Box
                    sx={{
                      position: "absolute",
                      right: 0,
                      top: 0,
                      bottom: 0,
                      width: `${getBarWidth(unit.ask_size)}%`,
                      bgcolor: "error.main",
                      opacity: 0.15,
                      zIndex: 0,
                      transition: "width 0.2s ease",
                    }}
                  />
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    sx={{
                      position: "relative",
                      zIndex: 1,
                      fontSize: { xs: "0.75rem", md: "0.875rem" },
                    }}
                  >
                    {formatVolume(unit.ask_size)}
                  </Typography>
                </TableCell>

                {/* 가격 */}
                <TableCell
                  align="center"
                  sx={{
                    fontWeight: 700,
                    fontSize: { xs: "0.75rem", md: "0.9rem" },
                    py: { xs: 1, md: 1.5 },
                    px: { xs: 0.5, md: 2 },
                    color:
                      unit.ask_price > unit.bid_price
                        ? "error.main"
                        : "success.main",
                  }}
                >
                  ₩{formatPrice(unit.ask_price)}
                </TableCell>

                {/* 매수 */}
                <TableCell
                  align="right"
                  sx={{
                    position: "relative",
                    bgcolor: "background.paper",
                    py: { xs: 1, md: 1.5 },
                    px: { xs: 1, md: 2 },
                  }}
                >
                  <Box
                    sx={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: `${getBarWidth(unit.bid_size)}%`,
                      bgcolor: "success.main",
                      opacity: 0.15,
                      zIndex: 0,
                      transition: "width 0.2s ease",
                    }}
                  />
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    sx={{
                      position: "relative",
                      zIndex: 1,
                      fontSize: { xs: "0.75rem", md: "0.875rem" },
                    }}
                  >
                    {formatVolume(unit.bid_size)}
                  </Typography>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
}

export default OrderBook;
