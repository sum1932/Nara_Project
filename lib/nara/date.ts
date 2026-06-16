export const SEOUL_TIME_ZONE = "Asia/Seoul";

export function getSeoulDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SEOUL_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
  };
}

export function formatSeoulDate(date = new Date()) {
  const { year, month, day } = getSeoulDateParts(date);
  return `${year}-${month}-${day}`;
}

export function createNaraDateRange(date = new Date()) {
  const { year, month, day } = getSeoulDateParts(date);
  const compact = `${year}${month}${day}`;

  return {
    date: `${year}-${month}-${day}`,
    begin: `${compact}0000`,
    end: `${compact}2359`,
  };
}

export function createNaraDateRangeFromDateString(dateString: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    throw new Error("date must use YYYY-MM-DD format");
  }

  const compact = dateString.replaceAll("-", "");

  return {
    date: dateString,
    begin: `${compact}0000`,
    end: `${compact}2359`,
  };
}
