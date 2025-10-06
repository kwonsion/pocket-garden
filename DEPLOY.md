# Pocket Garden 배포 가이드

이 문서는 Pocket Garden PWA 애플리케이션을 Vercel과 Netlify에 배포하는 방법을 설명합니다.

## 📋 사전 준비

### 1. 프로덕션 빌드 테스트
```bash
npm run build
npm run preview
```

빌드가 성공적으로 완료되고 `dist` 폴더에 모든 파일이 생성되는지 확인하세요.

### 2. 라우트 확인
다음 라우트들이 올바르게 작동하는지 확인하세요:
- `/` - 메인 페이지 (리다이렉트)
- `/onboarding` - 온보딩 페이지
- `/garden` - 정원 페이지
- `/embed` - 임베드 페이지

## 🚀 Vercel 배포

### 1. Vercel 계정 및 CLI 설정
```bash
npm i -g vercel
vercel login
```

### 2. 프로젝트 배포
```bash
vercel
```

또는 GitHub 연동:
1. [Vercel Dashboard](https://vercel.com/dashboard) 접속
2. "New Project" 클릭
3. GitHub 저장소 선택
4. 자동으로 설정 감지됨:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

### 3. 환경 변수 설정
현재 프로젝트는 클라이언트 전용이므로 환경 변수 설정이 필요하지 않습니다.

### 4. 도메인 설정
- Vercel이 자동으로 `your-project.vercel.app` 도메인을 제공합니다.
- 커스텀 도메인을 원한다면 Vercel 대시보드에서 설정할 수 있습니다.

## 🌐 Netlify 배포

### 1. Netlify CLI 설정 (선택사항)
```bash
npm i -g netlify-cli
netlify login
```

### 2. GitHub 연동 배포
1. [Netlify Dashboard](https://app.netlify.com/) 접속
2. "New site from Git" 클릭
3. GitHub 저장소 선택
4. 빌드 설정:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
   - **Node version**: `18` (자동 감지됨)

### 3. 수동 배포 (CLI 사용)
```bash
netlify deploy --prod --dir=dist
```

### 4. 환경 변수 설정
현재 프로젝트는 클라이언트 전용이므로 환경 변수 설정이 필요하지 않습니다.

## 🔧 배포 설정 파일

### vercel.json
```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

### netlify.toml
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## ✅ 배포 후 확인사항

### 1. PWA 기능 확인
- [ ] 매니페스트 파일 로드: `/manifest.webmanifest`
- [ ] 서비스 워커 등록: `/sw.js`
- [ ] 아이콘 로드: `/icon-192.png`, `/icon-512.png`

### 2. 라우트 테스트
- [ ] `/onboarding` - 온보딩 페이지
- [ ] `/garden` - 정원 페이지  
- [ ] `/embed` - 임베드 페이지
- [ ] 모든 라우트에서 새로고침 시 404 에러 없음

### 3. PWA 설치 테스트
- [ ] 브라우저에서 "앱 설치" 프롬프트 표시
- [ ] 설치 후 독립 실행형 앱으로 작동
- [ ] 오프라인에서도 기본 기능 작동

### 4. 성능 확인
- [ ] Lighthouse PWA 점수 90+ 확인
- [ ] 모든 정적 자산이 올바르게 캐시됨
- [ ] HTTPS에서만 작동 (PWA 요구사항)

## 🐛 문제 해결

### 빌드 실패
```bash
# 의존성 재설치
rm -rf node_modules package-lock.json
npm install
npm run build
```

### 라우트 404 에러
- SPA 라우팅을 위한 리다이렉트 설정이 올바른지 확인
- `vercel.json`과 `netlify.toml`의 rewrite/redirect 규칙 확인

### PWA 설치 안됨
- HTTPS에서만 PWA 설치 가능
- 매니페스트 파일과 서비스 워커가 올바르게 로드되는지 확인
- 브라우저 개발자 도구에서 PWA 관련 에러 확인

## 📱 PWA 최적화 팁

1. **아이콘 최적화**: 다양한 크기의 아이콘 제공
2. **오프라인 지원**: 서비스 워커로 캐싱 전략 구현
3. **성능**: 코드 스플리팅과 지연 로딩 활용
4. **접근성**: ARIA 라벨과 키보드 네비게이션 지원

## 🔄 자동 배포 설정

### GitHub Actions (선택사항)
```yaml
name: Deploy to Vercel
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

이제 Pocket Garden을 성공적으로 배포할 수 있습니다! 🎉
