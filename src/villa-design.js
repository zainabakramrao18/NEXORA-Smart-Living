export const spaces={
  'Living room':{level:0, x:-4.7,z:2.5,w:6.6,d:5.5, photo:'living',title:'Double-height living room',style:'Ivory boucle, book-matched travertine and dark walnut',products:['sofa','table','rug','lume']},
  'Master bedroom':{level:1,x:-4.8,z:-2.8,w:6.4,d:4.8,photo:'master',title:'Primary suite',style:'Floating walnut platform, soft linen and layered bedside light',products:['bed','drape','lighting']},
  'Secondary bedroom':{level:1,x:.5,z:-2.8,w:4.2,d:4.8,photo:'bedroom',title:'Guest suite',style:'Pale oak, taupe linen and a low reading chair',products:['bed','chair','drape']},
  Kitchen:{level:0,x:5.5,z:-2.65,w:5,d:5.1,photo:'kitchen',title:'Walnut and stone kitchen',style:'Waterfall island, smoked bronze and integrated appliances',products:['lume','volt','plug']},
  'Dining room':{level:0,x:-4.7,z:-2.95,w:6.6,d:5,photo:'dining',title:'Garden dining room',style:'Oval walnut table, upholstered chairs and suspended opal lights',products:['dining-set','chair','lighting']},
  'Home office':{level:1,x:5.5,z:2.4,w:5,d:5.4,photo:'office',title:'Executive studio',style:'Walnut joinery, ergonomic seating and warm task lighting',products:['chair','sense','lighting']},
  Bathroom:{level:1,x:5.5,z:-2.8,w:5,d:4.8,photo:'bathroom',title:'Travertine spa',style:'Freestanding bath, floating vanity and bronze fixtures',products:['accessory','lume']},
  Entrance:{level:0,x:1.1,z:2.5,w:4.2,d:5.5,photo:'entrance',title:'Entrance gallery',style:'Floating staircase and a softly lit olive court',products:['lume','switch','accessory']},
  'Outdoor area':{level:-1,x:0,z:9,w:16,d:6,photo:'garden',title:'Pool and garden',style:'Infinity water, textured stone and a sheltered outdoor lounge',products:['accessory','vision','lume']},
  'Solar rooftop':{level:2,x:1.7,z:-2,w:11,d:7,photo:'rooftop',title:'Solar roof terrace',style:'Planting, shaded seating and a simulated solar array',products:['reserve','volt']},
  Balcony:{level:1,x:3.9,z:6.2,w:7.7,d:1.65,photo:'balcony',title:'Garden balcony',style:'Bronze handrails, clear glass and soft evening light',products:['chair','accessory']},
  Garage:{level:0,x:5.5,z:2.55,w:5,d:5.4,photo:'garage',title:'Garage and utility',style:'Fluted doors, warm timber and concealed laundry storage',products:['washer','reserve','plug']}
};
export const rooms=Object.keys(spaces);
export const floorY=level=>level===2?6.55:level===1?3.25:0;
export const roomImage=room=>'/media/villa/'+(spaces[room]?.photo??'living')+'.webp';

