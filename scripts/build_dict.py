#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Hearing 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Hearing — did this decision give them a chance to be heard",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Did this decision give them a chance to be heard",
        "og:description": "Prior notice, hearing, reasons, remedy notice, on eight signals. The register is never sent.",
        "twitter:title": "Hearing — did this decision give them a chance to be heard",
        "twitter:description": "A decision with no notice, one made before the comment period closed, a letter with empty reasons — caught row by row.",
        "description": "Judge an administrative decision register on prior notice, the ten-day comment period, comments reflected, reasons given, written form, remedy notice, published standard, and execution and record in eight signals, and see which decisions skipped a step. The register never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ──
    "Hearing 홈": "Hearing home",
    "행정처분 절차 판정": "Decision procedure check",
    "주요 섹션": "Main sections",
    "바닥글 링크": "Footer links",
    "대장": "Register",
    "판정": "Verdict",
    "처분별": "By decision",
    "할 일": "To do",
    "보고서": "Report",
    "규칙": "Rules",
    "처분 대장 넣기로 바로 가기": "Skip to the decision register",
    # ── 히어로 ──
    "이 처분,": "Did this decision",
    "말할 기회를 줬나": "give them a chance to be heard?",
    "행정처분 대장의 처분마다 사전통지와 의견제출 기한, 의견 반영, 이유 제시, 처분 방식, 불복 안내, 처분기준 공표, 집행과 등록을 여덟 신호로 판정합니다. 통지 없이 내린 처분, 기한을 주고도 그 전에 내린 처분, 이유가 빈 처분서, 불복 방법을 알리지 않은 처분을 행 번호로 짚고 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "For every decision in a register, Hearing judges eight signals: prior notice and the comment deadline, comments reflected, reasons given, written form, remedy notice, published standard, and execution and record. A decision made without notice, one made before the comment period closed, a letter with empty reasons, and a decision that never told the person how to challenge it are listed with row numbers and an order to fix. The register is neither stored nor sent.",
    "바로 판정하기": "Try the sample",
    "내 대장 넣기": "Try my own register",
    "판정 규칙": "Verdict rules",
    "판정 신호": "decision signals",
    "표본 처분": "sample decisions",
    "지적": "findings",
    "지적 16건": "16 findings",
    "전송": "sent",
    "표본 · 한빛시청 식품안전과 2026년 11월 처분 대장": "Sample · Hanbit City food safety division, November 2026 decision register",
    "표본 처분 대장 판정 요약": "Sample decision register verdict summary",
    "12행 · 17열": "12 rows · 17 columns",
    "여덟 신호 가운데 넷": "Four of the eight signals",
    "사전통지": "Prior notice",
    "의견청취": "Right to be heard",
    "이유 제시": "Reasons given",
    "집행·기록": "Execution & record",
    "대상자": "Subject",
    "처분": "Decision",
    "처분일": "Decided",
    "한빛분식": "Hanbit Snacks",
    "11-18": "11-18",
    "사전통지 흠": "notice defect",
    "푸른수산": "Blue Fishery",
    "11-09": "11-09",
    "11-12": "11-12",
    "정든분식": "Jeongdeun Snacks",
    "11-05": "11-05",
    "생략": "skipped",
    "정상": "clear",
    "불복 미고지": "no remedy notice",
    "미등록": "not entered",
    # ── 01 대장 ──
    "01 — 대장": "01 — Register",
    "처분마다 한 줄이면 됩니다": "One line per decision is enough",
    "머리글 한 줄과 처분 한 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 사전통지일·의견제출기한·집행일은 날짜로, 이유기재는 기재·일부·누락·예외, 불복안내는 기재·누락, 처분기준은 공표·미공표·해당없음, 대장등록은 완료·진행·미등록으로 적습니다. 사전통지를 생략했다면 생략사유를 적어 주세요 — 그 행은 통지 신호에서 제외합니다. 대장은 브라우저 안에서만 읽습니다.": "One header line, then one line per decision. Commas and tabs both work, and a table copied from a spreadsheet can be pasted as it is. Put the notice date, comment deadline and execution date as dates; the reasons as stated, partial, missing or exempt; the remedy notice as stated or missing; the standard as published, not published or n/a; and the register as done, in progress or not registered. If notice was skipped, write the reason — that row is left out of the notice signal. The register is read inside the browser only.",
    "행정처분 대장": "Administrative decision register",
    "대장 파일 고르기": "Choose a register file",
    "표본 — 절차가 빠진 대장": "Sample — a register missing steps",
    "표본 — 절차를 갖춘 대장": "Sample — a register with every step",
    "판정하기": "Judge",
    "비우기": "Clear",
    "머리글 예 — 처분번호, 대상자, 처분일, 처분종류, 근거법령, 사전통지일, 의견제출기한, 의견제출, 의견반영, 처분방식, 이유기재, 불복안내, 처분기준, 집행일, 대장등록, 생략사유. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — Case no, Subject, Issued on, Type, Basis, Notice on, Opinion due, Opinion, Reflected, Form, Reasons, Remedy notice, Standard, Executed on, Registered, Exemption. Slightly different column names are recognised, and missing columns are skipped.",
    # ── 02 판정 ──
    "02 — 판정": "02 — Verdict",
    "이 대장은 절차를 남겼나": "Did this register leave a record of the procedure?",
    "점수는 여덟 신호의 합입니다. 신호마다 그 신호가 걸리는 처분만 분모로 셉니다. 사전통지와 의견청취는 통지 생략 사유를 적은 처분을 빼고 세고, 이유 제시는 예외(신청 전부 인정·단순반복·긴급)로 적은 처분을 뺍니다. 해당되는 처분 가운데 몇 건이 갖춰졌는지를 봅니다.": "The score is the sum of eight signals. Each signal counts only the decisions it applies to as its denominator: notice and hearing leave out decisions with a recorded exemption, and reasons leave out those marked exempt (application granted in full, simple or minor, urgent). What is measured is how many of those decisions have the step.",
    "절차 점수": "Procedure score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "여덟 신호": "Eight signals",
    "발견한 것": "What was found",
    "전체": "All",
    "심각도 필터": "Severity filter",
    # ── 03 처분별 ──
    "03 — 처분별": "03 — By decision",
    "어느 처분부터 다시 볼까": "Which decision to look at first",
    "막대 하나가 처분 한 건이고, 길이는 그 행의 점수입니다. 점수가 낮은 처분부터 보면 대장 전체가 가장 빨리 올라갑니다. 90점 아래 행은 표시를 붙였습니다.": "One bar is one decision, and its length is that row's score. Looking at the lowest scores first lifts the whole register fastest. Rows under 90 are marked.",
    "행별 점수": "Score by row",
    "90점 이상": "90 and above",
    "75–90점": "75–90",
    "75점 미만": "under 75",
    "처분 수": "decisions",
    "행 평균": "row average",
    "가장 낮은 행": "lowest row",
    "90점 미만": "under 90",
    "처분일·통지·의견기한": "Decided, notice, comment deadline",
    "의견기한": "Comment due",
    "문제 유형 필터": "Problem filter",
    "문서 요건 흠": "paperwork defect",
    "집행·등록 미비": "not executed",
    # ── 04 할 일 ──
    "04 — 할 일": "04 — To do",
    "이번에 고칠 세 가지": "Three things to fix now",
    "점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 행 수가 어떻게 움직이는지 남기세요. 이미 내린 처분은 고칠 수 없지만, 같은 자리가 다음 처분에서 되풀이되지 않게 하는 것이 이 목록의 목적입니다.": "Start with the signal that lost the most points. After fixing, put the same register back in and record how the score and the number of flagged rows moved. A decision already made cannot be undone, but this list is how the same gap stops repeating in the next one.",
    "확인 목록": "Checklist",
    # ── 05 보고서 ──
    "05 — 보고서": "05 — Report",
    "숫자에 조건을 붙여": "Put the conditions under the number",
    "처분마다 그 숫자가 나온 조건(처분 수, 적용한 기준과 그 근거)을 함께 적습니다. 이 보고서는 담당자의 업무를 평가하지 않고, 다시 볼 처분과 자리를 정리할 뿐입니다.": "Every number is written with the conditions it came from — how many decisions, which rule, and on what basis. This report does not evaluate anyone's work; it only lists the decisions and places to look at again.",
    "문장 복사": "Copy the text",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 06 규칙 ──
    "06 — 규칙": "06 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "통지는 처분 전에, 기한은 10일 이상": "Notice before deciding, ten days to answer",
    "「행정절차법」 제21조는 의무를 부과하거나 권익을 제한하는 처분을 할 때 처분의 제목·당사자·원인이 되는 사실과 내용·법적 근거·의견제출 방법과 기관·기한을 미리 알리도록 합니다. 같은 조 제3항은 의견제출에 필요한 기간을 10일 이상으로 고려해 정하도록 하고, 제4항은 긴급·자격 증명·의견청취 곤란의 경우에만 통지를 생략할 수 있게 하며, 제6항은 생략했다면 그 사유를 알리도록 합니다. 이 도구는 통지일이 처분일보다 앞서는지, 기한이 10일 이상인지, 기한이 끝나기 전에 처분했는지를 봅니다.": "Article 21 of the Administrative Procedures Act requires notice of the title, the party, the facts and content, the legal basis, and how, where and by when to comment, before a decision that imposes a duty or restricts rights. Article 21(3) requires the period needed for comments to be considered as ten days or more; Article 21(4) allows notice to be skipped only for urgency, proven disqualification, or an impractical hearing; Article 21(6) requires the reason to be given when it is skipped. This tool checks whether notice came before the decision, whether the deadline is ten days or more, and whether the decision came before the deadline passed.",
    "이유는 문서에, 불복은 기간까지": "Reasons in the document, remedies to the day",
    "제23조는 처분의 근거와 이유를 제시하도록 하고(신청 내용을 모두 인정하는 처분·단순반복이나 경미한 처분·긴급한 처분은 예외), 제24조는 문서로 처분하며 그 문서에 처분 행정청과 담당자의 소속·성명·연락처를 적도록 합니다. 제26조는 행정심판·행정소송을 제기할 수 있는지, 절차와 청구기간을 알리도록 합니다. 이의신청은 처분을 받은 날부터 30일(「행정기본법」 제36조), 행정심판·행정소송은 90일(「행정심판법」 제18조·「행정소송법」 제20조)입니다. 이 도구는 이유·방식·불복 안내가 처분서에 남았는지를 봅니다.": "Article 23 requires the basis and reasons to be given (with exceptions for granting an application in full, simple or minor decisions, and urgency). Article 24 requires a written decision, carrying the deciding agency and the officer's unit, name and contact. Article 26 requires telling the person whether review or litigation is available, its procedure and its period: 30 days for a request for review under Article 36 of the Framework Act on Administration, and 90 days for an appeal or suit under Article 18 of the Administrative Appeals Act and Article 20 of the Administrative Litigation Act. This tool checks whether the reasons, the form and the remedy notice remain in the decision letter.",
    "대장은 남지 않는다": "The register does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 대상자 이름 대신 처분번호만 적어도 판정할 수 있습니다. 표본은 모두 가상 기관(한빛시청)의 가상 대장이며, 실제 사람·업소와 관계가 없습니다.": "A pasted register is read inside the browser and nothing is stored when the check ends. The report and CSV are created only when you save them yourself. A case number alone can stand in for a subject name. Every sample is a fictional register of a fictional agency (Hanbit City) and has nothing to do with real people or businesses.",
    "이 도구는 대장에 적힌 글자만 셉니다. 그 처분이 실제로 적법한지, 취소될 것인지, 당사자가 실제로 통지서를 받았는지는 판단하지 않습니다. 기관이 정한 처분 지침과 개별 법령의 특별 절차에 따라 달리 판단할 수 있으므로, 낮은 점수는 “틀렸다”가 아니라 “사람이 다시 보라”는 뜻입니다. 과태료·징계처럼 다른 법이 절차를 정한 처분은 이 도구의 대상이 아닙니다. 이 페이지는 감사나 법률 자문이 아닙니다.": "This tool counts only what the register says. It does not judge whether a decision was lawful, whether it would be quashed, or whether the party actually received the notice. An agency's own guidance and a special procedure in an individual law can lead to a different judgement, so a low score means “a person should look again”, not “this is wrong”. Fines and disciplinary actions, whose procedure other laws set, are outside this tool. This page is not an audit or legal advice.",
    # ── 푸터 ──
    "행정처분 대장의 처분마다 사전통지·의견청취·이유 제시·처분 방식·불복 안내·처분기준·집행과 등록을 여덟 신호로 판정하고, 절차가 빠진 처분을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges every decision in a register on prior notice, right to be heard, reasons, written form, remedy notice, published standard, and execution and record in eight signals, and points at the decisions that skipped a step. It neither stores nor sends the register anywhere.",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "How to use",
    "MIT 라이선스": "MIT licence",
    "판정 기준": "Verdict rules",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data processed",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 판정합니다. JavaScript를 켜 주세요.": "This tool checks the register in your browser. Please turn on JavaScript.",
    # ── 속성 ──
    "행정처분 대장의 처분마다 사전통지·의견제출 기한(10일)·의견 반영·이유 제시·문서 방식·불복 안내·처분기준 공표·집행과 등록을 여덟 신호로 판정하고, 절차가 빠진 처분을 행 번호로 짚어 줍니다. 대장은 브라우저를 떠나지 않습니다.": "Judge every decision in a register on prior notice, the ten-day comment period, comments reflected, reasons given, written form, remedy notice, published standard, and execution and record in eight signals, and see which decisions skipped a step by row number. The register never leaves the browser.",
    "이 처분, 말할 기회를 줬나": "Did this decision give them a chance to be heard?",
    "사전통지·의견청취·이유·불복 안내를 여덟 신호로. 대장은 전송되지 않습니다.": "Prior notice, hearing, reasons and remedy notice, on eight signals. The register is never sent.",
    "Hearing 화면 — 행정처분 대장의 여덟 신호 판정": "Hearing — eight signals on a decision register",
    "Hearing — 이 처분, 말할 기회를 줬나": "Hearing — did this decision give them a chance to be heard",
    "통지 없이 내린 처분, 기한을 주고도 그 전에 내린 처분, 이유가 빈 처분서를 행마다 짚습니다.": "A decision with no notice, one made before the comment period closed, a letter with empty reasons — caught row by row.",
    "Hearing — 이 처분": "Hearing — did this decision",
}


def main() -> int:
    out = ROOT / "data" / "i18n-ko-en.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(DICT, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"wrote {out} — {len(DICT)} keys")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
