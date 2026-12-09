import { describe, it, expect } from "vitest";
import {
  analyze, parseTable, parseDate, addYears, kindOf, gradeOf, cycleFor,
  SIGNALS, findingTitle, toCsv, KIND_LABEL, CYCLES,
} from "../assets/cadence.js";
import { sample } from "../data/samples.js";

const DEF = sample("defect", "ko").table;
const CLEAN = sample("clean", "ko").table;
const DEF_EN = sample("defect", "en").table;
const run = (t, opts = {}) => analyze(t, { year: 2026, today: "2026-12-09", ...opts });

describe("parseDate", () => {
  it("점·슬래시·붙여쓰기·연도만 읽는다", () => {
    expect(parseDate("2024-05-12").iso).toBe("2024-05-12");
    expect(parseDate("2024.5.12").iso).toBe("2024-05-12");
    expect(parseDate("2024/05/12").iso).toBe("2024-05-12");
    expect(parseDate("20240512").iso).toBe("2024-05-12");
    expect(parseDate("2024").iso).toBe("2024-01-01");
  });
  it("빈 칸과 — 는 empty, 잘못된 값은 empty 가 아니다", () => {
    expect(parseDate("").empty).toBe(true);
    expect(parseDate("—").empty).toBe(true);
    const bad = parseDate("2024.13.40");
    expect(bad.ok).toBe(false);
    expect(bad.empty).toBe(false);
  });
  it("2월 29일은 다음 해에서 2월 28일로 접는다", () => {
    const d = addYears(parseDate("2024-02-29"), 1);
    expect(d.iso).toBe("2025-02-28");
    expect(addYears(parseDate("2024-02-29"), 4).iso).toBe("2028-02-29");
  });
});

describe("유형·등급·주기", () => {
  it("한국어 유형을 매체로 읽는다", () => {
    expect(kindOf("종이기록물")).toBe("paper");
    expect(kindOf("행정박물")).toBe("object");
    expect(kindOf("영화필름")).toBe("film");
    expect(kindOf("비디오")).toBe("av");
    expect(kindOf("사진")).toBe("photo");
    expect(kindOf("전자기록물")).toBe("digital");
    expect(kindOf("낱장")).toBe("unknown");
  });
  it("영문 유형도 읽는다", () => {
    expect(kindOf("Paper")).toBe("paper");
    expect(kindOf("Motion-picture film")).toBe("film");
    expect(kindOf("Audio")).toBe("av");
    expect(kindOf("Electronic")).toBe("digital");
  });
  it("등급 표기를 읽는다", () => {
    expect(gradeOf("1등급")).toBe("1");
    expect(gradeOf("Grade 2")).toBe("2");
    expect(gradeOf("3")).toBe("3");
    expect(gradeOf("—")).toBe("");
  });
  it("별표 14 의 주기를 적용한다", () => {
    expect(cycleFor("paper", "1", false)).toEqual({ check: 2, state: 30 });
    expect(cycleFor("paper", "2", false)).toEqual({ check: 2, state: 15 });
    expect(cycleFor("object", "3", false)).toEqual({ check: 2, state: 10 });
    expect(cycleFor("film", "", false)).toEqual({ check: 2, state: 2 });
    expect(cycleFor("av", "", false)).toEqual({ check: 2, state: 3 });
    expect(cycleFor("photo", "", false)).toEqual({ check: 2, state: 10 });
    expect(cycleFor("digital", "", false)).toEqual({ check: 2, state: 5 });
  });
  it("장기주기는 2배", () => {
    expect(cycleFor("paper", "1", true)).toEqual({ check: 4, state: 60 });
    expect(cycleFor("film", "", true)).toEqual({ check: 4, state: 4 });
    expect(cycleFor("unknown", "1", false)).toEqual({ check: null, state: null });
  });
  it("주기표의 여섯 매체가 모두 있다", () => {
    expect(Object.keys(CYCLES).sort()).toEqual(["av", "digital", "film", "object", "paper", "photo"]);
    expect(Object.keys(KIND_LABEL)).toContain("unknown");
  });
});

describe("parseTable", () => {
  it("탭 표의 머리글을 이름으로 찾는다", () => {
    const r = parseTable("번호\t유형\t생산연도\nA-1\t종이\t1990");
    expect(r.ok).toBe(true);
    expect(r.headerDetected).toBe(true);
    expect(r.rows[0].id).toBe("A-1");
    expect(r.rows[0].type).toBe("종이");
  });
  it("열 순서가 달라도 머리글 이름으로 찾는다", () => {
    const r = parseTable("생산연도,서고,번호\n1999,2서고,A-9");
    expect(r.rows[0].id).toBe("A-9");
    expect(r.rows[0].born).toBe("1999");
    expect(r.rows[0].room).toBe("2서고");
  });
  it("머리글이 없으면 기본 순서로 읽는다", () => {
    const r = parseTable("A-1\t회의록\t종이\t1등급\t1990\t2020-01-01\t2005-01-01\t1서고\tA-1");
    expect(r.headerDetected).toBe(false);
    expect(r.rows[0].id).toBe("A-1");
    expect(r.rows[0].grade).toBe("1등급");
  });
  it("빈 입력은 empty, 머리글만 있으면 rows", () => {
    expect(parseTable("").error).toBe("empty");
    expect(parseTable("번호\t유형\t생산연도").error).toBe("rows");
  });
});

