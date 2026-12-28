import test from 'node:test';
import assert from 'node:assert/strict';
import {menuOpcoes,menuTexto,menuInterativo,extrairSelecao,secoesMenu} from '../menus.js';
test('menu principal tem seis áreas numeradas',()=>{assert.equal(menuOpcoes().length,6);assert.match(menuTexto(),/1\. \*🎮 Free Fire\*/);assert.match(menuTexto(),/6\. \*🛡️ ADM\*/);assert.equal(secoesMenu.length,8);});
test('submenu Free Fire oferece consulta como opção numerada',()=>{assert.ok(menuOpcoes('ff').some(x=>x[0]==='consultar'));assert.ok(menuTexto('ff').includes('!/#consultar UID'));});
test('resposta de lista antiga continua extraível sem ser requisito do menu',()=>{assert.equal(extrairSelecao({message:{listResponseMessage:{singleSelectReply:{selectedRowId:'!reg'}}}}),'!reg');});

test('menu exibe os dois prefixos configurados por padrão',()=>{assert.ok(menuTexto().includes('!/#menu'));assert.ok(menuTexto('ff').includes('!/#consultar UID'));});

test('menu principal monta lista nativa com as seis categorias e no máximo três botões',()=>{
 const ui=menuInterativo();assert.equal(ui.buttons.length,3);assert.equal(ui.buttons[0].sections[0].rows.length,6);
 assert.deepEqual(ui.buttons[0].sections[0].rows.map(x=>x.id),['!ffmenu','!treinomenu','!x1menu','!rankingmenu','!grupomenu','!admmenu']);
});
test('submenus têm lista de comandos e botão voltar; ADM é paginado',()=>{
 const ff=menuInterativo('ff');assert.equal(ff.buttons[0].sections[0].rows.length,5);assert.equal(ff.buttons.at(-1).id,'!menu');
 const adm=menuInterativo('adm');const adm2=menuInterativo('adm2');assert.equal(adm.buttons[0].sections[0].rows.length,10);assert.equal(adm2.buttons[0].sections[0].rows.length,10);assert.equal(adm.buttons.at(-1).id,'!admmenu2');assert.equal(adm2.buttons.at(-1).id,'!admmenu');
});
test('ids dos botões respeitam prefixo customizado',()=>{assert.equal(menuInterativo('ff',['#']).buttons[0].sections[0].rows[0].id,'#reg');});
