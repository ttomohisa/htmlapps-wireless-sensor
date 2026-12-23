// Offline, real Chromium with synthetic motion/markers; no camera or external service.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const base=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/synthetic-wireless-session-v8.json'),'utf8'));
const name='fan.json',file=pathToFileURL(path.resolve(process.env.WIRELESS_SENSOR_HTML||path.join(__dirname,'../dist/index.html'))).href;
const testSession={...base,markers:[{id:'repeat',elapsedMs:0,note:'弱 <on>'},{id:'repeat',elapsedMs:1000,note:'切替'},{id:'',elapsedMs:1500,note:'強'},{id:'',elapsedMs:2000,note:'停止'}],
 sensors:base.sensors.map((s,i)=>({...s,id:i?'quiet':'fan',name:i?'A'.repeat(58):'風量'})),events:[],samples:[
 [0,3],[500,4],[1000,100],[1200,100],[1500,6],[1550,8],[1999,6],[2000,999]
 ].map(([synchronizedElapsedMs,vibration])=>({sensorId:'fan',synchronizedElapsedMs,vibration,receiveElapsedMs:5000,a:{x:vibration,y:0,z:0}}))};
const data=s=>({name,mimeType:'application/json',buffer:Buffer.from(JSON.stringify(s))});
async function savedSamples(p){const event=p.waitForEvent('download');await p.locator('#saveJsonButton').click();const d=await event;const stream=await d.createReadStream();let out='';for await(const block of stream)out+=block;const x=JSON.parse(out);return {sensors:x.sensors,markers:x.markers,samples:x.samples};}
(async()=>{const b=await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH}:{});
try{for(const [locale,width,height] of [['ja',320,568],['en',1360,900]]){
 const ctx=await b.newContext({locale,offline:true,viewport:{width,height},reducedMotion:'reduce'}),p=await ctx.newPage();p.setDefaultTimeout(8000);
 const errors=[],network=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
 await p.goto(file);const l=id=>p.locator('#'+id),load=async s=>{await l('openSessionInput').setInputFiles(data(s));await l('postAnalysisPanel').waitFor();};
 await load(testSession);await l('intervalStart').waitFor();const before=await savedSamples(p);
 const add=async(a,z)=>{await l('intervalStart').selectOption(String(a));await l('intervalEnd').selectOption(String(z));await l('addIntervalButton').focus();await p.keyboard.press('Enter');};
 await add(0,1);await add(2,3);
 const stats=(id,n)=>p.locator(`#intervalResults tr[data-sensor-id="${id}"][data-interval-number="${n}"] td`).allTextContents();
 assert.deepEqual(await stats('fan',1),['3.54','4.00','2']);
 assert.deepEqual(await stats('fan',2),['6.73','8.00','3']);assert.deepEqual(await stats('quiet',2),['—','—','0']);
 assert.equal(await l('addIntervalButton').isDisabled(),true);
 await l('intervalStart').selectOption('3');await l('intervalEnd').selectOption('0');assert.equal(await l('addIntervalButton').isDisabled(),true);
 await l('languageButton').click();assert.deepEqual(await stats('fan',2),['6.73','8.00','3']);
 assert.equal(await p.locator('[data-remove-interval]').count(),2);
 await p.locator('[data-remove-interval="1"]').focus();await p.keyboard.press('Enter');assert.equal(await p.evaluate(()=>document.activeElement.dataset.removeInterval),'2');
 assert.deepEqual(await savedSamples(p),before,'comparison must not alter source recording/markers');
 await l('openSessionInput').setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});await p.waitForFunction(()=>document.querySelector('#appToast').dataset.tone==='warning');assert.deepEqual(await stats('fan',2),['6.73','8.00','3']);
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no page overflow');assert.ok(await l('markerComparison').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 await load({...testSession,markers:[{elapsedMs:null},{elapsedMs:10},{elapsedMs:10}]});await l('intervalUnavailable').waitFor();assert.equal(await p.locator('[data-remove-interval]').count(),0);
 await p.reload();await l('rolePanel').waitFor();assert.equal(await p.locator('[data-remove-interval]').count(),0);
 assert.deepEqual(errors,[]);assert.deepEqual(network,[]);console.log('PASS marker interval comparison '+locale+' '+width+'px '+file.split('/').at(-1));await ctx.close();
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
