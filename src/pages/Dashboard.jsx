import { Box, Grid, Typography, Paper } from '@mui/material';

function Dashboard() {
  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
        대시보드
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6} lg={3}>
          <Paper
            sx={{
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              height: 140,
            }}
          >
            <Typography variant="body2" color="text.secondary" gutterBottom>
              총 자산
            </Typography>
            <Typography variant="h4" sx={{ mb: 1, fontWeight: 600 }}>
              ₩0
            </Typography>
            <Typography variant="body2" color="text.tertiary">
              API 키를 설정해주세요
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6} lg={3}>
          <Paper
            sx={{
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              height: 140,
            }}
          >
            <Typography variant="body2" color="text.secondary" gutterBottom>
              보유 코인
            </Typography>
            <Typography variant="h4" sx={{ mb: 1, fontWeight: 600 }}>
              0
            </Typography>
            <Typography variant="body2" color="text.tertiary">
              종목
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6} lg={3}>
          <Paper
            sx={{
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              height: 140,
            }}
          >
            <Typography variant="body2" color="text.secondary" gutterBottom>
              오늘 수익률
            </Typography>
            <Typography variant="h4" sx={{ mb: 1, fontWeight: 600, color: 'success.main' }}>
              +0.00%
            </Typography>
            <Typography variant="body2" color="text.tertiary">
              ₩0
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6} lg={3}>
          <Paper
            sx={{
              p: 3,
              display: 'flex',
              flexDirection: 'column',
              height: 140,
            }}
          >
            <Typography variant="body2" color="text.secondary" gutterBottom>
              미체결 주문
            </Typography>
            <Typography variant="h4" sx={{ mb: 1, fontWeight: 600 }}>
              0
            </Typography>
            <Typography variant="body2" color="text.tertiary">
              건
            </Typography>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3, minHeight: 300 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
              시장 동향
            </Typography>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minHeight: 250,
              }}
            >
              <Typography variant="body1" color="text.tertiary">
                시장 데이터를 불러오는 중...
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

export default Dashboard;
