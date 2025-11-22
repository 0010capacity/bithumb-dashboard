import { useState, useEffect } from 'react';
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
} from '@mui/material';
import { getTradesTicks } from '../../services/publicApi';
import { formatPrice, formatVolume, formatTime } from '../../utils/apiHelpers';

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
        console.error('체결 내역 조회 실패:', err);
        setError('체결 내역을 불러오는데 실패했습니다.');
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
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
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
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" fontWeight={600}>
          체결 내역
        </Typography>
        <Typography variant="caption" color="text.tertiary">
          최근 {limit}건
        </Typography>
      </Box>

      <TableContainer sx={{ maxHeight: 600 }}>
        <Table size="small" stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell width="25%">시간</TableCell>
              <TableCell align="right" width="35%">
                가격 (KRW)
              </TableCell>
              <TableCell align="right" width="30%">
                수량
              </TableCell>
              <TableCell align="center" width="10%">
                구분
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {trades.map((trade, index) => {
              const isBuy = trade.ask_bid === 'BID';
              const color = isBuy ? 'success.main' : 'error.main';

              return (
                <TableRow key={`${trade.sequential_id}-${index}`} hover>
                  <TableCell>
                    <Typography variant="body2" color="text.secondary">
                      {formatTime(trade.timestamp)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography
                      variant="body2"
                      fontWeight={500}
                      sx={{ color }}
                    >
                      {formatPrice(trade.trade_price)}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2">
                      {formatVolume(trade.trade_volume)}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Chip
                      label={isBuy ? '매수' : '매도'}
                      size="small"
                      sx={{
                        bgcolor: isBuy ? 'success.main' : 'error.main',
                        color: 'white',
                        fontWeight: 600,
                        fontSize: '0.7rem',
                        height: 20,
                      }}
                    />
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
