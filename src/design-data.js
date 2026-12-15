export const roomOptions=['Living room','Bedroom','Kitchen','Bathroom','Home office'];
export const designStyles=[
 ['Modern Luxury','Veined marble, sculptural cream upholstery and brushed brass under soft layered light.','#e6d7c1','#ae8869'],
 ['Japandi','Low oak furniture, paper lanterns and calm unbleached linen.','#d8c3a3','#777b61'],
 ['Scandinavian','Pale ash, graphic wool and diffuse daylight.','#e8e7df','#a6a897'],
 ['Minimalist','Monolithic pale stone, restrained seating and quiet recessed light.','#dfd8ce','#9c968b'],
 ['Futuristic','Sculptural silver forms, frosted glass and cool concealed LEDs.','#c8d6d7','#5c727c'],
 ['Contemporary','Rounded silhouettes, terracotta and warm neutral upholstery.','#ddc5ab','#a76149'],
 ['Mediterranean','Limewashed arches, cobalt accents, woven stools and bright sunshine.','#ede0bf','#436994'],
 ['Biophilic','Living greenery, rattan, natural oak and tall windows.','#d4c7a3','#556745'],
 ['Industrial','Exposed brick, blackened steel, dark leather and striking pendant light.','#bf8b70','#444342'],
 ['Art Deco','Emerald velvet, geometric joinery and jewel-like brass fittings.','#c1a26a','#22594b'],
 ['Bohemian','Layered kilims, rattan, reclaimed wood and warm filtered light.','#d2aa83','#a86151'],
 ['Smart Pakistani Luxury','Walnut lattice, ivory upholstery and discreet automated lighting.','#e7d6bc','#7c4e38'],
 ['Traditional Multani Contemporary','Indigo glazed craft tile, carved wood and handwoven textiles.','#d4ba96','#234775'],
 ['Quiet Luxury','Soft cream fabric, honed stone and brushed champagne accents.','#e9dfce','#a6988a'],
 ['Organic Modern','Rounded travertine, tactile oatmeal and soft sage greenery.','#e4d6bf','#78876d']
].map(([name,detail,base,accent],i)=>({name,detail,base,accent,photo:'/media/redesign/style-'+i+'.webp'}));
export const zones=['Furniture','Wall color','Flooring','Curtains','Ceiling','Lighting','Appliances','Accessories'];
export const keeps=['Walls','Windows','Doors','Camera angle','Room proportions','Flooring','Existing furniture'];
export const pairFor=room=>{
 const slug=['living','bedroom','kitchen','bathroom','office'][Math.max(0,roomOptions.indexOf(room))];
 return {before:'/media/redesign/'+slug+'-before.webp',after:'/media/redesign/'+slug+'-after.webp'};
};
export const palettes={
 'Natural oak':['#f0e6d5','#a68363','#67806d'],
 'Soft sage':['#f0ebde','#8f9f8e','#4f6358'],
 'Copper and clay':['#ebdac8','#ad7051','#6c503f'],
 'Indigo craft':['#ece1ca','#345675','#9b714d'],
 'Warm monochrome':['#f4eee3','#c8b9a2','#57524a']
};
export const roomCatalog={
 'Living room':['sofa','table','rug','curtain','lume','accessory'],
 Bedroom:['bed','drape','lighting','rug','climate','sense'],
 Kitchen:['lume','plug','volt','washer','accessory','climate'],
 Bathroom:['lume','sense','plug','volt','accessory'],
 'Home office':['chair','table','lighting','sense','plug','drape']
};
export function planPackage(catalog,room,budget,tier){
 const ceiling=Math.max(0,budget)*({Value:.55,Premium:.82,Luxury:1}[tier]??1);
 let spent=0;
 return (roomCatalog[room]??[]).map(id=>catalog.find(item=>item.id===id)).filter(item=>{
   if(!item||spent+item.price>ceiling)return false;
   spent+=item.price;return true;
 });
}
export function describeEdit({room,style,palette,budget,keep,target,notes},masked){
 return [
   'Create a photorealistic architectural photograph by redesigning the supplied '+room+'.',
   'Visual direction: '+style+'. '+(designStyles.find(s=>s.name===style)?.detail??''),
   'Palette: '+palettes[palette].join(', ')+'. Furnishing budget approximately PKR '+budget+'.',
   'Keep the geometry of the room and original photo viewpoint. Preserve: '+(keep.join(', ')||'architectural structure')+'.',
   'Edit only these categories: '+target.join(', ')+'.',
   masked?'Prioritize the transparent mask region. Leave unselected areas consistent with the source.':'Make changes naturally with physically plausible lighting and scale.',
   'Design notes: '+notes
 ].join(' ');
}
