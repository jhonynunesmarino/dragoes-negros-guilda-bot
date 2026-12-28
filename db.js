import fs from 'node:fs';
import path from 'node:path';
const file = process.env.DB_FILE || new URL('./dados.json', import.meta.url);
let data = {};
try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') throw new Error('dados.json corrompido: '+e.message); }
export function grupo(id) { return data[id] ??= {regras:'1. Respeito entre todos\n2. Sem links sem autorização\n3. Use a TAG da guilda\n4. Participe dos treinos',recrutamento:'🔥 Guilda recrutando! Chame um ADM.',bemvindo:true,antilink:false,jogadores:{},pontos:{},avisos:{},presenca:[],treino:'',sala:null,filaX1:[],x1Stats:{},honras:{},metas:[],fig:'🐉 Dragões Negros: honra, respeito e união!'}; }
export function salvar(){const p=typeof file==='string'?file:file.pathname,tmp=p+'.tmp';fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(tmp,JSON.stringify(data,null,2));fs.renameSync(tmp,p);}
export function resetar(){data={};}
