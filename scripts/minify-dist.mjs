// 独立进程压缩 .next 产物（CI_BUILD_LITE 模式第二步，移植自 plumemark）：
// next build（关压缩的低内存构建）退出后本进程才起来，两个阶段的内存峰值不叠加。
// 覆盖 client static（iife/browser）与 server（cjs/node）两类 js，原位覆盖。跟随 NEXT_DIST_DIR。
import { readdirSync, statSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { transformSync } from "esbuild";

function walk(dir, out = []) {
  let entries;
  try { entries = readdirSync(dir); } catch { return out; }
  for (const name of entries) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (name.endsWith(".js")) out.push(p);
  }
  return out;
}

const distDir = process.env.NEXT_DIST_DIR || ".next";
const targets = [
  { root: distDir + "/static", format: "iife", platform: "browser" },
  { root: distDir + "/server", format: "cjs", platform: "node" },
];

let ok = 0, fail = 0;
for (const { root, format, platform } of targets) {
  for (const f of walk(root)) {
    try {
      const res = transformSync(readFileSync(f, "utf8"), {
        minify: true, format, platform, target: "es2020", sourcemap: false,
      });
      writeFileSync(f, res.code);
      ok++;
    } catch (e) {
      console.error(`[minify-dist] FAIL ${relative(".", f)}: ${e.message}`);
      fail++;
    }
  }
}
console.log(`[minify-dist] minified=${ok} failed=${fail}`);
if (fail > 0) process.exit(1);
