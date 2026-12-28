import { describe, expect, it, vi } from "vitest";
import { findCommands, type Command } from "../src/lib/commandPalette";

// Needs a window as soon as it is loaded; the search does not use it.
vi.mock("../src/lib/theme", () => ({}));

const command = (group: string, title: string, keywords?: string): Command => ({
  id: title,
  group,
  title,
  keywords,
  run: () => {}
});

const COMMANDS = [
  command("화면", "종합 현황", "Overview"),
  command("화면", "데이터 출처", "Sources"),
  command("열기", "알림", "Alerts"),
  command("실행", "이 화면을 PDF로 저장", "Save this screen as PDF"),
  command("실행", "현재 화면 저장", "Save this view"),
  command("실행", "알림 지금 점검", "Check alerts now"),
  command("표시", "테마: 밝게", "Theme: light"),
  command("표시", "테마: 어둡게", "Theme: dark")
];

const titles = (query: string) =>
  findCommands(COMMANDS, query).flatMap((group) => group.commands.map(({ title }) => title));

describe("findCommands", () => {
  it("lists everything in its original order without a query", () => {
    expect(titles("")).toEqual(COMMANDS.map(({ title }) => title));
    expect(findCommands(COMMANDS, " ").map(({ name }) => name)).toEqual([
      "화면",
      "열기",
      "실행",
      "표시"
    ]);
  });

  it("finds a command in both languages, whatever the case", () => {
    expect(titles("테마")).toEqual(["테마: 밝게", "테마: 어둡게"]);
    expect(titles("THEME")).toEqual(["테마: 밝게", "테마: 어둡게"]);
  });

  it("wants every word, in any order", () => {
    expect(titles("dark theme")).toEqual(["테마: 어둡게"]);
    expect(titles("저장 pdf")).toEqual(["이 화면을 PDF로 저장"]);
    expect(titles("dark sources")).toEqual([]);
  });

  it("puts titles that start with the query first, but keeps the order of the groups", () => {
    expect(titles("현")).toEqual(["종합 현황", "현재 화면 저장"]);
    expect(titles("알림")).toEqual(["알림", "알림 지금 점검"]);
    expect(
      findCommands(
        [command("a", "x", "save"), command("a", "do save"), command("a", "save")],
        "save"
      )
        .flatMap((group) => group.commands)
        .map(({ title }) => title)
    ).toEqual(["save", "do save", "x"]);
  });

  it("follows Hangul while it is being typed", () => {
    expect(titles("ㅌ")).toEqual(["데이터 출처", "테마: 밝게", "테마: 어둡게"]);
    for (const typed of ["테", "템", "테마"]) {
      expect(titles(typed), typed).toEqual(["테마: 밝게", "테마: 어둡게"]);
    }
    expect(titles("테니스")).toEqual([]);
  });
});
