import {DatabaseSync} from 'node:sqlite';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker from './worker.mjs';
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'));
const DB={prepare(query){
 const stmt=sql.prepare(query);
 return {bind:(...v)=>({run:()=>stmt.run(...v)}),all:()=>({results:stmt.all()})};
}};
const origin='https://wcsbsy111.github.io';
function hit(headers={},cf={city:'Kyoto',country:'JP',latitude:'35.011',longitude:'135.768'}){
 const req=new Request('https://test.invalid/visit',{method:'POST',headers:{origin,'user-agent':'browser',...headers}});
 req.cf=cf;
 return worker.fetch(req,{DB});
}
async function map(){return (await worker.fetch(new Request('https://test.invalid/map'),{DB})).json()}
assert.equal((await hit({origin:'https://example.com'})).status,403);
await hit({'Sec-GPC':'1'});await hit({'DNT':'1'});await hit({'user-agent':'Googlebot'});await hit({},{});
assert.deepEqual(await map(),[]);
for(let i=0;i<4;i++)assert.equal((await hit()).status,204);
assert.deepEqual(await map(),[{city:'Kyoto',country:'JP',lat:35,lon:135.8,level:2}]);
assert.equal(sql.prepare('SELECT visits FROM cities').get().visits,4);
console.log('OK: origin, privacy, bot and missing data checks, atomic increments, rounding and size levels');
