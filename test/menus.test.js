import test from 'node:test';import assert from 'node:assert/strict';import {menuInterativo,menuTexto,extrairSelecao,secoesMenu} from '../menus.js';
test('menu principal tem seis áreas',()=>{assert.equal(menuInterativo().sections[0].rows.length,6);assert.equal(secoesMenu.length,7);assert.match(menuTexto(),/DRAGÕES NEGROS/);});
test('submenu Free Fire lista consulta',()=>{assert.ok(menuInterativo('ff').sections[0].rows.some(x=>x.rowId==='!consultar'));});
test('seleção de lista vira comando',()=>{assert.equal(extrairSelecao({message:{listResponseMessage:{singleSelectReply:{selectedRowId:'!reg'}}}}),'!reg');});
