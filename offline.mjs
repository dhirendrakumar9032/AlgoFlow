import fs from "node:fs";
const asset = (ext) =>
  fs.readFileSync(
    "dist/assets/" + fs.readdirSync("dist/assets").find((x) => x.endsWith(ext)),
    "utf8",
  );
const html = fs
  .readFileSync("dist/index.html", "utf8")
  .replace(/<script[^>]+><\/script>/, "")
  .replace(/<link[^>]+>/, () => "<style>" + asset(".css") + "</style>")
  .replace(
    "</body>",
    () =>
      '<script type="module">' +
      asset(".js").replace(/<\/script/gi, "<\\/script") +
      "</script></body>",
  );
fs.writeFileSync("AlgoFlow-Explorer.html", html);
