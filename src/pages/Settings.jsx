import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  FormControlLabel,
  Checkbox,
  Alert,
  IconButton,
  InputAdornment,
  Divider,
  Stack,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import useApiKeyStore from "../store/apiKeyStore";

function Settings() {
  const {
    accessKey: storedAccessKey,
    secretKey: storedSecretKey,
    isStored: storedInLocal,
    setApiKeys,
    clearApiKeys,
    hasKeys,
  } = useApiKeyStore();

  const [accessKey, setAccessKey] = useState("");
  const [secretKey, setSecretKey] = useState("");
  const [saveToStorage, setSaveToStorage] = useState(false);
  const [showAccessKey, setShowAccessKey] = useState(false);
  const [showSecretKey, setShowSecretKey] = useState(false);
  const [saved, setSaved] = useState(false);

  // 초기 데이터 로드
  useEffect(() => {
    if (storedAccessKey && storedSecretKey) {
      setAccessKey(storedAccessKey);
      setSecretKey(storedSecretKey);
      setSaveToStorage(storedInLocal);
    }
  }, [storedAccessKey, storedSecretKey, storedInLocal]);

  const handleSave = () => {
    if (accessKey && secretKey) {
      setApiKeys(accessKey, secretKey, saveToStorage);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const handleDelete = () => {
    clearApiKeys();
    setAccessKey("");
    setSecretKey("");
    setSaveToStorage(false);
  };

  const isModified =
    accessKey !== storedAccessKey ||
    secretKey !== storedSecretKey ||
    saveToStorage !== storedInLocal;

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
        설정
      </Typography>

      <Paper sx={{ p: 4, maxWidth: 800 }}>
        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          API 키 관리
        </Typography>

        {hasKeys() && !isModified && (
          <Alert severity="success" sx={{ mb: 3 }} icon={<CheckCircleIcon />}>
            API 키가 {storedInLocal ? "LocalStorage" : "세션"}에 저장되어
            있습니다
          </Alert>
        )}

        <Alert severity="warning" sx={{ mb: 3 }}>
          <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
            보안 주의사항
          </Typography>
          <Typography variant="body2">
            • API 키는 안전하게 보관하세요
          </Typography>
          <Typography variant="body2">
            • 출금 권한이 있는 키는 사용하지 마세요
          </Typography>
          <Typography variant="body2">
            • 키가 노출되었다면 즉시 재발급하세요
          </Typography>
          <Typography variant="body2">
            • 이 앱은 서버를 거치지 않고 브라우저에서 직접 API를 호출합니다
          </Typography>
        </Alert>

        <Stack spacing={3}>
          <TextField
            label="Access Key"
            fullWidth
            value={accessKey}
            onChange={(e) => setAccessKey(e.target.value)}
            type={showAccessKey ? "text" : "password"}
            placeholder="빗썸에서 발급받은 Access Key를 입력하세요"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowAccessKey(!showAccessKey)}
                    edge="end"
                  >
                    {showAccessKey ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Secret Key"
            fullWidth
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            type={showSecretKey ? "text" : "password"}
            placeholder="빗썸에서 발급받은 Secret Key를 입력하세요"
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowSecretKey(!showSecretKey)}
                    edge="end"
                  >
                    {showSecretKey ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <FormControlLabel
            control={
              <Checkbox
                checked={saveToStorage}
                onChange={(e) => setSaveToStorage(e.target.checked)}
              />
            }
            label={
              <Box>
                <Typography variant="body2">
                  LocalStorage에 저장 (브라우저를 닫아도 유지됩니다)
                </Typography>
                <Typography variant="caption" color="text.tertiary">
                  체크하지 않으면 세션 종료 시 삭제됩니다
                </Typography>
              </Box>
            }
          />

          {saved && (
            <Alert severity="success">API 키가 성공적으로 저장되었습니다</Alert>
          )}

          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSave}
              disabled={!accessKey || !secretKey || !isModified}
              fullWidth
            >
              저장
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleDelete}
              disabled={!hasKeys()}
              fullWidth
            >
              삭제
            </Button>
          </Stack>
        </Stack>

        <Divider sx={{ my: 4 }} />

        <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
          API 키 발급 방법
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          1. 빗썸 웹사이트(www.bithumb.com)에 로그인
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          2. 마이페이지 → API 관리로 이동
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          3. 새 API 키 발급 (읽기 및 거래 권한만 부여)
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          4. 발급받은 Access Key와 Secret Key를 여기에 입력
        </Typography>
        <Typography
          variant="body2"
          color="error.main"
          sx={{ mt: 2, fontWeight: 500 }}
        >
          ⚠️ 출금 권한은 절대 부여하지 마세요!
        </Typography>
      </Paper>
    </Box>
  );
}

export default Settings;
