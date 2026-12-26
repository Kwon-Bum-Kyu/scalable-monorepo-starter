import { reactConfig } from "@repo/vitest-config";
import { defineConfig } from "vitest/config";

export default defineConfig({
  // Node에서는 react-native를 실행할 수 없어 화면 테스트는 react-native-web으로 렌더링한다.
  resolve: {
    alias: { "react-native": "react-native-web" },
    mainFields: ["module", "main"],
    extensions: [".web.js", ".ts", ".tsx", ".js", ".mjs", ".json"],
  },
  test: {
    ...reactConfig,
    name: "mobile",
    include: ["tests/unit/**/*.test.{ts,tsx}"],
    server: { deps: { inline: ["react-native-safe-area-context"] } },
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      thresholds: { lines: 80, statements: 80, functions: 80, branches: 80 },
    },
  },
});
