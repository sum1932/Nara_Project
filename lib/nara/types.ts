export type BusinessType = "공사" | "용역" | "물품" | "외자" | "기타";

export type BidNotice = {
  businessType: BusinessType;
  bidNo: string;
  order: string;
  noticeKind: string;
  title: string;
  noticeOrg: string;
  demandOrg: string;
  bidMethod: string;
  contractMethod: string;
  noticeAt: string;
  bidBeginAt: string;
  bidCloseAt: string;
  openAt: string;
  amount: string;
  url: string;
  officer: string;
  tel: string;
};

export type BusinessSummary = Record<BusinessType, number>;

export type BidWarning = {
  businessType: BusinessType;
  message: string;
};

export type TodayBidResponse = {
  date: string;
  total: number;
  summary: BusinessSummary;
  items: BidNotice[];
  warnings: BidWarning[];
};

export type NaraOperation = {
  businessType: BusinessType;
  operation: string;
};

export type NaraRawItem = Record<string, unknown>;

export type NaraApiBody = {
  pageNo?: number | string;
  numOfRows?: number | string;
  totalCount?: number | string;
  items?: NaraRawItem[] | { item?: NaraRawItem | NaraRawItem[] };
};

export type NaraApiResponse = {
  response?: {
    header?: {
      resultCode?: string;
      resultMsg?: string;
    };
    body?: NaraApiBody;
  };
};
