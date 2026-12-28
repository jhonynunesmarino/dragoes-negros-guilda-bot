import test from 'node:test';
import assert from 'node:assert/strict';
import {criarTratador} from '../comandos.js';
import {resetar,grupo} from '../db.js';
function setup(admin=true,options={}) {
 resetar();const sent=[];
 const sock={user:{id:'999@s.whatsapp.net'},sendMessage:async(...a)=>{sent.push(a);return{};},groupMetadata:async()=>({participants:[{id:'111@s.whatsapp.net',admin:admin?'admin':null},{id:'222@s.whatsapp.net',admin:null},{id:'999@s.whatsapp.net',admin:'admin'}]}),groupParticipantsUpdate:async()=>{},groupSettingUpdate:async()=>{},groupInviteCode:async()=>'abc'};
 return{sock,sent,run:criarTratador({cooldownMs:0,consultar:async uid=>({ok:true,data:{basicInfo:{accountId:uid,nickname:'Teste'}}}),...options})};
}
const msg=(t,user='111@s.whatsapp.net')=>({key:{remoteJid:'g@g.us',participant:user},message:{conversation:t}});
test('!menu envia texto numerado com as seis categorias',async()=>{const x=setup();await x.run(x.sock,msg('!menu'));const out=x.sent[0][1].text;for(const item of ['1. *🎮 Free Fire*','2. *📅 Treino*','3. *⚔️ X1 / Desafios*','4. *🏆 Ranking / Pontos*','5. *👥 Grupo*','6. *🛡️ ADM*'])assert.ok(out.includes(item),item);assert.match(out,/Responda somente com o \*número\*/);});
test('as opções 1 a 6 abrem o submenu correto',async()=>{const expected=['FREE FIRE','TREINO','X1 / DESAFIOS','RANKING / PONTOS','GRUPO','ADMINISTRAÇÃO'];for(let i=1;i<=6;i++){const x=setup();await x.run(x.sock,msg('!menu'));await x.run(x.sock,msg(String(i)));assert.match(x.sent.at(-1)[1].text,new RegExp(expected[i-1]));assert.match(x.sent.at(-1)[1].text,/1\. /);}});
test('número inválido em submenu orienta sem perder seleção',async()=>{const x=setup();await x.run(x.sock,msg('!menu'));await x.run(x.sock,msg('1'));await x.run(x.sock,msg('99'));assert.match(x.sent.at(-1)[1].text,/Opção inválida/);await x.run(x.sock,msg('1'));assert.match(x.sent.at(-1)[1].text,/Use !\/#reg UID NICK/);});
test('número sem menu ativo pede !menu',async()=>{const x=setup();await x.run(x.sock,msg('2'));assert.ok(x.sent.at(-1)[1].text.includes('Digite !/#menu'));});
test('menu expirado pede para abrir novamente',async()=>{let time=1000;const x=setup(true,{menuTtlMs:50,now:()=>time});await x.run(x.sock,msg('!menu'));time=1051;await x.run(x.sock,msg('1'));assert.match(x.sent.at(-1)[1].text,/expirou/);});
test('seleção de submenu executa comando escolhido',async()=>{const x=setup();await x.run(x.sock,msg('!menu'));await x.run(x.sock,msg('2'));await x.run(x.sock,msg('1'));assert.match(x.sent.at(-1)[1].text,/Nenhum treino marcado/);});
test('menu é isolado por usuário no mesmo grupo',async()=>{const x=setup();await x.run(x.sock,msg('!menu','111@s.whatsapp.net'));await x.run(x.sock,msg('1','222@s.whatsapp.net'));assert.match(x.sent.at(-1)[1].text,/Não há menu ativo/);});
test('reg e perfil consultam UID cadastrado na API',async()=>{let lookedUp='';const x=setup();x.run=criarTratador({cooldownMs:0,consultar:async uid=>{lookedUp=uid;return{ok:true,data:{basicInfo:{accountId:uid,nickname:'Teste'}}}}});await x.run(x.sock,msg('!reg 123456 Dragao'));await x.run(x.sock,msg('!perfil'));assert.equal(lookedUp,'123456');assert.match(x.sent.at(-1)[1].text,/123456/);assert.match(x.sent.at(-1)[1].text,/Pontos da guilda/);});
test('consulta usa resposta mockada',async()=>{const x=setup();await x.run(x.sock,msg('!consultar 123456'));assert.match(x.sent.at(-1)[1].text,/Teste/);});
test('membro comum não altera treino',async()=>{const x=setup(false);await x.run(x.sock,msg('!settreino hoje'));assert.match(x.sent.at(-1)[1].text,/Só ADM/);});
test('presença e fila X1',async()=>{const x=setup();await x.run(x.sock,msg('!vou'));assert.equal(grupo('g@g.us').presenca.length,1);await x.run(x.sock,msg('!fila'));assert.equal(grupo('g@g.us').filaX1.length,1);});

test('o mesmo comando direto funciona com ! e #',async()=>{for(const prefix of ['!','#']){const x=setup();await x.run(x.sock,msg(prefix+'treino'));assert.match(x.sent.at(-1)[1].text,/Nenhum treino marcado/);}});
test('menu funciona com # e seus submenus exibem os dois prefixos',async()=>{const x=setup();await x.run(x.sock,msg('#menu'));assert.ok(x.sent[0][1].text.includes('!/#menu'));await x.run(x.sock,msg('1'));assert.ok(x.sent.at(-1)[1].text.includes('!/#reg UID NICK'));});
test('texto sem prefixo não dispara comando; seleção numérica continua aceita',async()=>{const x=setup();await x.run(x.sock,msg('treino'));assert.equal(x.sent.length,0);await x.run(x.sock,msg('!menu'));await x.run(x.sock,msg('2'));await x.run(x.sock,msg('treino'));assert.equal(x.sent.length,2);await x.run(x.sock,msg('1'));assert.match(x.sent.at(-1)[1].text,/Nenhum treino marcado/);});
test('BOT_PREFIXES customizado restringe comandos aos prefixos configurados',async()=>{const x=setup(true,{prefixes:['#']});await x.run(x.sock,msg('!treino'));assert.equal(x.sent.length,0);await x.run(x.sock,msg('#treino'));assert.match(x.sent.at(-1)[1].text,/Nenhum treino marcado/);});

const clickMessages=[
 ['native flow',{interactiveResponseMessage:{nativeFlowResponseMessage:{paramsJson:JSON.stringify({id:'!treino'})}}}],
 ['buttons response',{buttonsResponseMessage:{selectedButtonId:'#treino'}}],
 ['template reply',{templateButtonReplyMessage:{selectedId:'!treino'}}],
 ['list reply',{listResponseMessage:{singleSelectReply:{selectedRowId:'#treino'}}}]
];
for(const [name,message] of clickMessages)test('clique '+name+' executa o comando selecionado',async()=>{
 const x=setup();await x.run(x.sock,{key:{remoteJid:'g@g.us',participant:'111@s.whatsapp.net'},message});
 assert.match(x.sent.at(-1)[1].text,/Nenhum treino marcado/);
});
