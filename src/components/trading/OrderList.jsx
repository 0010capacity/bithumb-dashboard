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
  IconButton,
  CircularProgress,
  Alert,
  Button,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import CancelIcon from '@mui/icons-material/Cancel';
import useApiKeyStore from '../../store/apiKeyStore';
import { getOrders, cancelOrder } from '../../services/privateApi';
import {
  formatPrice,
  formatVolume,
  formatDateTime,
  getOrderStateText,
  getOrderTypeText,
  getOrderSideText,
  getOrderSideColor,
} from '../../utils/apiHelpers';

function OrderList({ market = null, limit = 20 }) {
  const { hasKeys } = useApiKeyStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stateFilter, setStateFilter] = useState('wait');
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrders = async () => {
    if (!hasKeys()) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const options = {
        state: stateFilter,
        limit,
      };

      if (market) {
        options.market = market;
      }

      const ordersData = await getOrders(options);
      setOrders(ordersData || []);
    } catch (err) {
      console.error('주문 내역 조회 실패:', err);
      setError(err.message || '주문 내역을 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [stateFilter, market]);

  // 주기적 업데이트 (미체결 주문만)
  useEffect(() => {
    if (stateFilter !== 'wait') return;

    const interval = setInterval(() => {
      loadOrders();
    }, 10000); // 10초마다

    return () => clearInterval(interval);
  }, [stateFilter, market]);

  const handleRefresh = () => {
    loadOrders();
  };

  const handleCancelClick = (order) => {
    setSelectedOrder(order);
    setCancelDialogOpen(true);
  };

  const handleCancelConfirm = async () => {
    if (!selectedOrder) return;

    try {
      setCancelling(true);
      await cancelOrder(selectedOrder.uuid);

      // 성공 시 목록 새로고침
      await loadOrders();
      setCancelDialogOpen(false);
      setSelectedOrder(null);
    } catch (err) {
      console.error('주문 취소 실패:', err);
      setError(err.message || '주문 취소에 실패했습니다.');
    } finally {
      setCancelling(false);
    }
  };

  const handleStateFilterChange = (event, newValue) => {
    setStateFilter(newValue);
  };

  if (!hasKeys()) {
    return (
      <Card sx={{ p: 3 }}>
        <Alert severity="info">
          API 키를 설정하면 주문 내역을 확인할 수 있습니다.
        </Alert>
      </Card>
    );
  }

  return (
    <Card>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          p: 2,
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Typography variant="h6" fontWeight={600}>
          주문 내역
        </Typography>
        <IconButton onClick={handleRefresh} size="small" disabled={loading}>
          <RefreshIcon />
        </IconButton>
      </Box>

      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <Tabs
          value={stateFilter}
          onChange={handleStateFilterChange}
          variant="fullWidth"
        >
          <Tab label="미체결" value="wait" />
          <Tab label="체결완료" value="done" />
          <Tab label="취소됨" value="cancel" />
        </Tabs>
      </Box>

      {error && (
        <Box sx={{ p: 2 }}>
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        </Box>
      )}

      {loading && orders.length === 0 ? (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            py: 4,
          }}
        >
          <CircularProgress size={32} />
        </Box>
      ) : orders.length === 0 ? (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="body2" color="text.tertiary">
            {stateFilter === 'wait' ? '미체결 주문이 없습니다' : '주문 내역이 없습니다'}
          </Typography>
        </Box>
      ) : (
        <TableContainer sx={{ maxHeight: 500 }}>
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>시간</TableCell>
                <TableCell>마켓</TableCell>
                <TableCell align="center">구분</TableCell>
                <TableCell align="center">타입</TableCell>
                <TableCell align="right">가격</TableCell>
                <TableCell align="right">수량</TableCell>
                <TableCell align="right">체결</TableCell>
                <TableCell align="center">상태</TableCell>
                {stateFilter === 'wait' && <TableCell align="center">취소</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((order) => {
                const isBuy = order.side === 'bid';
                const sideColor = getOrderSideColor(order.side);
                const executedRate =
                  order.volume && parseFloat(order.volume) > 0
                    ? (parseFloat(order.executed_volume || 0) /
                        parseFloat(order.volume)) *
                      100
                    : 0;

                return (
                  <TableRow key={order.uuid} hover>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {formatDateTime(order.created_at)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight={500}>
                        {order.market}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={getOrderSideText(order.side)}
                        size="small"
                        sx={{
                          bgcolor: sideColor,
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.7rem',
                          height: 20,
                        }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Typography variant="caption">
                        {getOrderTypeText(order.ord_type)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">
                        {order.price && parseFloat(order.price) > 0
                          ? `₩${formatPrice(order.price)}`
                          : '시장가'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2">
                        {formatVolume(order.volume)}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Box>
                        <Typography variant="body2" fontWeight={500}>
                          {formatVolume(order.executed_volume)}
                        </Typography>
                        <Typography variant="caption" color="text.tertiary">
                          {executedRate.toFixed(1)}%
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell align="center">
                      <Chip
                        label={getOrderStateText(order.state)}
                        size="small"
                        color={
                          order.state === 'done'
                            ? 'success'
                            : order.state === 'wait'
                            ? 'primary'
                            : 'default'
                        }
                        sx={{ fontSize: '0.7rem', height: 20 }}
                      />
                    </TableCell>
                    {stateFilter === 'wait' && (
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() => handleCancelClick(order)}
                        >
                          <CancelIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* 주문 취소 확인 다이얼로그 */}
      <Dialog
        open={cancelDialogOpen}
        onClose={() => !cancelling && setCancelDialogOpen(false)}
      >
        <DialogTitle>주문 취소 확인</DialogTitle>
        <DialogContent>
          {selectedOrder && (
            <Box sx={{ minWidth: 300 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                다음 주문을 취소하시겠습니까?
              </Typography>
              <Box sx={{ mt: 2, p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Typography variant="body2">
                  <strong>마켓:</strong> {selectedOrder.market}
                </Typography>
                <Typography variant="body2">
                  <strong>구분:</strong> {getOrderSideText(selectedOrder.side)}
                </Typography>
                <Typography variant="body2">
                  <strong>타입:</strong> {getOrderTypeText(selectedOrder.ord_type)}
                </Typography>
                <Typography variant="body2">
                  <strong>수량:</strong> {formatVolume(selectedOrder.volume)}
                </Typography>
                {selectedOrder.price && parseFloat(selectedOrder.price) > 0 && (
                  <Typography variant="body2">
                    <strong>가격:</strong> ₩{formatPrice(selectedOrder.price)}
                  </Typography>
                )}
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCancelDialogOpen(false)} disabled={cancelling}>
            돌아가기
          </Button>
          <Button
            onClick={handleCancelConfirm}
            variant="contained"
            color="error"
            disabled={cancelling}
          >
            {cancelling ? <CircularProgress size={24} /> : '주문 취소'}
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  );
}

export default OrderList;
