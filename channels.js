// 마케팅 채널 목록 (app.js · admin.html이 같이 씀)
// - 공유 링크의 utm_source 값이 여기 id와 같아야 채널별로 세져요.
// - 채널을 추가하려면 여기에 한 줄 넣고 올리면 돼요. 어드민의 표와 링크 목록에 바로 나타나요.
// - id는 영문 소문자 · 숫자 · _ 만 써 주세요.
window.FUNNEL_CHANNELS = {
  site: "https://jjjhhhhsssss.github.io/job/",
  campaign: "launch_2612",
  list: [
    { id: "kakaotalk", medium: "messenger", name: "카카오톡 (단톡·개인 공유)" },
    { id: "kakao_openchat", medium: "messenger", name: "카카오톡 오픈채팅" },
    { id: "everytime", medium: "community", name: "에브리타임" },
    { id: "naver_cafe", medium: "community", name: "네이버 카페 (취업 카페)" },
    { id: "naver_blog", medium: "blog", name: "네이버 블로그" },
    { id: "instagram", medium: "social", name: "인스타그램" },
    { id: "threads", medium: "social", name: "스레드" },
    { id: "linkedin", medium: "social", name: "링크드인" },
    { id: "discord", medium: "messenger", name: "디스코드" },
    { id: "email", medium: "email", name: "이메일" },
    { id: "qr", medium: "offline", name: "QR 코드 (포스터·전단)" },
  ],
  // UTM이 없는 방문은 아래처럼 나눠요
  extra: [
    { id: "direct", name: "직접 방문 (주소 입력·북마크)" },
    { id: "organic", name: "검색 (구글·네이버·다음 등)" },
    { id: "referral", name: "다른 사이트 링크" },
    { id: "other", name: "목록에 없는 UTM" },
  ],
};
