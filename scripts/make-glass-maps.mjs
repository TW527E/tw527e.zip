import { cpSync } from "node:fs";

// SVG 濾鏡只接受同源的貼圖，更新套件後同步到本站的靜態目錄。
cpSync("node_modules/@tw527e/liquid-glass/maps", "public/glass", { recursive: true });
