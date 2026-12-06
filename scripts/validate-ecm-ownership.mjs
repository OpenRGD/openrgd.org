import assert from "node:assert/strict"
import {readFileSync,readdirSync,existsSync} from "node:fs"
import {join} from "node:path"
import {createRequire} from "node:module"
const require=createRequire(import.meta.url)
const layout=readFileSync("app/layout.tsx","utf8")
assert.match(layout,/const ecmApiBase='https:\/\/ecm\.plus'/)
assert.equal((layout.match(/src=\{ecmApiBase \+ '\/ecm\.js'\}/g)||[]).length,1)
assert.match(layout,/window\.__ECM_CONFIG__\s*=/)
assert.doesNotMatch(layout,/\bwindow\.(?:gtag|dataLayer)\s*=|\bgtag\s*\(\s*["']consent["']/)
// Check actual source for a second owner/loader; exclude ordinary references
// to Google in legal prose. The existing ECM-owned loader remains the sole path.
function walk(path){
  for(const entry of readdirSync(path,{withFileTypes:true})){
    const file=join(path,entry.name)
    if(entry.isDirectory())walk(file)
    else if(/\.(tsx?|jsx?|mjs|html)$/.test(file)){
      const source=readFileSync(file,"utf8")
      assert.doesNotMatch(source,/\bwindow\.(?:gtag|dataLayer)\s*=|\bgtag\s*\(\s*["'](?:config|consent)["']|googletagmanager\.com\/(?:gtag\/js|gtm\.js|ns\.html)|google-analytics\.com\/(?:analytics\.js|g\/collect)/,file)
    }
  }
}
for(const path of ["app","components","lib","public"])if(existsSync(path))walk(path)
const config=require("../next.config.js")
const headers=(await config.headers()).flatMap(x=>x.headers)
const csp=headers.find(x=>x.key.toLowerCase()==="content-security-policy")?.value
assert.ok(csp)
for(const name of ["script-src","connect-src","img-src"]){
  const directive=csp.split(";").map(s=>s.trim()).find(s=>s.startsWith(name+" "))
  assert.ok(directive,name)
  assert.doesNotMatch(directive,/google-analytics\.com|googletagmanager\.com|doubleclick\.net|\shttps:\s|\s\*\s/)
}
console.log("PASS OpenRGD: one ECM loader, no independent Google prelude or tag, restrictive CSP")
