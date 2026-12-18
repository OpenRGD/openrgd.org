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
const original=process.env.ECM_GA4_STANDARD_CSP
const configPath=require.resolve("../next.config.js")
const googleAllowed={
  "script-src":["https://www.googletagmanager.com"],
  "img-src":["https://www.googletagmanager.com","https://*.google-analytics.com"],
  "connect-src":["https://www.googletagmanager.com","https://*.google-analytics.com","https://*.google.com"]
}
async function readCsp(flag){
  if(flag===undefined)delete process.env.ECM_GA4_STANDARD_CSP
  else process.env.ECM_GA4_STANDARD_CSP=flag
  delete require.cache[configPath]
  const config=require(configPath)
  const headers=(await config.headers()).flatMap(x=>x.headers)
  const csp=headers.find(x=>x.key.toLowerCase()==="content-security-policy")?.value
  assert.ok(csp)
  return Object.fromEntries(csp.split(";").map(s=>s.trim().split(/\s+/)).map(([key,...values])=>[key,values]))
}
try{
  const off=await readCsp(undefined)
  for(const flag of ["false","TRUE","1"])assert.deepEqual(await readCsp(flag),off)
  const on=await readCsp("true")
  for(const [name,values] of Object.entries(off)){
    assert.deepEqual(on[name],[...values,...(googleAllowed[name]??[])],name)
    assert.ok(!values.some(v=>/google-analytics\.com|googletagmanager\.com|doubleclick\.net/.test(v)),name)
    assert.ok(!on[name].some(v=>v==="https:"||v==="*"||/doubleclick\.net|googleadservices\.com|googlesyndication\.com/.test(v)),name)
  }
  assert.deepEqual(Object.keys(on).sort(),Object.keys(off).sort())
}finally{
  if(original===undefined)delete process.env.ECM_GA4_STANDARD_CSP
  else process.env.ECM_GA4_STANDARD_CSP=original
  delete require.cache[configPath]
}
const navigation=readFileSync("components/ecm-navigation.tsx","utf8")
assert.match(layout,/<EcmNavigation\s*\/>/)
assert.match(navigation,/usePathname\(\)/)
assert.match(navigation,/owner\?\.notifyNavigation\?\.\(\)/)
assert.doesNotMatch(navigation,/fetch\(|localStorage|sessionStorage|document\.cookie|gtag|history\./)
console.log("PASS OpenRGD: one ECM owner, default-off standard GA4 CSP and committed navigation only")
