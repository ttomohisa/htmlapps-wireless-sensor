const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../src/index.template.html'),'utf8');
test('existing metadata block is unique and the final Help scroll-body child',()=>{
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];assert.doesNotMatch(main,/id="buildVersion"/);
 const help=html.match(/<dialog id="helpDialog"[^>]*>([\s\S]*?)<\/dialog>/)[1];
 const start=help.search(/<div class="dialog-body"[^>]*>/);let depth=0,end=-1;
 for(const m of help.slice(start).matchAll(/<div\b[^>]*>|<\/div>/g)){depth+=m[0].startsWith('</')?-1:1;if(depth===0){end=start+m.index;break;}}
 assert.ok(end>start);const body=help.slice(start,end);assert.match(body,/<details data-bk-about class="build-details">[\s\S]*?<summary>[\s\S]*?data-i18n="buildInfo"[\s\S]*?<dl class="about-list">[\s\S]*?id="buildVersion"[\s\S]*?MIT License[\s\S]*?id="builtAt"[\s\S]*?id="libraryList"[\s\S]*?<\/details>\s*$/);
 for(const id of ["buildVersion", "builtAt", "libraryList"])assert.equal((html.match(new RegExp(`id="${id}"`,'g'))||[]).length,1);
});
test('only the informational page footer is hidden at the existing mobile breakpoint',()=>{
 const css=html.match(/<style>([\s\S]*?)<\/style>/)[1];const start=css.search(/@media\s*\(max-width:\s*640px\)\s*\{/);assert.ok(start>=0);
 const open=css.indexOf('{',start);let depth=1,end=open+1;for(;end<css.length&&depth;end++){if(css[end]==='{')depth++;if(css[end]==='}')depth--;}
 assert.match(css.slice(open+1,end-1),/(?:^|})\s*footer\s*\{\s*display:\s*none\s*;?\s*\}/);
});
test('keyboard disclosure clicks stay in Help; genuine backdrop still closes',()=>{
 const handler=html.match(/helpDialog\.addEventListener\('click',\s*event\s*=>\s*\{(.*?)\}\);/)[1];const dialog={closed:0,getBoundingClientRect(){return{left:20,right:300,top:20,bottom:400}},close(){this.closed++}};
 const run=new Function('helpDialog','event',handler);
 run(dialog,{target:{},currentTarget:dialog,clientX:0,clientY:0});assert.equal(dialog.closed,0);
 run(dialog,{target:dialog,currentTarget:dialog,clientX:0,clientY:0});assert.equal(dialog.closed,1);
});
test('connection details remain in Help and P2P privacy text stays truthful',()=>{
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];assert.doesNotMatch(main,/data-i18n="privacyDetailsTitle"/);assert.match(html.match(/<dialog id="helpDialog"[\s\S]*?<\/dialog>/)[0],/data-i18n="privacyDetailsTitle"/);
 assert.match(html,/localBadge:'No server upload of sensor data'/);assert.match(html,/directly to the peer over WebRTC/);
});

test('Help allocates remaining height to its scroll body without shrinking the header',()=>{
 const css=html.match(/<style>([\s\S]*?)<\/style>/)[1];
 assert.match(css,/#helpDialog\[open\]\s*\{\s*display:\s*flex;\s*flex-direction:\s*column;?\s*\}/);
 assert.match(css,/#helpDialog \.dialog-header\s*\{\s*flex:\s*none;?\s*\}/);
 assert.match(css,/#helpDialog \.dialog-body\s*\{\s*min-height:\s*0;\s*flex:\s*1 1 auto;?\s*\}/);
});
