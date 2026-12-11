/* Rogilipi V10.24: display-only short aliases and bounded patient search.
 * NEVER change primary patient keys or case/prescription linkage.
 * Aliases are origin-local until a full encrypted/exported backup and shared ID service exist.
 */
(function(root){
 'use strict';
 const KEY='rogilipi_v10_24_short_patient_ids', SIZE=10;
 const ALPHABET='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
 const VALID=/^RL-[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{7}$/;
 let aliases=null;
 function read(){
   if(aliases)return aliases;
   try{const raw=JSON.parse(root.localStorage.getItem(KEY)||'{}');
     aliases=raw&&typeof raw==='object'&&!Array.isArray(raw)?Object.fromEntries(Object.entries(raw).filter(([k,v])=>k&&k.length<=150&&VALID.test(String(v)))):{};
   }catch{aliases={}}
   return aliases;
 }
 function persist(){try{root.localStorage.setItem(KEY,JSON.stringify(read()));return true}catch{return false}}
 function randCode(){
   if(!root.crypto?.getRandomValues)throw Error('নিরাপদ Smart ID তৈরির সুবিধা নেই; HTTPS/নিরাপদ ব্রাউজার ব্যবহার করুন।');
   const nums=new Uint32Array(7);root.crypto.getRandomValues(nums);
   return 'RL-'+Array.from(nums,n=>ALPHABET[n%ALPHABET.length]).join('');
 }
 function ensure(ids){
   const map=read(),used=new Set([...Object.values(map),...Object.keys(map),...(ids||[]).map(v=>String(v||'').trim())]),created=[];
   for(const candidate of ids||[]){const key=String(candidate||'').trim();if(!key||key.length>150||map[key])continue;
     let alias='';for(let attempt=0;attempt<100;attempt++){const proposed=randCode();if(!used.has(proposed)){alias=proposed;break}}
     if(!alias)throw Error('ইউনিক Smart ID তৈরি করা যাচ্ছে না।');
     map[key]=alias;used.add(alias);created.push(key);
   }
   if(created.length&&!persist()){
     for(const key of created)delete map[key];
     throw Error('Smart ID সংরক্ষণ হয়নি; ব্রাউজারের Storage পরীক্ষা করুন।');
   }
   return map;
 }
 const alias=id=>read()[String(id||'').trim()]||'';
 const resolve=code=>{const query=String(code||'').trim().toUpperCase();return Object.entries(read()).find(([,v])=>v===query)?.[0]||''};
 function normalize(value){
   return String(value??'').normalize('NFKC').replace(/[০-৯]/g,c=>String('০১২৩৪৫৬৭৮৯'.indexOf(c)))
     .replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).toLocaleLowerCase('en').replace(/[\u200b-\u200d]/g,'').replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
 }
 // Common Bangla/English spelling variants. Not an identity match or universal transliteration.
 const NAMES=[
   ['রহিম','rahim','rohim'],['রাবেয়া','রাবেয়া','rabeya','rabia','rabiya'],
   ['আব্দুল','abdul'],['আব্দুর','abdur'],['করিম','karim','kareem'],
   ['সালমা','salma'],['আক্তার','aktar','akhtar','akter'],['বেগম','begum'],
   ['হাসান','hasan','hassan'],['মোহাম্মদ','mohammad','mohammed','muhammad'],
   ['মোঃ','md','mohd'],['ফাতেমা','fatema','fatima'],['আমিনা','amina'],
   ['লাকি','lucky','laki'],['জাহান','jahan'],['রাব্বি','rabbi'],
   ['নাসরিন','nasrin','nasreen'],['সুমন','sumon'],['কামাল','kamal'],
   ['হোসেন','হোসাইন','hossain','hossein','hossen','hussein'],
 ];
 function withNameVariants(value){
   const base=normalize(value);const extras=[];
   for(const group of NAMES){if(group.some(item=>base.includes(normalize(item))))extras.push(...group.map(normalize));}
   return base+' '+extras.join(' ');
 }
 function searchMatch(query,values){
   const q=normalize(query);if(!q)return true;
   const combined=withNameVariants(values.filter(Boolean).join(' '));
   const tokens=q.split(/\s+/).filter(Boolean);
   return tokens.every(t=>combined.includes(t));
 }
 function matchPatient(query,patient,oldId){
   return searchMatch(query,[patient?.name,patient?.patientName,patient?.phone,patient?.contact,patient?.address,patient?.age,oldId,alias(oldId)]);
 }
 function page(values,pageIndex){const total=values.length,pages=Math.max(1,Math.ceil(total/SIZE));const index=Math.min(Math.max(0,Math.floor(Number(pageIndex)||0)),pages-1);
   return {items:values.slice(index*SIZE,index*SIZE+SIZE),total,pages,index};
 }
 function exportAliases(){return {...read()}}
 function importAliases(raw){
   if(!raw||typeof raw!=='object'||Array.isArray(raw))return {imported:0,skipped:0};
   const map=read(),used=new Set(Object.values(map));let imported=0,skipped=0;
   for(const [key,value] of Object.entries(raw)){
     if(!key||key.length>150||!VALID.test(String(value))){skipped++;continue}
     if(map[key]){if(map[key]!==value)skipped++;continue}
     if(used.has(value)||Object.prototype.hasOwnProperty.call(map,value)){skipped++;continue}
     map[key]=value;used.add(value);imported++;
   }
   if(imported&&!persist())throw Error('Smart ID Backup Restore সংরক্ষণ হয়নি।');
   return {imported,skipped};
 }
 root.RogilipiPatientSearchV1024=Object.freeze({SIZE,KEY,ensure,alias,resolve,normalize,searchMatch,matchPatient,page,exportAliases,importAliases});
})(window);
