import { fireEvent, render, screen } from "@testing-library/react";
import { AccessibilityInfo, Platform } from "react-native";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "../../src/App";
import { checkApi } from "../../src/checkApi";

const healthy = {
  success: true,
  data: { status: "ok", uptime: 1, timestamp: "2026-01-01T00:00:00.000Z" },
};
const respond = (body: unknown, status = 200) =>
  new Response(typeof body === "string" ? body : JSON.stringify(body), {
    status,
  });

// 기본 대역은 응답하지 않는다. 어떤 테스트도 실제 네트워크로 나가지 않는다.
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  fetchMock.mockReset().mockReturnValue(new Promise<Response>(() => {}));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  Object.assign(Platform, { OS: "web" });
});

describe("checkApi", () => {
  it.each([
    ["지정된 주소", "http://192.168.0.2:4000", "http://192.168.0.2:4000"],
    ["없음", undefined, "http://localhost:4000"],
    ["빈 값", "", "http://localhost:4000"],
  ])(
    "환경 변수가 %s일 때 %s의 상태 주소로 요청한다",
    async (_, value, base) => {
      vi.stubEnv("EXPO_PUBLIC_API_URL", value);
      vi.resetModules();
      fetchMock.mockResolvedValue(respond(healthy));
      const fresh = await import("../../src/checkApi");

      await expect(fresh.checkApi()).resolves.toBe(true);
      expect(fresh.API_URL).toBe(base);
      expect(fetchMock.mock.calls[0]?.[0]).toBe(`${base}/health/live`);
    },
  );

  it("응답이 5초 안에 오지 않을 때 연결에 실패한다", async () => {
    const timeout = vi
      .spyOn(AbortSignal, "timeout")
      .mockReturnValue(AbortSignal.abort());
    fetchMock.mockImplementation(async (_, init) => {
      // 신호를 넘기지 않으면 정상 응답이 돌아가 테스트가 실패한다.
      if (init?.signal?.aborted)
        throw new DOMException("aborted", "AbortError");
      return respond(healthy);
    });

    await expect(checkApi()).resolves.toBe(false);
    expect(timeout).toHaveBeenCalledWith(5000);
  });

  it.each([
    ["정상 형태의 503", respond(healthy, 503)],
    ["HTML", respond("<html></html>")],
    ["success false", respond({ ...healthy, success: false })],
    [
      "status 다름",
      respond({ ...healthy, data: { ...healthy.data, status: "down" } }),
    ],
    [
      "uptime 없음",
      respond({ ...healthy, data: { ...healthy.data, uptime: undefined } }),
    ],
    [
      "timestamp 없음",
      respond({ ...healthy, data: { ...healthy.data, timestamp: undefined } }),
    ],
  ])("응답이 %s일 때 연결에 실패한다", async (_, response) => {
    fetchMock.mockResolvedValue(response);

    await expect(checkApi()).resolves.toBe(false);
  });
});

describe("App", () => {
  const retry = () => screen.getByRole("button", { name: "다시 확인" });
  const address = "접속 주소: http://localhost:4000";

  it("앱이 열렸을 때 API 상태 제목을 보여 준다", async () => {
    render(<App />);
    expect(
      await screen.findByRole("heading", { name: "API 상태" }),
    ).toBeTruthy();
  });

  it("응답이 오기 전일 때 확인 중 문구와 접속 주소를 보여 주고 버튼을 누를 수 없다", async () => {
    render(<App />);

    expect(await screen.findByText("확인 중")).toBeTruthy();
    expect(screen.getByText(address)).toBeTruthy();
    expect(retry().getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(retry());
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("API가 정상 응답할 때 연결됨 문구와 접속 주소를 보여 준다", async () => {
    fetchMock.mockResolvedValue(respond(healthy));
    render(<App />);

    expect(await screen.findByText("연결됨")).toBeTruthy();
    expect(screen.getByText(address)).toBeTruthy();
  });

  it("네트워크 오류일 때 연결 실패 문구, 접속 주소, 확인할 내용을 보여 준다", async () => {
    fetchMock.mockRejectedValue(new TypeError("Network request failed"));
    render(<App />);

    expect(await screen.findByText("연결 실패")).toBeTruthy();
    expect(screen.getByText(address)).toBeTruthy();
    expect(screen.getByText(/LAN 주소.*같은 Wi-Fi/)).toBeTruthy();
    expect(screen.getByText(/10\.0\.2\.2:4000/)).toBeTruthy();
  });

  it("연결에 실패한 뒤 다시 확인을 누를 때 확인 중을 거쳐 연결됨이 된다", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Network request failed"));
    fetchMock.mockResolvedValueOnce(respond(healthy));
    render(<App />);
    await screen.findByText("연결 실패");

    fireEvent.click(retry());

    expect(screen.getByText("확인 중")).toBeTruthy();
    expect(await screen.findByText("연결됨")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  const results = [
    ["연결됨", 200],
    ["연결 실패", 503],
  ] as const;

  it.each(results)(
    "상태가 %s(으)로 바뀔 때 Android는 live region으로 알리고 알림 함수를 부르지 않는다",
    async (label, code) => {
      Object.assign(Platform, { OS: "android" });
      const announce = vi.spyOn(AccessibilityInfo, "announceForAccessibility");
      fetchMock.mockResolvedValue(respond(healthy, code));
      render(<App />);

      expect((await screen.findByText(label)).getAttribute("aria-live")).toBe(
        "polite",
      );
      expect(announce).not.toHaveBeenCalled();
    },
  );

  it.each(results)(
    "상태가 %s(으)로 바뀔 때 iOS는 결과를 한 번 알린다",
    async (label, code) => {
      Object.assign(Platform, { OS: "ios" });
      const announce = vi.spyOn(AccessibilityInfo, "announceForAccessibility");
      fetchMock.mockResolvedValue(respond(healthy, code));
      render(<App />);

      await screen.findByText(label);

      expect(announce.mock.calls).toEqual([[label]]);
    },
  );
});
