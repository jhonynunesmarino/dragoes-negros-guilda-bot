import {grupo,salvar} from './db.js';
import {menuTexto,menuOpcoes,menuInterativo,extrairSelecao} from './menus.js';
import {enviarBotoes} from './interactive.js';
import {criarConsultor,formatarPerfilFF} from './consulta.js';
const MAX=3, LINK=/(https?:\/\/|www\.|chat\.whatsapp\.com\/|wa\.me\/)/i;
const parsePrefixes=value=>[...new Set(String(value==null||String(value).trim()===''?'!,#':value).split(',').map(x=>x.trim()).filter(x=>x&&!/\s/.test(x)))];
const parseCommand=(text,prefixes)=>{const prefix=prefixes.find(x=>text.startsWith(x));if(!prefix)return null;const body=text.slice(prefix.length).trim();return body?{prefix,body}:null;};
const ADM=['pontosadm','settreino','setsala','fimsala','marcar','sorteio','adv','tiraradv','ban','promover','rebaixar','abrir','fechar','link','antilink','bemvindo','setregras','setrecrutar','sethonra','setmeta','resultado'];
const BOTADM=['ban','promover','rebaixar','abrir','fechar','link'];
const num=x=>String(x||'').split('@')[0].split(':')[0], tag=x=>'@'+num(x);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function textOf(m){return extrairSelecao(m)||m.message?.ephemeralMessage?.message?.conversation||m.message?.conversation||m.message?.extendedTextMessage?.text||m.message?.imageMessage?.caption||'';}
function find(meta,...ids){const ns=ids.filter(Boolean).map(num);return meta.participants.find(p=>[p.id,p.lid,p.phoneNumber].filter(Boolean).some(x=>ns.includes(num(x))));}
export function criarTratador({consultar=criarConsultor(),cooldownMs=1200,menuTtlMs=120000,now=()=>Date.now(),prefixes=parsePrefixes(process.env.BOT_PREFIXES)}={}){
 const last=new Map(),pendingMenus=new Map();
 return async(sock,m)=>{
  const chat=m.key?.remoteJid,txt=textOf(m).trim();if(!chat||!txt)return;
  const prefixLabel=prefixes.join('/');
  const send=(text,mentions=[])=>sock.sendMessage(chat,{text:typeof text==='string'?text.replace(/!(?=[a-z])/g,prefixLabel):text,mentions},{quoted:m});
  const initialCommand=parseCommand(txt,prefixes);
  if(!chat.endsWith('@g.us')){if(initialCommand?.body==='ping')await send('🏓 Online!');else if(initialCommand?.body==='menu')await send('Adicione-me ao grupo da guilda e digite '+prefixLabel+'menu.');return;}
  const g=grupo(chat),isCmd=!!initialCommand;if(!isCmd&&!(g.antilink&&LINK.test(txt))&&!/^\d+$/.test(txt))return;
  const meta=await sock.groupMetadata(chat),author=m.key.fromMe?sock.user.id:m.key.participant;
  const p=find(meta,author,m.key.participantAlt),me=find(meta,sock.user.id,sock.user.lid),authorId=p?.id||author;
  const isAdm=m.key.fromMe||!!p?.admin,botAdm=!!me?.admin;
  const menuKey=chat+':'+num(authorId);
  const menu=async(type)=>{pendingMenus.set(menuKey,{type,expiresAt:now()+menuTtlMs});const ui=menuInterativo(type,prefixes);return enviarBotoes(sock,chat,{...ui,quoted:m,fallbackText:menuTexto(type,prefixes)});};
  async function warn(id){const k=num(id);g.avisos[k]=(g.avisos[k]||0)+1;const n=g.avisos[k];if(n>=MAX&&botAdm){await sock.groupParticipantsUpdate(chat,[id],'remove');delete g.avisos[k];salvar();return send('🚫 '+tag(id)+' removido após 3 advertências.',[id]);}salvar();return send('⚠️ '+tag(id)+' advertência '+n+'/'+MAX,[id]);}
  if(g.antilink&&!isAdm&&LINK.test(txt)){if(!botAdm)return;await sock.sendMessage(chat,{delete:m.key});return warn(authorId);}
  let parsedCommand=initialCommand,fromMenu=false;
  if(/^\d+$/.test(txt)){
   const pending=pendingMenus.get(menuKey);
   if(!pending)return send('ℹ️ Não há menu ativo para você. Digite !menu para abrir as opções.');
   if(pending.expiresAt<=now()){pendingMenus.delete(menuKey);return send('⌛ Seu menu expirou. Digite !menu para abrir novamente.');}
   const option=menuOpcoes(pending.type)[Number(txt)-1];
   if(!option)return send('❌ Opção inválida. Responda com um dos números exibidos ou digite !menu.');
   if(pending.type==='principal'){const next=({ffmenu:'ff',treinomenu:'treino',x1menu:'x1',rankingmenu:'ranking',grupomenu:'grupo',admmenu:'adm'})[option[0]];return menu(next);}
   pendingMenus.delete(menuKey);parsedCommand={prefix:prefixes[0],body:option[0]};fromMenu=true;
  }
  if(!parsedCommand)return;
  const [raw,...args]=parsedCommand.body.split(/\s+/),cmd=raw.toLowerCase(),rest=parsedCommand.body.slice(raw.length).trim();
  const ctx=m.message?.extendedTextMessage?.contextInfo||m.message?.ephemeralMessage?.message?.extendedTextMessage?.contextInfo;
  const mentions=ctx?.mentionedJid||[],target=find(meta,mentions[0])?.id;
  const commandName=cmd==='pontos'&&args.length>=2?'pontosadm':cmd;
  const key=chat+':'+num(authorId),timestamp=now(),prev=last.get(key)||0;
  if(!fromMenu&&cooldownMs&&timestamp-prev<cooldownMs&&commandName!=='ping')return send('⏳ Aguarde um instante antes de outro comando.');
  last.set(key,timestamp);
  if(ADM.includes(commandName)&&!isAdm)return send('❌ Só ADM pode usar esse comando.');
  if(BOTADM.includes(commandName)&&!botAdm)return send('❌ Preciso ser ADM do grupo.');
  if(['ban','promover','rebaixar','adv','tiraradv','x1','pontosadm'].includes(commandName)&&!target)return send('Marque a pessoa ou responda à mensagem dela.');
  if(['ban','rebaixar','adv'].includes(commandName)&&(!find(meta,mentions[0])||find(meta,mentions[0])===me||find(meta,mentions[0]).admin==='superadmin'))return send('❌ Ação não permitida contra o bot ou dono do grupo.');
  switch(commandName){
   case 'menu':return menu('principal');
   case 'ffmenu':case 'treinomenu':case 'x1menu':case 'rankingmenu':case 'grupomenu':case 'admmenu':case 'admmenu2':return menu(({ffmenu:'ff',treinomenu:'treino',x1menu:'x1',rankingmenu:'ranking',grupomenu:'grupo',admmenu:'adm',admmenu2:'adm2'})[commandName]);
   case 'ping':return send('🏓 Dragões Negros online!');
   case 'reg':{const [uid,...nick]=args;if(!/^\d{5,15}$/.test(uid||'')||!nick.length)return send('Use !reg UID NICK');g.jogadores[num(authorId)]={jid:authorId,id:uid,nick:nick.join(' ').slice(0,30)};salvar();return send('✅ Cadastro salvo!');}
   case 'perfil':{const who=target||authorId,j=g.jogadores[num(who)];if(!j)return send('Sem cadastro. Use !reg UID NICK');await send('🔎 Consultando perfil Free Fire de '+j.nick+'...');const r=await consultar(j.id,num(authorId));if(!r.ok)return send('⚠️ '+r.error);return send(formatarPerfilFF(r.data)+'\n\n⭐ Pontos da guilda: '+(g.pontos[num(who)]?.total||0)+'\n⚠️ Advertências: '+(g.avisos[num(who)]||0)+'/'+MAX);}
   case 'consultar':{const uid=args[0]||g.jogadores[num(authorId)]?.id;if(!uid)return send('Use !consultar UID ou cadastre-se com !reg.');await send('🔎 Consultando UID '+uid+'... (a primeira consulta pode demorar por inicialização do servidor)');const r=await consultar(uid,num(authorId));return send(r.ok?formatarPerfilFF(r.data):'⚠️ '+r.error);}
   case 'membros':{const a=Object.values(g.jogadores);return send(a.length?'👥 *MEMBROS*\n'+a.map((x,i)=>(i+1)+'. '+x.nick+' — '+x.id).join('\n'):'Ninguém cadastrado.');}
   case 'sala':return send(g.sala?'🔑 *SALA*\nID: '+g.sala.id+'\nSenha: '+g.sala.senha:'Nenhuma sala aberta.');
   case 'setsala':if(args.length<2)return send('Use !setsala ID SENHA');g.sala={id:args[0],senha:args[1]};salvar();return send('🔥 Sala aberta. ID '+args[0]+' / Senha '+args[1]);
   case 'fimsala':g.sala=null;salvar();return send('Sala encerrada.');
   case 'x1':g.desafios??=[];g.desafios.push({de:authorId,para:target,status:'pendente',at:Date.now()});salvar();return send('⚔️ '+tag(authorId)+' desafiou '+tag(target)+' para X1!',[authorId,target]);
   case 'fila':g.filaX1??=[];if(g.filaX1.includes(num(authorId)))g.filaX1=g.filaX1.filter(x=>x!==num(authorId));else g.filaX1.push(num(authorId));salvar();return send('⚔️ *FILA X1*\n'+(g.filaX1.map((x,i)=>(i+1)+'. @'+x).join('\n')||'Vazia.'),g.filaX1.map(x=>g.jogadores[x]?.jid).filter(Boolean));
   case 'rankingx1':{const a=Object.values(g.x1Stats||{}).sort((x,y)=>y.v-a.v);return send(a.length?'⚔️ *RANKING X1*\n'+a.map((x,i)=>(i+1)+'. '+tag(x.jid)+' — '+x.v+'V/'+x.d+'D').join('\n'):'Ranking vazio.');}
   case 'pontosadm':{const n=Number(args.at(-1));if(!Number.isInteger(n))return send('Use !pontos @pessoa 10');const r=g.pontos[num(target)]??={jid:target,total:0};r.total+=n;salvar();return send('⭐ '+tag(target)+' agora tem '+r.total+' pontos.',[target]);}
   case 'pontos':return send('⭐ Você tem '+(g.pontos[num(authorId)]?.total||0)+' pontos.');
   case 'ranking':{const a=Object.values(g.pontos).sort((x,y)=>y.total-x.total).slice(0,10);return send(a.length?'🏆 *RANKING*\n'+a.map((x,i)=>(i+1)+'. '+tag(x.jid)+' — '+x.total).join('\n'):'Ranking vazio.');}
   case 'honras':{const h=Object.entries(g.honras||{});return send(h.length?'🏅 *HONRAS*\n'+h.map(([k,v])=>k+': '+v).join('\n'):'Nenhuma honra.');}
   case 'sethonra':{const [n,...v]=args;if(!n||!v.length)return send('Use !sethonra nome descrição');g.honras[n]=v.join(' ');salvar();return send('🏅 Honra salva.');}
   case 'metas':return send(g.metas?.length?'🎯 *METAS*\n'+g.metas.join('\n'):'Nenhuma meta.');
   case 'setmeta':if(!rest)return send('Use !setmeta texto');g.metas??=[];g.metas.push(rest);salvar();return send('🎯 Meta adicionada.');
   case 'settreino':if(!rest)return send('Use !settreino texto');g.treino=rest;g.presenca=[];salvar();return send('📅 Treino: '+rest,meta.participants.map(x=>x.id));
   case 'treino':return send(g.treino||'Nenhum treino marcado.');
   case 'vou':if(!g.presenca.includes(authorId))g.presenca.push(authorId);salvar();return send('✅ Presença confirmada ('+g.presenca.length+').');
   case 'naovou':g.presenca=g.presenca.filter(x=>x!==authorId);salvar();return send('Presença removida.');
   case 'lista':return send(g.presenca.map(tag).join('\n')||'Ninguém confirmou.',g.presenca);
   case 'squad':if(g.presenca.length<2)return send('Precisa de pelo menos 2 confirmados.');{const a=shuffle(g.presenca);return send('🎲 *SQUADS*\n'+a.map((x,i)=>'Squad '+(Math.floor(i/4)+1)+': '+tag(x)).join('\n'),a);}
   case 'regras':return send('📜 *REGRAS*\n'+g.regras);
   case 'recrutar':return send(g.recrutamento);
   case 'fig':return send(g.fig);
   case 'marcar':return send('📢 '+(rest||'Atenção, guilda!'),meta.participants.map(x=>x.id));
   case 'sorteio':{const a=meta.participants.filter(x=>x.id!==me?.id);if(!a.length)return send('Sem participantes.');const winner=a[Math.floor(Math.random()*a.length)].id;return send('🎁 '+(rest||'Sorteio')+'\nGanhador: '+tag(winner),[winner]);}
   case 'adv':return warn(target);
   case 'tiraradv':delete g.avisos[num(target)];salvar();return send('Advertências zeradas.');
   case 'ban':await sock.groupParticipantsUpdate(chat,[target],'remove');return send('🚫 Removido.');
   case 'promover':await sock.groupParticipantsUpdate(chat,[target],'promote');return send('🛡️ Promovido.');
   case 'rebaixar':await sock.groupParticipantsUpdate(chat,[target],'demote');return send('Rebaixado.');
   case 'abrir':await sock.groupSettingUpdate(chat,'not_announcement');return send('🔓 Grupo aberto.');
   case 'fechar':await sock.groupSettingUpdate(chat,'announcement');return send('🔒 Grupo fechado.');
   case 'link':return send('https://chat.whatsapp.com/'+await sock.groupInviteCode(chat));
   case 'antilink':case 'bemvindo':if(!['on','off'].includes(args[0]))return send('Use !'+cmd+' on/off');g[cmd]=args[0]==='on';salvar();return send(cmd+': '+args[0]);
   case 'setregras':case 'setrecrutar':if(!rest)return send('Informe o texto.');g[cmd==='setregras'?'regras':'recrutamento']=rest;salvar();return send('Texto atualizado.');
   case 'resultado':if(!mentions[1])return send('Use !resultado @vencedor @perdedor');{const loser=find(meta,mentions[1])?.id;if(!loser)return send('Perdedor não encontrado.');g.x1Stats??={};for(const [id,win] of [[target,true],[loser,false]]){const s=g.x1Stats[num(id)]??={jid:id,v:0,d:0};s[win?'v':'d']++;}salvar();return send('🏁 Resultado X1 registrado.');}
  }
 };
}
export const tratar=criarTratador();
export async function entrada(sock,{id,participants,action}){const g=grupo(id);if(action!=='add'||!g.bemvindo)return;for(const p of participants){const jid=typeof p==='string'?p:p.id;await sock.sendMessage(id,{text:'🐉 Bem-vindo à Dragões Negros, @'+num(jid)+'! Leia !regras, cadastre-se com !reg UID NICK e veja !menu.',mentions:[jid]});}}
