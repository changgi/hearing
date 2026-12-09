/* 표본 — 모두 가상 기관(한빛시청 식품안전과)의 가상 행정처분 대장입니다. 실존 인물·업소와 관계가 없습니다.
   표본의 날짜는 2026년 11월 기준입니다. */

const BAD_KO = `처분번호,대상자,처분일,처분종류,근거법령,사전통지일,의견제출기한,의견제출,의견반영,처분방식,이유기재,불복안내,처분기준,집행일,대장등록,생략사유,비고
2026-식품-0141,한빛분식(김해숙),2026-11-18,영업정지 15일,식품위생법 제75조,,,미제출,,서면,기재,기재,공표,2026-11-20,완료,,
2026-식품-0142,대성정육점(박정호),2026-11-17,과징금 300만원,,2026-11-13,2026-11-17,제출,반영,서면,누락,기재,공표,2026-11-19,완료,,
2026-식품-0143,별빛카페(이수민),2026-11-14,시정명령,식품위생법 제72조,2026-11-01,2026-11-20,제출,일부반영,전화,기재,누락,공표,2026-11-16,완료,,
2026-식품-0144,행복반찬(최영자),2026-11-13,영업소 폐쇄,식품위생법 제75조,2026-10-28,2026-11-09,제출,반영,서면,누락,기재,미공표,2026-11-15,완료,,
2026-식품-0145,우리식당(정민철),2026-11-12,영업정지 7일,식품위생법 제75조,,,미제출,,서면,일부,기재,공표,2026-11-13,완료,,
2026-식품-0146,골목포차(한지훈),2026-11-11,영업정지 10일,,2026-10-26,2026-11-06,제출,반영,서면,기재,누락,미공표,,완료,,
2026-식품-0147,새벽빵집(오세라),2026-11-10,영업정지 5일,식품위생법 제75조,2026-10-25,2026-11-05,미제출,,서면,누락,기재,공표,,미등록,,
2026-식품-0148,푸른수산(서지호),2026-11-09,과징금 200만원,식품위생법 제82조,2026-11-12,2026-11-20,제출,,서면,기재,기재,공표,2026-11-11,완료,,
2026-식품-0149,온기국밥(문가영),2026-11-08,영업정지 15일,식품위생법 제75조,2026-10-23,2026-11-03,제출,,서면,기재,기재,미공표,2026-11-10,완료,,
2026-식품-0150,달빛치킨(윤서아),2026-11-07,시정명령,식품위생법 제72조,2026-10-22,2026-11-02,미제출,,,일부,기재,공표,2026-11-08,진행,,
2026-식품-0151,한강횟집(강지훈),2026-11-06,영업정지 20일,식품위생법 제75조,2026-10-21,2026-11-01,제출,미반영,서면,기재,누락,공표,2026-11-07,완료,,
2026-식품-0152,정든분식(백승현),2026-11-05,영업정지 7일,식품위생법 제75조,,,미제출,,서면,기재,기재,공표,2026-11-05,완료,긴급(식중독 확산),통지 생략 사유 통지함`;

