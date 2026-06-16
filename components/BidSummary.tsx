import type { BusinessSummary } from "@/lib/nara/types";
import { businessTypes } from "@/lib/nara/normalize";

type BidSummaryProps = {
  date: string;
  total: number;
  summary: BusinessSummary;
};

export function BidSummary({ date, total, summary }: BidSummaryProps) {
  return (
    <section className="summary-grid" aria-label="입찰공고 요약">
      <div className="panel summary-card">
        <span>조회일</span>
        <strong>{date}</strong>
      </div>
      <div className="panel summary-card">
        <span>전체 공고</span>
        <strong>{total.toLocaleString("ko-KR")}건</strong>
      </div>
      {businessTypes.map((type) => (
        <div className="panel summary-card" key={type}>
          <span>{type}</span>
          <strong>{summary[type].toLocaleString("ko-KR")}건</strong>
        </div>
      ))}
    </section>
  );
}
