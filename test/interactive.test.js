import test from 'node:test';
import assert from 'node:assert/strict';
import {criarBotoes,extrairSelecao,enviarBotoes,citavel} from '../interactive.js';

test('monta quick replies e listas com limites e ids completos',()=>{
 const input=[{text:'Abrir lista',sections:[{title:'Categorias',rows:Array.from({length:12},(_,i)=>({title:'Opção '+i,description:'Descrição '+i,id:'!cmd'+i}))}]},{text:'Voltar',id:'menu'},{text:'Mais',id:'#mais'},{text:'Excedente',id:'!x'}];
 const out=criarBotoes(input);
 assert.equal(out.length,3);assert.equal(out[0].sections[0].rows.length,10);
 assert.equal(out[0].sections[0].rows[0].id,'!cmd0');assert.equal(out[1].id,'!menu');assert.equal(out[2].id,'#mais');
 assert.ok(out[0].sections[0].rows.every(r=>r.title.length<=24&&r.description.length<=72));
});
test('extrai ids nos quatro formatos de resposta do WhatsApp',()=>{
 const samples=[
  {interactiveResponseMessage:{nativeFlowResponseMessage:{paramsJson:JSON.stringify({id:'!treino'})}}},
  {buttonsResponseMessage:{selectedButtonId:'#treino'}},
  {templateButtonReplyMessage:{selectedId:'!treino'}},
  {listResponseMessage:{singleSelectReply:{selectedRowId:'#treino'}}}
 ];
 assert.deepEqual(samples.map(message=>extrairSelecao({message})),['!treino','#treino','!treino','#treino']);
});
test('não cita respostas interativas e envia payload de botões',async()=>{
 assert.equal(citavel({message:{buttonsResponseMessage:{selectedButtonId:'!ping'}}}),false);
 const calls=[];const sock={sendMessage:async(...args)=>{calls.push(args);return {ok:true};}};
 await enviarBotoes(sock,'g@g.us',{text:'Menu',buttons:[{text:'Lista',sections:[{title:'Ações',rows:[{title:'Treino',description:'Abrir',id:'!treino'}]}]},{text:'Voltar',id:'!menu'}],quoted:{message:{conversation:'oi'}}});
 assert.equal(calls.length,1);assert.equal(calls[0][1].buttons.length,2);assert.ok(calls[0][2].quoted);
});
test('se botões falharem, tenta quick replies e depois texto numerado',async()=>{
 const calls=[];const sock={sendMessage:async(jid,payload)=>{calls.push(payload);if(payload.buttons)throw new Error('native flow indisponível');return {ok:true};}};
 const buttons=[{text:'Lista',sections:[{title:'Ações',rows:[{title:'Treino',description:'Abrir treino',id:'!treino'}]}]},{text:'Voltar',id:'!menu'}];
 await enviarBotoes(sock,'g@g.us',{text:'Menu',fallbackText:'Menu numerado\n1. Treino',buttons});
 assert.equal(calls.length,3);assert.equal(calls[1].buttons.length,1);assert.equal(calls[2].buttons,undefined);assert.equal(calls[2].text,['Menu numerado','1. Treino'].join(String.fromCharCode(10)));
});
