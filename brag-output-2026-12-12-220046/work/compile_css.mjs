import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";

const outDir = path.resolve("brag-output-2026-12-12-220046/work");
const globalsCss = fs.readFileSync(path.resolve("src/app/globals.css"), "utf8");

const rewrittenCss = globalsCss
  .replace(
    '@import "tailwindcss";',
    '@import "tailwindcss";\n@source "./scene.html";'
  )
  .replaceAll('url("/fonts/', 'url("../../public/fonts/');

const result = await postcss([tailwindcss()]).process(rewrittenCss, {
  from: path.join(outDir, "input.css"),
  to: path.join(outDir, "compiled.css"),
});

fs.writeFileSync(path.join(outDir, "compiled.css"), result.css, "utf8");
console.log("Compiled CSS bytes:", result.css.length);
