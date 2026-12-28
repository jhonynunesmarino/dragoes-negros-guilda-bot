export const TIPOS_RESPOSTA=['interactiveResponseMessage','buttonsResponseMessage','templateButtonReplyMessage','listResponseMessage'];
const cortar=(value,max)=>{const s=String(value??'');return s.length>max?s.slice(0,max-1)+'…':s;};
export function citavel(message){const m=message?.message;if(!m)return false;return !TIPOS_RESPOSTA.some(type=>m[type]);}
export function normalizarId(id){const value=String(id||'').trim();if(!value)return '';return /^[!#]/.test(value)?value:'!'+value;}
export function criarBotoes(items=[]){
 let rowsLeft=10;
 return items.filter(Boolean).slice(0,3).map(item=>{
  if(item.sections){
   const sections=item.sections.map(section=>{
    const rows=(section.rows||[]).slice(0,rowsLeft).map(row=>({header:'',title:cortar(row.title,24),description:cortar(row.description,72),id:normalizarId(row.id)}));
    rowsLeft-=rows.length;return {title:cortar(section.title,24),rows};
   }).filter(section=>section.rows.length);
   return {text:cortar(item.text,20),sections};
  }
  return {text:cortar(item.text,20),id:normalizarId(item.id)};
 });
}
export function extrairSelecao(message){
 const m=message?.message||{};
 const native=m.interactiveResponseMessage?.nativeFlowResponseMessage?.paramsJson;
 if(native){try{const parsed=JSON.parse(native);const id=parsed.id||parsed.selectedId||parsed.selectedRowId||parsed.buttonId;if(id)return String(id);}catch{}}
 return m.buttonsResponseMessage?.selectedButtonId||m.templateButtonReplyMessage?.selectedId||m.listResponseMessage?.singleSelectReply?.selectedRowId||'';
}
function opcoesNumeradas(buttons){const out=[];for(const b of buttons){if(b.sections){for(const s of b.sections)for(const r of s.rows)out.push({title:r.title,id:r.id});}else if(b.id)out.push({title:b.text,id:b.id});}return out.slice(0,10);}
export async function enviarBotoes(sock,jid,{text,footer='Dragões Negros',buttons=[],quoted,fallbackText=text,mentions=[]}={}){
 const normalized=criarBotoes(buttons),safeQuote=citavel(quoted)?quoted:undefined;
 const payload={text:String(text||''),footer:String(footer),buttons:normalized,mentions};
 const attempts=[()=>sock.sendMessage(jid,payload,safeQuote?{quoted:safeQuote}:{}),...(safeQuote?[()=>sock.sendMessage(jid,payload,{})]:[])];
 const quick=normalized.filter(b=>b.id);
 if(normalized.some(b=>b.sections)&&quick.length)attempts.push(()=>sock.sendMessage(jid,{...payload,buttons:quick},{}));
 let error;
 for(const attempt of attempts){try{return await attempt();}catch(e){error=e;}}
 const options=opcoesNumeradas(normalized);
 const generated=[String(text||'').trim(),...options.map((o,i)=>`${i+1}. ${o.title} → ${o.id}`),'Responda com o número da opção.'].filter(Boolean).join(String.fromCharCode(10));
 const fallback=String(fallbackText||'').trim()||generated;
 return sock.sendMessage(jid,{text:fallback,mentions},safeQuote?{quoted:safeQuote}:{});

}
