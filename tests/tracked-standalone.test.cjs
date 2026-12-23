'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=filename=>fs.readFileSync(path.join(__dirname,'..',filename),'utf8').replace(/\r\n/g,'\n');
test('downloadable root HTML is the current full template, config and real build manifest',()=>{
  let html=read('wireless-sensor.html');
  const values={};
  for(const [name,placeholder] of [['APP_CONFIG','__APP_CONFIG_JSON__'],['BUILD_MANIFEST','__BUILD_MANIFEST_JSON__'],['assetBundle','__EMBEDDED_ASSET_BUNDLE_JSON__']]) {
    const line=new RegExp('^(\\s*const '+name+' = )([^\\n]*);$','gm');
    let count=0;
    html=html.replace(line,(_,head,json)=>{count++;values[name]=JSON.parse(json);return head+placeholder+';'});
    assert.equal(count,1,name);
  }
  assert.equal(html===read('src/index.template.html'),true,'Rebuild and copy dist/index.html to wireless-sensor.html');
  assert.deepEqual(values.APP_CONFIG,JSON.parse(read('app.config.json')));
  assert.equal(values.BUILD_MANIFEST.app.version,values.APP_CONFIG.version);
  assert.match(values.BUILD_MANIFEST.generatedAtUtc,/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?Z$/);
  const deps=JSON.parse(read('dependencies.json')).dependencies.map(d=>[d.id,d.version]);
  assert.deepEqual(values.BUILD_MANIFEST.dependencies.map(d=>[d.id,d.version]),deps);
});
