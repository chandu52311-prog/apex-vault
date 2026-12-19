export const dynamic='force-dynamic';
export function GET(){
 const id=process.env.ADSENSE_PUBLISHER_ID?.trim().replace(/^ca-/,'')||'pub-3484474717073496';
 const valid=/^pub-\d{16}$/.test(id);
 return new Response(valid?'google.com, '+id+', DIRECT, f08c47fec0942fa0\n':'# No authorized ad seller configured.\n',{status:200,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'public, max-age=300'}});
}
