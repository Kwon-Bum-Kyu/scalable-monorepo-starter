import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import App from "../../src/App";

it("앱이 열렸을 때 API 상태 제목을 보여 준다", async () => {
  render(<App />);
  expect(await screen.findByRole("heading", { name: "API 상태" })).toBeTruthy();
});
