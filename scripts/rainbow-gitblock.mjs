
import fs from "node:fs";

// ファイルパス
const input = "profile-3d-contrib/profile-gitblock.svg";
const output = "profile-3d-contrib/profile-rainbow-gitblock.svg";

// テーマ設定
const CONFIG = {
  saturation: 41,
  lightness: 57,
  background: "#0d1117",
  foreground: "#c9d1d9",
  strong: "#e6edf3",
  weak: "#8b949e",
  duration: 10,
};

// 元のSVGを読み込む
let svg = fs.readFileSync(input, "utf8");

// 基本カラーを変更
svg = svg
  .replace(/\.fill-bg\s*\{[^}]*\}/g,
    `.fill-bg { fill: ${CONFIG.background}; }`)
  .replace(/\.stroke-bg\s*\{[^}]*\}/g,
    `.stroke-bg { stroke: ${CONFIG.background}; }`)
  .replace(/\.fill-fg\s*\{[^}]*\}/g,
    `.fill-fg { fill: ${CONFIG.foreground}; }`)
  .replace(/\.stroke-fg\s*\{[^}]*\}/g,
    `.stroke-fg { stroke: ${CONFIG.foreground}; }`)
  .replace(/\.fill-strong\s*\{[^}]*\}/g,
    `.fill-strong { fill: ${CONFIG.strong}; }`)
  .replace(/\.fill-weak\s*\{[^}]*\}/g,
    `.fill-weak { fill: ${CONFIG.weak}; }`)
  .replace(/\.stroke-weak\s*\{[^}]*\}/g,
    `.stroke-weak { stroke: ${CONFIG.weak}; }`);

// 各面の明度を設定
const faces = {
  top: CONFIG.lightness,
  left: Math.round(CONFIG.lightness * 0.65),
  right: Math.round(CONFIG.lightness * 0.42),
};

// レインボーアニメーションを生成
let customCSS = "";

for (let level = 0; level <= 4; level++) {
  for (const [face, lightness] of Object.entries(faces)) {
    for (const part of ["bg", "fg"]) {

      const className = `cont-${face}-${part}-${level}`;

      // コントリビューションがない日は暗い色にする
      if (level === 0) {
        const emptyColor = part === "bg"
          ? "#21262d"
          : "#30363d";

        customCSS += `
          .${className} {
            fill: ${emptyColor};
          }
        `;

        continue;
      }

      // 活動レベルごとに色相をずらす
      const hueOffset = (level - 1) * 90;

      // 模様部分は暗くして立体感を維持
      const brightness = part === "bg"
        ? lightness
        : Math.round(lightness * 0.4);

      const animationName = `rainbow-${face}-${part}-${level}`;

      customCSS += `
        .${className} {
          fill: hsl(${hueOffset}, ${CONFIG.saturation}%, ${brightness}%);
          animation: ${animationName} ${CONFIG.duration}s linear infinite;
        }

        @keyframes ${animationName} {
      `;

      // 色相を一周させる
      for (let step = 0; step <= 6; step++) {
        const percent = (step / 6 * 100).toFixed(2);
        const hue = (hueOffset + step * 60) % 360;

        customCSS += `
          ${percent}% {
            fill: hsl(${hue}, ${CONFIG.saturation}%, ${brightness}%);
          }
        `;
      }

      customCSS += "}\n";
    }
  }
}

// 動きを減らす設定にも対応
customCSS += `
  @media (prefers-reduced-motion: reduce) {
    [class^="cont-"] {
      animation: none !important;
    }
  }
`;

// 元のSVGにカスタムCSSを追加
if (!svg.includes("</style>")) {
  throw new Error("SVG style element was not found.");
}

svg = svg.replace("</style>", `${customCSS}</style>`);

// 新しいSVGとして保存
fs.writeFileSync(output, svg, "utf8");

console.log(`Successfully generated: ${output}`);
