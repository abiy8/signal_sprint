import {env} from 'cloudflare:workers';
import {act,view,type State} from '../../../lib/game';
const json=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(req:Request){try{
const b=await req.json();const id=String(b.id||'');if(!/^[a-f0-9-]{36}$/.test(id))return json({error:'Please reload to initialize your player.'},400);
const db=(env as any).DB;const code=String(b.code||'').toUpperCase();
if(b.action==='create'){const name=String(b.name||'').trim().slice(0,24);if(!name)throw Error('Enter a display name.');const c=crypto.randomUUID().slice(0,6).toUpperCase();const s:State={host:id,phase:'lobby',round:0,players:[{id,name,score:0}],answers:{}};await db.prepare('INSERT INTO rooms(code,state,revision,created) VALUES(?,?,0,?)').bind(c,JSON.stringify(s),Date.now()).run();return json({code:c,...view(s,id)});}
if(!/^[A-F0-9]{6}$/.test(code))throw Error('Enter a valid six-character room code.');
for(let attempt=0;attempt<8;attempt++){const row=await db.prepare('SELECT state,revision,created FROM rooms WHERE code=?').bind(code).first();if(!row||Date.now()-row.created>86400000)throw Error('Room not found or expired. Create a new room.');let s:State=JSON.parse(row.state);
if(b.action==='get'){if(!s.players.some(p=>p.id===id))throw Error('Join this room first.');return json({code,...view(s,id)});}
if(b.action==='join'){if(!s.players.some(p=>p.id===id)){if(s.phase!=='lobby')throw Error('This game has started. Create another room.');if(s.players.length>=8)throw Error('This room is full.');const name=String(b.name||'').trim().slice(0,24);if(!name)throw Error('Enter a display name.');s.players.push({id,name,score:0});}}
else s=act(s,id,b.action,b.choice);
const result=await db.prepare('UPDATE rooms SET state=?,revision=revision+1 WHERE code=? AND revision=?').bind(JSON.stringify(s),code,row.revision).run();if(result.meta.changes)return json({code,...view(s,id)});
}throw Error('Room is busy. Try again.');
}catch(e){return json({error:e instanceof Error?e.message:'Unable to update the game.'},400);}}
