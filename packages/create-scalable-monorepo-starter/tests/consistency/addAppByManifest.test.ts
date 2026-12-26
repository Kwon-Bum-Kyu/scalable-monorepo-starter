import { describe, expect, it } from "vitest";

import { buildCompletionLines } from "../../src/cli/completion.mjs";
import { buildHelpLines } from "../../src/cli/help.mjs";
import { preflight } from "../../src/cli/preflight.mjs";
import {
  buildSelectOptions,
  commandColumnWidth,
  nameColumnWidth,
} from "../../src/cli/selectOptions.mjs";
import { readManifest, validateManifest } from "../../src/setup/manifest.mjs";

type Manifest = ReturnType<typeof readManifest>;

function withApp(
  id: string,
  dev: Partial<Manifest["apps"][number]["dev"]> = {},
): Manifest {
  const manifest = readManifest();
  const app = {
    id,
    label: id,
    hint: "모바일 앱",
    dir: `apps/${id}`,
    default: false,
    requires: [],
    packages: ["shared-types"],
    rootScripts: [`dev:${id}`],
    paths: [],
    dev: {
      script: `dev:${id}`,
      url: null,
      note: "기기에서 열립니다",
      prerequisite: null,
      ...dev,
    },
  };
  return { ...manifest, apps: [...manifest.apps, app] };
}

function completion(manifest: Manifest, selectedIds: string[]): string[] {
  return buildCompletionLines({
    manifestApps: manifest.apps,
    selectedIds,
    targetName: "my-app",
    install: true,
    removeExamples: false,
  });
}

describe("앱 추가는 매니페스트만 고친다", () => {
  it("매니페스트에 tablet 항목만 더했을 때 코드를 고치지 않아도 선택 화면에 tablet이 나온다", () => {
    const manifest = withApp("tablet");
    expect(validateManifest(manifest)).toBe(manifest);
    expect(
      buildSelectOptions(manifest.apps).map((option) => option.value),
    ).toContain("tablet");
  });

  it("매니페스트에 tablet 항목만 더했을 때 완료 안내와 --help에 tablet이 나온다", () => {
    const manifest = withApp("tablet");
    expect(completion(manifest, ["tablet"]).join("\n")).toContain(
      "npm run dev:tablet",
    );
    expect(buildHelpLines(manifest.apps).join("\n")).toContain("tablet");
  });

  it("매니페스트에 tablet 항목만 더했을 때 tablet을 앱으로 지정해도 검증을 통과한다", () => {
    const manifest = withApp("tablet");
    const result = preflight({
      args: { name: "my-app", apps: ["tablet"], yes: true },
      apps: manifest.apps,
      isTTY: true,
      nodeVersion: "v22.13.0",
      cwd: "/nonexistent-parent",
    });
    expect(result).toEqual({ ok: true });
  });

  it("tablet의 id가 9자를 넘는 가짜 항목을 더했을 때 열 폭이 함께 넓어진다", () => {
    const before = readManifest();
    const after = withApp("tablet-preview");
    expect(nameColumnWidth(after.apps)).toBeGreaterThan(
      nameColumnWidth(before.apps),
    );
    expect(commandColumnWidth(after.apps)).toBeGreaterThan(
      commandColumnWidth(before.apps),
    );
    expect(commandColumnWidth(before.apps)).toBe(24);
  });

  it("tablet의 열이 넓어졌을 때 기존 앱의 줄도 새 열 폭에 맞춰 정렬된다", () => {
    const manifest = withApp("tablet-preview");
    const nameWidth = nameColumnWidth(manifest.apps);
    const apiLabel = buildSelectOptions(manifest.apps)[0]?.label ?? "";
    expect(apiLabel.startsWith(`api${" ".repeat(nameWidth - 3)}Express`)).toBe(
      true,
    );
  });

  it("dev.note가 필요한 앱에서 비어 있을 때 매니페스트 검증에 실패한다", () => {
    const manifest = withApp("tablet", { note: null });
    expect(() => validateManifest(manifest)).toThrow("dev.note");
  });

  it("dev.url과 dev.note가 둘 다 값일 때 매니페스트 검증에 실패한다", () => {
    const manifest = withApp("tablet", { url: "http://localhost:8081" });
    expect(() => validateManifest(manifest)).toThrow("dev.note");
  });
});
