// 마케팅 채널 목록 (app.js · admin.html이 같이 씀)
// - 홍보 링크의 utm_source 값이 여기 id와 같아야 채널별로 세져요.
// - 채널을 추가하려면 여기에 한 줄 넣고 올리면 돼요. 어드민의 표와 링크 목록에 바로 나타나요.
// - id는 영문 소문자 · 숫자 · _ 만 써 주세요.
window.FUNNEL_CHANNELS = {
  site: "https://jjjhhhhsssss.github.io/job/",
  campaign: "launch_2612", // 링크에 기본으로 붙는 캠페인
  campaigns: ["launch_2612"], // 어드민의 캠페인별 방문 표에 보여 줄 캠페인 (새 캠페인을 하면 여기에 추가)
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
  // 예전 링크의 ?ch= · ?from= 이나 utm_source 에 다르게 적힌 값 → 위 채널 id
  aliases: {
    kakao: "kakaotalk", ka: "kakaotalk", kt: "kakaotalk", katalk: "kakaotalk",
    openchat: "kakao_openchat", kakao_open: "kakao_openchat", oc: "kakao_openchat",
    et: "everytime", every: "everytime", eta: "everytime",
    cafe: "naver_cafe", ncafe: "naver_cafe",
    blog: "naver_blog", nblog: "naver_blog",
    insta: "instagram", ig: "instagram",
    thread: "threads",
    li: "linkedin",
    mail: "email",
  },
  // 꼬리표가 없거나 목록에 없는 값
  extra: [
    { id: "none", name: "꼬리표 없음", legacy: ["direct", "organic", "referral"] }, // legacy: 12/9 오전 버전이 쓰던 키 (합쳐서 보여 줌)
    { id: "other", name: "목록에 없는 꼬리표" },
  ],
};
