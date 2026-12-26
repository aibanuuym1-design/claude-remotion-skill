const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:794,height:1122},deviceScaleFactor:2});
for(const n of[1,2,3]){await p.goto('file://'+__dirname+`/samples/${n}.html`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:__dirname+`/samples/obrazec_${n}.png`})}await b.close()})()
