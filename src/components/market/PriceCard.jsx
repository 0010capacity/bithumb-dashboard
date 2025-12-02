import {
  Box,
  Card,
  Typography,
  Skeleton,
  Stack,
  Chip,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import {
  formatPrice,
  formatChangeRate,
  formatChangePrice,
  formatCompactNumber,
  getChangeColor,
} from "../../utils/apiHelpers";

function PriceCard({ ticker, market, loading = false }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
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
      <Card
        sx={{
          p: 8,
          textAlign: "center",
          border: "2px dashed",
          borderColor: "divider",
          bgcolor: "background.default",
        }}
      >
        <Typography variant="body1" color="text.tertiary">
          가격 정보를 불러올 수 없습니다
        </Typography>
      </Card>
    );
  }

  const isRise = ticker.change === "RISE";
  const isFall = ticker.change === "FALL";
  const changeColor = getChangeColor(ticker.change);

  return (
    <Card
      sx={{
        background: `linear-gradient(135deg, ${
          isRise
            ? "rgba(76, 175, 80, 0.05)"
            : isFall
              ? "rgba(244, 67, 54, 0.05)"
              : "transparent"
        }, transparent)`,
        border: "1px solid",
        borderColor: "divider",
        overflow: "hidden",
      }}
    >
      <Box sx={{ p: { xs: 2, md: 3 } }}>
        {/* 헤더 - 코인명과 마켓코드 */}
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: { xs: 2, md: 3 },
          }}
        >
          <Box>
            <Typography
              variant={{ xs: "h6", md: "h5" }}
              fontWeight={700}
              gutterBottom
            >
              {market?.korean_name || ticker.market}
            </Typography>
            <Typography
              variant="caption"
              color="text.tertiary"
              fontWeight={500}
            >
              {ticker.market}
            </Typography>
          </Box>
          {market?.market_warning !== "NONE" && (
            <Chip
              label="투자유의"
              size="small"
              color="warning"
              sx={{ fontWeight: 600 }}
            />
          )}
        </Box>

        {/* 현재가와 변동률 */}
        <Box sx={{ mb: { xs: 2, md: 3 } }}>
          <Typography
            variant={{ xs: "h4", md: "h3" }}
            fontWeight={800}
            sx={{
              mb: 1,
              letterSpacing: "-0.02em",
              color: changeColor !== "text.primary" ? changeColor : "inherit",
            }}
          >
            ₩{formatPrice(ticker.trade_price)}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            {isRise && (
              <TrendingUpIcon
                sx={{ fontSize: { xs: 20, md: 24 }, color: changeColor }}
              />
            )}
            {isFall && (
              <TrendingDownIcon
                sx={{ fontSize: { xs: 20, md: 24 }, color: changeColor }}
              />
            )}
            <Typography
              variant={{ xs: "body1", md: "h6" }}
              fontWeight={700}
              sx={{ color: changeColor }}
            >
              {formatChangeRate(ticker.signed_change_rate)}
            </Typography>
            <Typography
              variant={{ xs: "body2", md: "body1" }}
              sx={{ color: changeColor }}
            >
              {formatChangePrice(ticker.signed_change_price)}
            </Typography>
          </Box>
        </Box>

        {/* 주요 지표 그리드 */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
            gap: { xs: 1.5, md: 2 },
            p: { xs: 1.5, md: 2 },
            bgcolor: "background.default",
            borderRadius: 2,
            mb: 2,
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
              고가
            </Typography>
            <Typography variant="body2" fontWeight={700} color="error.main">
              ₩{formatPrice(ticker.high_price)}
            </Typography>
          </Box>
          <Box>
            <Typography
              variant="caption"
              color="text.tertiary"
              display="block"
              gutterBottom
              fontWeight={500}
            >
              저가
            </Typography>
            <Typography variant="body2" fontWeight={700} color="primary.main">
              ₩{formatPrice(ticker.low_price)}
            </Typography>
          </Box>
          <Box>
            <Typography
              variant="caption"
              color="text.tertiary"
              display="block"
              gutterBottom
              fontWeight={500}
            >
              시가
            </Typography>
            <Typography variant="body2" fontWeight={700}>
              ₩{formatPrice(ticker.opening_price)}
            </Typography>
          </Box>
          <Box>
            <Typography
              variant="caption"
              color="text.tertiary"
              display="block"
              gutterBottom
              fontWeight={500}
            >
              전일종가
            </Typography>
            <Typography variant="body2" fontWeight={700}>
              ₩{formatPrice(ticker.prev_closing_price)}
            </Typography>
          </Box>
        </Box>

        {/* 거래량 정보 */}
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={{ xs: 1.5, md: 3 }}
          sx={{
            p: { xs: 1.5, md: 2 },
            bgcolor: "background.default",
            borderRadius: 2,
          }}
        >
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="caption"
              color="text.tertiary"
              display="block"
              gutterBottom
              fontWeight={500}
            >
              거래대금 (24h)
            </Typography>
            <Typography variant="body1" fontWeight={700}>
              ₩{formatCompactNumber(ticker.acc_trade_price_24h)}
            </Typography>
          </Box>
          <Box sx={{ flex: 1 }}>
            <Typography
              variant="caption"
              color="text.tertiary"
              display="block"
              gutterBottom
              fontWeight={500}
            >
              거래량 (24h)
            </Typography>
            <Typography variant="body1" fontWeight={700}>
              {formatCompactNumber(ticker.acc_trade_volume_24h)}
            </Typography>
          </Box>
        </Stack>
      </Box>

      {/* 52주 최고/최저 바 */}
      <Box
        sx={{
          p: { xs: 1.5, md: 2 },
          bgcolor: "background.default",
          borderTop: 1,
          borderColor: "divider",
        }}
      >
        <Typography
          variant="caption"
          color="text.tertiary"
          display="block"
          gutterBottom
          fontWeight={600}
        >
          52주 범위
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
          <Typography variant="caption" fontWeight={600} color="primary.main">
            ₩{formatPrice(ticker.lowest_52_week_price)}
          </Typography>
          <Box
            sx={{
              flex: 1,
              height: 6,
              bgcolor: "divider",
              borderRadius: 1,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <Box
              sx={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: `${
                  ((ticker.trade_price - ticker.lowest_52_week_price) /
                    (ticker.highest_52_week_price -
                      ticker.lowest_52_week_price)) *
                  100
                }%`,
                bgcolor: changeColor,
                borderRadius: 1,
                transition: "width 0.3s ease",
              }}
            />
          </Box>
          <Typography variant="caption" fontWeight={600} color="error.main">
            ₩{formatPrice(ticker.highest_52_week_price)}
          </Typography>
        </Box>
      </Box>
    </Card>
  );
}

export default PriceCard;
