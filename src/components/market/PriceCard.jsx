import { Box, Card, Typography, Skeleton } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import {
  formatPrice,
  formatChangeRate,
  formatChangePrice,
  getChangeColor,
} from '../../utils/apiHelpers';

function PriceCard({ ticker, market, loading = false }) {
  if (loading) {
    return (
      <Card sx={{ p: 3 }}>
        <Skeleton variant="text" width="60%" height={32} />
        <Skeleton variant="text" width="80%" height={48} sx={{ my: 1 }} />
        <Skeleton variant="text" width="40%" height={24} />
      </Card>
    );
  }

  if (!ticker) {
    return (
      <Card sx={{ p: 3 }}>
        <Typography variant="body2" color="text.tertiary">
          가격 정보를 불러올 수 없습니다
        </Typography>
      </Card>
    );
  }

  const isRise = ticker.change === 'RISE';
  const isFall = ticker.change === 'FALL';
  const changeColor = getChangeColor(ticker.change);

  return (
    <Card sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {market?.korean_name || ticker.market}
          </Typography>
          <Typography variant="h4" fontWeight={600} sx={{ my: 1 }}>
            ₩{formatPrice(ticker.trade_price)}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {isRise && <TrendingUpIcon sx={{ fontSize: 20, color: changeColor }} />}
            {isFall && <TrendingDownIcon sx={{ fontSize: 20, color: changeColor }} />}
            <Typography variant="body2" fontWeight={600} sx={{ color: changeColor }}>
              {formatChangeRate(ticker.signed_change_rate)}
            </Typography>
            <Typography variant="body2" sx={{ color: changeColor }}>
              {formatChangePrice(ticker.signed_change_price)}
            </Typography>
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 2,
          mt: 3,
          pt: 3,
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        <Box>
          <Typography variant="caption" color="text.tertiary">
            고가
          </Typography>
          <Typography variant="body2" fontWeight={500}>
            ₩{formatPrice(ticker.high_price)}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.tertiary">
            저가
          </Typography>
          <Typography variant="body2" fontWeight={500}>
            ₩{formatPrice(ticker.low_price)}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.tertiary">
            시가
          </Typography>
          <Typography variant="body2" fontWeight={500}>
            ₩{formatPrice(ticker.opening_price)}
          </Typography>
        </Box>
        <Box>
          <Typography variant="caption" color="text.tertiary">
            전일종가
          </Typography>
          <Typography variant="body2" fontWeight={500}>
            ₩{formatPrice(ticker.prev_closing_price)}
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          mt: 2,
          pt: 2,
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="caption" color="text.tertiary">
            52주 최고
          </Typography>
          <Typography variant="caption" fontWeight={500}>
            ₩{formatPrice(ticker.highest_52_week_price)}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="caption" color="text.tertiary">
            52주 최저
          </Typography>
          <Typography variant="caption" fontWeight={500}>
            ₩{formatPrice(ticker.lowest_52_week_price)}
          </Typography>
        </Box>
      </Box>
    </Card>
  );
}

export default PriceCard;
