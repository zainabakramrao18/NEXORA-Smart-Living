import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import endpointHandler from '../api/redesign.js';
import {designStyles, pairFor, planPackage, roomOptions} from '../src/design-data.js';

const handler=endpointHandler.fetch;
const endpoint='https://example.test/api/redesign';
const fakeCode='test-studio-access-code-no-secret';

function environment(key,code){
 if(key)process.env.OPENAI_API_KEY=key;
 else delete process.env.OPENAI_API_KEY;
 if(code)process.env.NEXORA_DESIGN_CODE=code;
 else delete process.env.NEXORA_DESIGN_CODE;
}

test('Redesign API uses demo without credentials and protects paid edits',async()=>{
 const original=[process.env.OPENAI_API_KEY,process.env.NEXORA_DESIGN_CODE];
 try{
  environment();
  assert.deepEqual(await (await handler(new Request(endpoint))).json(),{enabled:false,requiresCode:false});
  assert.equal((await handler(new Request(endpoint,{method:'POST'}))).status,503);
  environment('test-only',fakeCode);
  assert.equal((await handler(new Request(endpoint,{method:'POST'}))).status,403);
  assert.equal((await handler(new Request(endpoint,{method:'POST',headers:{origin:'https://elsewhere.test','x-design-code':fakeCode}}))).status,403);
 }finally{environment(...original);}
});

test('Redesign API creates a correctly authenticated edit request and validates input',async t=>{
 const original=[process.env.OPENAI_API_KEY,process.env.NEXORA_DESIGN_CODE];
 const image=await readFile('public/media/redesign/living-before.webp');
 const makeRequest=kind=>{
  const body=new FormData();
  body.set('photo',new Blob([kind==='invalid'?'invalid':image],{type:'image/webp'}),'room.webp');
  for(const [name,value] of Object.entries({room:'Living room',style:'Japandi',palette:'Natural oak',budget:'150000',notes:'Warm lighting',keep:'Windows',target:'Furniture'}))body.set(name,value);
  return new Request(endpoint,{method:'POST',headers:{origin:'https://example.test','x-design-code':fakeCode},body});
 };
 environment('test-only',fakeCode);
 try{
  const mock=t.mock.method(globalThis,'fetch',async (url,options)=>{
   assert.equal(url,'https://api.openai.com/v1/images/edits');
   assert.equal(options.headers.Authorization,'Bearer test-only');
   assert.equal(options.body.get('image').type,'image/webp');
   assert.match(options.body.get('prompt'),/Japandi.*Preserve: Windows.*Warm lighting/);
   return Response.json({data:[{b64_json:image.toString('base64')}]});
  });
  assert.equal((await handler(makeRequest('invalid'))).status,400);
  const response=await handler(makeRequest('valid'));
  assert.equal(response.status,200);
  assert.equal(response.headers.get('Content-Type'),'image/webp');
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),image);
  assert.equal(mock.mock.callCount(),1);
 }finally{environment(...original);}
});

test('All five comparison pairs and fifteen style visuals exist',async()=>{
 const paths=roomOptions.flatMap(room=>Object.values(pairFor(room))).concat(designStyles.map(style=>style.photo));
 assert.equal(new Set(paths).size,25);
 for(const path of paths)assert.ok((await readFile('public'+path)).length>3000,path);
});

test('Room packages use valid catalog entries within the chosen tier',()=>{
 const catalog=[{id:'sofa',price:60},{id:'rug',price:31},{id:'lume',price:10},{id:'unknown',price:1}];
 assert.deepEqual(planPackage(catalog,'Living room',100,'Value').map(item=>item.id),['rug','lume']);
 assert.deepEqual(planPackage(catalog,'Living room',100,'Luxury').map(item=>item.id),['sofa','rug']);
 assert.deepEqual(planPackage(catalog,'Living room',0,'Luxury'),[]);
});