describe("결함 표본 (한국어)", () => {
  const r = run(DEF);

  it("판정이 열린다", () => {
    expect(r.ok).toBe(true);
    expect(r.rows.length).toBe(16);
    expect(r.plan.year).toBe(2026);
  });
  it("점수·등급·발견 수가 고정되어 있다", () => {
    expect(r.score).toBeCloseTo(49.1, 1);
    expect(r.grade).toBe("F");
    expect(r.stats.findings).toBe(27);
  });
  it("기한 지남·유형 불명·등급 없음을 센다", () => {
    expect(r.stats.overdue).toBe(12);
    expect(r.stats.unknown).toBe(1);
    expect(r.signals.grade.count).toBe(2);
    expect(r.findings.some((f) => f.code === "unknownType" && f.count === 1)).toBe(true);
    expect(r.findings.some((f) => f.code === "idDup" && f.count === 1)).toBe(true);
  });
  it("여덟 신호가 모두 계산된다", () => {
    expect(SIGNALS.length).toBe(8);
    for (const s of SIGNALS) {
      expect(r.signals[s.key].score).toBeGreaterThanOrEqual(0);
      expect(r.signals[s.key].score).toBeLessThanOrEqual(s.max);
    }
  });
  it("서고별 계획은 기한 지남을 먼저 센다", () => {
    expect(r.plan.byRoom.length).toBeGreaterThan(0);
    const total = r.plan.byRoom.reduce((n, x) => n + x.total, 0);
    expect(total).toBe(r.stats.overdue + r.stats.due);
    expect(r.plan.byRoom[0].overdue).toBeGreaterThan(0);
  });
  it("10년 달력은 기준연도부터 열 해", () => {
    expect(r.plan.byYear.length).toBe(10);
    expect(r.plan.byYear[0].year).toBe(2026);
    expect(r.plan.byYear[9].year).toBe(2035);
  });
  it("적용한 주기 표에 확인 필요가 표시된다", () => {
    expect(r.checks.some((c) => c.status === "warn")).toBe(true);
  });
});

describe("정리된 표본", () => {
  const r = run(CLEAN);
  it("100.0 A+ 이고 발견 0건", () => {
    expect(r.score).toBe(100);
    expect(r.grade).toBe("A+");
    expect(r.findings.length).toBe(0);
  });
  it("이번 연도 대상 2건은 계산되었지만 기한 지남은 없다", () => {
    expect(r.stats.due).toBe(2);
    expect(r.stats.overdue).toBe(0);
  });
  it("기준연도를 바꾸면 계획이 따라 움직인다", () => {
    const next = run(CLEAN, { year: 2027 });
    expect(next.plan.year).toBe(2027);
    expect(next.plan.byYear[0].total).toBeGreaterThan(0);
  });
});

describe("영문 표본", () => {
  const r = run(DEF_EN);
  it("영문 유형·등급도 같은 점수로 판정한다", () => {
    expect(r.ok).toBe(true);
    expect(r.score).toBeCloseTo(49.1, 1);
    expect(r.stats.overdue).toBe(12);
  });
});

describe("경계 조건", () => {
  it("기록물이 3건보다 적으면 40 이하", () => {
    const r = run("번호\t유형\t생산연도\t정수점검일\t상태검사일\nA-1\t종이\t1990\t2020-01-01\t2000-01-01");
    expect(r.score).toBeLessThanOrEqual(40);
  });
  it("장기주기 Y 는 다음 점검을 2배로 미룬다", () => {
    const base = "번호\t유형\t생산연도\t정수점검일\t상태검사일\t서고\t서가\t장기주기\nA-1\t종이\t1950\t2020-01-01\t2020-01-01\t1서고\tA-1\t{flag}\nA-2\t종이\t1950\t2020-01-01\t2020-01-01\t1서고\tA-2\t{flag}\nA-3\t종이\t1950\t2020-01-01\t2020-01-01\t1서고\tA-3\t{flag}";
    const plain = run(base.replace(/\{flag\}/g, "N"));
    const long = run(base.replace(/\{flag\}/g, "Y"));
    expect(plain.rows[0].nextCheck).toBe("2022-01-01");
    expect(long.rows[0].nextCheck).toBe("2024-01-01");
  });
  it("미래 점검일은 높음으로 잡는다", () => {
    const r = run("번호\t유형\t생산연도\t정수점검일\t상태검사일\t서고\t서가\nA-1\t사진\t1990\t2030-01-01\t2020-01-01\t1서고\tA-1\nA-2\t사진\t1990\t2020-01-01\t2020-01-01\t1서고\tA-2\nA-3\t사진\t1990\t2020-01-01\t2020-01-01\t1서고\tA-3");
    expect(r.findings.some((f) => f.code === "checkFuture" && f.severity === "high")).toBe(true);
  });
});

describe("문구·내보내기", () => {
  const r = run(DEF);
  it("발견 제목은 두 언어로 나온다", () => {
    expect(findingTitle("overdue", "ko")).toContain("기한");
    expect(findingTitle("overdue", "en")).toBe("Inspection overdue");
  });
  it("CSV 는 BOM·머리글·행 수가 맞는다", () => {
    const csv = toCsv(r, "ko");
    expect(csv.startsWith("\uFEFF")).toBe(true);
    const lines = csv.trim().split("\r\n");
    expect(lines.length).toBe(r.rows.length + 1);
    expect(lines[0]).toContain("번호");
    expect(lines[0]).toContain("다음 상태검사");
  });
  it("영문 CSV 머리글", () => {
    const csv = toCsv(r, "en");
    expect(csv.split("\r\n")[0]).toContain("next condition");
  });
});
