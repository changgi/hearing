/*!
 * app.js — Hearing 화면. 셈은 hearing.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import {
  analyze, toCsv, AXES, NOTICE_MIN_DAYS,
  classify, rowVerdict, daysBetween,
} from "./hearing.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (v) => Number(v).toFixed(1);

const T = {
  ko: {
    ready: (s) => `처분 ${NF.format(s.stats.rows)}건 · 사전통지 흠 ${NF.format(s.stats.noticeBad)} · 불복 미고지 ${NF.format(s.stats.appealMissing)} · 미집행 ${NF.format(s.stats.unexecuted)} · 규칙 ${s.ruleDate}`,
    empty: "처분 대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 처분번호(또는 대상자) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v, a) => `규칙 ${v} · 기준일 ${a}`,
    axesNote: (p) => `${p} / 8 신호`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 처분서 원본과 이 대장이 맞는지 사람이 대조하는 몫입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      id_missing: { title: () => "처분번호가 없습니다", text: (d) => `${NF.format(d.n)}건에 처분번호가 없습니다. 지적과 처분서를 맞추려면 번호가 필요합니다.` },
      subject_missing: { title: () => "대상자가 없습니다", text: (d) => `${NF.format(d.n)}건에 대상자(상호·성명)가 없습니다. 누구에 대한 처분인지 남지 않으면 송달도 이의신청도 확인할 수 없습니다.` },
      issued_missing: { title: () => "처분일이 없습니다", text: (d) => `${NF.format(d.n)}건에 처분일이 없습니다. 처분일이 없으면 사전통지가 앞섰는지, 이의신청 30일이 언제부터인지 셀 수 없습니다.` },
      kind_missing: { title: () => "처분 종류가 없습니다", text: (d) => `${NF.format(d.n)}건에 처분 종류가 없습니다. 영업정지인지 과징금인지에 따라 근거 조문과 절차가 달라집니다.` },
      basis_missing: { title: () => "근거 법령이 없습니다", text: (d) => `${NF.format(d.n)}건에 근거 법령이 없습니다. 이유를 제시하려면 조문이 먼저 적혀 있어야 합니다.` },
      notice_missing: { title: () => "사전통지 없이 처분했습니다", text: (d) => `${NF.format(d.n)}건은 사전통지일이 없고 생략 사유도 적혀 있지 않습니다. 행정절차법 제21조는 의무를 부과하거나 권익을 제한하는 처분 전에 처분의 내용·근거·의견제출 기한을 미리 알리도록 합니다. 생략할 수 있는 경우(긴급·자격 증명·의견청취 곤란)라면 그 사유와 사유를 알린 기록이 남아야 합니다.` },
      notice_after: { title: () => "처분한 뒤에 통지했습니다", text: (d) => `${NF.format(d.n)}건은 사전통지일이 처분일보다 ${NF.format(Math.max(...(d.daysList || [0])))}일 늦습니다. 사전통지는 처분 전에 도달해야 의미가 있습니다.` },
      opinion_due_missing: { title: () => "의견제출 기한이 없습니다", text: (d) => `${NF.format(d.n)}건은 통지하면서 의견제출 기한을 적지 않았습니다. 기한이 없으면 의견을 낼 수 있는 기회가 있었는지 증명되지 않습니다.` },
      opinion_short: { title: () => "의견제출 기한이 10일에 못 미칩니다", text: (d) => `${NF.format(d.n)}건은 통지일부터 의견제출 기한까지 ${NF.format(Math.min(...(d.daysList || [0])))}일뿐입니다(가장 짧은 ${NF.format(Math.min(...(d.daysList || [0])))}일). 행정절차법 제21조제3항은 의견제출에 필요한 기간을 10일 이상으로 고려해 정하도록 합니다.` },
      opinion_cut: { title: () => "의견 기한이 끝나기 전에 처분했습니다", text: (d) => `${NF.format(d.n)}건은 의견제출 기한이 처분일보다 ${NF.format(Math.max(...(d.daysList || [0])))}일 뒤입니다. 기한을 주고도 그 전에 처분했다면, 기회를 준 것이 아니라 형식만 갖춘 것입니다.` },
      opinion_missing: { title: () => "의견 제출 결과가 없습니다", text: (d) => `${NF.format(d.n)}건에 의견 제출 여부가 적혀 있지 않습니다. 당사자가 내지 않았더라도 “미제출”이라고 남겨야 청취가 있었음이 증명됩니다.` },
      reflect_missing: { title: () => "의견을 어떻게 다뤘는지 없습니다", text: (d) => `${NF.format(d.n)}건은 의견이 제출됐는데 반영 결과가 비어 있습니다. 받기만 하고 어떻게 처리했는지 남기지 않으면 이유 제시가 비어 있는 것과 같습니다.` },
      reflect_none: { title: () => "의견을 반영하지 않았습니다", text: (d) => `${NF.format(d.n)}건은 의견을 반영하지 않았습니다. 반영하지 않는 것 자체가 위법은 아니지만, 왜 받아들이지 않았는지 처분서에 적혀 있어야 합니다.` },
      reason_missing: { title: () => "처분서에 이유가 없습니다", text: (d) => `${NF.format(d.n)}건은 이유 기재가 “누락”입니다. 행정절차법 제23조는 근거와 이유를 제시하도록 하고, 예외는 신청 내용을 모두 인정하는 처분·단순반복·경미한 처분·긴급한 처분으로 한정합니다.` },
      reason_blank: { title: () => "이유 기재 여부가 비어 있습니다", text: (d) => `${NF.format(d.n)}건은 이유 칸이 비어 있습니다. 기재·일부·누락·예외 가운데 하나로 적어야 셀 수 있습니다.` },
      reason_partial: { title: () => "이유가 일부만 적혀 있습니다", text: (d) => `${NF.format(d.n)}건은 이유가 일부만 적혀 있습니다. 위반 사실과 적용 조문, 그 사실이 처분으로 이어지는 이유가 함께 있어야 당사자가 다툴 수 있습니다.` },
      reason_unclear: { title: () => "이유 기재를 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 값이 있습니다. 기재·일부·누락·예외로 적어 주세요.` },
      form_verbal: { title: () => "말이나 전화로 처분했습니다", text: (d) => `${NF.format(d.n)}건은 처분 방식이 “${d.sample || "구두"}”입니다. 행정절차법 제24조는 문서로 처분하고, 문서가 아닌 방법은 긴급하거나 경미한 경우로 한정하며 당사자가 요청하면 지체 없이 문서를 주도록 합니다.` },
      form_blank: { title: () => "처분 방식을 알 수 없습니다", text: (d) => `${NF.format(d.n)}건은 처분 방식이 비어 있습니다. 서면·전자문서·구두 가운데 하나로 적어 주세요.` },
      form_unclear: { title: () => "처분 방식을 알아보지 못했습니다", text: (d) => `${NF.format(d.n)}건에 “${d.sample || "—"}” 같은 값이 있습니다. 서면·전자문서·구두로 적어 주세요.` },
      appeal_missing: { title: () => "불복 방법을 알리지 않았습니다", text: (d) => `${NF.format(d.n)}건은 불복 안내가 없습니다. 행정절차법 제26조는 행정심판·행정소송을 제기할 수 있는지, 절차와 청구기간을 알리도록 합니다. 이의신청은 처분을 받은 날부터 30일, 행정심판·행정소송은 90일입니다.` },
      appeal_blank: { title: () => "불복 안내 여부가 비어 있습니다", text: (d) => `${NF.format(d.n)}건은 불복 안내 칸이 비어 있습니다. 기재·누락 가운데 하나로 적어 주세요.` },
      standard_unpublished: { title: () => "공표하지 않은 처분기준을 적용했습니다", text: (d) => `${NF.format(d.n)}건은 처분기준이 “미공표”입니다. 행정절차법 제20조는 처분기준을 정해 공표하고, 공표한 기준에 따라 처분하도록 합니다.` },
      standard_blank: { title: () => "처분기준 여부가 비어 있습니다", text: (d) => `${NF.format(d.n)}건은 처분기준 칸이 비어 있습니다. 공표·미공표·해당없음 가운데 하나로 적어 주세요.` },
      exec_missing: { title: () => "집행일이 없습니다", text: (d) => `${NF.format(d.n)}건은 집행일이 없습니다. 처분은 했지만 언제 효력이 시작됐는지 남지 않으면 이행을 확인할 수 없습니다.` },
      exec_before: { title: () => "처분일보다 먼저 집행했습니다", text: (d) => `${NF.format(d.n)}건은 집행일이 처분일보다 앞섭니다. 날짜를 다시 확인해 주세요.` },
      register_none: { title: () => "처분대장에 등록되지 않았습니다", text: (d) => `${NF.format(d.n)}건은 대장 등록이 “미등록”입니다. 처분은 기록으로 남아야 다음 처분의 기준(가중·반복)이 되고, 감사에서도 확인됩니다.` },
      register_progress: { title: () => "대장 등록이 끝나지 않았습니다", text: (d) => `${NF.format(d.n)}건은 등록이 진행 중입니다. 끝난 날짜를 남기세요.` },
      register_blank: { title: () => "대장 등록 여부가 비어 있습니다", text: (d) => `${NF.format(d.n)}건은 등록 칸이 비어 있습니다. 완료·진행·미등록 가운데 하나로 적어 주세요.` },
      dup_case: { title: () => "같은 날 같은 처분이 겹칩니다", text: (d) => `${NF.format(d.n)}건은 대상자·종류·처분일이 같습니다. 한 처분을 두 줄로 적은 것인지, 실제로 두 번 처분한 것인지 확인해 주세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 처분서 원본과 대장을 사람이 대조하는 몫입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      identify: "처분번호·대상자·처분일·종류·근거 법령을 먼저 채웁니다. 이 다섯이 없으면 나머지 절차를 셀 수 없습니다.",
      notice: "처분 전에 처분의 내용·근거·의견제출 기한을 알리고, 기한은 10일 이상으로 잡습니다. 생략했다면 사유와 사유를 알린 기록을 남깁니다.",
      opinion: "의견 제출 여부와 반영 결과를 남깁니다. 반영하지 않았다면 그 이유를 처분서에 적습니다.",
      reason: "위반 사실·적용 조문·처분으로 이어지는 이유를 처분서에 적고, 예외에 해당하면 그 사유를 남깁니다.",
      form: "문서(서면·전자문서)로 처분하고, 문서에 처분 행정청과 담당자의 소속·성명·연락처를 적습니다.",
      appeal: "이의신청 30일, 행정심판·행정소송 90일을 처분서에 적어 알립니다.",
      standard: "처분기준을 공표하고, 그 기준에 따라 처분했음을 남깁니다.",
      record: "집행일과 이행 결과를 적고, 처분대장에 등록합니다.",
    },
    report: (r) => [
      `처분 ${NF.format(r.stats.rows)}건을 처분 식별, 사전통지, 의견청취, 이유 제시, 처분 방식, 불복 안내, 처분기준, 집행·기록의 여덟 신호에 견주었습니다(규칙 ${r.ruleDate}, 기준일 ${r.asOf}).`,
      `사전통지에 흠이 있는 처분은 ${NF.format(r.stats.noticeBad)}건, 불복 안내가 없는 처분은 ${NF.format(r.stats.appealMissing)}건, 집행일이 없는 처분은 ${NF.format(r.stats.unexecuted)}건입니다. 통지 생략 사유를 적은 처분은 ${NF.format(r.stats.exempt)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 평균은 ${d1(r.stats.avgRow)}점입니다.`,
      `판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 글자만 셉니다. 그 처분이 실제로 적법한지, 취소될 것인지는 판단하지 않습니다. 기준은 「행정절차법」 제20조·제21조·제23조·제24조·제26조와 「행정기본법」 제36조, 「행정심판법」 제18조, 「행정소송법」 제20조입니다. 과태료·징계처럼 다른 법이 절차를 정한 처분은 이 도구의 대상이 아닙니다. 이 페이지는 감사나 법률 자문이 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "파일이 2MB를 넘습니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}행`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “사전통지 흠”은 통지·기한에 문제가 있는 행, “문서 요건 흠”은 이유·방식·불복 안내에 문제가 있는 행, “집행·등록 미비”는 집행일이 없거나 대장에 등록되지 않은 행입니다.` : "—"),
    band: {
      ready: "그대로 두어도 되는 대장 — 남은 것은 처분서 원본과 대조",
      partial: "절차가 빠진 처분이 섞인 대장 — 점수가 낮은 행부터",
      poor: "절차를 다시 봐야 할 처분이 많은 대장 — 통지·이유·집행",
    },
    headers: { who: "처분", issued: "처분일", notice: "사전통지", due: "의견기한", verdict: "판정" },
    verdict: { notice: "사전통지 흠", heard: "의견 기록 미비", paper: "문서 요건 흠", open: "집행·등록 미비", clear: "정상" },
    noDate: "—",
  },
  en: {
    ready: (s) => `${NF.format(s.stats.rows)} decisions · notice defects ${NF.format(s.stats.noticeBad)} · no remedy notice ${NF.format(s.stats.appealMissing)} · not executed ${NF.format(s.stats.unexecuted)} · rules ${s.ruleDate}`,
    empty: "Waiting for a decision register.",
    noDoc: "No register to check.",
    badHeader: "No case number (or subject) column was found in the header. Put the column names on the first line.",
    emptyTable: "The register has no readable row.",
    scoreNote: (v, a) => `rules ${v} · as of ${a}`,
    axesNote: (p) => `${p} / 8 signals`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was flagged. What remains is a person checking the register against the original decision letters.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      id_missing: { title: () => "No case number", text: (d) => `${NF.format(d.n)} rows have no case number. A number is needed to line a finding up with the decision letter.` },
      subject_missing: { title: () => "No subject", text: (d) => `${NF.format(d.n)} rows name no subject. Without knowing whose decision it is, neither service nor a request for review can be checked.` },
      issued_missing: { title: () => "No date of decision", text: (d) => `${NF.format(d.n)} rows give no date. Without it, neither whether notice came first nor when the 30-day window starts can be counted.` },
      kind_missing: { title: () => "No type of decision", text: (d) => `${NF.format(d.n)} rows give no type. A suspension and a fine rest on different provisions and procedures.` },
      basis_missing: { title: () => "No legal basis", text: (d) => `${NF.format(d.n)} rows give no legal basis. Reasons cannot be given until the provision is written down.` },
      notice_missing: { title: () => "Decided without prior notice", text: (d) => `${NF.format(d.n)} rows show no notice date and no recorded reason for skipping it. Article 21 of the Administrative Procedures Act requires notice of the content, basis and deadline for comments before a decision that imposes a duty or restricts rights. Where notice may be skipped (urgency, proven disqualification, impractical hearing), the reason and the record of telling it must remain.` },
      notice_after: { title: () => "Noticed after deciding", text: (d) => `${NF.format(d.n)} rows show a notice date later than the decision by up to ${NF.format(Math.max(...(d.daysList || [0])))} days. Prior notice only means something before the decision.` },
      opinion_due_missing: { title: () => "No deadline for comments", text: (d) => `${NF.format(d.n)} rows give no deadline for comments. Without one, it cannot be shown that a chance to comment existed.` },
      opinion_short: { title: () => "Less than ten days to comment", text: (d) => `${NF.format(d.n)} rows give as little as ${NF.format(Math.min(...(d.daysList || [0])))} days between notice and the comment deadline. Article 21(3) requires the period needed for comments to be considered as ten days or more.` },
      opinion_cut: { title: () => "Decided before comments closed", text: (d) => `${NF.format(d.n)} rows show the comment deadline up to ${NF.format(Math.max(...(d.daysList || [0])))} days after the decision. Giving a deadline and deciding before it passes offers the form, not the chance.` },
      opinion_missing: { title: () => "No record of comments", text: (d) => `${NF.format(d.n)} rows say nothing about comments. Even when none were filed, “not filed” must be written for the hearing to be shown.` },
      reflect_missing: { title: () => "No record of what was done with comments", text: (d) => `${NF.format(d.n)} rows show comments filed and no result. Receiving them without recording how they were treated leaves the reasons as empty as if none were given.` },
      reflect_none: { title: () => "Comments not reflected", text: (d) => `${NF.format(d.n)} rows record comments as not reflected. Declining is not unlawful in itself, but the decision letter must say why.` },
      reason_missing: { title: () => "No reasons in the decision", text: (d) => `${NF.format(d.n)} rows record the reasons as missing. Article 23 requires the basis and reasons, with exceptions only for granting an application in full, simple or minor decisions, and urgency.` },
      reason_blank: { title: () => "Reason column empty", text: (d) => `${NF.format(d.n)} rows leave the reason column empty. Write stated, partial, missing or exempt.` },
      reason_partial: { title: () => "Reasons only partly stated", text: (d) => `${NF.format(d.n)} rows state the reasons only in part. The facts, the provision applied and why they lead to the decision should stand together for the person to answer.` },
      reason_unclear: { title: () => "Reasons cannot be read", text: (d) => `${NF.format(d.n)} rows contain a value such as “${d.sample || "—"}”. Write stated, partial, missing or exempt.` },
      form_verbal: { title: () => "Decided by word or phone", text: (d) => `${NF.format(d.n)} rows record the form as “${d.sample || "verbal"}”. Article 24 requires a written decision; other means are limited to urgent or minor cases, with a document given on request.` },
      form_blank: { title: () => "Form unknown", text: (d) => `${NF.format(d.n)} rows leave the form empty. Write written, electronic or verbal.` },
      form_unclear: { title: () => "Form cannot be read", text: (d) => `${NF.format(d.n)} rows contain a value such as “${d.sample || "—"}”. Write written, electronic or verbal.` },
      appeal_missing: { title: () => "Remedy not notified", text: (d) => `${NF.format(d.n)} rows show no remedy notice. Article 26 requires telling the person whether review or litigation is available, its procedure and its period: 30 days for a request for review, 90 days for an administrative appeal or suit.` },
      appeal_blank: { title: () => "Remedy notice column empty", text: (d) => `${NF.format(d.n)} rows leave the remedy column empty. Write stated or missing.` },
      standard_unpublished: { title: () => "Applied an unpublished standard", text: (d) => `${NF.format(d.n)} rows record the standard as not published. Article 20 requires standards to be set, published and then followed.` },
      standard_blank: { title: () => "Standard column empty", text: (d) => `${NF.format(d.n)} rows leave the standard column empty. Write published, not published or n/a.` },
      exec_missing: { title: () => "No execution date", text: (d) => `${NF.format(d.n)} rows give no execution date. Without it, when the decision took effect, and whether it was carried out, cannot be checked.` },
      exec_before: { title: () => "Executed before the decision", text: (d) => `${NF.format(d.n)} rows show execution before the date of decision. Check the dates.` },
      register_none: { title: () => "Not entered in the register", text: (d) => `${NF.format(d.n)} rows are not entered. A decision has to be recorded to become the basis for the next one and to be found in an audit.` },
      register_progress: { title: () => "Entry unfinished", text: (d) => `${NF.format(d.n)} entries are in progress. Record the day they finish.` },
      register_blank: { title: () => "Register column empty", text: (d) => `${NF.format(d.n)} rows leave the register column empty. Write done, in progress or not registered.` },
      dup_case: { title: () => "Same decision twice on one day", text: (d) => `${NF.format(d.n)} rows share subject, type and date. Check whether one decision was written twice or two were really made.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points lost. What remains is a person checking the register against the decision letters.",
    fixNote: (n) => `${NF.format(n)} to check`,
    next: {
      identify: "Fill in case number, subject, date, type and legal basis first. Without these five nothing else can be counted.",
      notice: "Before deciding, give the content, basis and comment deadline, with at least ten days. Where it was skipped, record the reason and that it was told.",
      opinion: "Record whether comments were filed and what was done with them. Where they were not reflected, say why in the decision.",
      reason: "State the facts, the provision applied and why they lead to the decision; where an exception applies, record it.",
      form: "Decide in writing (paper or electronic) and put the deciding agency and the officer's unit, name and contact in the document.",
      appeal: "Tell the person about 30 days for a request for review and 90 days for an appeal or suit.",
      standard: "Publish the standards and record that the decision followed them.",
      record: "Record the execution date and outcome, and enter the decision in the register.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} decisions were judged on identification, prior notice, right to be heard, reasons, written form, remedy notice, published standard, and execution and record (rules ${r.ruleDate}, as of ${r.asOf}).`,
      `${NF.format(r.stats.noticeBad)} decisions carry a notice defect, ${NF.format(r.stats.appealMissing)} give no remedy notice and ${NF.format(r.stats.unexecuted)} have no execution date. ${NF.format(r.stats.exempt)} record a reason for skipping notice.`,
      `${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)}.`,
      `The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts what the register says. It does not judge whether a decision was lawful or would be quashed. The basis is Articles 20, 21, 23, 24 and 26 of the Administrative Procedures Act, Article 36 of the Framework Act on Administration, Article 18 of the Administrative Appeals Act and Article 20 of the Administrative Litigation Act. Fines and disciplinary actions, whose procedure other laws set, are outside this tool. This page is not an audit or legal advice.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Notice defect” means a problem with the notice or its deadline; “paperwork defect” means reasons, form or remedy notice; “not executed” means no execution date or no entry in the register.` : "—"),
    band: {
      ready: "A register fit to leave as it is — what remains is checking the decision letters",
      partial: "Decisions with a missing step — start with the lowest score",
      poor: "Many decisions to look at again — notice, reasons, execution",
    },
    headers: { who: "Decision", issued: "Decided", notice: "Notice", due: "Comment due", verdict: "Verdict" },
    verdict: { notice: "notice defect", heard: "hearing thin", paper: "paperwork defect", open: "not executed", clear: "clear" },
    noDate: "—",
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows"]) $(id).textContent = "0";
  for (const id of ["#k-avg", "#k-worst", "#k-flagged"]) $(id).textContent = "—";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate, r.asOf);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-avg").textContent = d1(r.stats.avgRow);
  const worst = r.stats.worst;
  $("#k-worst").textContent = worst ? `${d1(worst.score)}` : "—";
  $("#k-worst").title = worst ? `${worst.i}. ${worst.title}` : "";
  $("#k-flagged").textContent = NF.format(r.rowScore.filter((x) => x.score < 90).length);
}

function flagsOf(row) {
  const c = classify(row);
  return { notice: c.noticeBad, paper: c.documentBad, record: c.recordBad };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = rowVerdict(row, { asOf: r.asOf });
    const who = row.subject ? (row.subject.length > 24 ? row.subject.slice(0, 24) + "…" : row.subject) : (row.id || "—");
    const whoText = row.id ? `${who} · ${row.id}` : who;
    const noticeText = row.noticeRaw || t.noDate;
    const dueText = row.opinionDueRaw || t.noDate;
    const f = flagsOf(row);
    const cells = [
      [whoText, ""],
      [row.issuedRaw || t.noDate, ""],
      [noticeText, f.notice ? "bad" : ""],
      [dueText, f.notice ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    next.textContent = t.next[s.key];
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Decision register — Hearing" : "행정처분 대장 — Hearing"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("hearing-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("hearing-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
