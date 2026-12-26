const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
const p=await b.newPage({viewport:{width:794,height:1122},deviceScaleFactor:3.125});
await p.goto('file://'+__dirname+'/gramota.html');await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:__dirname+'/'+(process.argv[2]||'madaqtama')+'.png'});await p.pdf({path:__dirname+'/'+(process.argv[2]||'madaqtama')+'.pdf',preferCSSPageSize:true,printBackground:true});await b.close()})()
