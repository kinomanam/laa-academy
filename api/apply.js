const PROGRAMS = new Set(['Դեռ չեմ կողմնորոշվել','Անգլերենի հիմքեր','Անգլերենի զարգացում','Մասնագիտական անգլերեն', 'SMM սկսնակների համար', 'Ֆինանսներ', 'Բիզնեսի զարգացում']);
const FORMATS = new Set(['Անհատական','Խմբային','Դեռ չեմ որոշել', 'Ինքնուրույն ուսուցում']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function validateApplication(body) {
 if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
 const {id,name,contact,program,format,wantsTest,consent}=body;
 if(typeof name!=='string'||typeof contact!=='string'||!UUID.test(id)||!PROGRAMS.has(program)||!FORMATS.has(format)||typeof wantsTest!=='boolean'||consent!==true)return null;
 const fullName=name.trim(), contactValue=contact.trim();
 if(fullName.length<2||fullName.length>100||contactValue.length>150||/[\r\n\x00-\x1f]/.test(fullName+contactValue))return null;
 const email=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
 const phone=/^\+?[\d\s().-]{7,30}$/;
 if(!email.test(contactValue)&&!(phone.test(contactValue)&&contactValue.replace(/\D/g,'').length>=7))return null;
 return {request_id:id,full_name:fullName,contact_value:contactValue,program_value:program,format_value:format,wants_test_value:wantsTest,consent_value:true};
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'method_not_allowed'})}
 if(!String(req.headers['content-type']||'').startsWith('application/json'))return res.status(415).json({error:'json_required'});
 const origin=req.headers.origin,host=req.headers['x-forwarded-host']||req.headers.host;
 if(origin){try{if(new URL(origin).host!==host)return res.status(403).json({error:'origin_not_allowed'})}catch{return res.status(403).json({error:'origin_not_allowed'})}}
 let body;
 try{body=typeof req.body==='string'?JSON.parse(req.body):req.body;if(JSON.stringify(body||{}).length>4096)return res.status(413).json({error:'payload_too_large'})}catch{return res.status(400).json({error:'invalid_json'})}
 if(body?.website)return res.status(400).json({error:'invalid_application'});
 const data=validateApplication(body);if(!data)return res.status(400).json({error:'invalid_application'});
 const {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,LAA_APPLICATION_KEY}=process.env;
 if(!SUPABASE_URL||!SUPABASE_PUBLISHABLE_KEY||!LAA_APPLICATION_KEY)return res.status(503).json({error:'temporarily_unavailable'});
 try{
  const result=await fetch(`${SUPABASE_URL}/rest/v1/rpc/submit_laa_application`,{method:'POST',headers:{'Content-Type':'application/json',apikey:SUPABASE_PUBLISHABLE_KEY},body:JSON.stringify({api_key:LAA_APPLICATION_KEY,...data}),signal:AbortSignal.timeout(10000)});
  if(!result.ok){const error=await result.json().catch(()=>({}));return res.status(error.message==='rate_limit'?429:503).json({error:error.message==='rate_limit'?'rate_limit':'temporarily_unavailable'})}
  return res.status(201).json({received:true});
 }catch{return res.status(503).json({error:'temporarily_unavailable'})}
}

