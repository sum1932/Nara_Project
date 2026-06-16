# 오늘의 나라장터 입찰공고

Next.js App Router 기반의 나라장터 입찰공고 조회 웹사이트입니다.

## 요구사항

- Node.js 20 이상
- `NARA_API_KEY` 환경변수 또는 상위 폴더의 `.emv` 파일

로컬 개발에서는 프로젝트 루트의 `C:\Woo\Nara\.emv` 파일을 읽을 수 있다.

```text
NARA_API_KEY=공공데이터_API_키
```

## 실행

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`을 연다.

## 검증

```bash
npm run typecheck
npm run verify:nara
npm run build
```

## 데이터 흐름

1. 서버 코드가 `NARA_API_KEY`를 읽는다.
2. 조달청 나라장터 입찰공고정보서비스 OpenAPI를 호출한다.
3. 공사, 용역, 물품, 외자, 기타 응답을 하나의 `BidNotice` 목록으로 정규화한다.
4. 브라우저에는 API 키가 제거된 정리 데이터만 전달한다.

## 공식 API

기준 엔드포인트:

```text
https://apis.data.go.kr/1230000/ad/BidPublicInfoService
```

사용 오퍼레이션:

- `getBidPblancListInfoCnstwk`
- `getBidPblancListInfoServc`
- `getBidPblancListInfoThng`
- `getBidPblancListInfoFrgcpt`
- `getBidPblancListInfoEtc`

