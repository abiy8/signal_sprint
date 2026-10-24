export const questions=[
{q:'Which number comes next? 2, 6, 12, 20, …',a:['28','30','32','40'],correct:1,why:'The differences are 4, 6, 8, then 10.'},
{q:'All glips are blips. No blips are flops. Can a glip be a flop?',a:['Always','Sometimes','Never','Unknown'],correct:2,why:'Glips belong to blips, and blips exclude flops.'},
{q:'A clock loses 5 minutes every hour. After 6 hours, how far behind is it?',a:['5 minutes','25 minutes','30 minutes','60 minutes'],correct:2,why:'6 × 5 = 30 minutes.'},
{q:'You pass the runner in second place. What place are you in?',a:['First','Second','Third','Last'],correct:1,why:'You take the position of the runner you passed.'},
{q:'Which is the odd one out?',a:['8','27','64','100'],correct:3,why:'8, 27 and 64 are perfect cubes. 100 is not.'},
{q:'Two coins total 30 cents. One is not a nickel. Which pair is possible?',a:['Two dimes','Quarter and nickel','Three dimes','Two quarters'],correct:1,why:'The quarter is not a nickel; the other coin can be.'}];
export type State={host:string,phase:'lobby'|'play'|'reveal'|'done',round:number,players:{id:string,name:string,score:number}[],answers:Record<string,number>};
export function act(s:State,id:string,action:string,choice?:number){
if(action==='start'){if(id!==s.host||s.phase!=='lobby'||s.players.length<2)throw Error('The host can start once two players have joined.');s.phase='play';}
else if(action==='answer'){if(s.phase!=='play'||!s.players.some(p=>p.id===id)||id in s.answers||!Number.isInteger(choice)||choice!<0||choice!>3)throw Error('This answer cannot be accepted.');s.answers[id]=choice!;if(s.players.every(p=>p.id in s.answers)){s.players.forEach(p=>{if(s.answers[p.id]===questions[s.round].correct)p.score+=100});s.phase='reveal';}}
else if(action==='next'){if(id!==s.host||s.phase!=='reveal')throw Error('Only the host can advance after everyone answers.');if(s.round===questions.length-1)s.phase='done';else{s.round++;s.answers={};s.phase='play';}}
else throw Error('Unknown action.');return s;
}
export function view(s:State,id:string){return {...s,host:undefined,isHost:id===s.host,players:s.players.map(p=>({name:p.name,score:p.score,isYou:p.id===id,answered:p.id in s.answers})),answers:undefined,myAnswer:s.answers[id],question:s.phase==='play'?{q:questions[s.round].q,a:questions[s.round].a}:s.phase==='reveal'?questions[s.round]:null,total:questions.length};}
