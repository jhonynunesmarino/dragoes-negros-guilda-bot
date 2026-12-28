import test from 'node:test';
import assert from 'node:assert/strict';
import {menuOpcoes,menuTexto,extrairSelecao,secoesMenu} from '../menus.js';
test('menu principal tem seis áreas numeradas',()=>{assert.equal(menuOpcoes().length,6);assert.match(menuTexto(),/1\. \*🎮 Free Fire\*/);assert.match(menuTexto(),/6\. \*🛡️ ADM\*/);assert.equal(secoesMenu.length,7);});
test('submenu Free Fire oferece consulta como opção numerada',()=>{assert.ok(menuOpcoes('ff').some(x=>x[0]==='consultar'));assert.ok(menuTexto('ff').includes('!/#consultar UID'));});
test('resposta de lista antiga continua extraível sem ser requisito do menu',()=>{assert.equal(extrairSelecao({message:{listResponseMessage:{singleSelectReply:{selectedRowId:'!reg'}}}}),'!reg');});

test('menu exibe os dois prefixos configurados por padrão',()=>{assert.ok(menuTexto().includes('!/#menu'));assert.ok(menuTexto('ff').includes('!/#consultar UID'));});
