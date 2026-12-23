// Exercise functions from the shipping HTML (including the compressed loader), not a second implementation.
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{gunzipSync}=require('node:zlib');
const file=fs.readFileSync(process.env.WIRELESS_SENSOR_HTML||path.join(__dirname,'../src/index.template.html'),'utf8');
const packed=file.match(/<script id="self-extract-payload"[^>]*>([\s\S]*?)<\/script>/);
const html=packed?gunzipSync(Buffer.from(packed[1],'base64')).toString():file;
function extract(name){
 const lines=html.split('\n'),start=lines.findIndex(line=>line.startsWith('      function '+name+'('));
 assert.notEqual(start,-1,name); const end=lines[start].endsWith('}')?start:lines.findIndex((line,i)=>i>start&&line==='      }');return lines.slice(start,end+1).join('\n');
}
function harness(){
 const x={intervalView:null,recordMarkers:[],recordSessionSensors:new Map(),loadedSessionMeta:null,recordingStartedAt:0,language:'en'};
 vm.createContext(x);vm.runInContext(['comparisonMarkers','intervalProblem','intervalViewForRecording','intervalSensorStats','intervalMetric','vibrationValue','vectorMagnitude','synchronizedElapsedForRecord','modelForRecordedSensor'].map(extract).join('\n'),x);
 return x;
}
const plain=x=>JSON.parse(JSON.stringify(x));
test('unordered legacy markers retain their array identity; invalid times are excluded, same-time markers cannot bound a range',()=>{
 const x=harness();x.recordMarkers=[{id:'reused',elapsedMs:1000},{elapsedMs:null},null,{elapsedMs:-1},{id:'reused',elapsedMs:0},{elapsedMs:'500'},{elapsedMs:0},{elapsedMs:Infinity}];
 const before=JSON.stringify(x.recordMarkers),v=x.intervalViewForRecording();
 assert.deepEqual(Array.from(v.ordered,m=>m.index),[4,6,0]);assert.equal(v.start,'4');assert.equal(v.end,'0');
 for(const [start,end] of [['4','6'],['0','4'],['missing','0']]){v.start=start;v.end=end;assert.equal(x.intervalProblem(v),'intervalInvalid');}
 v.start='4';v.end='0';v.ranges.push({start:v.byIndex.get('6'),end:v.byIndex.get('0')});assert.equal(x.intervalProblem(v),'intervalDuplicate');
 assert.equal(JSON.stringify(x.recordMarkers),before);
 x.recordMarkers=[{elapsedMs:17}];const next=x.intervalViewForRecording();assert.notEqual(next,v);assert.deepEqual(Array.from(next.ranges),[]);assert.equal(next.end,'');
});
test('half-open intervals exclude the end, keep true zeros and skip missing/incomplete data and unregistered sensors',()=>{
 const x=harness(),t=s=>s.ms,samples=[
  {sensorId:'A',ms:300,vibration:999},{sensorId:'A',ms:199.99,vibration:888},{sensorId:'A',ms:200,vibration:0},
  {sensorId:'A',ms:202,a:{x:3,y:4,z:0}},{sensorId:'A',ms:290,g:{x:0,y:0,z:12.80665}},
  {sensorId:'A',ms:299.99,vibration:4,a:{x:10,y:0,z:0}},{sensorId:'A',ms:222,a:{x:2,y:0}},
  {sensorId:'A',ms:'225',vibration:720},{sensorId:'X',ms:205,vibration:30},{sensorId:'B',ms:250,vibration:0}];
 const before=JSON.stringify(samples),stats=x.intervalSensorStats(samples,['A','B','C'],200,300,t);
 assert.equal(stats.get('A').count,4);assert.equal(stats.get('A').peak,5);assert.ok(Math.abs(stats.get('A').rms-Math.sqrt(50/4))<1e-12);
 assert.deepEqual(plain(stats.get('B')),{count:1,peak:0,rms:0});assert.deepEqual(plain(stats.get('C')),{count:0,peak:null,rms:null});assert.equal(stats.has('X'),false);
 assert.equal(JSON.stringify(samples),before);
});
test('saved synchronization, clock-model time and receive fallback follow the existing common axis',()=>{
 const x=harness();x.recordSessionSensors=new Map([['A',{clockModel:{ready:true,slope:1,intercept:300}}]]);x.recordingStartedAt=100;
 const sample={sensorId:'A',t:100,synchronizedElapsedMs:100,receiveElapsedMs:250,vibration:4};
 assert.equal(x.synchronizedElapsedForRecord(sample),300);
 x.loadedSessionMeta={};assert.equal(x.synchronizedElapsedForRecord(sample),100);
 assert.equal(x.synchronizedElapsedForRecord({sensorId:'B',receiveElapsedMs:250}),250);
 const options={sensorId:'B',t:1,vibration:555};assert.equal(x.intervalSensorStats([options],['B'],0,1000,x.synchronizedElapsedForRecord).get('B').count,0);
});
test('sample RMS does not silently treat absent samples as zero or overflow when squaring finite values',()=>{
 const x=harness(),measure=values=>x.intervalSensorStats(values.map(vibration=>({sensorId:'A',vibration})),['A'],100,200,()=>123).get('A');
 assert.ok(Math.abs(measure([1e308,1e308,0]).rms/1e308-Math.sqrt(2/3))<1e-12);
 assert.ok(Math.abs(measure([1e-300,0]).rms/1e-300-Math.SQRT1_2)<1e-12);
 assert.equal(measure([null,undefined,NaN,Infinity,-5,'4']).count,0);assert.equal(x.intervalMetric(null),'—');assert.equal(x.intervalMetric(0),'0.00');assert.notEqual(x.intervalMetric(1e-5),'0.00');
});
