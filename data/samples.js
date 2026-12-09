/*!
 * samples.js — Cadence 내장 표본 두 벌(한국어판·영문판).
 * 표본의 기관·기록물·번호는 모두 가상입니다. 실제 기록물 정보는 들어 있지 않습니다.
 */

const DEFECT_KO = `번호\t제목\t유형\t등급\t생산연도\t정수점검일\t상태검사일\t서고\t서가
2024-A-001\t정기 인사위원회 회의록\t종이기록물\t1등급\t1968\t2023-11-14\t1990-05-02\t1서고\tA-03
2024-A-002\t1990 회계연도 세입결산서\t종이문서\t2등급\t1990\t2024-03-08\t2008-09-30\t1서고\tA-04
2024-A-003\t장기계획 수립 자료철\t종이기록물\t\t2018\t2021-07-02\t—\t1서고\tA-05
2024-A-004\t직인(국가기록원장)\t행정박물\t1등급\t1974\t2019-02-21\t1990-10-11\t2서고\tB-01
2024-A-005\t2008 홍보 영상 원본\t비디오\t—\t2008\t2022-05-30\t2022-05-30\t2서고\tB-02
2024-A-006\t마을 사진 원판\t사진\t—\t1996\t2023-08-19\t—\t2서고\t
2024-A-007\t전자문서 이관 세트\t전자기록물\t—\t2021\t2024-01-17\t2021-06-05\t\t
2024-A-008\t옛 장부 묶음\t\t1등급\t1962\t2018-04-11\t2018-04-11\t3서고\tC-02
2024-A-009\t회의 속기 녹음 테이프\t오디오\t—\t1999\t2020-09-15\t2010-03-03\t3서고\tC-03
2024-A-010\t건축 도면 모음\t도면\t2등급\t2015\t2023-12-01\t2008-07-21\t1서고\tA-06
2024-A-002\t1990 회계연도 세입결산서(사본)\t종이기록물\t2등급\t1990\t2024-03-08\t2008-09-30\t1서고\tA-04
2024-A-012\t영화 〈기록의 시간〉 필름\t영화필름\t—\t1988\t2022-11-02\t2023-11-02\t2서고\tB-04
2024-A-013\t개인기록 기증 상자\t종이기록물\t3등급\t2025\t2025-02-14\t2025-03-08\t4서고\tD-01
2024-A-014\t누리집 화면 기록\t웹기록\t—\t2027\t2023-06-27\t2018-06-27\t3서고\tC-04
2024-A-015\t국정감사 답변 자료철\t종이기록물\t2등급\t2016\t2024.13.40\t2016-05-09\t1서고\tA-07
2024-A-016\t현판(개원 기념)\t행정박물\t1등급\t1982\t2021-10-05\t2011-10-05\t2서고\tB-05`;

const DEFECT_EN = `No.\tTitle\tType\tGrade\tYear\tStock check\tCondition check\tRoom\tShelf
2024-A-001\tPersonnel board minutes\tPaper\tGrade 1\t1968\t2023-11-14\t1990-05-02\tRoom 1\tA-03
2024-A-002\t1990 revenue settlement\tPaper document\tGrade 2\t1990\t2024-03-08\t2008-09-30\tRoom 1\tA-04
2024-A-003\tLong-term plan file\tPaper\t\t2018\t2021-07-02\t—\tRoom 1\tA-05
2024-A-004\tOfficial seal (director)\tArtefact\tGrade 1\t1974\t2019-02-21\t1990-10-11\tRoom 2\tB-01
2024-A-005\t2008 promo film master\tVideo\t—\t2008\t2022-05-30\t2022-05-30\tRoom 2\tB-02
2024-A-006\tVillage photo negatives\tPhoto\t—\t1996\t2023-08-19\t—\tRoom 2\t
2024-A-007\tElectronic transfer set\tElectronic\t—\t2021\t2024-01-17\t2021-06-05\t\t
2024-A-008\tOld ledger bundle\t\tGrade 1\t1962\t2018-04-11\t2018-04-11\tRoom 3\tC-02
2024-A-009\tMinutes audio cassette\tAudio\t—\t1999\t2020-09-15\t2010-03-03\tRoom 3\tC-03
2024-A-010\tArchitectural drawings\tDrawing\tGrade 2\t2015\t2023-12-01\t2008-07-21\tRoom 1\tA-06
2024-A-002\t1990 revenue settlement (copy)\tPaper\tGrade 2\t1990\t2024-03-08\t2008-09-30\tRoom 1\tA-04
2024-A-012\tFilm 〈Time of Records〉\tMotion-picture film\t—\t1988\t2022-11-02\t2023-11-02\tRoom 2\tB-04
2024-A-013\tPersonal papers donation box\tPaper\tGrade 3\t2025\t2025-02-14\t2025-03-08\tRoom 4\tD-01
2024-A-014\tWebsite screen capture\tWeb record\t—\t2027\t2023-06-27\t2018-06-27\tRoom 3\tC-04
2024-A-015\tAudit reply file\tPaper\tGrade 2\t2016\t2024.13.40\t2016-05-09\tRoom 1\tA-07
2024-A-016\tOpening plaque\tArtefact\tGrade 1\t1982\t2021-10-05\t2011-10-05\tRoom 2\tB-05`;

