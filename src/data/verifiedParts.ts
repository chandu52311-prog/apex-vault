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
// Explicit manufacturer part number and model-year evidence, independent of photo/stock approval.
const partEvidence: Partial<Record<string,{brand:string;manufacturerPartNumber:string;fitmentEvidenceUrl:string;fitmentYear:number;installationNote:string;partEvidenceStatus:'manufacturer-listed'}>> = {
 'akrapovic-s-po-ti-23':{brand:'Akrapovič',manufacturerPartNumber:'S-PO/TI/23',fitmentEvidenceUrl:'https://akrapovic.com/en/car/product/22122?brandId=15&modelId=1287&yearId=7531',fitmentYear:2024,installationNote:'Confirm race system requirements and local road-use approval with the manufacturer.',partEvidenceStatus:'manufacturer-listed'},
 'ducati-96482681aa':{brand:'Ducati',manufacturerPartNumber:'96482681AA',fitmentEvidenceUrl:'https://www.ducati.com/ca/en/accessories/ACC013186',fitmentYear:2026,installationNote:'Closed-circuit racing only; single-seater configuration. Manufacturer lists required associated parts 96982291AA, 96982541AA and 97181321AA. Confirm installation with an authorized dealer.',partEvidenceStatus:'manufacturer-listed'},
};
export const verifiedParts = entries.map(([id,name,vehicle_system,category,vehicle_id,fitment,manufacturer_url])=>({
 id, name, vehicle_system, category, vehicle_id, compatible_model_slug:vehicle_id, fitment, manufacturer_url,
 brand:id.startsWith('manthey-')?'Manthey':id.startsWith('ducati-')?'Ducati':'Akrapovič',
 ...partEvidence[id],
 description: 'Manufacturer-listed component. Confirm exact model year, part number, road approval and installation requirements with the supplier.',
 _type:'sparePart', reference_only:true,
}));
