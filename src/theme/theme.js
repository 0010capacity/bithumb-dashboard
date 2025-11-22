import { createTheme } from '@mui/material/styles';

// 색상 팔레트 정의
const colors = {
  background: {
    primary: '#000000',
    secondary: '#0a0a0a',
    tertiary: '#121212',
    paper: '#1a1a1a',
  },
  text: {
    primary: '#ffffff',
    secondary: '#e0e0e0',
    tertiary: '#9e9e9e',
    disabled: '#666666',
  },
  accent: {
    buy: '#4caf50',
    buyLight: '#66bb6a',
    buyDark: '#388e3c',
    sell: '#f44336',
    sellLight: '#ef5350',
    sellDark: '#d32f2f',
    primary: '#2196f3',
    primaryLight: '#42a5f5',
    primaryDark: '#1976d2',
  },
  border: {
    primary: '#2a2a2a',
    secondary: '#3a3a3a',
  },
};

// MUI 다크 테마 생성
const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: colors.accent.primary,
      light: colors.accent.primaryLight,
      dark: colors.accent.primaryDark,
    },
    secondary: {
      main: colors.accent.buy,
      light: colors.accent.buyLight,
      dark: colors.accent.buyDark,
    },
    error: {
      main: colors.accent.sell,
      light: colors.accent.sellLight,
      dark: colors.accent.sellDark,
    },
    success: {
      main: colors.accent.buy,
      light: colors.accent.buyLight,
      dark: colors.accent.buyDark,
    },
    background: {
      default: colors.background.primary,
      paper: colors.background.paper,
    },
    text: {
      primary: colors.text.primary,
      secondary: colors.text.secondary,
      disabled: colors.text.disabled,
    },
    divider: colors.border.primary,
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
    h1: {
      fontSize: '2.5rem',
      fontWeight: 600,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 600,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 500,
    },
    body1: {
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    body2: {
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    button: {
      textTransform: 'none',
      fontWeight: 500,
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarWidth: 'thin',
          '&::-webkit-scrollbar': {
            width: '8px',
            height: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: colors.background.secondary,
          },
          '&::-webkit-scrollbar-thumb': {
            background: colors.border.secondary,
            borderRadius: '4px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            background: colors.text.tertiary,
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 24px',
          fontSize: '0.9375rem',
          fontWeight: 500,
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: colors.background.paper,
          borderRadius: 12,
          border: `1px solid ${colors.border.primary}`,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: colors.background.paper,
          borderRadius: 12,
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            backgroundColor: colors.background.secondary,
            '& fieldset': {
              borderColor: colors.border.primary,
            },
            '&:hover fieldset': {
              borderColor: colors.border.secondary,
            },
            '&.Mui-focused fieldset': {
              borderColor: colors.accent.primary,
            },
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: `1px solid ${colors.border.primary}`,
        },
        head: {
          fontWeight: 600,
          backgroundColor: colors.background.secondary,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundImage: 'none',
          backgroundColor: colors.background.paper,
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: colors.background.paper,
          borderBottom: `1px solid ${colors.border.primary}`,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundImage: 'none',
          backgroundColor: colors.background.paper,
          borderRight: `1px solid ${colors.border.primary}`,
        },
      },
    },
  },
  shape: {
    borderRadius: 8,
  },
  spacing: 8,
});

export default theme;
export { colors };
