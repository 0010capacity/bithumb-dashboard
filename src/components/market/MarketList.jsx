import { useState, useEffect } from "react";
import {
  Box,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  InputAdornment,
  IconButton,
  Typography,
  Chip,
  CircularProgress,
  Alert,
  useMediaQuery,
  useTheme,
  Stack,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import StarIcon from "@mui/icons-material/Star";
import StarBorderIcon from "@mui/icons-material/StarBorder";
import useMarketStore from "../../store/marketStore";
import { getMarkets, getTicker } from "../../services/publicApi";
import {
  formatPrice,
  formatChangeRate,
  formatCompactNumber,
  getChangeColor,
} from "../../utils/apiHelpers";

function MarketList() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [searchKeyword, setSearchKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const {
    markets,
    tickers,
    favorites,
    setMarkets,
    setTickers,
    setSelectedMarket,
    toggleFavorite,
    isFavorite,
    loadFavorites,
  } = useMarketStore();

  // 초기 데이터 로드
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        setLoading(true);
        setError(null);

        // 즐겨찾기 불러오기
        loadFavorites();

        // 마켓 목록 조회
        const marketsData = await getMarkets(true);
        const krwMarkets = marketsData.filter((m) =>
          m.market.startsWith("KRW-"),
        );
        setMarkets(krwMarkets);

        // 현재가 정보 조회
        const marketCodes = krwMarkets.map((m) => m.market);
        if (marketCodes.length > 0) {
          const tickersData = await getTicker(marketCodes);
          setTickers(tickersData);
        }
      } catch (err) {
        console.error("데이터 로드 실패:", err);
        setError("시장 데이터를 불러오는데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [setMarkets, setTickers, loadFavorites]);

  // 주기적으로 현재가 업데이트
  useEffect(() => {
    if (markets.length === 0) return;

    const interval = setInterval(async () => {
      try {
        const marketCodes = markets.map((m) => m.market);
        const tickersData = await getTicker(marketCodes);
        setTickers(tickersData);
      } catch (err) {
        console.error("현재가 업데이트 실패:", err);
      }
    }, 5000); // 5초마다 업데이트

    return () => clearInterval(interval);
  }, [markets, setTickers]);

  // 검색 필터링
  const filteredMarkets = markets.filter((market) => {
    if (!searchKeyword) return true;

    const keyword = searchKeyword.toLowerCase();
    return (
      market.korean_name.toLowerCase().includes(keyword) ||
      market.english_name.toLowerCase().includes(keyword) ||
      market.market.toLowerCase().includes(keyword)
    );
  });

  // 즐겨찾기와 일반 마켓 분리 및 정렬
  const favoriteMarkets = filteredMarkets.filter((m) => isFavorite(m.market));
  const regularMarkets = filteredMarkets.filter((m) => !isFavorite(m.market));

  // 거래량 순으로 정렬
  const sortByVolume = (a, b) => {
    const tickerA = tickers[a.market];
    const tickerB = tickers[b.market];
    if (!tickerA || !tickerB) return 0;
    return (
      (tickerB.acc_trade_price_24h || 0) - (tickerA.acc_trade_price_24h || 0)
    );
  };

  favoriteMarkets.sort(sortByVolume);
  regularMarkets.sort(sortByVolume);

  const displayMarkets = [...favoriteMarkets, ...regularMarkets];

  const handleMarketClick = (marketCode) => {
    setSelectedMarket(marketCode);
  };

  if (loading) {
    return (
      <Card sx={{ p: 4 }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: 400,
          }}
        >
          <CircularProgress />
        </Box>
      </Card>
    );
  }

  if (error) {
    return (
      <Card sx={{ p: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Card>
    );
  }

  // 모바일 카드 뷰
  const renderMobileView = () => (
    <Card>
      <Box sx={{ p: 2, borderBottom: 1, borderColor: "divider" }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          마켓
        </Typography>
        <TextField
          fullWidth
          placeholder="코인 검색"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          size="small"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "text.tertiary" }} />
              </InputAdornment>
            ),
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              bgcolor: "background.default",
            },
          }}
        />
      </Box>

      <Box sx={{ maxHeight: 550, overflowY: "auto" }}>
        {displayMarkets.length === 0 ? (
          <Box sx={{ p: 6, textAlign: "center" }}>
            <Typography variant="body1" color="text.tertiary" fontWeight={500}>
              검색 결과가 없습니다
            </Typography>
          </Box>
        ) : (
          displayMarkets.map((market) => {
            const ticker = tickers[market.market];
            const favorite = isFavorite(market.market);

            return (
              <Box
                key={market.market}
                onClick={() => handleMarketClick(market.market)}
                sx={{
                  p: 2,
                  borderBottom: 1,
                  borderColor: "divider",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    bgcolor: favorite
                      ? "rgba(255, 193, 7, 0.08)"
                      : "action.hover",
                  },
                  "&:active": {
                    bgcolor: favorite
                      ? "rgba(255, 193, 7, 0.12)"
                      : "action.selected",
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 1.5,
                  }}
                >
                  {/* 즐겨찾기 아이콘 */}
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleFavorite(market.market);
                    }}
                    sx={{
                      mt: 0.5,
                      transition: "transform 0.2s ease",
                      "&:active": {
                        transform: "scale(1.2)",
                      },
                    }}
                  >
                    {favorite ? (
                      <StarIcon sx={{ color: "warning.main", fontSize: 22 }} />
                    ) : (
                      <StarBorderIcon sx={{ fontSize: 22 }} />
                    )}
                  </IconButton>

                  {/* 코인 정보 */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        mb: 0.5,
                      }}
                    >
                      <Box>
                        <Typography
                          variant="body1"
                          fontWeight={700}
                          sx={{ mb: 0.25 }}
                        >
                          {market.korean_name}
                        </Typography>
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.75,
                          }}
                        >
                          <Typography
                            variant="caption"
                            color="text.tertiary"
                            fontWeight={500}
                          >
                            {market.market.split("-")[1]}
                          </Typography>
                          {market.market_warning !== "NONE" && (
                            <Chip
                              label="유의"
                              size="small"
                              color="warning"
                              sx={{
                                height: 16,
                                fontSize: "0.65rem",
                                fontWeight: 600,
                              }}
                            />
                          )}
                        </Box>
                      </Box>
                      {ticker && (
                        <Box sx={{ textAlign: "right" }}>
                          <Typography variant="body1" fontWeight={700}>
                            ₩{formatPrice(ticker.trade_price)}
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    {ticker && (
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          mt: 1,
                        }}
                      >
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          sx={{ color: getChangeColor(ticker.change) }}
                        >
                          {formatChangeRate(ticker.signed_change_rate)}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.tertiary"
                          fontWeight={600}
                        >
                          ₩{formatCompactNumber(ticker.acc_trade_price_24h)}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              </Box>
            );
          })
        )}
      </Box>
    </Card>
  );

  // 데스크톱 테이블 뷰
  const renderDesktopView = () => (
    <Card>
      <Box sx={{ p: 2.5, borderBottom: 1, borderColor: "divider" }}>
        <Typography variant="h6" fontWeight={700} gutterBottom>
          마켓
        </Typography>
        <TextField
          fullWidth
          placeholder="코인 검색"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          size="small"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "text.tertiary" }} />
              </InputAdornment>
            ),
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              bgcolor: "background.default",
            },
          }}
        />
      </Box>

      <TableContainer sx={{ maxHeight: 550 }}>
        <Table stickyHeader size="small">
          <TableHead>
            <TableRow>
              <TableCell width={40} sx={{ fontWeight: 600 }}></TableCell>
              <TableCell sx={{ fontWeight: 600 }}>코인</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>
                현재가
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>
                변화율
              </TableCell>
              <TableCell align="right" sx={{ fontWeight: 600 }}>
                거래대금
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {displayMarkets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 6 }}>
                  <Typography
                    variant="body1"
                    color="text.tertiary"
                    fontWeight={500}
                  >
                    검색 결과가 없습니다
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              displayMarkets.map((market) => {
                const ticker = tickers[market.market];
                const favorite = isFavorite(market.market);

                return (
                  <TableRow
                    key={market.market}
                    sx={{
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        bgcolor: favorite
                          ? "rgba(255, 193, 7, 0.08)"
                          : "action.hover",
                      },
                    }}
                    onClick={() => handleMarketClick(market.market)}
                  >
                    <TableCell sx={{ py: 1.5 }}>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(market.market);
                        }}
                        sx={{
                          transition: "transform 0.2s ease",
                          "&:hover": {
                            transform: "scale(1.2)",
                          },
                        }}
                      >
                        {favorite ? (
                          <StarIcon
                            sx={{ color: "warning.main", fontSize: 20 }}
                          />
                        ) : (
                          <StarBorderIcon sx={{ fontSize: 20 }} />
                        )}
                      </IconButton>
                    </TableCell>
                    <TableCell sx={{ py: 1.5 }}>
                      <Box>
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          sx={{ mb: 0.5 }}
                        >
                          {market.korean_name}
                        </Typography>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <Typography
                            variant="caption"
                            color="text.tertiary"
                            fontWeight={500}
                          >
                            {market.market.split("-")[1]}
                          </Typography>
                          {market.market_warning !== "NONE" && (
                            <Chip
                              label="유의"
                              size="small"
                              color="warning"
                              sx={{
                                height: 18,
                                fontSize: "0.65rem",
                                fontWeight: 600,
                              }}
                            />
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell align="right" sx={{ py: 1.5 }}>
                      {ticker ? (
                        <Typography variant="body2" fontWeight={700}>
                          ₩{formatPrice(ticker.trade_price)}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.tertiary">
                          -
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="right" sx={{ py: 1.5 }}>
                      {ticker ? (
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          sx={{ color: getChangeColor(ticker.change) }}
                        >
                          {formatChangeRate(ticker.signed_change_rate)}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.tertiary">
                          -
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="right" sx={{ py: 1.5 }}>
                      {ticker ? (
                        <Typography variant="body2" fontWeight={600}>
                          ₩{formatCompactNumber(ticker.acc_trade_price_24h)}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.tertiary">
                          -
                        </Typography>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Card>
  );

  return isMobile ? renderMobileView() : renderDesktopView();
}

export default MarketList;
