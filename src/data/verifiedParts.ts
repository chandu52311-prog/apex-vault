const manthey = 'https://www.manthey-racing.com/kit-911-gt3-rs-9921';
const ducati = 'https://www.ducati.com/in/en/bikes/panigale/panigale-v4-r-2026/insights';
const entries = [
 ['manthey-coilover','Manthey semi-active coilover kit','car','Other','porsche-911-gt3-rs','911 GT3 RS (992.1)','https://www.manthey-racing.com/coilover-kit-semi-active'],
 ['manthey-brake-line','Manthey steel braided brake line set','car','Brakes','porsche-911-gt3-rs','911 GT3 RS (992.1)',manthey],
 ['manthey-aerodiscs','Manthey carbon aerodiscs','car','Wheels','porsche-911-gt3-rs','911 GT3 RS (992.1); kit component',manthey],
 ['manthey-front-lip','Manthey front lip','car','Aero','porsche-911-gt3-rs','911 GT3 RS (992.1); kit component',manthey],
 ['akrapovic-s-po-ti-23','Akrapovič Slip-On Race Line (Titanium)','car','Exhaust','porsche-911-gt3-rs','911 GT3 RS (992), 2024; race system','https://akrapovic.com/en/car/product/22122?brandId=15&modelId=1287&yearId=7531'],
 ['ducati-96482681aa','Ducati Performance PRO titanium exhaust','bike','Exhaust','ducati-panigale-v4-r','Panigale V4 R (2026); track use only','https://www.ducati.com/in/en/accessories/ACC013186'],
 ['ducati-v4r-carbon-wheels','Ducati Performance carbon wheels','bike','Wheels','ducati-panigale-v4-r','Panigale V4 R (2026); track configuration',ducati],
 ['ducati-v4r-brakes','Ducati Performance Pro+ brake package','bike','Brakes','ducati-panigale-v4-r','Panigale V4 R (2026); track configuration',ducati],
 ['ducati-v4r-fairing','Ducati Performance racing fairing','bike','Aero','ducati-panigale-v4-r','Panigale V4 R (2026); track configuration',ducati],
] as const;
export const verifiedParts = entries.map(([id,name,vehicle_system,category,vehicle_id,fitment,manufacturer_url])=>({
 id, name, vehicle_system, category, vehicle_id, compatible_model_slug:vehicle_id, fitment, manufacturer_url,
 description: 'Manufacturer-listed component. Confirm exact model year, part number, road approval and installation requirements with the supplier.',
 _type:'sparePart', reference_only:true,
}));