const CLEAN_KO = `처분번호,대상자,처분일,처분종류,근거법령,사전통지일,의견제출기한,의견제출,의견반영,처분방식,이유기재,불복안내,처분기준,집행일,대장등록,생략사유,비고
2026-식품-0141,한빛분식(김해숙),2026-11-18,영업정지 15일,식품위생법 제75조,2026-11-02,2026-11-13,제출,반영,서면,기재,기재,공표,2026-11-20,완료,,
2026-식품-0142,대성정육점(박정호),2026-11-17,과징금 300만원,식품위생법 제82조,2026-11-02,2026-11-12,미제출,,서면,기재,기재,공표,2026-11-19,완료,,
2026-식품-0143,별빛카페(이수민),2026-11-14,시정명령,식품위생법 제72조,2026-10-30,2026-11-10,제출,일부반영,서면,기재,기재,공표,2026-11-16,완료,,
2026-식품-0144,행복반찬(최영자),2026-11-13,영업소 폐쇄,식품위생법 제75조,2026-10-28,2026-11-09,제출,반영,서면,기재,기재,공표,2026-11-15,완료,,
2026-식품-0145,우리식당(정민철),2026-11-12,영업정지 7일,식품위생법 제75조,2026-10-27,2026-11-07,미제출,,서면,기재,기재,공표,2026-11-13,완료,,
2026-식품-0146,골목포차(한지훈),2026-11-11,영업정지 10일,식품위생법 제75조,2026-10-26,2026-11-06,제출,반영,서면,기재,기재,공표,2026-11-13,완료,,
2026-식품-0147,새벽빵집(오세라),2026-11-10,영업정지 5일,식품위생법 제75조,2026-10-25,2026-11-05,미제출,,서면,기재,기재,공표,2026-11-12,완료,,
2026-식품-0148,푸른수산(서지호),2026-11-09,과징금 200만원,식품위생법 제82조,2026-10-24,2026-11-04,제출,반영,서면,기재,기재,공표,2026-11-11,완료,,
2026-식품-0149,온기국밥(문가영),2026-11-08,영업정지 15일,식품위생법 제75조,2026-10-23,2026-11-03,제출,반영,서면,기재,기재,공표,2026-11-10,완료,,
2026-식품-0150,달빛치킨(윤서아),2026-11-07,시정명령,식품위생법 제72조,2026-10-22,2026-11-02,미제출,,서면,기재,기재,공표,2026-11-08,완료,,
2026-식품-0151,한강횟집(강지훈),2026-11-06,영업정지 20일,식품위생법 제75조,2026-10-21,2026-11-01,제출,반영,서면,기재,기재,공표,2026-11-07,완료,,
2026-식품-0152,정든분식(백승현),2026-11-05,영업정지 7일,식품위생법 제75조,,,미제출,,서면,기재,기재,공표,2026-11-05,완료,긴급(식중독 확산),통지 생략 사유 통지함`;

const BAD_EN = `Case no,Subject,Issued on,Type,Basis,Notice on,Opinion due,Opinion,Reflected,Form,Reasons,Remedy notice,Standard,Executed on,Registered,Exemption,Note
2026-F-0141,Hanbit Snacks (Kim Hae-suk),2026-11-18,Suspension 15 days,Food Sanitation Act art. 75,,,Not filed,,Written,Stated,Stated,Published,2026-11-20,Done,,
2026-F-0142,Daeseong Butcher (Park Jeong-ho),2026-11-17,Fine KRW 3m,,2026-11-13,2026-11-17,Filed,Reflected,Written,Missing,Stated,Published,2026-11-19,Done,,
2026-F-0143,Starlight Cafe (Lee Su-min),2026-11-14,Corrective order,Food Sanitation Act art. 72,2026-11-01,2026-11-20,Filed,Partly reflected,Phone,Stated,Missing,Published,2026-11-16,Done,,
2026-F-0144,Happy Side Dishes (Choi Yeong-ja),2026-11-13,Closure,Food Sanitation Act art. 75,2026-10-28,2026-11-09,Filed,Reflected,Written,Missing,Stated,Not published,2026-11-15,Done,,
2026-F-0145,Our Restaurant (Jung Min-cheol),2026-11-12,Suspension 7 days,Food Sanitation Act art. 75,,,Not filed,,Written,Brief,Stated,Published,2026-11-13,Done,,
2026-F-0146,Alley Tent Bar (Han Ji-hun),2026-11-11,Suspension 10 days,,2026-10-26,2026-11-06,Filed,Reflected,Written,Stated,Missing,Not published,,Done,,
2026-F-0147,Dawn Bakery (Oh Se-ra),2026-11-10,Suspension 5 days,Food Sanitation Act art. 75,2026-10-25,2026-11-05,Not filed,,Written,Missing,Stated,Published,,Not registered,,
2026-F-0148,Blue Fishery (Seo Ji-ho),2026-11-09,Fine KRW 2m,Food Sanitation Act art. 82,2026-11-12,2026-11-20,Filed,,Written,Stated,Stated,Published,2026-11-11,Done,,
2026-F-0149,Warm Soup (Moon Ga-yeong),2026-11-08,Suspension 15 days,Food Sanitation Act art. 75,2026-10-23,2026-11-03,Filed,,Written,Stated,Stated,Not published,2026-11-10,Done,,
2026-F-0150,Moonlight Chicken (Yoon Seo-a),2026-11-07,Corrective order,Food Sanitation Act art. 72,2026-10-22,2026-11-02,Not filed,,,Brief,Stated,Published,2026-11-08,In progress,,
2026-F-0151,Hangang Sashimi (Kang Ji-hun),2026-11-06,Suspension 20 days,Food Sanitation Act art. 75,2026-10-21,2026-11-01,Filed,Not reflected,Written,Stated,Missing,Published,2026-11-07,Done,,
2026-F-0152,Jeongdeun Snacks (Baek Seung-hyeon),2026-11-05,Suspension 7 days,Food Sanitation Act art. 75,,,Not filed,,Written,Stated,Stated,Published,2026-11-05,Done,Emergency (outbreak),Exemption notified`;

