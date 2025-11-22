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
  Chip,
  CircularProgress,
  Alert,
} from "@mui/material";
import { getTradesTicks } from "../../services/publicApi";
import { formatPrice, formatVolume, formatTime } from "../../utils/apiHelpers";

function TradeHistory({ market, limit = 30 }) {
  const [trades, setTrades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!market) {
      setLoading(false);
      return;
    }

    const fetchTrades = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getTradesTicks(market, { count: limit });
        setTrades(data || []);
      } catch (err) {
        console.error("체결 내역 조회 실패:", err);
        setError("체결 내역을 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchTrades();

    // 2초마다 체결 내역 업데이트
    const interval = setInterval(fetchTrades, 2000);

    return () => clearInterval(interval);
  }, [market, limit]);

  if (!market) {
    return (
      <Card sx={{ p: 3 }}>
        <Typography variant="body2" color="text.tertiary" align="center">
          마켓을 선택해주세요
        </Typography>
      </Card>
    );
  }

  if (loading && trades.length === 0) {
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

  if (trades.length === 0) {
    return (
      <Card sx={{ p: 3 }}>
        <Typography variant="body2" color="text.tertiary" align="center">
          체결 내역이 없습니다
        </Typography>
      </Card>
    );
  }

  return (
    <Card>
      <Box sx={{ p: 2.5, borderBottom: 1, borderColor: "divider" }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          체결 내역
        </Typography>
        <Typography variant="caption" color="text.tertiary" fontWeight={500}>
          실시간 • 최근 {limit}건
        </Typography>
      </Box>

      <TableContainer sx={{ maxHeight: 600 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell width="25%" sx={{ fontWeight: 600 }}>
                시간
              </TableCell>
              <TableCell align="right" width="35%" sx={{ fontWeight: 600 }}>
                가격
              </TableCell>
              <TableCell align="right" width="30%" sx={{ fontWeight: 600 }}>
                수량
              </TableCell>
              <TableCell align="center" width="10%" sx={{ fontWeight: 600 }}>
                구분
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {trades.map((trade, index) => {
              const isBuy = trade.ask_bid === "BID";
              const color = isBuy ? "success.main" : "error.main";
              const bgColor = isBuy
                ? "rgba(76, 175, 80, 0.08)"
                : "rgba(244, 67, 54, 0.08)";

              return (
                <TableRow
                  key={`${trade.sequential_id}-${index}`}
                  sx={{
                    "&:hover": {
                      bgcolor: bgColor,
                    },
                  }}
                >
                  <TableCell sx={{ py: 1.5 }}>
                    <Typography
                      variant="body2"
                      color="text.tertiary"
                      fontWeight={500}
                    >
                      {formatTime(trade.timestamp)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ py: 1.5 }}>
                    <Typography variant="body2" fontWeight={700} sx={{ color }}>
                      ₩{formatPrice(trade.trade_price)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ py: 1.5 }}>
                    <Typography variant="body2" fontWeight={600}>
                      {formatVolume(trade.trade_volume)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" sx={{ py: 1.5 }}>
                    <Box
                      sx={{
                        display: "inline-block",
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        bgcolor: color,
                        color: "white",
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        minWidth: 36,
                      }}
                    >
                      {isBuy ? "매수" : "매도"}
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );
}

export default TradeHistory;
