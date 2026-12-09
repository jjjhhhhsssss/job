# 채널별 홍보 링크

홍보할 때 채널마다 아래 링크를 쓰면 [관리자 페이지](https://jjjhhhhsssss.github.io/job/admin.html)의 **채널별 퍼널** 표에서 채널마다 방문 · 행동 · 신청이 따로 세져요.

- 링크 끝의 꼬리표(`utm_source` · `utm_medium` · `utm_campaign`)는 방문할 때 같이 저장돼요.
- 캠페인: `launch_2612` (12월 첫 홍보). 새 캠페인을 할 때는 관리자 페이지의 **채널별 홍보 링크**에서 캠페인 이름을 바꿔 새 링크를 복사하고, `channels.js`의 `campaigns`에도 이름을 넣어 주세요.
- 채널 추가 · 이름 변경은 `channels.js`에서 해요. `utm_source` 값이 `channels.js`의 id와 같아야 채널별로 세져요.
- 방문자가 들어오면 주소창의 꼬리표는 자동으로 지워져요. 그래서 방문자가 주소를 복사해 다시 퍼뜨려도 원래 채널로 잘못 세지지 않아요.

| 채널 | utm_source | utm_medium | 홍보 링크 |
| --- | --- | --- | --- |
| 카카오톡 (단톡·개인 공유) | kakaotalk | messenger | https://jjjhhhhsssss.github.io/job/?utm_source=kakaotalk&utm_medium=messenger&utm_campaign=launch_2612 |
| 카카오톡 오픈채팅 | kakao_openchat | messenger | https://jjjhhhhsssss.github.io/job/?utm_source=kakao_openchat&utm_medium=messenger&utm_campaign=launch_2612 |
| 에브리타임 | everytime | community | https://jjjhhhhsssss.github.io/job/?utm_source=everytime&utm_medium=community&utm_campaign=launch_2612 |
| 네이버 카페 (취업 카페) | naver_cafe | community | https://jjjhhhhsssss.github.io/job/?utm_source=naver_cafe&utm_medium=community&utm_campaign=launch_2612 |
| 네이버 블로그 | naver_blog | blog | https://jjjhhhhsssss.github.io/job/?utm_source=naver_blog&utm_medium=blog&utm_campaign=launch_2612 |
| 인스타그램 | instagram | social | https://jjjhhhhsssss.github.io/job/?utm_source=instagram&utm_medium=social&utm_campaign=launch_2612 |
| 스레드 | threads | social | https://jjjhhhhsssss.github.io/job/?utm_source=threads&utm_medium=social&utm_campaign=launch_2612 |
| 링크드인 | linkedin | social | https://jjjhhhhsssss.github.io/job/?utm_source=linkedin&utm_medium=social&utm_campaign=launch_2612 |
| 디스코드 | discord | messenger | https://jjjhhhhsssss.github.io/job/?utm_source=discord&utm_medium=messenger&utm_campaign=launch_2612 |
| 이메일 | email | email | https://jjjhhhhsssss.github.io/job/?utm_source=email&utm_medium=email&utm_campaign=launch_2612 |
| QR 코드 (포스터·전단) | qr | offline | https://jjjhhhhsssss.github.io/job/?utm_source=qr&utm_medium=offline&utm_campaign=launch_2612 |

## 예전 링크 (?ch= · ?from=)

예전에 퍼뜨린 `?ch=` · `?from=` 링크도 `utm_source`로 읽어요. 예: `?ch=everytime`, `?from=kakao`

- 값이 위 표의 utm_source와 같으면 그 채널로 세요.
- 줄임말도 알아들어요: `kakao`·`kt` → 카카오톡, `openchat`·`oc` → 오픈채팅, `et` → 에브리타임, `cafe` → 네이버 카페, `blog` → 네이버 블로그, `insta`·`ig` → 인스타그램, `mail` → 이메일 (전체 목록은 `channels.js`의 `aliases`)
- 표에도 줄임말에도 없는 값은 "목록에 없는 꼬리표"로 묶여요. 자주 보이면 `aliases`에 추가하면 돼요.

## 꼬리표 없이 들어온 방문

꼬리표(utm_source · ch · from)가 없는 링크로 들어오면 **꼬리표 없음**으로 세요. 주소를 직접 쳤거나, 검색해서 들어왔거나, 꼬리표 없는 링크를 누른 경우예요.

## 표 보는 법

| 칸 | 뜻 |
| --- | --- |
| 노출 (직접 입력) | 게시글 조회수 · 게시물 도달 수처럼 그 채널에서 홍보물을 본 숫자. 관리자 페이지에 직접 넣어요 |
| 방문 | 그 채널 링크로 사이트를 연 수 (같은 탭 새로고침은 다시 안 셈) |
| 행동 | 검색 · 필터 선택 · 페이지 넘김 · 더보기 중 하나라도 한 방문 |
| 들어온 비율 | 방문 ÷ 노출. 홍보물을 본 사람 중 몇 %가 들어왔는지 |
| 신청 비율 | 신청 ÷ 방문. 신청 = 공고의 지원 사이트 링크를 누른 방문 |

방문 · 행동 · 신청은 한 탭(세션)에서 한 번씩만 세요.
