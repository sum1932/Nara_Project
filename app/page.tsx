import { BidExplorer } from "@/components/BidExplorer";
import { BidSummary } from "@/components/BidSummary";
import { getTodayBidNotices } from "@/lib/nara/client";

export const dynamic = "force-dynamic";

export default async function Home() {
  try {
    const data = await getTodayBidNotices();

    return (
      <main className="page-shell">
        <header className="topbar">
          <div>
            <p className="eyebrow">나라장터 입찰공고정보서비스</p>
            <h1>오늘의 입찰공고</h1>
            <p className="subtitle">
              조달청 공식 OpenAPI 데이터를 서버에서 조회해 업무구분별로 합산합니다.
            </p>
          </div>
          <a className="refresh-link" href="/">
            새로고침
          </a>
        </header>

        <BidSummary date={data.date} total={data.total} summary={data.summary} />

        {data.warnings.length > 0 ? (
          <section className="panel status warning">
            일부 업무구분 조회가 실패했습니다:{" "}
            {data.warnings
              .map((warning) => `${warning.businessType}(${warning.message})`)
              .join(", ")}
          </section>
        ) : null}

        {data.items.length === 0 ? (
          <section className="panel status empty">
            오늘 등록된 입찰공고가 없습니다.
          </section>
        ) : (
          <BidExplorer items={data.items} />
        )}
      </main>
    );
  } catch (error) {
    const message =
      error instanceof Error && error.message.includes("NARA_API_KEY")
        ? "나라장터 API 키가 서버에 설정되어 있지 않습니다. NARA_API_KEY 환경변수를 확인해 주세요."
        : "입찰공고 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.";

    return (
      <main className="page-shell">
        <header className="topbar">
          <div>
            <p className="eyebrow">나라장터 입찰공고정보서비스</p>
            <h1>오늘의 입찰공고</h1>
          </div>
          <a className="refresh-link" href="/">
            다시 시도
          </a>
        </header>
        <section className="panel status error">{message}</section>
      </main>
    );
  }
}
