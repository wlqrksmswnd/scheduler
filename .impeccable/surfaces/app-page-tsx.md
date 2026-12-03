---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: ["app/r/[id]/page.tsx"]
---

# Surface: 앱 화면 (방 만들기, 방 화면: 입력·결과)

**Mode:** Operate. 친구가 링크를 열고 이름 적고 시간 칠하고 저장하는 작업을 끝내는 화면.

- **Audience / job:** 카톡 인앱 브라우저로 들어온 친구가 1분 안에 가능한 시간을 칠하고 저장한다. 방장은 방을 만들고 링크를 복사한다.
- **Content:** 방 제목과 설명, 같이 놀 시간, 달력, 10:00~02:00 시간 칸 32개, 순위 결과(인원과 빠지는 사람), 참여자 목록.
- **Constraints:** 바탕은 #faf7f2 중심이다. 이모지를 쓰지 않고, 아이콘은 직접 그린 SVG만 쓴다. 분위기는 따뜻하고 유쾌하게 한다. 문구는 음슴체다. 폰이 기준 화면이다.
- **Chosen direction:** 위클리 플래너와 형광펜. 사용자가 결정 페이지에서 IMPECCABLE'S PICK을 골랐다.
- **Memorable moment:** 시간을 칠하면 형광펜이 그어지고, 결과 칸은 겹친 사람 수만큼 형광펜이 덧칠된 것처럼 진해진다.
- **Unresolved:** 최종 서체(스케치는 Gowun Dodum과 Gothic A1), 참여자별 색을 쓸지 여부, 다크 모드는 다루지 않음.

## Direction contract

**THESIS**
- 시간을 칠하는 일을 플래너에 형광펜을 긋는 손맛으로 만든다.
- 거절하는 것: 이 분야의 기본값인 회색 SaaS 격자와 파란 히트맵.

**OWN-WORLD**
- #faf7f2 종이 바탕에 연한 모눈선을 깐다.
- 잉크는 연필 흑연색(#3a3530)이다.
- 형광펜 노랑(#ffe14d)이 칠하기와 선택을, 핑크(#ff8fb1)가 강조와 경고를, 민트(#7fd8be)가 완료와 저장을 맡는다.
- 형광펜은 반투명으로 겹칠수록 진해진다.
- 카드는 미색 종이에 흑연색 1.5px 테두리를 두르고, 흑연색 그림자를 3px 오프셋으로 단다.
- 브랜드 라벨에는 마스킹테이프 띠를 쓴다.
- 아이콘은 펜으로 그린 듯한 선 SVG다.

**STORY**
- 친구는 링크를 열고, 무슨 약속인지와 몇 시간 노는지 알게 된다.
- 이름을 적고 날짜를 고른 뒤, 형광펜으로 칠하고 저장한다.
- 결과에서 가장 진한 칸을 보고, 단톡방에 "토요일 2시 ㄱ"을 친다.

**FIRST VIEWPORT** (방 화면, 390px 기준)
- 위에서부터 테이프 라벨 "스케줄러"를 두고, 큰 방 제목과 설명이 이어진다.
- 그 아래 탭 두 개("결과 n명", "내 시간 칠하기")가 있고, 선택된 탭에는 형광펜 밑줄을 긋는다.
- 1순위 후보는 종이 카드에 담는다. 날짜와 시간, 큰 인원수 숫자, 빠지는 사람을 보여준다.
- 그 아래 날짜 열 × 시간 행 격자가 형광펜 농도로 겹침을 보여준다.
- 주 행동은 입력 탭의 저장 버튼이다. 하단에 고정한다.

**FORM**
- 선택한 형태: 위클리 플래너 + 형광펜. 내 grounded 목록의 1순위(IMPECCABLE'S PICK)다.
- seed: seed:6971c9b2125945c0

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