const CLEAN_KO = `번호\t제목\t유형\t등급\t생산연도\t정수점검일\t상태검사일\t서고\t서가
2024-B-101\t기관 운영위원회 회의록\t종이기록물\t1등급\t2021\t2025-03-11\t2021-11-02\t1서고\tA-01
2024-B-102\t2023 회계연도 결산 자료\t종이기록물\t2등급\t2023\t2025-04-02\t2023-09-14\t1서고\tA-02
2024-B-103\t기록관리 교육 계획철\t종이기록물\t3등급\t2022\t2025-05-19\t2022-06-30\t1서고\tA-03
2024-B-104\t직인(기관장)\t행정박물\t1등급\t1969\t2025-02-27\t2015-10-08\t2서고\tB-01
2024-B-105\t2022 홍보 영상 원본\t비디오\t—\t2022\t2025-06-10\t2024-06-10\t2서고\tB-02
2024-B-106\t지역 사진 원판\t사진\t—\t1998\t2025-07-08\t2016-12-15\t2서고\tB-03
2024-B-107\t전자문서 이관 세트 2024\t전자기록물\t—\t2024\t2025-01-22\t2024-01-22\t3서고\tC-01
2024-B-108\t기관 연혁 대장\t종이기록물\t2등급\t2017\t2024-12-20\t2019-08-14\t3서고\tC-02
2024-B-109\t회의 속기 녹음\t오디오\t—\t2014\t2025-03-05\t2024-03-05\t3서고\tC-03
2024-B-110\t청사 건축 도면\t도면\t2등급\t2012\t2025-09-01\t2020-09-01\t1서고\tA-05
2024-B-111\t영화 〈기록의 시간〉 필름\t영화필름\t—\t1995\t2025-04-17\t2025-04-17\t2서고\tB-04
2024-B-112\t기증 자료 상자\t종이기록물\t3등급\t2019\t2025-10-06\t2021-10-06\t4서고\tD-01
2024-B-113\t누리집 화면 기록 2025\t웹기록\t—\t2025\t2025-11-12\t2025-05-12\t3서고\tC-04
2024-B-114\t감사 답변 자료철\t종이기록물\t2등급\t2018\t2025-05-27\t2018-05-27\t1서고\tA-06
2024-B-115\t개원 기념 현판\t행정박물\t1등급\t1985\t2025-06-24\t2015-06-24\t2서고\tB-05
2024-B-116\t업무 편람 개정철\t종이기록물\t3등급\t2020\t2025-12-02\t2022-12-02\t1서고\tA-07`;

const CLEAN_EN = `No.\tTitle\tType\tGrade\tYear\tStock check\tCondition check\tRoom\tShelf
2024-B-101\tBoard minutes\tPaper\tGrade 1\t2021\t2025-03-11\t2021-11-02\tRoom 1\tA-01
2024-B-102\t2023 settlement pack\tPaper\tGrade 2\t2023\t2025-04-02\t2023-09-14\tRoom 1\tA-02
2024-B-103\tTraining plan file\tPaper\tGrade 3\t2022\t2025-05-19\t2022-06-30\tRoom 1\tA-03
2024-B-104\tOfficial seal (director)\tArtefact\tGrade 1\t1969\t2025-02-27\t2015-10-08\tRoom 2\tB-01
2024-B-105\t2022 promo film master\tVideo\t—\t2022\t2025-06-10\t2024-06-10\tRoom 2\tB-02
2024-B-106\tLocal photo negatives\tPhoto\t—\t1998\t2025-07-08\t2016-12-15\tRoom 2\tB-03
2024-B-107\tElectronic transfer set 2024\tElectronic\t—\t2024\t2025-01-22\t2024-01-22\tRoom 3\tC-01
2024-B-108\tAgency history ledger\tPaper\tGrade 2\t2017\t2024-12-20\t2019-08-14\tRoom 3\tC-02
2024-B-109\tMinutes audio recording\tAudio\t—\t2014\t2025-03-05\t2024-03-05\tRoom 3\tC-03
2024-B-110\tBuilding drawings\tDrawing\tGrade 2\t2012\t2025-09-01\t2020-09-01\tRoom 1\tA-05
2024-B-111\tFilm 〈Time of Records〉\tMotion-picture film\t—\t1995\t2025-04-17\t2025-04-17\tRoom 2\tB-04
2024-B-112\tDonated papers box\tPaper\tGrade 3\t2019\t2025-10-06\t2021-10-06\tRoom 4\tD-01
2024-B-113\tWebsite capture 2025\tWeb record\t—\t2025\t2025-11-12\t2025-05-12\tRoom 3\tC-04
2024-B-114\tAudit reply file\tPaper\tGrade 2\t2018\t2025-05-27\t2018-05-27\tRoom 1\tA-06
2024-B-115\tOpening plaque\tArtefact\tGrade 1\t1985\t2025-06-24\t2015-06-24\tRoom 2\tB-05
2024-B-116\tHandbook revision file\tPaper\tGrade 3\t2020\t2025-12-02\t2022-12-02\tRoom 1\tA-07`;

export function sample(kind, lang = "ko") {
  const en = lang === "en";
  if (kind === "clean") return { table: en ? CLEAN_EN : CLEAN_KO, name: en ? "2026 list · tidy" : "2026년 보존목록 · 정리된 표본" };
  return { table: en ? DEFECT_EN : DEFECT_KO, name: en ? "2026 list · needs work" : "2026년 보존목록 · 손볼 곳이 많은 표본" };
}
