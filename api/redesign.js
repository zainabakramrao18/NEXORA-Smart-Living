import {timingSafeEqual} from 'node:crypto';
import {describeEdit,designStyles,roomOptions,palettes,keeps,zones} from '../src/design-data.js';

const mime={jpeg:'image/jpeg',png:'image/png',webp:'image/webp'};
const maxBytes=3_900_000;
function json(data,status=200){
 return Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
}
function signedMatch(a,b){
 const given=Buffer.from(a??'');
 const expected=Buffer.from(b);
 return given.length===expected.length&&timingSafeEqual(given,expected);
}
function matchImage(bytes,type){
 if(type==='image/jpeg')return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
 if(type==='image/png')return bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
 return bytes.subarray(0,4).toString()==='RIFF'&&bytes.subarray(8,12).toString()==='WEBP';
}
async function handler(request){
 const {OPENAI_API_KEY:key,NEXORA_DESIGN_CODE:code,OPENAI_IMAGE_MODEL:model='gpt-image-1.5'}=process.env;
 const enabled=Boolean(key&&code&&code.length>=24);
 if(request.method==='GET')return json({enabled,requiresCode:enabled});
 if(request.method!=='POST')return json({error:'Method not allowed.'},405);
 if(!enabled)return json({error:'Live image editing is disabled. Use the sample comparison.'},503);
 if(!signedMatch(request.headers.get('x-design-code'),code))return json({error:'The studio access code was rejected.'},403);
 const origin=request.headers.get('origin');
 if(origin&&origin!==new URL(request.url).origin)return json({error:'Use the NEXORA studio to submit this request.'},403);
 if(!request.headers.get('content-type')?.startsWith('multipart/form-data'))return json({error:'Expected a photo form.'},415);
 if(Number(request.headers.get('content-length'))>maxBytes)return json({error:'The photo and mask are too large.'},413);
 try{
   const form=await request.formData();
   const photo=form.get('photo'),mask=form.get('mask');
   if(!(photo instanceof File)||!Object.values(mime).includes(photo.type)||!photo.size||(mask!==null&&(!(mask instanceof File)||mask.type!==mime.png||!mask.size)))return json({error:'Upload a JPEG, PNG, or WebP and use a PNG mask if needed.'},400);
   if(photo.size+(mask?.size??0)>maxBytes)return json({error:'The photo and mask are too large.'},413);
   if(!matchImage(Buffer.from(await photo.arrayBuffer()),photo.type)||(mask&&!matchImage(Buffer.from(await mask.arrayBuffer()),mask.type)))return json({error:'Invalid image format.'},400);
   const room=String(form.get('room')),style=String(form.get('style')),palette=String(form.get('palette'));
   const budget=Number(form.get('budget')),notes=String(form.get('notes')??'').trim();
   const keep=form.getAll('keep'),target=form.getAll('target');
   if(!roomOptions.includes(room)||!designStyles.some(s=>s.name===style)||!Object.hasOwn(palettes,palette)||!Number.isFinite(budget)||budget<1000||budget>1e7||notes.length>1800||keep.length>keeps.length||keep.some(k=>!keeps.includes(k))||!target.length||target.length>zones.length||target.some(z=>!zones.includes(z)))return json({error:'Check room, style, budget, and edit instructions.'},400);
   const upstream=new FormData();
   upstream.append('image',photo);
   if(mask)upstream.append('mask',mask);
   upstream.append('model',model);
   upstream.append('prompt',describeEdit({room,style,palette,budget,keep,target,notes},Boolean(mask)));
   upstream.append('size','auto');
   upstream.append('quality','medium');
   upstream.append('output_format','webp');
   const response=await fetch('https://api.openai.com/v1/images/edits',{method:'POST',headers:{Authorization:'Bearer '+key},body:upstream,signal:AbortSignal.timeout(165000)});
   if(!response.ok)return json({error:response.status===429?'Image service is busy or the account has reached its limit.':'The image service could not process the edit.'},response.status===429?429:502);
   const result=(await response.json()).data?.[0]?.b64_json;
   if(!result)return json({error:'The image service did not return a design.'},502);
   return new Response(Buffer.from(result,'base64'),{headers:{'Content-Type':'image/webp','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}});
 }catch(error){return json({error:error.name==='TimeoutError'?'The image edit timed out. Try again with a shorter brief.':'The image request could not be completed.'},error.name==='TimeoutError'?504:400);}
}

export default {fetch:handler};
