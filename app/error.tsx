"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="page-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">나라장터 입찰공고정보서비스</p>
          <h1>오늘의 입찰공고</h1>
        </div>
        <button className="refresh-link" onClick={reset}>
          다시 시도
        </button>
      </header>
      <section className="panel status error">
        화면을 표시하는 중 문제가 발생했습니다.
      </section>
    </main>
  );
}
