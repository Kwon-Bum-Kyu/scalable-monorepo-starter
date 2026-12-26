import type {
  ApiSuccessResponse,
  HealthLiveResponse,
} from "@repo/shared-types";
import { z } from "zod";

// Expo는 process.env.EXPO_PUBLIC_API_URL처럼 점으로 쓴 이름만 값으로 바꾼다. 빈 값도 기본 주소를 쓰도록 ||를 쓴다.
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:4000";
const TIMEOUT_MS = 5000;

const responseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    status: z.literal("ok"),
    uptime: z.number(),
    timestamp: z.string(),
  }),
}) satisfies z.ZodType<ApiSuccessResponse<HealthLiveResponse>>;

export async function checkApi(): Promise<boolean> {
  try {
    const response = await fetch(`${API_URL}/health/live`, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return (
      response.ok && responseSchema.safeParse(await response.json()).success
    );
  } catch {
    // 네트워크 오류, 시간 초과, JSON이 아닌 본문은 화면이 "연결 실패"로 알린다.
    return false;
  }
}
