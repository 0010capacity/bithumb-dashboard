import { useState, useEffect } from 'react';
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
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import useMarketStore from '../../store/marketStore';
import { getMarkets, getTicker } from '../../services/publicApi';
import {
  formatPrice,
  formatChangeRate,
  formatCompactNumber,
  getChangeColor,
} from '../../utils/apiHelpers';

function MarketList() {
  const [searchKeyword, setSearchKeyword] = useState('');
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
        const krwMarkets = marketsData.filter(m => m.market.startsWith('KRW-'));
        setMarkets(krwMarkets);

        // 현재가 정보 조회
        const marketCodes = krwMarkets.map(m => m.market);
        if (marketCodes.length > 0) {
          const tickersData = await getTicker(marketCodes);
          setTickers(tickersData);
        }
      } catch (err) {
        console.error('데이터 로드 실패:', err);
        setError('시장 데이터를 불러오는데 실패했습니다.');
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
        const marketCodes = markets.map(m => m.market);
        const tickersData = await getTicker(marketCodes);
        setTickers(tickersData);
      } catch (err) {
        console.error('현재가 업데이트 실패:', err);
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
  const favoriteMarkets = filteredMarkets.filter(m => isFavorite(m.market));
  const regularMarkets = filteredMarkets.filter(m => !isFavorite(m.market));

  // 거래량 순으로 정렬
  const sortByVolume = (a, b) => {
    const tickerA = tickers[a.market];
    const tickerB = tickers[b.market];
    if (!tickerA || !tickerB) return 0;
    return (tickerB.acc_trade_price_24h || 0) - (tickerA.acc_trade_price_24h || 0);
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
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 400 }}>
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

  return (
    <Card>
      <Box sx={{ p: 2 }}>
        <TextField
          fullWidth
          placeholder="코인 검색 (이름, 심볼)"
          value={searchKeyword}
          onChange={(e) => setSearchKeyword(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <TableContainer sx={{ maxHeight: 600 }}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              <TableCell width={50}></TableCell>
              <TableCell>코인</TableCell>
              <TableCell align="right">현재가</TableCell>
              <TableCell align="right">변화율</TableCell>
              <TableCell align="right">거래대금(24h)</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {displayMarkets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} align="center" sx={{ py: 4 }}>
                  <Typography variant="body2" color="text.tertiary">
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
                    hover
                    sx={{
                      cursor: 'pointer',
                      '&:hover': {
                        backgroundColor: 'action.hover',
                      },
                    }}
                    onClick={() => handleMarketClick(market.market)}
                  >
                    <TableCell>
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(market.market);
                        }}
                      >
                        {favorite ? (
                          <StarIcon sx={{ color: 'warning.main' }} />
                        ) : (
                          <StarBorderIcon />
                        )}
                      </IconButton>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {market.korean_name}
                        </Typography>
                        <Typography variant="caption" color="text.tertiary">
                          {market.market}
                        </Typography>
                        {market.market_warning !== 'NONE' && (
                          <Chip
                            label="유의"
                            size="small"
                            color="warning"
                            sx={{ ml: 1, height: 20 }}
                          />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      {ticker ? (
                        <Typography variant="body2" fontWeight={500}>
                          ₩{formatPrice(ticker.trade_price)}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.tertiary">
                          -
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="right">
                      {ticker ? (
                        <Box>
                          <Typography
                            variant="body2"
                            fontWeight={600}
                            sx={{ color: getChangeColor(ticker.change) }}
                          >
                            {formatChangeRate(ticker.signed_change_rate)}
                          </Typography>
                        </Box>
                      ) : (
                        <Typography variant="body2" color="text.tertiary">
                          -
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell align="right">
                      {ticker ? (
                        <Typography variant="body2">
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
}

export default MarketList;
