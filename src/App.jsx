import { useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import theme from "./theme/theme";
import Layout from "./components/common/Layout";
import Dashboard from "./pages/Dashboard";
import Trading from "./pages/Trading";
import Portfolio from "./pages/Portfolio";
import Settings from "./pages/Settings";
import useApiKeyStore from "./store/apiKeyStore";
import useMarketStore from "./store/marketStore";

function App() {
  const { initialize: initializeApiKeys } = useApiKeyStore();
  const { loadFavorites } = useMarketStore();

  // 앱 초기화
  useEffect(() => {
    initializeApiKeys();
    loadFavorites();
  }, [initializeApiKeys, loadFavorites]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ display: "flex", minHeight: "100vh" }}>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/trading" element={<Trading />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
