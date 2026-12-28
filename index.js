import readline from 'node:readline/promises';
import makeWASocket,{useMultiFileAuthState,DisconnectReason,fetchLatestBaileysVersion,makeCacheableSignalKeyStore} from '@itsliaaa/baileys';
import pino from 'pino';
import {tratar,entrada} from './comandos.js';
const authDir=new URL('./sessao',import.meta.url).pathname;
let numero=(process.env.NUMERO||'').replace(/\D/g,''), reconnecting=false;
async function askNumber(){const rl=readline.createInterface({input:process.stdin,output:process.stdout});const n=await rl.question('Número do bot (55 + DDD + número): ');rl.close();return n.replace(/\D/g,'');}
async function start(){
 const {state,saveCreds}=await useMultiFileAuthState(authDir);if(!state.creds.registered&&!numero)numero=await askNumber();
 const {version}=await fetchLatestBaileysVersion();
 const sock=makeWASocket({version,auth:{creds:state.creds,keys:makeCacheableSignalKeyStore(state.keys,pino({level:'silent'}))},logger:pino({level:'silent'}),browser:['Ubuntu','Chrome','20.0.04'],markOnlineOnConnect:false,syncFullHistory:false});
 sock.ev.on('creds.update',saveCreds);
 if(!state.creds.registered){await new Promise(resolve=>setTimeout(resolve,3000));try{const code=await sock.requestPairingCode(numero);console.log('CÓDIGO: '+(code?.match(/.{1,4}/g)?.join('-')||code));}catch(e){console.error('Falha no pareamento:',e.message);}}
 sock.ev.on('connection.update',async({connection,lastDisconnect})=>{
  if(connection==='open'){reconnecting=false;console.log('🐉 Dragões Negros conectado!');}
  if(connection==='close'){const status=lastDisconnect?.error?.output?.statusCode;if(status===DisconnectReason.loggedOut){console.error('Sessão encerrada. Apague sessao/ e pareie novamente.');process.exit(1);}if(!reconnecting){reconnecting=true;setTimeout(()=>start().catch(e=>{reconnecting=false;console.error(e)}),3000);}}
 });
 sock.ev.on('messages.upsert',async({messages,type})=>{if(type!=='notify')return;for(const m of messages){try{await tratar(sock,m)}catch(e){console.error('Erro no comando:',e.message)}}});
 sock.ev.on('group-participants.update',async ev=>{try{await entrada(sock,ev)}catch(e){console.error('Boas-vindas:',e.message)}});
}
start().catch(e=>{console.error(e);process.exit(1)});
