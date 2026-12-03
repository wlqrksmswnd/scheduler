---
name: 스케줄러
description: 친구들이 형광펜으로 칠한 시간을 모아 다 같이 되는 때를 찾아주는 플래너
colors:
  hl: "#ffe14d"
  hl-pink: "#ff8fb1"
  hl-mint: "#7fd8be"
  paper: "#faf7f2"
  memo: "#fffdf8"
  ink: "#3a3530"
  ink-soft: "#6f675e"
  rule: "#ece5d8"
typography:
  display:
    fontFamily: "Gowun Dodum, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "30px"
    fontWeight: 400
    lineHeight: 1.25
  headline:
    fontFamily: "Gothic A1, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "24px"
    fontWeight: 900
    lineHeight: 1.33
  numeral:
    fontFamily: "Gothic A1, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "40px"
    fontWeight: 900
    lineHeight: 1
    fontFeature: "tnum"
  code:
    fontFamily: "Gothic A1, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "36px"
    fontWeight: 900
    letterSpacing: "0.18em"
    fontFeature: "tnum"
  title:
    fontFamily: "Gothic A1, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.55
  body:
    fontFamily: "Gothic A1, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "15px"
    fontWeight: 400
    lineHeight: 1.625
  control:
    fontFamily: "Gothic A1, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "16px"
    fontWeight: 700
  label:
    fontFamily: "Gothic A1, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "14px"
    fontWeight: 700
    lineHeight: 1.43
  caption:
    fontFamily: "Gothic A1, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.33
    fontFeature: "tnum"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  gutter: "20px"
  lg: "24px"
  xl: "32px"
  column: "448px"
components:
  button-primary:
    backgroundColor: "{colors.memo}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
  button-secondary:
    backgroundColor: "{colors.memo}"
    textColor: "{colors.ink}"
    typography: "{typography.control}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
  button-secondary-active:
    backgroundColor: "{colors.paper}"
  button-quiet:
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    padding: "4px"
  text-field:
    backgroundColor: "{colors.memo}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "12px"
  pill:
    backgroundColor: "{colors.memo}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "6px 14px"
  chip-date:
    backgroundColor: "{colors.memo}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "6px 12px"
  chip-date-selected:
    backgroundColor: "{colors.hl}"
    textColor: "{colors.ink}"
  card:
    backgroundColor: "{colors.memo}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "16px"
  brand-tape:
    backgroundColor: "{colors.hl-mint}"
    textColor: "{colors.ink}"
    padding: "4px 14px"
  tabs:
    textColor: "{colors.ink-soft}"
    typography: "{typography.control}"
    padding: "8px 0"
  tabs-selected:
    textColor: "{colors.ink}"
  save-bar:
    backgroundColor: "{colors.paper}"
    padding: "12px 20px"
---

# Design System: 스케줄러

## Overview

**Creative North Star: "형광펜 그은 위클리 플래너"**

스케줄러는 문구점에서 산 위클리 플래너를 단톡방 친구들과 같이 쓰는 느낌이다. 바탕은 18px 모눈이 깔린 미색 종이이고, 사람들이 되는 시간을 형광펜으로 긋는다. 여러 사람이 같은 칸에 그으면 노랑이 덧칠돼 진해진다. 이 덧칠이 곧 결과다. 가장 진한 칸이 다 같이 되는 시간이다.

**분위기:** 따뜻하고 유쾌하다. 유쾌함은 장식에서 나오지 않는다. 형광펜 획의 비스듬한 끝, 마스킹테이프 한 줄, 펜으로 그린 아이콘, 음슴체 문구에서 나온다.

**작업 화면이 먼저다.** 플래너는 분위기를 빌려줄 뿐, 화면 구성을 정하지 않는다. 탭, 버튼, 입력칸, 달력은 누구나 아는 표준 컨트롤이고, 플래너는 색과 획과 테두리로만 입힌다. 종이 소품이 컨트롤을 흉내 내지 않는다.

