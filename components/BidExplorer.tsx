"use client";

import { useMemo, useState } from "react";
import type { BidNotice, BusinessType } from "@/lib/nara/types";
import { businessTypes } from "@/lib/nara/normalize";

type BidExplorerProps = {
  items: BidNotice[];
};

const allTypes = "전체";

function includes(value: string, keyword: string) {
  return value.toLocaleLowerCase("ko-KR").includes(keyword);
}

export function BidExplorer({ items }: BidExplorerProps) {
  const [businessType, setBusinessType] = useState<BusinessType | typeof allTypes>(allTypes);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase("ko-KR");

    return items.filter((item) => {
      const matchesType = businessType === allTypes || item.businessType === businessType;
      const matchesQuery =
        !keyword ||
        includes(item.title, keyword) ||
        includes(item.bidNo, keyword) ||
        includes(item.noticeOrg, keyword) ||
        includes(item.demandOrg, keyword);

      return matchesType && matchesQuery;
    });
  }, [businessType, items, query]);

  return (
    <>
      <section className="panel toolbar" aria-label="입찰공고 필터">
        <div className="field">
          <label htmlFor="bid-search">검색</label>
          <input
            id="bid-search"
            placeholder="공고명, 공고번호, 기관명으로 검색"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="business-type">업무구분</label>
          <select
            id="business-type"
            value={businessType}
            onChange={(event) =>
              setBusinessType(event.target.value as BusinessType | typeof allTypes)
            }
          >
            <option value={allTypes}>전체</option>
            {businessTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
      </section>

      <p className="muted">
        현재 표시 중: {filtered.length.toLocaleString("ko-KR")}건
      </p>

      {filtered.length === 0 ? (
        <div className="panel status empty">조건에 맞는 입찰공고가 없습니다.</div>
      ) : (
        <BidTable items={filtered} />
      )}
    </>
  );
}

function BidTable({ items }: BidExplorerProps) {
  return (
    <section className="panel table-wrap" aria-label="입찰공고 목록">
      <table>
        <thead>
          <tr>
            <th>업무</th>
            <th>공고번호</th>
            <th>공고명</th>
            <th>공고기관</th>
            <th>수요기관</th>
            <th>계약방법</th>
            <th>공고일시</th>
            <th>입찰마감</th>
            <th>금액</th>
            <th>원문</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={`${item.businessType}-${item.bidNo}-${item.order}`}>
              <td>
                <span className="badge">{item.businessType}</span>
              </td>
              <td>
                <strong>{item.bidNo}</strong>
                {item.order ? <div className="muted">{item.order}</div> : null}
              </td>
              <td className="title-cell">
                {item.title}
                {item.noticeKind ? <div className="muted">{item.noticeKind}</div> : null}
              </td>
              <td>{item.noticeOrg || "-"}</td>
              <td>{item.demandOrg || "-"}</td>
              <td>{item.contractMethod || item.bidMethod || "-"}</td>
              <td>{item.noticeAt || "-"}</td>
              <td>{item.bidCloseAt || "-"}</td>
              <td className="amount">{item.amount || "-"}</td>
              <td>
                {item.url ? (
                  <a href={item.url} target="_blank" rel="noreferrer">
                    보기
                  </a>
                ) : (
                  "-"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
