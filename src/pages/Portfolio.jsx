import { Box, Typography, Paper, Grid } from '@mui/material';

function Portfolio() {
  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
        포트폴리오
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              총 자산 가치
            </Typography>
            <Typography variant="h3" sx={{ mb: 1, fontWeight: 600 }}>
              ₩0
            </Typography>
            <Typography variant="body2" color="text.secondary">
              API 키를 설정하면 보유 자산을 확인할 수 있습니다
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              자산 분포
            </Typography>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 100,
              }}
            >
              <Typography variant="body2" color="text.tertiary">
                데이터 없음
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              보유 코인
            </Typography>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 300,
              }}
            >
              <Typography variant="body1" color="text.tertiary">
                보유 중인 코인이 없습니다
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Portfolio;
