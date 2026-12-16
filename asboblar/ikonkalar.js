// sitata belgisi: oq fonda katta grafit (#1D1D1F) qo'shtirnoq «“» — sarlavhadagi logo bilan bir xil, gradient va soyasiz.
// Sayt sarlavhasidagi logotip — faqat qo'shtirnoq (ikonkalar/tirnoq.svg, CSS mask orqali matn rangida).
// Ishlatish: node asboblar/ikonkalar.js  → ikonkalar/belgi.svg + PNG ikonkalar (Playwright bilan chiziladi)
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");

// Bitta qo'shtirnoq: pastda to'p (r=100), undan yuqoriga egilgan dum — aylanaga silliq urinadi
const TIRNOQ = '<circle cx="0" cy="0" r="100"/><path d="M-100 0C-100-128-42-214 54-248C70-254 84-236 72-224C32-184 10-146 12-99Z"/>';
const juft = (s = 1.27, dx = 0, dy = 0) =>
  `<g fill="#fff"><g transform="translate(${388 + dx} ${592 + dy}) scale(${s})">${TIRNOQ}</g><g transform="translate(${672 + dx} ${592 + dy}) scale(${s})">${TIRNOQ}</g></g>`;
const GRAD = "";
const FON = "#1D1D1F";

const svg = (ichi) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${GRAD}${ichi}</svg>`;
// Ilova ikonkalari ham logo ko'rinishida: oq fon, katta grafit qo'shtirnoq
const OQ = "#FFFFFF";
const logo = (s) => `<g transform="translate(512 512) scale(${s}) translate(-530 -497)">${juft().replace('fill="#fff"', `fill="${FON}"`)}</g>`;
const yumaloq = svg(`<rect width="1024" height="1024" rx="230" fill="${OQ}"/>${logo(1.25)}`);
const toliq = svg(`<rect width="1024" height="1024" fill="${OQ}"/>${logo(1.25)}`);                      // iOS o'zi yumaloqlaydi
const maskali = svg(`<rect width="1024" height="1024" fill="${OQ}"/>${logo(1.0)}`); // Android xavfsiz zona (markaziy 80%)

// Favicon: sarlavhadagi logo — faqat qo'shtirnoq, plitkasiz, butun maydonni egallaydi (16px da ham aniq ko'rinadi).
// Qorong'i brauzer mavzusida qo'shtirnoq oq bo'ladi.
const katta = (rang) => `<g transform="translate(512 512) scale(1.78) translate(-530 -497)">${juft().replace('fill="#fff"', `fill="${rang}"`)}</g>`;
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><style>g{fill:${FON}}@media (prefers-color-scheme:dark){g{fill:#fff}}</style>${katta("currentColor").replace(' fill="currentColor"', "")}</svg>`;
const faviconPng = svg(katta(FON));

const papka = path.join(__dirname, "..", "ikonkalar");
fs.writeFileSync(path.join(papka, "favicon.svg"), favicon);
fs.writeFileSync(path.join(papka, "belgi.svg"), yumaloq);
fs.writeFileSync(path.join(papka, "tirnoq.svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="250 262 560 470">${juft().replace('fill="#fff"', 'fill="#000"')}</svg>`);

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const [fayl, s, olcham] of [["favicon-64.png", faviconPng, 64], ["favicon-32.png", faviconPng, 32], ["favicon-16.png", faviconPng, 16], ["favicon-48.png", faviconPng, 48], ["ikonka-192.png", yumaloq, 192], ["ikonka-512.png", yumaloq, 512],
    ["apple-touch-icon.png", toliq, 180], ["ikonka-maskable-512.png", maskali, 512]]) {
    await p.setViewportSize({ width: olcham, height: olcham });
    await p.setContent(`<html><body style="margin:0;background:transparent">${s.replace("<svg ", `<svg width="${olcham}" height="${olcham}" `)}</body></html>`);
    await p.screenshot({ path: path.join(papka, fayl), omitBackground: true });
    console.log(fayl, olcham);
  }
  await b.close();
})();
