# 채널별 UTM 공유 링크

홍보할 때 채널마다 아래 링크를 쓰면, [관리자 페이지](https://jjjhhhhsssss.github.io/job/admin.html)의 **채널별 퍼널** 표에서 채널마다 방문 → 탐색 → 지원 클릭이 따로 세져요.

- 캠페인: `launch_2612` (12월 첫 홍보). 다른 캠페인을 할 때는 관리자 페이지의 **채널별 공유 링크**에서 캠페인 이름을 바꿔 새 링크를 복사하면 돼요.
- 채널 추가·이름 변경은 `channels.js`에서 해요. `utm_source` 값이 `channels.js`의 id와 같아야 채널별로 세져요. 목록에 없는 값은 "목록에 없는 UTM"으로 묶여요.
- 방문자가 들어오면 주소창의 UTM은 자동으로 지워져요. 그래서 방문자가 주소를 복사해 다시 퍼뜨려도 원래 채널로 잘못 세지지 않아요.

| 채널 | utm_source | utm_medium | 공유 링크 |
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

## UTM 없이 들어온 방문

| 구분 | 기준 |
| --- | --- |
| 직접 방문 (`direct`) | 이전 페이지 정보가 없음: 주소 입력, 북마크, UTM 없는 링크를 카카오톡 등 앱에서 연 경우 |
| 검색 (`organic`) | 구글·네이버·다음·빙 등 검색 결과에서 들어옴 |
| 다른 사이트 링크 (`referral`) | 그 밖의 사이트 (네이버 블로그·카페 글에 UTM 없는 링크를 단 경우 포함) |

## 퍼널 단계

| 단계 | 언제 세나요 |
| --- | --- |
| 방문 | 사이트를 엶 (같은 탭 새로고침은 다시 안 셈) |
| 탐색 | 검색, 필터 선택, 페이지 넘김, 더보기 중 하나라도 함 |
| 지원 클릭 | 공고의 지원 사이트 링크를 누름 |

단계마다 한 탭(세션)에서 한 번만 세요. 그래서 "방문 → 클릭" 비율은 들어온 사람 중 몇 %가 실제로 공고를 보러 나갔는지를 뜻해요.
