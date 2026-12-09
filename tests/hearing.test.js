import { describe, it, expect } from "vitest";
import {
  analyze, parseCsvLine, parseTable, parseDate, formKind, reasonKind, appealKind,
  opinionKind, reflectKind, registerKind, standardKind, hasText, classify, rowVerdict,
  gradeOf, bandOf, toCsv, AXES, VERSION, RULE_DATE, NOTICE_MIN_DAYS,
} from "../assets/hearing.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN } from "../data/samples.js";

const AS = "2026-12-09";
const run = (t, asOf = AS) => analyze(t, { asOf });
const row = (t, i = 0) => parseTable(t).rows[i];
const codes = (r) => r.findings.map((f) => f.code);

describe("CSV 읽기", () => {
  it("쉼표와 따옴표를 읽는다", () => {
    expect(parseCsvLine('"김, 해숙",2026-식품-0141,서면', ",")).toEqual(["김, 해숙", "2026-식품-0141", "서면"]);
  });
  it("탭을 구분자로 알아본다", () => {
    const t = parseTable("처분번호\t대상자\n 2026-1 \t 한빛분식 ");
    expect(t.delim).toBe("\t");
    expect(t.rows[0].id).toBe("2026-1");
    expect(t.rows[0].subject).toBe("한빛분식");
  });
  it("머리글이 없으면 header 오류", () => {
    expect(parseTable("가,나,다\n1,2,3").error).toBe("header");
  });
  it("빈 입력은 empty 오류", () => {
    expect(parseTable("  \n ").error).toBe("empty");
  });
  it("열 이름이 조금 달라도 찾는다", () => {
    const t = parseTable("관리번호,처분대상,결정일,유형,법적근거,통지일,의견기일,의견,반영,방식,이유,고지,기준,집행,등록\nA-1,한빛분식,2026-11-18,영업정지,식품위생법,2026-11-02,2026-11-13,제출,반영,서면,기재,기재,공표,2026-11-20,완료");
    expect(t.rows[0].id).toBe("A-1");
    expect(t.rows[0].subject).toBe("한빛분식");
    expect(t.rows[0].noticeRaw).toBe("2026-11-02");
    expect(t.rows[0].reasonRaw).toBe("기재");
  });
  it("영문 머리글도 찾는다", () => {
    const t = parseTable("Case no,Subject,Issued on,Basis,Notice on,Opinion due,Opinion,Reflected,Form,Reasons,Remedy notice,Standard,Executed on,Registered\nA-1,Hanbit,2026-11-18,Food Act,2026-11-02,2026-11-13,Filed,Reflected,Written,Stated,Stated,Published,2026-11-20,Done");
    expect(t.rows[0].issuedRaw).toBe("2026-11-18");
    expect(t.rows[0].appealRaw).toBe("Stated");
  });
});

