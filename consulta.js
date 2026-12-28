const cache=new Map(), usos=new Map();
export function criarConsultor(env=process.env,fetcher=globalThis.fetch,now=()=>Date.now()){
 const ttl=Math.max(0,Number(env.FF_CACHE_SECONDS??90))*1000,cool=Math.max(0,Number(env.FF_COOLDOWN_SECONDS??20))*1000,timeout=Math.min(30000,Math.max(1000,Number(env.FF_TIMEOUT_MS??8000)));
 return async(uid,user='global')=>{
  if(!/^\d{5,15}$/.test(String(uid)))return{ok:false,error:'UID inválido. Informe de 5 a 15 números.'};
  if(!env.FF_API_KEY)return{ok:false,error:'Consulta indisponível: configure FF_API_KEY no arquivo .env.'};
  const key=(env.FF_REGION||'br')+':'+uid,hit=cache.get(key);if(hit&&hit.until>now())return{ok:true,data:hit.data,cached:true};
  const last=usos.get(user)||0;if(now()-last<cool)return{ok:false,error:'Aguarde '+Math.ceil((cool-(now()-last))/1000)+'s para consultar novamente.'};usos.set(user,now());
  const url=new URL(String(env.FF_API_BASE||'https://developers.freefirecommunity.com/api/v1').replace(/\/+$/,'')+'/info');url.searchParams.set('region',env.FF_REGION||'br');url.searchParams.set('uid',uid);
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),timeout);
  try{const r=await fetcher(url,{headers:{'x-api-key':env.FF_API_KEY,'User-Agent':env.FF_USER_AGENT||'DragoesNegrosGuilda/1.0'},signal:ctl.signal});if(!r.ok)return{ok:false,error:r.status===429?'Limite da API atingido. Tente mais tarde.':'A API Free Fire respondeu HTTP '+r.status+'.'};const data=await r.json();if(!data?.basicInfo?.accountId)return{ok:false,error:'A API não retornou um perfil válido para esse UID.'};cache.set(key,{data,until:now()+ttl});return{ok:true,data};}
  catch(e){return{ok:false,error:e.name==='AbortError'?'A consulta expirou. Tente novamente.':'Não foi possível acessar a API Free Fire agora.'};}finally{clearTimeout(timer);}
 };
}
export function formatarPerfilFF(d){const b=d.basicInfo||{},c=d.clanBasicInfo||{},s=d.socialInfo||{},v=x=>x==null?'Não informado':String(x);return ['🎮 *PERFIL FREE FIRE*','👤 Nick: '+v(b.nickname),'🆔 UID: '+v(b.accountId),'⭐ Level: '+v(b.level),'❤️ Likes: '+v(b.liked),'🏆 Patente BR: '+v(b.rank),'⚔️ Patente CS: '+v(b.csRank),'🐉 Guilda: '+v(c.clanName),'📝 Bio: '+v(s.signature),'🌎 Região: '+v(b.region)].join('\n')}
