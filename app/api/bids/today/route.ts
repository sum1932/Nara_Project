import { NextResponse } from "next/server";
import { getTodayBidNotices } from "@/lib/nara/client";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date") ?? undefined;
    const data = await getTodayBidNotices(date);

    return NextResponse.json(data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "입찰공고 데이터를 불러오지 못했습니다.";

    return NextResponse.json(
      {
        error: message.includes("NARA_API_KEY")
          ? "나라장터 API 키가 서버에 설정되어 있지 않습니다."
          : message,
      },
      { status: 500 },
    );
  }
}
