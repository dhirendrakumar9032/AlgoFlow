import { JSDOM } from "jsdom";
import fs from "node:fs";
const html = fs.readFileSync("AlgoFlow-Explorer.html", "utf8");
const { window: w } = new JSDOM('<div id="root"></div>', {
  url: "https://example.org/",
  runScripts: "outside-only",
  pretendToBeVisual: true,
});
w.matchMedia = () => ({
  matches: false,
  addEventListener() {},
  addListener() {},
});
w.HTMLCanvasElement.prototype.getContext = () => ({
  measureText: () => ({ width: 50 }),
});
w.document.queryCommandSupported = () => false;
w.eval(
  html
    .split('<script type="module">')[1]
    .split("</script>")[0]
    .replaceAll("import.meta.url", '"https://example.org/"'),
);

w.structuredClone=structuredClone
w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
w.scrollTo=()=>{}
const wait=()=>new Promise(r=>setTimeout(r,150))
const find=selector=>{const found=w.document.querySelector(selector);if(!found)throw Error('Missing '+selector);return found}
await wait()
if(w.document.querySelectorAll('.cell').length!==8)throw Error('Expected eight cells')
find('nav button').click()
await wait()
find('.explorer')
const button=[...w.document.querySelectorAll('.cardline button.lesson')].find(b=>b.textContent.includes('Dijkstra'))
if(!button)throw Error('Missing Dijkstra')
button.click()
await wait()
find('.network')
find('[title="Jump to end"]').click()
await wait()
if(!find('.lab').textContent.includes('[0,4,2,5]')) throw Error('Unexpected distances')
console.log('Standalone bundle mounted, opened Explorer and computed weighted distances.')
w.close()
process.exit(0)
