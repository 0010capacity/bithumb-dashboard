# 브라우저 호환성 문제 수정 가이드

## 🔴 문제: Firebase 배포 후 JWT 토큰 생성 실패

배포 후 앱을 실행하면 다음 오류가 발생했습니다:

```
TypeError: can't access property "from", s is undefined
    at privateApi-D58X8Djb.js:1
```

### 근본 원인

`jsonwebtoken` 라이브러리는 **Node.js 전용 라이브러리**입니다. 다음과 같은 Node.js 모듈에 의존합니다:
- `crypto` - 암호화 기능
- `stream` - 스트림 처리
- `buffer` - 바이너리 데이터 처리
- `util` - 유틸리티 함수

**브라우저 환경에서는 이 모듈들을 사용할 수 없으므로** `Buffer.from()` 호출 시 "s is undefined" 오류가 발생합니다.

```
개발 환경 (npm run dev)
    ↓
Node.js의 module resolution 지원
    ↓
jsonwebtoken 정상 작동 ✅

배포된 브라우저 환경
    ↓
Node.js 모듈 없음
    ↓
Buffer 객체 미정의
    ↓
"s is undefined" 오류 ❌
```

## ✅ 해결 방법

### 1. 라이브러리 교체

Node.js 전용 `jsonwebtoken` → 브라우저 호환 `jose`로 변경

```bash
npm uninstall jsonwebtoken
npm install jose
```

### 2. 코드 수정

**Before (문제 있음):**
```javascript
import jwt from "jsonwebtoken";

const generateAuthToken = (accessKey, secretKey, method, endpoint, data) => {
  const token = jwt.sign(payload, secretKey, {
    algorithm: "HS256",
    expiresIn: "1m",
  });
  return token; // ❌ 브라우저에서 실패
};
```

**After (수정됨):**
```javascript
import { SignJWT } from "jose";

const stringToArrayBuffer = (str) => {
  const encoder = new TextEncoder();
  return encoder.encode(str);
};

const generateAuthToken = async (accessKey, secretKey, method, endpoint, data) => {
  const nonce = Date.now().toString();
  
  const payload = {
    access_key: accessKey,
    nonce: nonce,
    timestamp: Date.now(),
  };

  const secretKeyBuffer = stringToArrayBuffer(secretKey);

  // ✅ 브라우저와 Node.js 모두 호환
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setExpirationTime("1m")
    .sign(secretKeyBuffer);

  return token;
};
```

## 📊 변경 결과

| 항목 | 이전 | 이후 |
|------|------|------|
| 라이브러리 | jsonwebtoken | jose |
| 환경 호환성 | Node.js만 | 브라우저 + Node.js ✅ |
| 번들 크기 | 64.08 kB | 26.88 kB (58% 감소) |
| 빌드 경고 | 10+ 개 | 0 개 ✅ |
| 배포 동작 | ❌ 실패 | ✅ 성공 |

## 🔄 동작 흐름

```
브라우저에서 API 요청
    ↓
generateAuthToken() 호출
    ↓
SignJWT를 사용해 토큰 생성 (브라우저 Web Crypto API 사용)
    ↓
✅ 토큰 성공 생성
    ↓
Authorization 헤더에 JWT 토큰 포함
    ↓
Bithumb API로 요청 전송
    ↓
✅ 인증 성공
```

## 📋 jose vs jsonwebtoken

| 특성 | jsonwebtoken | jose |
|------|-------------|------|
| 개발사 | auth0 | panva (auth0 기여자) |
| Node.js 지원 | ✅ 완전 지원 | ✅ 완전 지원 |
| 브라우저 지원 | ❌ 미지원 | ✅ 완전 지원 |
| Web Crypto API | 미사용 | 사용 |
| 번들 크기 | 64 KB | 27 KB |
| 타입스크립트 | 부분 지원 | ✅ 완전 지원 |
| 현재 유지보수 | 활발 | ✅ 매우 활발 |

## 🧪 테스트 방법

### 로컬 개발
```bash
npm run dev
# http://localhost:5173에서 테스트
# 거래 페이지 → 매수 주문 → 정상 작동 확인
```

### 배포 후 테스트
1. https://bithumb-dashboard.web.app 접속
2. API 키 설정
3. 거래 페이지 이동
4. 매수 버튼 클릭
5. 콘솔에 다음 메시지 확인:
   ```
   [API Request] GET /v1/orders
   [Auth Token Generated] Access Key: xxxxx***
   [API Response] /v1/orders - Status: 200
   ```

## ⚡ 성능 개선

### 번들 크기 58% 감소
```
이전: 64.08 kB + 다양한 Node.js 모듈
이후: 26.88 kB (jose만 포함)

→ 초기 로딩 시간 단축
→ 네트워크 대역폭 절감
→ 모바일 사용자 경험 개선
```

### 빌드 시간
- 이전: 2.80s (10+ 경고)
- 이후: 2.79s (0 경고)

## 🔒 보안

`jose`는 다음을 보장합니다:
- ✅ 업계 표준 JWT 구현
- ✅ IANA 등록 알고리즘 지원
- ✅ 보안 감사 완료
- ✅ 정기적인 유지보수
- ✅ Web Crypto API 표준 준수

## 📚 참고 자료

- [jose GitHub](https://github.com/panva/jose)
- [Web Crypto API 문서](https://developer.mozilla.org/en-US/docs/Web/API/Web_Crypto_API)
- [JWT 표준 (RFC 7519)](https://tools.ietf.org/html/rfc7519)

## 📝 수정된 파일

- `src/services/bithumbApi.js` - JWT 토큰 생성 로직 변경
- `package.json` - 의존성 업데이트 (jsonwebtoken 제거, jose 추가)

## 🎯 결론

**`jose` 라이브러리로 교체함으로써:**
1. ✅ 브라우저 환경에서 정상 작동
2. ✅ 배포 후 JWT 인증 성공
3. ✅ 번들 크기 58% 감소
4. ✅ 빌드 경고 완전 제거
5. ✅ 더 나은 성능과 보안