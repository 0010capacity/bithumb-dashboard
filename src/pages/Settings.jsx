import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Card,
  TextField,
  Button,
  FormControlLabel,
  Checkbox,
  Alert,
  IconButton,
  InputAdornment,
  Divider,
  Stack,
  Link,
  CircularProgress,
  Chip,
  Collapse,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import SaveIcon from "@mui/icons-material/Save";
import DeleteIcon from "@mui/icons-material/Delete";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SecurityIcon from "@mui/icons-material/Security";
import WarningIcon from "@mui/icons-material/Warning";
import InfoIcon from "@mui/icons-material/Info";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import useApiKeyStore from "../store/apiKeyStore";
import { privateApi } from "../services/bithumbApi";

function Settings() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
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
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [activeStep, setActiveStep] = useState(0);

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
    setTestResult(null);
  };

  const handleTestKeys = async () => {
    if (!accessKey || !secretKey) {
      setTestResult({
        success: false,
        message: "Access Key와 Secret Key를 모두 입력해주세요.",
      });
      return;
    }

    setTesting(true);
    setTestResult(null);

    try {
      const endpoints = [
        {
          name: "전체 계좌 조회",
          path: "/v1/accounts",
          params: {},
        },
        {
          name: "주문 가능 정보",
          path: "/v1/orders/chance",
          params: { market: "KRW-BTC" },
        },
        {
          name: "주문 리스트 조회",
          path: "/v1/orders",
          params: { market: "KRW-BTC", page: 1, limit: 1, order_by: "desc" },
        },
      ];

      const results = [];
      for (const endpoint of endpoints) {
        try {
          await privateApi.get(
            endpoint.path,
            accessKey,
            secretKey,
            endpoint.params,
          );
          results.push({
            endpoint: endpoint.name,
            success: true,
            status: "✅",
            message: "성공",
          });
        } catch (error) {
          results.push({
            endpoint: endpoint.name,
            success: false,
            status: "❌",
            message: error?.message || error?.code || "실패",
          });
        }
      }

      const successCount = results.filter((r) => r.success).length;
      const allSuccess = successCount === results.length;

      setTestResult({
        success: allSuccess,
        message: allSuccess
          ? "모든 테스트 통과! API 키가 정상 작동합니다."
          : `${successCount}/${results.length} 테스트 통과`,
        results: results,
      });
    } catch (error) {
      setTestResult({
        success: false,
        message: error?.message || "API 키 검증 실패",
        error: error,
      });
    } finally {
      setTesting(false);
    }
  };

  const isModified =
    accessKey !== storedAccessKey ||
    secretKey !== storedSecretKey ||
    saveToStorage !== storedInLocal;

  const steps = [
    {
      label: "빗썸 웹사이트 접속",
      description: "www.bithumb.com에 로그인하세요",
    },
    {
      label: "API 관리 페이지 이동",
      description: "마이페이지 → API 관리로 이동하세요",
    },
    {
      label: "API 키 생성",
      description: "읽기 및 거래 권한만 부여하여 생성하세요",
    },
    {
      label: "키 입력 및 저장",
      description: "발급받은 키를 아래에 입력하고 저장하세요",
    },
  ];

  return (
    <Box sx={{ pb: { xs: 3, md: 4 } }}>
      <Box sx={{ mb: { xs: 3, md: 4 } }}>
        <Typography
          variant={{ xs: "h5", md: "h4" }}
          fontWeight={800}
          gutterBottom
        >
          설정
        </Typography>
        <Typography
          variant="body2"
          color="text.tertiary"
          sx={{ display: { xs: "none", sm: "block" } }}
        >
          빗썸 API 키 관리 및 앱 설정
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "2fr 1fr" },
          gap: { xs: 2, md: 3 },
        }}
      >
        {/* 왼쪽: API 키 입력 */}
        <Stack spacing={3}>
          {/* API 키 상태 */}
          {hasKeys() && !isModified && (
            <Alert
              severity="success"
              icon={<CheckCircleIcon />}
              sx={{
                bgcolor: "rgba(76, 175, 80, 0.15)",
                border: "1px solid",
                borderColor: "success.main",
              }}
            >
              <Typography variant="body2" fontWeight={600}>
                API 키가 정상적으로 저장되어 있습니다
              </Typography>
              <Typography variant="caption" color="text.secondary">
                저장 위치: {storedInLocal ? "LocalStorage" : "세션 메모리"}
              </Typography>
            </Alert>
          )}

          {/* 보안 경고 */}
          <Card
            sx={{
              p: 3,
              background:
                "linear-gradient(135deg, rgba(244, 67, 54, 0.15) 0%, rgba(244, 67, 54, 0.05) 100%)",
              border: "2px solid",
              borderColor: "error.main",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <WarningIcon
                sx={{ color: "error.main", fontSize: 28, mr: 1.5 }}
              />
              <Typography variant="h6" fontWeight={700} color="error.main">
                보안 주의사항
              </Typography>
            </Box>
            <Stack spacing={1}>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                <SecurityIcon
                  sx={{ fontSize: 18, color: "error.main", mt: 0.2 }}
                />
                <Typography variant="body2">
                  API 키는 안전하게 보관하세요
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                <SecurityIcon
                  sx={{ fontSize: 18, color: "error.main", mt: 0.2 }}
                />
                <Typography variant="body2">
                  <strong>출금 권한이 있는 키는 절대 사용하지 마세요</strong>
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                <SecurityIcon
                  sx={{ fontSize: 18, color: "error.main", mt: 0.2 }}
                />
                <Typography variant="body2">
                  키가 노출되었다면 즉시 재발급하세요
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1 }}>
                <SecurityIcon
                  sx={{ fontSize: 18, color: "error.main", mt: 0.2 }}
                />
                <Typography variant="body2">
                  이 앱은 서버를 거치지 않고 브라우저에서 직접 API를 호출합니다
                </Typography>
              </Box>
            </Stack>
          </Card>

          {/* API 키 입력 카드 */}
          <Card>
            <Box
              sx={{
                p: 3,
                borderBottom: 1,
                borderColor: "divider",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <VpnKeyIcon sx={{ color: "primary.main", fontSize: 28 }} />
              <Typography variant="h6" fontWeight={700}>
                API 키 입력
              </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              <Stack spacing={3}>
                <TextField
                  label="Access Key"
                  fullWidth
                  value={accessKey}
                  onChange={(e) => setAccessKey(e.target.value)}
                  type={showAccessKey ? "text" : "password"}
                  placeholder="빗썸에서 발급받은 Access Key"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <VpnKeyIcon sx={{ color: "text.tertiary" }} />
                      </InputAdornment>
                    ),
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
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "background.default",
                    },
                  }}
                />

                <TextField
                  label="Secret Key"
                  fullWidth
                  value={secretKey}
                  onChange={(e) => setSecretKey(e.target.value)}
                  type={showSecretKey ? "text" : "password"}
                  placeholder="빗썸에서 발급받은 Secret Key"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <VpnKeyIcon sx={{ color: "text.tertiary" }} />
                      </InputAdornment>
                    ),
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
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      bgcolor: "background.default",
                    },
                  }}
                />

                <Card
                  sx={{
                    p: 2,
                    bgcolor: "background.default",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={saveToStorage}
                        onChange={(e) => setSaveToStorage(e.target.checked)}
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          LocalStorage에 저장
                        </Typography>
                        <Typography variant="caption" color="text.tertiary">
                          브라우저를 닫아도 유지됩니다. 체크하지 않으면 세션
                          종료 시 삭제됩니다.
                        </Typography>
                      </Box>
                    }
                  />
                </Card>

                <Collapse in={saved}>
                  <Alert
                    severity="success"
                    icon={<CheckCircleIcon />}
                    sx={{ borderRadius: 2 }}
                  >
                    API 키가 성공적으로 저장되었습니다
                  </Alert>
                </Collapse>

                <Stack direction="row" spacing={2}>
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    disabled={!accessKey || !secretKey || !isModified}
                    fullWidth
                    sx={{
                      fontWeight: 700,
                      py: 1.5,
                      bgcolor: "primary.main",
                      "&:hover": {
                        bgcolor: "primary.dark",
                      },
                    }}
                  >
                    저장
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={handleDelete}
                    disabled={!hasKeys()}
                    fullWidth
                    sx={{
                      fontWeight: 700,
                      py: 1.5,
                      borderWidth: 2,
                      "&:hover": {
                        borderWidth: 2,
                      },
                    }}
                  >
                    삭제
                  </Button>
                </Stack>

                <Divider />

                <Button
                  variant="outlined"
                  size="large"
                  startIcon={
                    testing ? (
                      <CircularProgress size={20} />
                    ) : (
                      <CheckCircleIcon />
                    )
                  }
                  onClick={handleTestKeys}
                  disabled={!accessKey || !secretKey || testing}
                  fullWidth
                  sx={{
                    fontWeight: 700,
                    py: 1.5,
                    borderWidth: 2,
                    "&:hover": {
                      borderWidth: 2,
                    },
                  }}
                >
                  {testing ? "테스트 중..." : "API 키 테스트"}
                </Button>

                <Collapse in={!!testResult}>
                  <Alert
                    severity={testResult?.success ? "success" : "error"}
                    sx={{ borderRadius: 2 }}
                  >
                    <Typography variant="body2" fontWeight={700} gutterBottom>
                      {testResult?.message}
                    </Typography>
                    {testResult?.results && (
                      <Stack spacing={1} sx={{ mt: 2 }}>
                        {testResult.results.map((result, index) => (
                          <Box
                            key={index}
                            sx={{
                              p: 1.5,
                              bgcolor: result.success
                                ? "rgba(76, 175, 80, 0.15)"
                                : "rgba(244, 67, 54, 0.15)",
                              borderRadius: 1,
                              borderLeft: `3px solid`,
                              borderColor: result.success
                                ? "success.main"
                                : "error.main",
                            }}
                          >
                            <Typography
                              variant="caption"
                              fontWeight={700}
                              display="block"
                            >
                              {result.status} {result.endpoint}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                            >
                              {result.message}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    )}
                  </Alert>
                </Collapse>
              </Stack>
            </Box>
          </Card>
        </Stack>

        {/* 오른쪽: 가이드 */}
        <Stack spacing={3}>
          {/* API 키 발급 가이드 */}
          <Card>
            <Box
              sx={{
                p: 3,
                borderBottom: 1,
                borderColor: "divider",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              <InfoIcon sx={{ color: "primary.main", fontSize: 28 }} />
              <Typography variant="h6" fontWeight={700}>
                API 키 발급 방법
              </Typography>
            </Box>
            <Box sx={{ p: 3 }}>
              <Stepper activeStep={activeStep} orientation="vertical">
                {steps.map((step, index) => (
                  <Step key={step.label}>
                    <StepLabel
                      onClick={() => setActiveStep(index)}
                      sx={{ cursor: "pointer" }}
                    >
                      <Typography variant="body2" fontWeight={700}>
                        {step.label}
                      </Typography>
                    </StepLabel>
                    <StepContent>
                      <Typography variant="body2" color="text.secondary">
                        {step.description}
                      </Typography>
                      {index === 1 && (
                        <Button
                          size="small"
                          endIcon={<OpenInNewIcon />}
                          href="https://www.bithumb.com/react/api-support/management-api"
                          target="_blank"
                          rel="noopener noreferrer"
                          sx={{ mt: 1, fontWeight: 600 }}
                        >
                          API 관리 페이지 열기
                        </Button>
                      )}
                      <Box sx={{ mb: 2 }}>
                        <Button
                          variant="contained"
                          size="small"
                          onClick={() => setActiveStep(index + 1)}
                          sx={{ mt: 1, mr: 1, fontWeight: 600 }}
                        >
                          {index === steps.length - 1 ? "완료" : "다음"}
                        </Button>
                        {index > 0 && (
                          <Button
                            size="small"
                            onClick={() => setActiveStep(index - 1)}
                            sx={{ mt: 1 }}
                          >
                            이전
                          </Button>
                        )}
                      </Box>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>
            </Box>
          </Card>

          {/* 추가 정보 */}
          <Card sx={{ p: 3, bgcolor: "background.default" }}>
            <Typography variant="body2" fontWeight={700} gutterBottom>
              권한 설정 가이드
            </Typography>
            <Stack spacing={1.5} sx={{ mt: 2 }}>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Chip
                  label="✅"
                  size="small"
                  sx={{
                    bgcolor: "success.main",
                    color: "white",
                    fontWeight: 700,
                  }}
                />
                <Typography variant="body2">자산 조회 (읽기)</Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Chip
                  label="✅"
                  size="small"
                  sx={{
                    bgcolor: "success.main",
                    color: "white",
                    fontWeight: 700,
                  }}
                />
                <Typography variant="body2">주문 조회 (읽기)</Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Chip
                  label="✅"
                  size="small"
                  sx={{
                    bgcolor: "success.main",
                    color: "white",
                    fontWeight: 700,
                  }}
                />
                <Typography variant="body2">주문 생성/취소 (거래)</Typography>
              </Box>
              <Box sx={{ display: "flex", gap: 1 }}>
                <Chip
                  label="❌"
                  size="small"
                  sx={{
                    bgcolor: "error.main",
                    color: "white",
                    fontWeight: 700,
                  }}
                />
                <Typography variant="body2" fontWeight={700}>
                  출금 권한 (절대 부여하지 마세요!)
                </Typography>
              </Box>
            </Stack>
          </Card>

          {/* 앱 정보 */}
          <Card sx={{ p: 3 }}>
            <Typography variant="body2" fontWeight={700} gutterBottom>
              앱 정보
            </Typography>
            <Stack spacing={1} sx={{ mt: 2 }}>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="caption" color="text.tertiary">
                  버전
                </Typography>
                <Chip label="v1.0.0" size="small" />
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="caption" color="text.tertiary">
                  API 버전
                </Typography>
                <Chip label="Upbit v1" size="small" />
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="caption" color="text.tertiary">
                  라이선스
                </Typography>
                <Chip label="MIT" size="small" />
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Typography variant="caption" color="text.tertiary">
                  저장소
                </Typography>
                <Link
                  href="https://github.com/0010capacity/bithumb-dashboard"
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ fontSize: "0.75rem", fontWeight: 600 }}
                >
                  GitHub
                </Link>
              </Box>
            </Stack>
          </Card>
        </Stack>
      </Box>
    </Box>
  );
}

export default Settings;