const style=(wall,fabric,floor,light,wood,ceiling,material,layout,pattern,fixture,rug,plant,metal)=>({wall,fabric,floor,light,wood,ceiling,material,layout,pattern,fixture,rug,plant,metal});
export const palettes={
  'Organic Modern':style('#e5d8c6','#e4d6bd','#bdab94','#ffe2b5','#654834','#f6eee1','Bouclé','Curved','Travertine','Opal globes',true,true,'#926546'),
  Japandi:style('#e5d9c7','#aa9f8a','#c7a883','#ffe0b0','#846445','#eee4d7','Linen','Low profile','Vertical slats','Paper lantern',true,true,'#45413a'),
  'Futuristic Luxury':style('#d2dddb','#8eb4bd','#868a82','#e0edff','#38322d','#e2eceb','Leather','Sculptural','Wide panels','Linear pendant',false,true,'#90a8a8'),
  'Dark Luxury':style('#403631','#835d4a','#665747','#ffd29a','#35251f','#413431','Velvet','High back','Vertical slats','Halo',true,false,'#c39355'),
  'Contemporary Pakistani':style('#d8b998','#aa563f','#b48058','#ffdaab','#604332','#f6e5c9','Velvet','Sculptural','Wide panels','Opal globes',true,true,'#b98048'),
  Mediterranean:style('#f2e5cf','#c38d68','#c59876','#ffe7cd','#8d6e51','#f9edda','Linen','Curved','Limewash','Paper lantern',true,true,'#af765b'),
  Scandinavian:style('#f4eee2','#acb1a1','#d9bfa0','#fff2d9','#b5926b','#fffaf0','Bouclé','Low profile','Plain','Opal globes',true,true,'#72756a'),
  'Modern Classic':style('#e5d5c1','#b4a091','#947a62','#ffe3b5','#745249','#f5ede4','Velvet','High back','Wide panels','Halo',true,false,'#b69363'),
  Minimalist:style('#eeeae2','#c8c7bd','#a8a199','#f6f0e2','#756c60','#f8f6ee','Linen','Low profile','Plain','Linear pendant',false,false,'#464a45'),
  'Art Deco':style('#305355','#ce9b5e','#3d3534','#ffd999','#352727','#e5d9c4','Velvet','Curved','Vertical slats','Opal globes',true,false,'#b78549')
};
export const baseStyle={...palettes['Organic Modern'],preset:'Organic Modern',brightness:78,offset:0,rotation:0,art:true,mirror:false,curtains:true,deviceOffset:0,finishes:{},floorFinish:'Stone'};
export const normalizeStyle=style=>({...baseStyle,...style,finishes:{...style?.finishes}});
export function parseBrief(text){
  const value=text.toLowerCase();
  const match=(pattern)=>pattern.test(value);
  const room=rooms.find(room=>value.includes(room.toLowerCase()))??(match(/guest room|guest bedroom/)?'Secondary bedroom':match(/\bbedroom\b/)?'Master bedroom':match(/\boffice\b/)?'Home office':match(/\bgarden|pool\b/)?'Outdoor area':null);
  const style=Object.keys(palettes).find(name=>value.includes(name.toLowerCase()))??(match(/\bminimal\b/)?'Minimalist':match(/\bfuturistic\b/)?'Futuristic Luxury':match(/\bbeige\b|\bwalnut\b/)?'Organic Modern':match(/\bmodern luxury\b/)?'Modern Classic':null);
  const limit=value.match(/(?:pkr|rs\.?|budget(?:\s+of)?|₨)\s*([\d,]+(?:\.\d+)?)\s*(k|lakh)?/)??value.match(/([\d,]+(?:\.\d+)?)\s*(k|lakh)?\s*(?:pkr|rupees)/);
  const money=limit?Number(limit[1].replaceAll(',',''))*(limit[2]==='k'?1000:limit[2]==='lakh'?100000:1):null;
  const area=value.match(/(\d+(?:\.\d+)?)\s*(?:m²|sqm|square met(?:er|re)s)/);
  return {room,style,budget:Number.isFinite(money)&&money>0?money:null,size:area?Number(area[1]):null,
    color:match(/glacier|powder blue/)?'Powder blue':match(/earth tones|terracotta|olive green/)?'Earth tones':match(/beige|ivory|walnut|linen/)?'Warm neutrals':null,
    light:match(/energy.efficient|dimmable|smart lighting/)?'Adjustable scenes':match(/ambient|warm lighting/)?'Warm ambient':null,
    tech:match(/energy.efficient|low energy|smart lighting/)?'Lighting & climate':null,
    furniture:match(/compact|small room/)?'Compact':match(/walnut|oak|timber/)?'Natural materials':null};
}
export const dryFixtures={Sofa:['Tailored','Deep lounge'],Bed:['Floating','Winged'],Chairs:['Curved','Upholstered'],Tables:['Oval','Round'],Cabinets:['Flush','Fluted'],Accessories:['Minimal','Layered']};
