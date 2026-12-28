const cache=new Map(),usos=new Map();
const FREE_BASE='https://auraffxserverinfocheckerapi.onrender.com';
const pick=(o,...keys)=>{for(const k of keys){const v=o?.[k];if(v!==undefined&&v!==null&&v!=='')return v;}return undefined;};
function unwrap(raw){return raw?.data?.all_fields?raw.data:raw?.result?.all_fields?raw.result:raw?.data||raw?.result||raw;}
function normalize(raw){
 const root=unwrap(raw)||{},a=root.all_fields||root.basicInfo||root.player||root.profile||root;
 const guild=root.guild||root.clan||root.clanBasicInfo||a.guild||a.clan||{};
 const social=root.social||root.socialInfo||a.social||a.socialInfo||{};
 const val=(...xs)=>pick(...xs);
 return {
  nickname:val(a,root,'nickname','nick','player_name','name')??val(a,root,'nickname','nick','player_name','name'),
  uid:pick(a,'uid','account_id','accountId','player_id','id')??pick(root,'uid','account_id','accountId','player_id','id'),
  level:pick(a,'level','account_level','player_level')??pick(root,'level','account_level','player_level'),
  likes:pick(a,'likes','liked','like_count')??pick(root,'likes','liked','like_count'),
  brRank:pick(a,'br_rank','brRank','rank','rank_name','br_rank_name')??pick(root,'br_rank','brRank','rank','rank_name','br_rank_name'),
  brPoints:pick(a,'br_rank_point','br_rank_points','rank_point','rank_points','br_points')??pick(root,'br_rank_point','br_rank_points','rank_point','rank_points','br_points'),
  csRank:pick(a,'cs_rank','csRank','cs_rank_name','cs_rank_level')??pick(root,'cs_rank','csRank','cs_rank_name','cs_rank_level'),
  csPoints:pick(a,'cs_rank_point','cs_rank_points','cs_points')??pick(root,'cs_rank_point','cs_rank_points','cs_points'),
  guild:pick(guild,'clanName','guild_name','guildName','name')??pick(a,'guild','guild_name','clan_name')??pick(root,'guild','guild_name','clan_name'),
  bio:pick(social,'signature','bio','description')??pick(a,'bio','signature','description')??pick(root,'bio','signature','description'),
  region:pick(a,'region','country','server')??pick(root,'region','country','server'),
  pet:pick(a,'pet','pet_name')??pick(root,'pet','pet_name')
 };
}
function present(v){return v===undefined||v===null||v===''?'—':String(v);}
export function criarConsultor(env=process.env,fetcher=globalThis.fetch,now=()=>Date.now()){
 const ttl=Math.max(0,Number(env.FF_CACHE_SECONDS??60))*1000;
 const cool=Math.max(0,Number(env.FF_COOLDOWN_SECONDS??20))*1000;
 const timeout=Math.min(60000,Math.max(1000,Number(env.FF_TIMEOUT_MS??45000)));
 return async(uid,user='global')=>{
  uid=String(uid??'').trim();
  if(!/^\d{5,15}$/.test(uid))return{ok:false,error:'UID inválido. Informe de 5 a 15 números.'};
  const provider=env.FF_API_KEY?'community':'free',key=provider+':'+uid,hit=cache.get(key);
  if(hit&&hit.until>now())return{ok:true,data:hit.data,cached:true,provider};
  const last=usos.get(user)||0;
  if(now()-last<cool)return{ok:false,error:'Aguarde '+Math.ceil((cool-(now()-last))/1000)+'s para consultar novamente.'};
  usos.set(user,now());
  const base=String(provider==='community'?(env.FF_API_BASE||'https://developers.freefirecommunity.com/api/v1'):(env.FF_FREE_API_BASE||FREE_BASE)).replace(/\/+$/,'');
  const url=new URL(provider==='community'?base+'/info':base+'/api/player');
  url.searchParams.set('uid',uid);
  if(provider==='community')url.searchParams.set('region',env.FF_REGION||'br');
  let lastError;
  for(let attempt=0;attempt<2;attempt++){
   const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),timeout);
   try{
    const headers={'User-Agent':env.FF_USER_AGENT||'DragoesNegrosGuilda/1.0'};
    if(provider==='community')headers['x-api-key']=env.FF_API_KEY;
    const r=await fetcher(url,{headers,signal:ctl.signal});
    if(!r.ok){lastError=r.status===429?'Limite da API atingido. Tente mais tarde.':'A API Free Fire respondeu HTTP '+r.status+'.';if(r.status<500||attempt===1)return{ok:false,error:lastError};}
    else{
     const raw=await r.json(),data=provider==='community'?raw:normalize(raw);
     if(provider==='community'&&!raw?.basicInfo?.accountId)return{ok:false,error:'A API não retornou um perfil válido para esse UID.'};
     if(provider==='free'&&!data.nickname&&!data.uid&&!data.level)return{ok:false,error:'A API gratuita não retornou dados reconhecíveis para esse UID.'};
     cache.set(key,{data,until:now()+ttl});return{ok:true,data,cached:false,provider};
    }
   }catch(e){lastError=e.name==='AbortError'?'A consulta demorou demais (possível inicialização do servidor). Tente novamente.':'Não foi possível acessar a API Free Fire agora.';if(attempt===1)return{ok:false,error:lastError};}
   finally{clearTimeout(timer);}
  }
  return{ok:false,error:lastError||'Consulta indisponível no momento.'};
 };
}
export function formatarPerfilFF(d){
 if(d?.basicInfo){const b=d.basicInfo,c=d.clanBasicInfo||{},s=d.socialInfo||{};return ['🎮 *PERFIL FREE FIRE*','👤 Nick: '+present(b.nickname),'🆔 UID: '+present(b.accountId),'⭐ Level: '+present(b.level),'❤️ Likes: '+present(b.liked),'🏆 Patente BR: '+present(b.rank),'📊 Pontos BR: '+present(b.rankingPoints),'⚔️ Patente CS: '+present(b.csRank),'🐉 Guilda: '+present(c.clanName),'📝 Bio: '+present(s.signature),'🌎 Região: '+present(b.region)].join('\n');}
 return ['🎮 *PERFIL FREE FIRE*','👤 Nick: '+present(d.nickname),'🆔 UID: '+present(d.uid),'⭐ Level: '+present(d.level),'❤️ Likes: '+present(d.likes),'🏆 Patente BR: '+present(d.brRank)+(d.brPoints===undefined?'':' ('+present(d.brPoints)+' pts)'),'⚔️ Patente CS: '+present(d.csRank)+(d.csPoints===undefined?'':' ('+present(d.csPoints)+' pts)'),'🐉 Guilda: '+present(d.guild),'📝 Bio: '+present(d.bio),'🌎 Região: '+present(d.region),'🐾 Pet: '+present(d.pet)].join('\n');
}
