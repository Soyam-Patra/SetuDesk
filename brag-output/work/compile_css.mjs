import fs from "node:fs";
import path from "node:path";
import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";

const workDir = path.resolve("brag-output/work");
const globalsCss = fs.readFileSync(path.resolve("src/app/globals.css"), "utf8");

// Point font URLs to local public/fonts/ relative to brag-output/work/compiled.css
const rewrittenCss = globalsCss
  .replace(
    '@import "tailwindcss";',
    '@import "tailwindcss";\n@source "./scene.html";'
  )
  .replaceAll('url("/fonts/', 'url("../../public/fonts/');

const result = await postcss([tailwindcss()]).process(rewrittenCss, {
  from: path.resolve("brag-output/work/input.css"),
  to: path.resolve("brag-output/work/compiled.css"),
});

fs.writeFileSync(path.join(workDir, "compiled.css"), result.css, "utf8");
console.log("Compiled CSS bytes:", result.css.length);
