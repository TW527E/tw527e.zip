import { createLiquidGlass } from "@tw527e/liquid-glass";
import { site } from "../config/site";
import { initAvatarEgg } from "./avatar-egg";
import { initCopyButtons } from "./copy";
import { initDanmaku } from "./danmaku";
import { initGuestbook } from "./guestbook";

const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands;
createLiquidGlass({
  // 自動選：Chromium／Firefox 用合成器玻璃（捲動時由瀏覽器直接移動，邊緣不會慢一拍），
  // Safari 和合成器處理不了的卡片用 WebGL，沒有 WebGL 用 SVG。
  engine: "auto",
  maps: "/glass/",
  // 只有桌面 Chromium 在捲動時持續畫折射。
  fadeOnScroll: window.matchMedia("(pointer: coarse)").matches || !brands?.some((b) => b.brand === "Chromium"),
  overscroll: ".page",
  cursor: { magnetize: false },
  perf: { storagePrefix: "perf" },
  // 頁尾的輕量模式按鈕（data-lg-lite-toggle）由函式庫處理
});

initCopyButtons();
initAvatarEgg();
initGuestbook();
initDanmaku();

console.log(
  `%c ${site.title} %c v${__APP_VERSION__} `,
  "background:#9c3f14;color:#fff;padding:4px 6px;border-radius:6px 0 0 6px",
  "background:#14161c;color:#fff;padding:4px 6px;border-radius:0 6px 6px 0",
);
console.log(`嗨～好奇這個網站怎麼做的？原始碼在這：${site.repo}`);
