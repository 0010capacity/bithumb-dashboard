import { Box, Typography, Paper } from '@mui/material';

function Trading() {
  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
        거래
      </Typography>

      <Paper sx={{ p: 3, minHeight: 400 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 350,
          }}
        >
          <Typography variant="body1" color="text.tertiary">
            거래 기능을 개발 중입니다...
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
}

export default Trading;
