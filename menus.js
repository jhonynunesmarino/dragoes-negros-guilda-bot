const menus={
 principal:[['ffmenu','🎮 Free Fire','Cadastro, perfil, membros, sala e consulta'],['treinomenu','📅 Treino','Agenda, presença e squads'],['x1menu','⚔️ X1 / Desafios','Desafios, fila e ranking'],['rankingmenu','🏆 Ranking / Pontos','Pontos, honras e metas'],['grupomenu','👥 Grupo','Regras, recrutamento e utilidades'],['admmenu','🛡️ ADM','Gestão e moderação']],
 ff:[['reg','!reg UID NICK','Cadastrar jogador'],['perfil','!perfil','Ver cadastro'],['membros','!membros','Membros'],['sala','!sala','Sala atual'],['consultar','!consultar UID','Consulta Free Fire']],
 treino:[['treino','!treino','Ver treino'],['vou','!vou','Confirmar presença'],['naovou','!naovou','Retirar presença'],['lista','!lista','Confirmados'],['squad','!squad','Sortear squads']],
 x1:[['x1','!x1 @pessoa','Desafiar'],['fila','!fila','Entrar/sair da fila'],['rankingx1','!rankingx1','Ranking de X1']],
 ranking:[['ranking','!ranking','Ranking de pontos'],['pontos','!pontos','Meus pontos'],['honras','!honras','Honras'],['metas','!metas','Metas da guilda']],
 grupo:[['regras','!regras','Regras'],['recrutar','!recrutar','Recrutamento'],['ping','!ping','Status'],['fig','!fig','Lema Dragões Negros']],
 adm:[['settreino','!settreino texto','Definir treino'],['setsala','!setsala ID SENHA','Abrir sala'],['fimsala','!fimsala','Fechar sala'],['pontosadm','!pontos @pessoa 10','Ajustar pontos'],['marcar','!marcar texto','Aviso geral'],['sorteio','!sorteio prêmio','Sortear'],['adv','!adv @pessoa','Advertir'],['tiraradv','!tiraradv @pessoa','Zerar avisos'],['ban','!ban @pessoa','Remover'],['promover','!promover @pessoa','Promover ADM']],
 adm2:[['rebaixar','!rebaixar @pessoa','Rebaixar ADM'],['abrir','!abrir','Abrir grupo'],['fechar','!fechar','Fechar grupo'],['link','!link','Link do grupo'],['antilink','!antilink on/off','Anti-link'],['bemvindo','!bemvindo on/off','Boas-vindas'],['setregras','!setregras texto','Editar regras'],['setrecrutar','!setrecrutar texto','Editar recrutamento'],['sethonra','!sethonra nome descrição','Registrar honra'],['setmeta','!setmeta texto','Adicionar meta']]
};
const titulos={principal:'CENTRAL DA GUILDA',ff:'FREE FIRE',treino:'TREINO',x1:'X1 / DESAFIOS',ranking:'RANKING / PONTOS',grupo:'GRUPO',adm:'ADMINISTRAÇÃO',adm2:'ADMINISTRAÇÃO — PARTE 2'};
const rotas={ffmenu:'ff',treinomenu:'treino',x1menu:'x1',rankingmenu:'ranking',grupomenu:'grupo',admmenu:'adm',admmenu2:'adm2'};
export function menuOpcoes(type='principal'){return menus[type]||menus.principal;}
export function menuTexto(type='principal',prefixes=['!','#']){
 const rows=menuOpcoes(type),label=prefixes.join('/');
 return '🐉 *DRAGÕES NEGROS — '+(titulos[type]||titulos.principal)+'*\n━━━━━━━━━━━━━━━━━━\n'+rows.map((x,i)=>(i+1)+'. *'+x[1].replace(/!(?=[a-z])/g,label)+'* — '+x[2].replace(/!(?=[a-z])/g,label)).join('\n')+'\n━━━━━━━━━━━━━━━━━━\nResponda somente com o *número* da opção.\nDigite '+label+'menu para voltar à central.';
}
export function menuInterativo(type='principal',prefixes=['!','#']){
 const prefix=prefixes[0]||'!';
 const rows=menuOpcoes(type).map(([id,label,description])=>({header:'',title:label,description,id:prefix+id}));
 const buttons=[{text:'📋 Abrir menus',sections:[{title:titulos[type]||titulos.principal,rows}]}];
 if(type==='principal'){buttons.push({text:'🎮 Free Fire',id:prefix+'ffmenu'},{text:'🏆 Ranking',id:prefix+'rankingmenu'});}
 else buttons.push({text:'⬅️ Voltar',id:prefix+'menu'});
 if(type==='adm')buttons.push({text:'Mais ADM',id:prefix+'admmenu2'});
 if(type==='adm2')buttons.push({text:'ADM anterior',id:prefix+'admmenu'});
 return {text:menuTexto(type,prefixes),footer:'Dragões Negros • Guilda Free Fire',buttons};
}
export function tipoPorComando(command){return rotas[command]||null;}
export {extrairSelecao} from './interactive.js';
export const secoesMenu=Object.keys(menus);
