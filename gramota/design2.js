const {chromium}=require('playwright');(async()=>{const o=__dirname+'/'+process.argv[2];const b=await chromium.launch();
const p=await b.newPage({viewport:{width:794,height:1122},deviceScaleFactor:3.125});
await p.goto('file://'+__dirname+'/samples/d2.html');await p.evaluate(()=>document.fonts.ready);
await p.screenshot({path:o+'.png'});await p.pdf({path:o+'.pdf',preferCSSPageSize:true,printBackground:true});await b.close()})()