const CLEAN_EN = `Case no,Subject,Issued on,Type,Basis,Notice on,Opinion due,Opinion,Reflected,Form,Reasons,Remedy notice,Standard,Executed on,Registered,Exemption,Note
2026-F-0141,Hanbit Snacks (Kim Hae-suk),2026-11-18,Suspension 15 days,Food Sanitation Act art. 75,2026-11-02,2026-11-13,Filed,Reflected,Written,Stated,Stated,Published,2026-11-20,Done,,
2026-F-0142,Daeseong Butcher (Park Jeong-ho),2026-11-17,Fine KRW 3m,Food Sanitation Act art. 82,2026-11-02,2026-11-12,Not filed,,Written,Stated,Stated,Published,2026-11-19,Done,,
2026-F-0143,Starlight Cafe (Lee Su-min),2026-11-14,Corrective order,Food Sanitation Act art. 72,2026-10-30,2026-11-10,Filed,Partly reflected,Written,Stated,Stated,Published,2026-11-16,Done,,
2026-F-0144,Happy Side Dishes (Choi Yeong-ja),2026-11-13,Closure,Food Sanitation Act art. 75,2026-10-28,2026-11-09,Filed,Reflected,Written,Stated,Stated,Published,2026-11-15,Done,,
2026-F-0145,Our Restaurant (Jung Min-cheol),2026-11-12,Suspension 7 days,Food Sanitation Act art. 75,2026-10-27,2026-11-07,Not filed,,Written,Stated,Stated,Published,2026-11-13,Done,,
2026-F-0146,Alley Tent Bar (Han Ji-hun),2026-11-11,Suspension 10 days,Food Sanitation Act art. 75,2026-10-26,2026-11-06,Filed,Reflected,Written,Stated,Stated,Published,2026-11-13,Done,,
2026-F-0147,Dawn Bakery (Oh Se-ra),2026-11-10,Suspension 5 days,Food Sanitation Act art. 75,2026-10-25,2026-11-05,Not filed,,Written,Stated,Stated,Published,2026-11-12,Done,,
2026-F-0148,Blue Fishery (Seo Ji-ho),2026-11-09,Fine KRW 2m,Food Sanitation Act art. 82,2026-10-24,2026-11-04,Filed,Reflected,Written,Stated,Stated,Published,2026-11-11,Done,,
2026-F-0149,Warm Soup (Moon Ga-yeong),2026-11-08,Suspension 15 days,Food Sanitation Act art. 75,2026-10-23,2026-11-03,Filed,Reflected,Written,Stated,Stated,Published,2026-11-10,Done,,
2026-F-0150,Moonlight Chicken (Yoon Seo-a),2026-11-07,Corrective order,Food Sanitation Act art. 72,2026-10-22,2026-11-02,Not filed,,Written,Stated,Stated,Published,2026-11-08,Done,,
2026-F-0151,Hangang Sashimi (Kang Ji-hun),2026-11-06,Suspension 20 days,Food Sanitation Act art. 75,2026-10-21,2026-11-01,Filed,Reflected,Written,Stated,Stated,Published,2026-11-07,Done,,
2026-F-0152,Jeongdeun Snacks (Baek Seung-hyeon),2026-11-05,Suspension 7 days,Food Sanitation Act art. 75,,,Not filed,,Written,Stated,Stated,Published,2026-11-05,Done,Emergency (outbreak),Exemption notified`;

export const SAMPLE_BAD_KO = BAD_KO;
export const SAMPLE_CLEAN_KO = CLEAN_KO;
export const SAMPLE_BAD_EN = BAD_EN;
export const SAMPLE_CLEAN_EN = CLEAN_EN;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return en ? CLEAN_EN : CLEAN_KO;
  return en ? BAD_EN : BAD_KO;
}
