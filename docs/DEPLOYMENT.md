# Bithumb Dashboard - 배포 가이드

## 배포 전 체크리스트

### 1. 필수 확인 사항
- [ ] 모든 기능이 로컬 환경에서 정상 작동하는지 확인
- [ ] API 키 관리 기능이 올바르게 작동하는지 테스트
- [ ] 빌드 에러가 없는지 확인
- [ ] 환경변수 설정 확인
- [ ] .gitignore에 민감한 정보가 제외되어 있는지 확인

### 2. 보안 체크
- [ ] API 키가 코드에 하드코딩되어 있지 않은지 확인
- [ ] LocalStorage 사용에 대한 보안 경고 메시지 표시 확인
- [ ] HTTPS 강제 설정 확인
- [ ] CORS 설정 확인

---

## Firebase Hosting 배포

### 사전 준비

#### 1. Firebase CLI 설치

```bash
npm install -g firebase-tools
```

#### 2. Firebase 로그인

```bash
firebase login
```

브라우저가 열리고 Google 계정으로 로그인합니다.

#### 3. Firebase 프로젝트 생성

1. [Firebase Console](https://console.firebase.google.com/)에 접속
2. "프로젝트 추가" 클릭
3. 프로젝트 이름 입력: `bithumb-dashboard` (또는 원하는 이름)
4. Google Analytics 설정 (선택사항)
5. 프로젝트 생성 완료

#### 4. Firebase 프로젝트 초기화

```bash
# 프로젝트 루트 디렉토리에서 실행
firebase init hosting
```

설정 옵션:
- **Select a default Firebase project**: 방금 생성한 프로젝트 선택
- **What do you want to use as your public directory?**: `dist`
- **Configure as a single-page app?**: `Yes`
- **Set up automatic builds and deploys with GitHub?**: `No` (나중에 설정 가능)
- **File dist/index.html already exists. Overwrite?**: `No`

---

## 배포 프로세스

### 1. 프로덕션 빌드

```bash
npm run build
```

빌드가 완료되면 `dist` 폴더에 최적화된 파일들이 생성됩니다.

### 2. 로컬 테스트 (선택사항)

```bash
npm run preview
```

또는

```bash
firebase serve
```

로컬에서 프로덕션 빌드를 미리 테스트할 수 있습니다.

### 3. Firebase에 배포

```bash
firebase deploy
```

배포가 완료되면 호스팅 URL이 표시됩니다:
```
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/bithumb-dashboard/overview
Hosting URL: https://bithumb-dashboard.web.app
```

### 4. 배포 확인

제공된 URL로 접속하여 애플리케이션이 정상적으로 작동하는지 확인합니다.

---

## 배포 후 설정

### 1. 커스텀 도메인 설정 (선택사항)

Firebase Console에서:
1. Hosting 섹션으로 이동
2. "커스텀 도메인 추가" 클릭
3. 도메인 입력 및 소유권 확인
4. DNS 레코드 설정

### 2. SSL/TLS 인증서

Firebase Hosting은 자동으로 무료 SSL 인증서를 제공합니다.
커스텀 도메인을 추가하면 자동으로 Let's Encrypt 인증서가 발급됩니다.

### 3. 성능 모니터링

Firebase Console에서 Performance 섹션을 활성화하여 앱 성능을 모니터링할 수 있습니다.

---

## 환경별 배포

### 개발 환경

```bash
# 개발용 Firebase 프로젝트로 배포
firebase use dev
firebase deploy
```

### 스테이징 환경

```bash
# 스테이징용 Firebase 프로젝트로 배포
firebase use staging
firebase deploy
```

### 프로덕션 환경

```bash
# 프로덕션 Firebase 프로젝트로 배포
firebase use production
firebase deploy
```

---

## CI/CD 자동화 (GitHub Actions)

### GitHub Actions 워크플로우 설정

`.github/workflows/deploy.yml` 파일 생성:

```yaml
name: Deploy to Firebase Hosting

on:
  push:
    branches:
      - main

jobs:
  build_and_deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Build
        run: npm run build
        
      - name: Deploy to Firebase
        uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: '${{ secrets.GITHUB_TOKEN }}'
          firebaseServiceAccount: '${{ secrets.FIREBASE_SERVICE_ACCOUNT }}'
          channelId: live
          projectId: bithumb-dashboard
```

### GitHub Secrets 설정

1. GitHub 저장소 > Settings > Secrets and variables > Actions
2. `FIREBASE_SERVICE_ACCOUNT` 시크릿 추가
   - Firebase Console > Project Settings > Service Accounts
   - "Generate new private key" 클릭
   - JSON 파일 내용을 시크릿에 추가

---

## 배포 롤백

### 이전 버전으로 롤백

```bash
# 배포 히스토리 확인
firebase hosting:channel:list

# 특정 버전으로 롤백
firebase hosting:clone SOURCE_SITE_ID:SOURCE_CHANNEL_ID TARGET_SITE_ID:live
```

### 빠른 롤백

Firebase Console에서:
1. Hosting 섹션으로 이동
2. Release history 탭 선택
3. 이전 버전 선택
4. "Rollback" 클릭

---

## 성능 최적화

### 1. 빌드 최적화

```javascript
// vite.config.js
export default defineConfig({
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true, // 프로덕션에서 console.log 제거
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          mui: ['@mui/material', '@mui/icons-material'],
          charts: ['recharts'],
        },
      },
    },
  },
});
```

### 2. 캐싱 전략

`firebase.json`의 headers 설정을 통해 정적 파일 캐싱이 이미 설정되어 있습니다.

### 3. 이미지 최적화

- WebP 포맷 사용
- 이미지 lazy loading 적용
- 적절한 이미지 크기 사용

---

## 모니터링 및 분석

### Firebase Analytics 설정

```bash
npm install firebase
```

```javascript
// src/firebase-config.js
import { initializeApp } from 'firebase/app';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  // Firebase Console에서 복사
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
```

### Google Analytics 4 연동

Firebase Console에서 자동으로 Google Analytics 4와 연동됩니다.

---

## 트러블슈팅

### 빌드 에러

```bash
# node_modules 삭제 후 재설치
rm -rf node_modules package-lock.json
npm install

# 캐시 삭제
npm cache clean --force
```

### 배포 에러

```bash
# Firebase 로그인 확인
firebase login --reauth

# 프로젝트 재선택
firebase use --add
```

### CORS 에러

Bithumb API가 CORS를 지원하지 않는 경우, 프록시 서버를 구축하거나 브라우저 확장 프로그램을 사용해야 할 수 있습니다.

---

## 보안 고려사항

### 1. API 키 보호

- API 키는 절대 클라이언트 코드에 하드코딩하지 않습니다
- 사용자가 직접 입력하도록 구현되어 있습니다
- LocalStorage 사용 시 보안 경고를 표시합니다

### 2. Content Security Policy

`index.html`에 CSP 메타 태그 추가:

```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline'; 
               style-src 'self' 'unsafe-inline'; 
               connect-src 'self' https://api.bithumb.com;">
```

### 3. HTTPS 강제

Firebase Hosting은 기본적으로 HTTPS를 강제합니다.

---

## 비용 관리

### Firebase Hosting 무료 티어

- **저장공간**: 10GB
- **전송량**: 월 360MB
- **빌드 시간**: 월 120분

대부분의 개인 프로젝트는 무료 티어로 충분합니다.

### 사용량 모니터링

Firebase Console > Usage and billing에서 실시간 사용량을 확인할 수 있습니다.

---

## 백업 및 복구

### 코드 백업

Git을 통해 자동으로 백업됩니다:

```bash
git push origin main
```

### Firebase 프로젝트 백업

정기적으로 Firebase 프로젝트 설정을 백업하세요:

```bash
firebase projects:list > firebase-projects-backup.txt
```

---

## 추가 리소스

- [Firebase Hosting 문서](https://firebase.google.com/docs/hosting)
- [Vite 프로덕션 빌드 가이드](https://vitejs.dev/guide/build.html)
- [React 프로덕션 배포](https://react.dev/learn/start-a-new-react-project#deploying-to-production)

---

## 지원 및 문의

문제가 발생하면:
1. 프로젝트 GitHub Issues에 등록
2. Firebase 커뮤니티 포럼 활용
3. 로그 파일 확인 (`firebase debug --log`)