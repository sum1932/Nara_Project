import "server-only";

import { createNaraDateRange, createNaraDateRangeFromDateString } from "./date";
import { getNaraApiKey } from "./env";
import { normalizeBidNotice, summarize } from "./normalize";
import type {
  BidNotice,
  BidWarning,
  NaraApiBody,
  NaraApiResponse,
  NaraOperation,
  NaraRawItem,
  TodayBidResponse,
} from "./types";

const BASE_URL = "https://apis.data.go.kr/1230000/ad/BidPublicInfoService";
const DEFAULT_ROWS = 999;
const MAX_PAGES_PER_OPERATION = 20;

const operations: NaraOperation[] = [
  { businessType: "공사", operation: "getBidPblancListInfoCnstwk" },
  { businessType: "용역", operation: "getBidPblancListInfoServc" },
  { businessType: "물품", operation: "getBidPblancListInfoThng" },
  { businessType: "외자", operation: "getBidPblancListInfoFrgcpt" },
  { businessType: "기타", operation: "getBidPblancListInfoEtc" },
];

function toNumber(value: number | string | undefined, fallback: number) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function itemsFromBody(body: NaraApiBody | undefined): NaraRawItem[] {
  const items = body?.items;
  if (!items) {
    return [];
  }

  if (Array.isArray(items)) {
    return items;
  }

  if (Array.isArray(items.item)) {
    return items.item;
  }

  if (items.item) {
    return [items.item];
  }

  return [];
}

function buildRequestUrl(
  operation: string,
  apiKey: string,
  begin: string,
  end: string,
  pageNo: number,
  numOfRows: number,
) {
  const url = new URL(`${BASE_URL}/${operation}`);
  url.searchParams.set("serviceKey", apiKey);
  url.searchParams.set("inqryDiv", "1");
  url.searchParams.set("inqryBgnDt", begin);
  url.searchParams.set("inqryEndDt", end);
  url.searchParams.set("pageNo", String(pageNo));
  url.searchParams.set("numOfRows", String(numOfRows));
  url.searchParams.set("type", "json");

  return url;
}

async function fetchOperationPage(
  operation: NaraOperation,
  apiKey: string,
  begin: string,
  end: string,
  pageNo: number,
  numOfRows: number,
) {
  const url = buildRequestUrl(operation.operation, apiKey, begin, end, pageNo, numOfRows);
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 300 },
  });

  if (!response.ok) {
    throw new Error(`OpenAPI request failed with HTTP ${response.status}`);
  }

  const payload = (await response.json()) as NaraApiResponse;
  const code = payload.response?.header?.resultCode;
  const message = payload.response?.header?.resultMsg ?? "Unknown OpenAPI error";

  if (code && code !== "00") {
    throw new Error(message);
  }

  const body = payload.response?.body;
  const items = itemsFromBody(body).map((item) =>
    normalizeBidNotice(item, operation.businessType),
  );

  return {
    items,
    totalCount: toNumber(body?.totalCount, items.length),
    numOfRows: toNumber(body?.numOfRows, numOfRows),
  };
}

async function fetchOperation(
  operation: NaraOperation,
  apiKey: string,
  begin: string,
  end: string,
) {
  const firstPage = await fetchOperationPage(
    operation,
    apiKey,
    begin,
    end,
    1,
    DEFAULT_ROWS,
  );

  const allItems = [...firstPage.items];
  const totalPages = Math.min(
    Math.ceil(firstPage.totalCount / firstPage.numOfRows),
    MAX_PAGES_PER_OPERATION,
  );

  for (let pageNo = 2; pageNo <= totalPages; pageNo += 1) {
    const page = await fetchOperationPage(
      operation,
      apiKey,
      begin,
      end,
      pageNo,
      DEFAULT_ROWS,
    );
    allItems.push(...page.items);
  }

  return allItems;
}

function sortNotices(items: BidNotice[]) {
  return [...items].sort((a, b) => {
    const byNoticeDate = b.noticeAt.localeCompare(a.noticeAt);
    if (byNoticeDate !== 0) {
      return byNoticeDate;
    }

    return a.bidNo.localeCompare(b.bidNo);
  });
}

export async function getTodayBidNotices(date?: string): Promise<TodayBidResponse> {
  const apiKey = getNaraApiKey();
  if (!apiKey) {
    throw new Error("NARA_API_KEY is not configured.");
  }

  const range = date ? createNaraDateRangeFromDateString(date) : createNaraDateRange();
  const results = await Promise.allSettled(
    operations.map(async (operation) => ({
      operation,
      items: await fetchOperation(operation, apiKey, range.begin, range.end),
    })),
  );

  const items: BidNotice[] = [];
  const warnings: BidWarning[] = [];

  for (const result of results) {
    if (result.status === "fulfilled") {
      items.push(...result.value.items);
      continue;
    }

    const operation = operations[results.indexOf(result)];
    warnings.push({
      businessType: operation.businessType,
      message: result.reason instanceof Error ? result.reason.message : "Unknown request error",
    });
  }

  const sortedItems = sortNotices(items);

  return {
    date: range.date,
    total: sortedItems.length,
    summary: summarize(sortedItems),
    items: sortedItems,
    warnings,
  };
}