**Key Characteristics:**
- 미색 종이 바탕 전체에 연한 18px 모눈이 깔린다. 그 위에 흰 메모지 카드와 입력칸이 놓인다.
- 형광펜 노랑이 칠하기와 선택을 맡는다. 반투명이라 겹칠수록 진해진다.
- 잉크는 연필 흑연 두 자루다. 진한 흑연과 흐린 연필 말고 다른 회색은 없다.
- 테두리는 흑연색 1.5px 실선이다. 스티커처럼 떠 있는 오프셋 그림자는 주 버튼과 1순위 후보 카드에만 붙는다.
- 아이콘은 펜으로 그린 선 SVG를 직접 그린다. 이모지는 쓰지 않는다.

## Colors

미색 종이에 흑연 잉크, 그리고 형광펜 세 자루. 색마다 하는 일이 정해져 있다.

### Primary
- **형광펜 노랑** (hl): "되는 시간"과 "지금 고른 것"의 색이다. 칠한 시간 칸, 결과 격자의 겹침 농도, 선택된 탭 밑줄, 고른 날짜 동그라미, 지금 칠하는 날짜 칩, 입력칸 포커스 링, 글자 선택 영역에 쓴다. 칸 칠하기는 85% 불투명도에 multiply로 겹치고, 결과 격자는 칠한 사람 수에 비례해 15%에서 90%까지 진해진다.
- **내 형광펜** (`lib/me.ts`의 PAINT_COLORS): 한 방 최대 20명이 모두 다른 색을 받도록 20색이다. 처음 6색(노랑 #ffe14d, 주황 #ffb35c, 연두 #b8e46a, 민트 #7fd8be, 하늘 #8ccbff, 라벤더 #c6b0ff)에 14색을 더했고, 어느 두 색도 OKLab 거리 0.09 이상 떨어지고 흑연 글자와 4.5:1 대비를 넘는다. 새로 들어온 사람은 아직 안 쓰인 색 중 이미 있는 색들과 가장 먼 쪽에서 무작위로 받는다. 색은 참여자 행에 저장돼 모두에게 같은 색으로 보인다. 같은 이름으로 다시 들어오면 그 색을 이어 쓰고, 새 사람은 방에 아직 없는 색부터 받는다. 쓰이는 곳: 칠한 시간 칸, 고른 날짜 동그라미, 지금 칠하는 날짜 칩, 참여한 사람 이름표 앞의 14px 흑연 테두리 동그라미. 여러 사람이 겹친 결과 격자는 계속 노랑이다.

### Secondary
- **형광펜 핑크** (hl-pink): 오류에만 쓴다. 오류 문구 아래 55% 불투명 핑크 밑줄, 잘못 적은 입력칸의 테두리가 여기에 해당한다. 빠지는 사람 이름과 삭제는 핑크 없이 흑연으로 둔다.

### Tertiary
- **형광펜 민트** (hl-mint): 완료와 브랜드의 색이다. "저장함", "복사함", "전에 쓴 거 불러옴" 같은 상태 문구의 70% 밑줄과, 85% 불투명도의 브랜드 마스킹테이프에 쓴다.

### Neutral
- **미색 종이** (paper): 모든 화면의 바탕이자 하단 저장 막대의 바탕이다. 브라우저 테마 색도 이 색이다.
- **흰 메모지** (memo): 카드, 입력칸, 버튼, 칩, 시간 칸 격자의 바탕이다. 종이 위에 놓인 한 장이다.
- **연필 흑연** (ink): 본문 글자, 테두리, 오프셋 그림자, 아이콘 선, 포커스 외곽선에 쓴다.
- **흐린 연필** (ink-soft): 보조 글자, 비활성 탭, 시간 라벨, 힌트, placeholder, 빈 상태의 점선 테두리에 쓴다. 미색 종이 위에서 4.5:1 대비를 넘도록 정한 값이다. 지난 날짜는 이 색의 40%로 더 흐리게 둔다.
- **모눈선** (rule): 바탕 모눈, 칸 구분선, 탭 줄의 밑선, 목록 구분선, 로딩 자리표시(70%)에 쓴다.

### Named Rules
**The 형광펜은 의미다 Rule.** 노랑은 "되는 시간"과 "지금 고른 것"에만 쓴다. 장식용 노랑 배경, 노랑 주 버튼, 노랑 아이콘은 금지다. 노랑이 보이면 누군가 칠했거나 지금 고른 것이다.

**The 두 자루 연필 Rule.** 글자와 선은 연필 흑연과 흐린 연필 두 단계로만 쓴다. 순검정(#000), 차가운 회색, 파란 링크색을 섞지 않는다. 위계는 크기와 굵기로 만든다.

**The 덧칠 Rule.** 결과의 농도는 반투명 노랑을 겹쳐서 만든다. 인원이 늘면 칸이 진해진다. 숫자를 읽지 않아도 가장 진한 칸이 답이어야 한다. 전원이 되는 칸은 흑연 1.5px 테두리로 한 덩어리로 묶는다.

## Typography

**Display Font:** Gowun Dodum 400 (Apple SD Gothic Neo, Malgun Gothic 대체)
**Body Font:** Gothic A1 400·700·900 (Apple SD Gothic Neo, Malgun Gothic 대체)

**Character:** 제목체는 플래너 표지에 펜으로 쓴 듯 부드럽다. 본문과 숫자는 시간표처럼 또렷한 고딕이다. 둘 다 next/font로 받고, 한글 글자는 필요할 때 내려받는다.

### Hierarchy
- **Display** (Gowun Dodum 400, 30px, 1.25): 방 제목에만 쓴다. 앱 밖에서는 OG 이미지의 큰 제목이 같은 서체다.
- **Headline** (Gothic A1 900, 24px): 방 만들기, 방 설정, 로그인, 가입, 없는 방 같은 화면 제목이다.
- **Numeral** (Gothic A1 900, 40px, 1, 고정폭 숫자): 1순위 후보의 가능 인원수다. 화면에서 가장 큰 숫자이고, 뒤의 "/5명 전원 가능"은 15px 700으로 붙인다.
- **Code** (Gothic A1 900, 36px, 자간 0.18em, 고정폭 숫자): 공유 패널의 방 코드다. 방 코드 입력칸도 700에 자간 0.2em, 대문자로 같은 결을 따른다.
- **Title** (Gothic A1 700, 18px): 후보의 날짜와 시간 범위, 칠하는 사람 이름이다.
- **Body** (Gothic A1 400, 15px, 1.625): 방 설명, 첫 화면 안내 문구다. 버튼과 입력칸 글자는 16px이다.
- **Label** (Gothic A1 700, 14px): 입력칸 라벨, 섹션 제목(참여한 사람, 날짜별로 겹친 정도), 알약 버튼 글자다.
- **Caption** (Gothic A1 400, 12px, 고정폭 숫자): 힌트, 시간 라벨, 범례다. 결과 격자 안의 시간과 날짜 머리는 11px, "다음 날" 표시는 10px 700이다.

### Named Rules
**The 숫자는 시간표처럼 Rule.** 시각, 날짜, 인원수, 방 코드는 모두 고정폭 숫자(tabular-nums)로 쓴다. 결과 목록에서 시간이 세로로 줄 맞춰 읽혀야 한다.

**The 제목체는 방 이름 하나 Rule.** Gowun Dodum은 방 제목에만 쓴다. 화면 제목, 버튼, 브랜드 테이프는 Gothic A1이다.

## Layout

- **폰 우선 한 열:** 기준 폭은 360~430px이다. 모든 화면은 최대 448px 가운데 열에 좌우 20px 여백을 둔다. 데스크톱도 같은 열을 가운데에 놓을 뿐, 다른 구성으로 바뀌지 않는다.
- **위에서 아래로 흐른다.** 브랜드 테이프 → 방 제목과 설명 → 공유·설정 알약 → 탭 → 내용 순이다.
- **주 행동은 화면 하단 막대에 붙는다.** 저장, 방 만들기, 로그인, 가입 버튼은 미색 종이 바탕에 위쪽 흑연 1.5px 선을 그은 막대 안에 꽉 차게 놓인다. 아이폰 홈 표시줄만큼 아래 여백을 더한다.
- **시간 칸:** 10:00~02:00을 30분 칸 32개로 나눈다. 칠하는 칸은 한 칸 28px 높이이고, 왼쪽 48px 시간 라벨 열은 점선으로 갈라 스크롤 손잡이를 겸한다. 정시 줄은 실선, 30분 줄은 점선이고, 자정 줄은 흐린 연필색 점선으로 "다음 날"을 표시한다.
- **결과 격자:** 날짜 열마다 최소 48px, 칸 높이 14px이다. 날짜가 많으면 가로로 넘기고, 시간 라벨 열은 왼쪽에 붙어 있다.
- **바탕 모눈:** 18px 간격 모눈이 화면 전체에 깔린다.
- **여백 리듬:** 4px 단위다. 머리말과 탭 같은 큰 덩어리 사이는 24px, 결과 탭 안의 목록·격자·참여자 사이는 32px, 덩어리 안의 요소 사이는 8~12px이다. 위아래 섹션 사이 여백을 제목과 내용 사이보다 늘 크게 둔다.

## Elevation & Depth

종이를 겹쳐 놓은 깊이다. 모눈 바탕 위에 흰 메모지가 흑연 테두리를 두르고 놓인다. 대부분은 테두리만으로 납작하게 놓이고, 눌러야 하는 주 버튼과 답인 1순위 카드만 오프셋 그림자로 살짝 떠 있다. 흐릿한 그림자, 유리 효과, 광택은 없다.

### Shadow Vocabulary
- **스티커 그림자** (`box-shadow: 3px 3px 0 #3a3530`): 주 버튼과 1순위 후보 카드에만 쓴다.
- **눌린 스티커** (`box-shadow: 1px 1px 0 #3a3530`): 주 버튼을 누르는 순간이다. 버튼이 오른쪽 아래로 2px 내려앉으며 0.1초 만에 바뀐다.

### Named Rules
**The 종이는 번지지 않는다 Rule.** 그림자는 blur 없는 흑연 오프셋 하나뿐이다.

**The 스티커는 두 장 Rule.** 오프셋 그림자는 주 버튼과 1순위 후보 카드 말고는 붙이지 않는다. 공유 패널, 목록, 격자, 입력칸은 테두리만 두른다.

## Shapes

- **모서리:** 카드, 버튼, 입력칸, 격자 틀은 8px로 살짝 둥글다. 수동 복사용 작은 입력칸은 6px, 로딩 자리표시의 얇은 줄은 4px이다. 알약 버튼, 칩, 참여자 이름표, 날짜 동그라미는 완전히 둥글다.
- **테두리:** 바깥 테두리는 흑연색 1.5px 실선이다. 카드 안의 칸 구분선과 목록 구분선은 모눈선 색 1px이다. "같이 놀 시간" 표시와 참여자 이름표는 1px 흑연이다.
- **점선:** 비어 있음과 경계에 쓴다. 빈 결과 상자(흐린 연필 1.5px 점선), 첫 화면의 구획선(모눈선 점선), 자정 줄, 시간 라벨 열의 여백선이다.
- **형광펜 띠:** 글자 아래 55% 지점부터 92%까지 칠한 띠다. 모서리를 2·6·3·8px로 고르지 않게 깎아 손으로 그은 획처럼 보이게 한다. 노랑은 선택된 탭, 민트는 완료 문구, 핑크는 오류 문구다.
- **형광펜 획:** 칠한 시간 칸은 칸 폭의 88%를 채우는 세로 획이다. 이어 칠하면 한 줄로 이어지고, 구간의 처음과 끝만 타원형 모서리(10×6px, 4×8px)로 비스듬히 둥글린다.
- **마스킹테이프:** 브랜드 라벨에만 쓴다. 민트 띠를 -2도 기울인다. 화면당 하나다.
- **아이콘:** 직접 그린 선 SVG다.
  - 24×24 격자에 1.75px 선을 쓰고, 끝과 꺾임은 둥글게 한다. 색은 글자색을 따른다.
  - 선이 살짝 휘거나 덜 닫혀 손맛이 나되, 형태는 한눈에 읽힌다.
  - 크기는 14·16·18·20px 중에서 쓴다.

## Components

### Buttons
흰 메모지에 흑연 테두리를 두른 표준 버튼이다. 노랑 버튼은 없다.
- **Shape:** 8px 모서리, 흑연 1.5px 테두리.
- **Primary:** 메모지 바탕, 흑연 글자 16px 700, 위아래 12px·좌우 16px. 스티커 그림자를 달고, 누르면 2px 내려앉으며 눌린 스티커로 바뀐다. 하단 막대에서는 폭을 꽉 채운다.
- **Secondary:** 주 버튼과 같은 모양이고 그림자가 없다. 누르면 바탕이 미색 종이로 바뀐다. 공유 패널의 복사 버튼, 방 코드 입장 버튼이다.
- **Quiet:** 테두리 없는 14px 글자 버튼에 1.5px 밑줄을 4px 띄워 긋는다. "다른 이름으로", "더 보기"가 여기에 해당한다.
- **Disabled:** 50% 불투명, 누름 효과 없음.
- **Focus:** 입력칸을 뺀 모든 컨트롤은 흑연 2px 외곽선을 2px 띄워 두른다.

### Chips / Pills
- **알약 버튼:** 공유하기, 방 설정. 완전히 둥근 메모지 바탕, 흑연 1.5px 테두리, 14px 700, 앞에 16px 아이콘.
- **날짜 칩:** 칠할 날짜를 고르는 가로 줄. 지금 칠하는 날짜는 노랑 바탕에 700, 나머지는 메모지 바탕이다. 이미 칠한 날짜에는 체크 아이콘이 붙는다.
- **참여자 이름표:** 1px 흑연 테두리의 알약에 이름과 32px 지우기 버튼(×선 아이콘)이 들어간다.
- **같이 놀 시간 표시:** 1px 흑연 테두리의 작은 알약, 12px 700.

### Cards / Containers
- **Corner Style:** 8px.
- **Background:** 흰 메모지.
- **Shadow Strategy:** 1순위 후보 카드만 스티커 그림자. 나머지는 테두리만(스티커는 두 장 Rule).
- **Border:** 흑연 1.5px.
- **Internal Padding:** 16px. 목록형 상자(내가 만든 방)는 행마다 14px·16px이고 행 사이를 모눈선으로 가른다.

### Inputs / Fields
- **Style:** 메모지 바탕, 흑연 1.5px 테두리, 8px 모서리, 12px 안쪽 여백, 16px 글자. 라벨은 위에 14px 700, 힌트는 아래 12px 흐린 연필이다.
- **Focus:** 기본 외곽선 대신 노랑 2px 링을 두른다.
- **Error:** 테두리가 핑크로 바뀌고, 아래에 핑크 형광펜 밑줄을 그은 오류 문구가 붙는다.

### Navigation
- **탭:** 방 화면의 "결과 n명"과 "내 시간 칠하기" 두 개다. 16px 700, 선택된 탭은 흑연 글자에 노랑 형광펜 밑줄, 나머지는 흐린 연필 글자다. 탭 줄 아래로 모눈선 1.5px 밑선을 긋고, 탭 사이는 24px이다.
- **브랜드 테이프:** 화면 맨 위 왼쪽, 누르면 첫 화면으로 간다.
- **하단 막대:** 주 행동 하나만 담는다(Layout 참고).

### 시간 칠하기 칸 (Signature)
메모지 바탕의 세로 칸 32개를 흑연 테두리 틀 안에 쌓는다. 손가락으로 문지르면 노랑 형광펜 획이 그어지고, 이어 칠한 구간은 끝만 비스듬히 둥근 한 줄이 된다. 칠한 획은 multiply로 겹쳐 아래 줄이 비쳐 보인다.

### 겹침 격자 (Signature)
날짜 열 × 30분 행의 격자다. 칸마다 칠한 사람 수만큼 노랑이 진해지고(15%부터 90%까지), 전원이 되는 칸이 이어지면 흑연 1.5px 테두리로 한 덩어리를 두른다. 아래에 "진할수록 되는 사람 많음"과 "전원" 범례를 둔다.

### 1순위 후보 카드 (Signature)
결과 탭 맨 위에 놓이는 스티커 카드다. 날짜와 시간 범위(18px 700), 그 아래 40px 900 인원수와 "/5명 전원 가능" 또는 빠지는 사람 이름이 이어진다. 2·3순위는 카드 없이 흐린 900 순위 숫자를 앞에 둔 목록 행이고, 나머지는 "더 보기"로 펼친다.

## Do's and Don'ts

### Do:
- **Do** 모든 화면 바탕을 18px 모눈이 깔린 미색 종이(paper)로 깐다.
- **Do** 칠한 시간과 겹침은 반투명 형광펜 노랑(hl)으로 표현해, 겹칠수록 진해지게 한다.
- **Do** 글자와 선은 연필 흑연(ink)과 흐린 연필(ink-soft) 두 단계로만 쓰고, 위계는 크기와 굵기로 만든다.
- **Do** 카드, 버튼, 입력칸은 흰 메모지(memo)에 흑연 1.5px 테두리, 8px 모서리로 만든다.
- **Do** 시각, 날짜, 인원수, 코드는 고정폭 숫자로 쓴다.
- **Do** 아이콘이 필요하면 직접 SVG를 그린다. 24px 격자, 1.75px 선, 둥근 끝, 글자색을 따른다.
- **Do** 주 행동은 화면 하단 막대에 폭을 꽉 채운 주 버튼 하나로 둔다.
- **Do** 상태 문구는 형광펜 밑줄로 표시한다. 완료는 민트, 오류는 핑크다.
- **Do** 탭, 버튼, 입력, 달력은 표준 컨트롤 모양을 지키고, 플래너 분위기는 색, 획, 테두리로만 입힌다.
- **Do** 문구는 음슴체로 쓴다 (예: "되는 시간 칠하면 됨", "저장함").

### Don't:
- **Don't** 이모지를 쓰지 않는다. 제목, 버튼, 결과 순위, 빈 화면, 카톡 미리보기 문구 어디에도 쓰지 않는다. 순위는 숫자로, 아이콘은 직접 그린 SVG로 대신한다.
- **Don't** 아이콘 라이브러리(Lucide, Heroicons 등)나 아이콘 폰트를 가져다 쓰지 않는다.
- **Don't** 형광펜 노랑을 장식 배경이나 주 버튼 색으로 쓰지 않는다.
- **Don't** 순검정, 차가운 회색, 보라·파랑 계열 브랜드색을 쓰지 않는다. 예전 보라색(violet) 테마는 버린다.
- **Don't** blur 그림자, 부드럽게 번지는 색 그라데이션, 유리 효과, 광택을 쓰지 않는다. 형광펜 띠와 모눈처럼 경계가 딱 끊기는 획은 괜찮다.
- **Don't** 오프셋 그림자를 주 버튼과 1순위 후보 카드 밖으로 늘리지 않는다.
- **Don't** Gowun Dodum을 앱 화면에서 방 제목 밖에 쓰지 않는다. 앱 밖에서는 OG 이미지 제목만 예외다.
- **Don't** 마스킹테이프, 스티커 같은 종이 소품을 화면 곳곳에 흩뿌리지 않는다. 테이프는 브랜드 라벨 하나다.
