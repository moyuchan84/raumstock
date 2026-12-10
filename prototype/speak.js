// 소리 읽기는 지금 꺼 두었어요 (ENABLED = false). 녹음이 일부만 있어서, 모두 채운 뒤에 켜요.
// 켜면 미리 만든 Gemini 음성(voice/*.mp3, scripts/gen-kid-voice.mjs가 만듦)만 틀어요.
// 브라우저 내장 음성(기계음)은 섞지 않아요. 녹음이 없는 문장은 글만 보여 줘요.
// RAUM_SPEAK.say(html | [html, ...], { onstart(ms), onend }) · stop() · has(content) · on / setOn(bool) · supported
// 배열은 문장 조각을 차례로 읽어요 (퀴즈처럼 보기 순서가 바뀌어도 조각 파일을 다시 쓸 수 있게).
window.RAUM_SPEAK = (() => {
  const clips = () => window.RAUM_VOICE || {}; // { 열쇠: 길이(ms) }
  const player = typeof Audio !== "undefined" ? new Audio() : null; // 하나를 계속 써야 휴대폰에서 이어 재생돼요
  const ENABLED = false; // 녹음(gen-kid-voice.mjs)이 '완료 N/N'이 되면 true. false면 소리 버튼도 모두 숨겨요
  const supported = ENABLED && !!player;
  const KEY = "raum-speak";
  let on = localStorage.getItem(KEY) !== "0";

  // 화면용 HTML → 읽을 글. 음성 만들 때(Node)도 같은 함수를 쓰므로 DOM 없이 처리해요.
  const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };
  const plain = (html) => String(html)
    .replace(/<br\s*\/?>/gi, ". ")
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/&(amp|lt|gt|quot|nbsp);/g, (_, e) => ENT[e])
    .replace(/[\u{1F000}-\u{1FAFF}\u{2300}-\u{23FF}\u{25A0}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu, "")
    .replace(/\s+/g, " ").trim();
  // 음성 파일 이름 (읽을 글의 해시)
  const keyOf = (text) => {
    let a = 0x811c9dc5, b = 0x1000193;
    for (let i = 0; i < text.length; i++) { const c = text.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x85ebca6b); }
    return (a >>> 0).toString(16).padStart(8, "0") + (b >>> 0).toString(16).padStart(8, "0");
  };

  const split = (content) => [].concat(content).map(plain).filter(Boolean);
  const recorded = (keys) => keys.length > 0 && keys.every((k) => clips()[k]);
  const has = (content) => recorded(split(content).map(keyOf));

  let token = 0;
  function say(content, opts = {}) {
    stop();
    const keys = split(content).map(keyOf);
    if (!supported || !on || !recorded(keys)) { opts.onend?.(false); return; }
    const my = token;
    const end = (ok) => { if (my === token) opts.onend?.(ok); };
    opts.onstart?.(keys.reduce((a, k) => a + clips()[k], 0));
    let i = 0;
    const next = () => {
      if (my !== token) return;
      if (i >= keys.length) return end(true);
      player.onended = () => { i++; next(); };
      player.onerror = () => end(false);
      player.src = `voice/${keys[i]}.mp3`;
      // 자동 재생이 막히거나 파일을 못 받으면 조용히 넘어가요
      player.play()?.catch((e) => { if (e.name !== "AbortError") end(false); });
    };
    next();
  }
  function stop() {
    token++;
    if (player) { player.onended = player.onerror = null; player.pause(); }
  }
  function setOn(v) { on = !!v; localStorage.setItem(KEY, on ? "1" : "0"); if (!on) stop(); }

  return { say, stop, setOn, has, get on() { return on; }, supported, plain, keyOf };
})();
