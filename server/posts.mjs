// Адреса записей блога словами: «Причал вышел в RuStore» → /news/prichal-vyshel-v-rustore.
// Адрес считается из русского заголовка. Когда заголовок опубликованной записи правят, прежний адрес закрепляется в post_meta.slug (api.mjs),
// поэтому разосланные ссылки не ломаются. Старые адреса с длинным номером переадресует v2.mjs.
const TR={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
export const postSlug=title=>{const s=String(title||'').toLowerCase().replace(/[а-яё]/g,c=>TR[c]??'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');return s.length>60?s.slice(0,61).replace(/-[^-]*$/,''):s};
// у каждой записи свой адрес; одинаковые заголовки: старшая запись без номера, следующие с -2, -3
export function withSlugs(rows){
 const used=new Set(rows.map(r=>r.slug).filter(Boolean)),at=new Map();
 for(const r of [...rows].sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||'')))){
  if(r.slug){at.set(r,r.slug);continue}
  const base=postSlug(r.title);let s=base||r.id;for(let i=2;used.has(s);i++)s=base+'-'+i;used.add(s);at.set(r,s)}
 return rows.map(r=>({...r,slug:at.get(r)}))}