describe("값 해석", () => {
  it("처분 방식을 가른다", () => {
    expect(formKind("서면")).toBe("document");
    expect(formKind("문서")).toBe("document");
    expect(formKind("전자문서")).toBe("electronic");
    expect(formKind("구두")).toBe("verbal");
    expect(formKind("전화")).toBe("verbal");
    expect(formKind("Written")).toBe("document");
    expect(formKind("Phone")).toBe("verbal");
    expect(formKind("")).toBeNull();
  });
  it("이유 기재를 가른다", () => {
    expect(reasonKind("기재")).toBe("full");
    expect(reasonKind("일부")).toBe("partial");
    expect(reasonKind("누락")).toBe("none");
    expect(reasonKind("예외")).toBe("exempt");
    expect(reasonKind("Stated")).toBe("full");
    expect(reasonKind("Missing")).toBe("none");
    expect(reasonKind("Brief")).toBe("partial");
    expect(reasonKind("")).toBeNull();
  });
  it("불복 안내를 가른다", () => {
    expect(appealKind("기재")).toBe(true);
    expect(appealKind("누락")).toBe(false);
    expect(appealKind("Notified")).toBe(true);
    expect(appealKind("Not notified")).toBe(false);
    expect(appealKind("Missing")).toBe(false);
    expect(appealKind("")).toBeNull();
  });
  it("의견 제출·반영을 가른다", () => {
    expect(opinionKind("제출")).toBe("submitted");
    expect(opinionKind("미제출")).toBe("none");
    expect(opinionKind("Filed")).toBe("submitted");
    expect(opinionKind("Not filed")).toBe("none");
    expect(reflectKind("반영")).toBe("full");
    expect(reflectKind("일부반영")).toBe("partial");
    expect(reflectKind("미반영")).toBe("none");
    expect(reflectKind("Not reflected")).toBe("none");
    expect(reflectKind("")).toBeNull();
  });
  it("등록과 처분기준을 가른다", () => {
    expect(registerKind("완료")).toBe("done");
    expect(registerKind("진행")).toBe("progress");
    expect(registerKind("미등록")).toBe("none");
    expect(registerKind("Done")).toBe("done");
    expect(registerKind("In progress")).toBe("progress");
    expect(standardKind("공표")).toBe(true);
    expect(standardKind("미공표")).toBe(false);
    expect(standardKind("Published")).toBe(true);
    expect(standardKind("Not published")).toBe(false);
    expect(standardKind("해당없음")).toBeNull();
  });
  it("생략 사유가 적혔는지 본다", () => {
    expect(hasText("긴급(식중독 확산)")).toBe(true);
    expect(hasText("없음")).toBe(false);
    expect(hasText("해당없음")).toBe(false);
    expect(hasText("")).toBe(false);
  });
  it("날짜를 읽는다", () => {
    expect(parseDate("2026-11-18").toISOString().slice(0, 10)).toBe("2026-11-18");
    expect(parseDate("2026.11.3").toISOString().slice(0, 10)).toBe("2026-11-03");
    expect(parseDate("2026년 11월 3일").toISOString().slice(0, 10)).toBe("2026-11-03");
    expect(parseDate("2026-02-30")).toBeNull();
    expect(parseDate("—")).toBeNull();
  });
});

describe("행의 성격", () => {
  const base = "처분번호,대상자,처분일,사전통지일,의견제출기한,처분방식,이유기재,불복안내\n";
  it("통지가 처분 뒤면 noticeBad", () => {
    const c = classify(row(base + "A,가게,2026-11-10,2026-11-12,2026-11-22,서면,기재,기재"));
    expect(c.lateNotice).toBe(true);
    expect(c.noticeBad).toBe(true);
  });
  it("기한이 10일에 못 미치면 noticeBad", () => {
    const c = classify(row(base + "A,가게,2026-11-20,2026-11-01,2026-11-06,서면,기재,기재"));
    expect(c.noticeGap).toBe(5);
    expect(c.noticeBad).toBe(true);
  });
  it("기한이 끝나기 전에 처분하면 dueAfterIssued", () => {
    const c = classify(row(base + "A,가게,2026-11-10,2026-11-01,2026-11-15,서면,기재,기재"));
    expect(c.dueAfterIssued).toBe(true);
    expect(c.noticeBad).toBe(true);
  });
  it("생략 사유가 있으면 통지 신호에서 빠진다", () => {
    const t = "처분번호,대상자,처분일,생략사유,처분방식,이유기재,불복안내\nA,가게,2026-11-10,긴급,서면,기재,기재";
    const c = classify(row(t));
    expect(c.exempt).toBe(true);
    const r = run(t);
    expect(r.axes.notice).toBe(AXES.find((a) => a.key === "notice").max);
  });
});

