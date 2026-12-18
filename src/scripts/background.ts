import { showBackground } from "@tw527e/liquid-glass";
import { background, type BackgroundImage } from "../config/background";
import { currentTone, onToneChange, type Tone } from "./theme";

let current: BackgroundImage | null = null;
let pending: BackgroundImage | null = null;

/** 跟 CSS 的手機版面同一個斷點 */
const mobileLayout = window.matchMedia("(max-width: 959px)");
const currentDevice = () => (mobileLayout.matches ? "mobile" : "desktop");
/** 沒指定 device 的圖兩種版面都能用 */
const fits = (img: BackgroundImage) => !img.device || img.device === currentDevice();

const weightOf = (img: BackgroundImage) => Math.max(img.weight ?? 1, 0);

/** 依權重隨機挑一張 */
function weightedPick(pool: BackgroundImage[]): BackgroundImage | null {
  const total = pool.reduce((sum, img) => sum + weightOf(img), 0);
  if (total <= 0) return null;
  let roll = Math.random() * total;
  for (const img of pool) {
    roll -= weightOf(img);
    if (roll < 0) return img;
  }
  return pool[pool.length - 1];
}

/** 只挑這個版面能用的圖；優先挑跟主題同色調的，沒有就從這些裡挑 */
function pickLocal(tone: Tone, exclude?: string): BackgroundImage | null {
  const others = background.local.filter((img) => img.src !== exclude && fits(img) && weightOf(img) > 0);
  const matched = others.filter((img) => img.tone === tone);
  return weightedPick(matched.length > 0 ? matched : others);
}

// 舊請求失敗時，不能讓它的備用圖蓋過新選擇。
let showSeq = 0;

async function show(exclude?: string) {
  const el = document.querySelector<HTMLImageElement>("#bg-img");
  if (!el) return;
  const seq = ++showSeq;
  const tone = currentTone();
  const candidates: { img: BackgroundImage; timeout?: number }[] = [];
  if (background.provider === "remote" && background.remote.url) {
    // 加上時間戳避免同一張被快取
    const url = new URL(background.remote.url);
    url.searchParams.set("_", Date.now().toString());
    candidates.push({ img: { src: url.href, tone }, timeout: background.remote.timeoutMs });
  }
  const local = pickLocal(tone, exclude);
  if (local) candidates.push({ img: local });
  candidates.push({ img: { src: background.fallback[tone], tone } });

  for (const { img, timeout } of candidates) {
    pending = img;
    const loaded = await showBackground(el, img.src, { timeoutMs: timeout });
    if (seq !== showSeq) return;
    pending = null;
    if (loaded) {
      current = img;
      return;
    }
  }
}

export function initBackground() {
  void show();
  document.addEventListener("bg:shuffle", () => void show((pending ?? current)?.src));
  // 載入或淡出途中再次換主題或版面時，依即將顯示的圖判斷。
  onToneChange((tone) => {
    const img = pending ?? current;
    if (img?.tone !== tone) void show(img?.src);
  });
  mobileLayout.addEventListener("change", () => {
    const img = pending ?? current;
    if (img && !fits(img)) void show(img.src);
  });
}
