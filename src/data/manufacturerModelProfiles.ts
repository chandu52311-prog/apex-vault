// Manufacturer model-level evidence, not proof of a legacy record's exact variant,
// stock, local pricing, image rights or colour-specific asset. Keep scopes explicit.
type ModelProfile={scope:string;source:string;summary:string;specs:readonly (readonly [string,string])[]};
const profiles:Record<string,ModelProfile>={
 'car|lamborghini|huracan sto':{
  scope:'Manufacturer model history; no 2026 model-year assertion',
  source:'https://www.lamborghini.com/en-en/history/huracan-sto',
  summary:'The STO pairs a naturally aspirated V10 with a circuit-focused chassis and direct steering. It is a model-history reference, rather than a current production listing.',
  specs:[['Engine','5.2 L V10'],['Power','640 CV (470 kW)'],['Torque','565 Nm']]},
 'car|mclaren|750s coupe':{
  scope:'Manufacturer 750S model family; exact model year unconfirmed',
  source:'https://www.mclaren.com/cars/gl_en/750s',
  summary:'The mid-engined 750S uses a twin-turbo V8. The official model page distinguishes the coupe and Spider; confirm the individual vehicle configuration with a dealer.',
  specs:[['Engine','4.0 L twin-turbo V8'],['Power','750 PS'],['Torque','800 Nm']]},
 'bike|aprilia|rsv4 factory 1100':{
  scope:'2025 US RSV4 Factory technical sheet; individual configuration unconfirmed',
  source:'https://wlassets.aprilia.com/wlassets/aprilia/us/tech_spec/2025/RSV4_Factory_tech_spec_EN_US-%281%29/original/RSV4_Factory_tech_spec_EN_US%2B%281%29.pdf#page=1',
  summary:'The US Factory specification describes a liquid-cooled V4, electronic Öhlins front suspension and forged wheels. This reference does not establish the finish of a particular motorcycle.',
  specs:[['Engine','65° V4'],['Power','220 hp (161.8 kW)'],['Gearbox','6-speed']]},
 'bike|kawasaki|ninja h2r':{
  scope:'2026 US Ninja H2R ABS; track model, not road-registration evidence',
  source:'https://www.kawasaki.com/en-us/products/ProductSpecSheetPDF/2026-ninja-h2r-abs#page=1',
  summary:'The H2R is a track-focused supercharged hypersport motorcycle, distinct from the road-going H2 models. Consult Kawasaki for its specific operating requirements.',
  specs:[['Engine','998 cc supercharged inline-four'],['Cooling','Liquid-cooled'],['Valve train','DOHC, 16 valves']]},
 'gadget|sony|xperia 1 vi':{
  scope:'UK Xperia 1 VI 256 GB specification; not proof of a Global Unlocked SKU',
  source:'https://www.sony.co.uk/electronics/support/mobile-phones-tablets-mobile-phones/xperia-1-vi-256gb/specifications',
  summary:'Sony lists Creator mode as a display feature of the Xperia 1 VI, not evidence of a separate Creator edition. Check the supported regional handset configuration.',
  specs:[['Display','6.5-inch FHD+ HDR OLED'],['Refresh rate','120 Hz'],['Storage (referenced SKU)','256 GB']]},
 'gadget|xiaomi|15 ultra':{
  scope:'Global specification; market-specific storage and colours can differ',
  source:'https://www.mi.com/global/product/xiaomi-15-ultra/specs/',
  summary:'The global 15 Ultra specification lists a flagship Snapdragon platform and two storage configurations. Do not assume every configuration is offered in every country.',
  specs:[['Processor','Snapdragon 8 Elite'],['Display','6.73-inch WQHD+ AMOLED'],['Global configurations','16 GB / 512 GB or 1 TB']]},
 'gadget|vivo|x200 pro':{
  scope:'India manufacturer specification; not a Global Unlocked edition claim',
  source:'https://www.vivo.com/in/products/param/x200-pro',
  summary:'The India X200 Pro specification combines the Dimensity 9400 platform with a 6000 mAh typical battery. Check the official local product page before purchasing.',
  specs:[['Processor','MediaTek Dimensity 9400'],['Memory / Storage','16 GB / 512 GB'],['Battery','6000 mAh typical']]},
};
const norm=(v:unknown)=>typeof v==='string'?v.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase():'';
export function manufacturerModelProfile(row:Record<string,unknown>):ModelProfile|null{
 const brand=norm(row.brand), model=norm(row.model_name??row.name);
 const key=[norm(row._type),brand,model.startsWith(brand+' ')?model.slice(brand.length+1):model].join('|');
 return Object.hasOwn(profiles,key)?profiles[key]:null;
}
