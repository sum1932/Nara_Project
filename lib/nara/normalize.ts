import type {
  BidNotice,
  BusinessSummary,
  BusinessType,
  NaraRawItem,
} from "./types";

export const businessTypes: BusinessType[] = ["공사", "용역", "물품", "외자", "기타"];

function text(item: NaraRawItem, key: string) {
  const value = item[key];
  if (value === undefined || value === null) {
    return "";
  }

  return String(value).replace(/\s+/g, " ").trim();
}

function money(value: string) {
  if (!value) {
    return "";
  }

  const numeric = Number(value.replaceAll(",", ""));
  if (!Number.isFinite(numeric)) {
    return value;
  }

  return `${Math.round(numeric).toLocaleString("ko-KR")}원`;
}

function firstAmount(item: NaraRawItem) {
  const candidates = ["presmptPrce", "asignBdgtAmt", "bdgtAmt", "govsplyAmt"];
  for (const key of candidates) {
    const value = text(item, key);
    if (value) {
      return money(value);
    }
  }

  return "";
}

export function normalizeBidNotice(
  item: NaraRawItem,
  businessType: BusinessType,
): BidNotice {
  return {
    businessType,
    bidNo: text(item, "bidNtceNo"),
    order: text(item, "bidNtceOrd"),
    noticeKind: text(item, "ntceKindNm"),
    title: text(item, "bidNtceNm"),
    noticeOrg: text(item, "ntceInsttNm"),
    demandOrg: text(item, "dminsttNm"),
    bidMethod: text(item, "bidMethdNm"),
    contractMethod: text(item, "cntrctCnclsMthdNm"),
    noticeAt: text(item, "bidNtceDt"),
    bidBeginAt: text(item, "bidBeginDt"),
    bidCloseAt: text(item, "bidClseDt"),
    openAt: text(item, "opengDt"),
    amount: firstAmount(item),
    url: text(item, "bidNtceDtlUrl") || text(item, "bidNtceUrl"),
    officer: text(item, "ntceInsttOfclNm"),
    tel: text(item, "ntceInsttOfclTelNo"),
  };
}

export function createEmptySummary(): BusinessSummary {
  return {
    공사: 0,
    용역: 0,
    물품: 0,
    외자: 0,
    기타: 0,
  };
}

export function summarize(items: BidNotice[]): BusinessSummary {
  const summary = createEmptySummary();
  for (const item of items) {
    summary[item.businessType] += 1;
  }

  return summary;
}