describe("판정", () => {
  const bad = run(SAMPLE_BAD_KO);
  const clean = run(SAMPLE_CLEAN_KO);

  it("표본 점수 70.6 C", () => {
    expect(bad.score).toBe(70.6);
    expect(bad.grade).toBe("C");
    expect(bad.band).toBe("partial");
  });
  it("표본 지적 16건(높음 7·보통 7·낮음 2)", () => {
    expect(bad.stats.findings).toBe(16);
    expect(bad.stats.highCount).toBe(7);
    expect(bad.stats.medCount).toBe(7);
    expect(bad.stats.lowCount).toBe(2);
  });
  it("표본 행 12 · 평균 81.8 · 가장 낮은 행 67", () => {
    expect(bad.stats.rows).toBe(12);
    expect(bad.stats.avgRow).toBe(81.8);
    expect(bad.stats.worst.score).toBe(67);
  });
  it("사전통지·이유·불복 누락을 짚는다", () => {
    const c = codes(bad);
    expect(c).toContain("notice_missing");
    expect(c).toContain("notice_after");
    expect(c).toContain("opinion_short");
    expect(c).toContain("opinion_cut");
    expect(c).toContain("reason_missing");
    expect(c).toContain("form_verbal");
    expect(c).toContain("appeal_missing");
    expect(c).toContain("standard_unpublished");
  });
  it("생략 사유 행은 통지 지적에서 빠진다", () => {
    const f = bad.findings.find((x) => x.code === "notice_missing");
    expect(f.rows).toEqual([1, 5]);
  });
  it("갖춘 표본은 100.0 A+ · 지적 0", () => {
    expect(clean.score).toBe(100);
    expect(clean.grade).toBe("A+");
    expect(clean.band).toBe("ready");
    expect(clean.findings.length).toBe(0);
  });
  it("영문 표본도 같은 점수", () => {
    expect(run(SAMPLE_BAD_EN).score).toBe(70.6);
    expect(run(SAMPLE_CLEAN_EN).score).toBe(100);
  });
  it("신호 여덟의 합이 점수", () => {
    const sum = AXES.reduce((s, a) => s + bad.axes[a.key], 0);
    expect(Math.round(sum * 10) / 10).toBe(bad.score);
    expect(AXES.reduce((s, a) => s + a.max, 0)).toBe(100);
  });
  it("기준값을 내보낸다", () => {
    expect(VERSION).toBe("1.0.0");
    expect(RULE_DATE).toBe("2026-12-09");
    expect(NOTICE_MIN_DAYS).toBe(10);
  });
  it("등급 경계", () => {
    expect(gradeOf(95)).toBe("A+");
    expect(gradeOf(85)).toBe("A");
    expect(gradeOf(75)).toBe("B");
    expect(gradeOf(60)).toBe("C");
    expect(gradeOf(59)).toBe("D");
    expect(bandOf(90)).toBe("ready");
    expect(bandOf(70)).toBe("partial");
  });
});

describe("판정 문구", () => {
  const base = run(SAMPLE_BAD_KO);
  it("행 판정을 가른다", () => {
    expect(rowVerdict(base.rows[0], { asOf: AS })).toBe("notice");
    expect(rowVerdict(base.rows[3], { asOf: AS })).toBe("paper");
    expect(rowVerdict(base.rows[6], { asOf: AS })).toBe("paper");
    const openT = "처분번호,대상자,처분일,사전통지일,의견제출기한,의견제출,처분방식,이유기재,불복안내,처분기준\nA,가게,2026-11-10,2026-10-30,2026-11-10,미제출,서면,기재,기재,공표";
    expect(rowVerdict(row(openT), { asOf: AS })).toBe("open");
    const heardT = "처분번호,대상자,처분일,사전통지일,의견제출기한,의견제출,처분방식,이유기재,불복안내,처분기준,집행일,대장등록\nA,가게,2026-11-10,2026-10-30,2026-11-10,제출,서면,기재,기재,공표,2026-11-11,완료";
    expect(rowVerdict(row(heardT), { asOf: AS })).toBe("heard");
    expect(rowVerdict(base.rows[11], { asOf: AS })).toBe("clear");
  });
});

describe("내보내기", () => {
  const r = run(SAMPLE_BAD_KO);
  it("CSV 머리글과 행 수", () => {
    const csv = toCsv(r, "ko");
    const lines = csv.trim().split("\n");
    expect(lines.length).toBe(13);
    expect(lines[0].startsWith("행,처분번호,대상자")).toBe(true);
    expect(lines[0].endsWith("판정,행 점수")).toBe(true);
  });
  it("CSV에 쉼표가 든 값을 감싼다", () => {
    const csv = toCsv(r, "ko");
    const t = run("처분번호,대상자,처분일\nA,\"가게, 본점\",2026-11-18");
    expect(toCsv(t, "ko")).toContain('"가게, 본점"');
  });
  it("영문 CSV 머리글", () => {
    expect(toCsv(r, "en").split("\n")[0].startsWith("Row,Case no,Subject")).toBe(true);
  });
});
