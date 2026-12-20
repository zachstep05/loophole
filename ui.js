'use strict';
const $=s=>document.querySelector(s), main=$('#main'),bar=$('#bar'),modal=$('#modal');
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const teams={A:'Contractors',B:'Contractees'};
const safeGet=(k,db='sessionStorage')=>{try{return window[db].getItem('lp:'+k)}catch{return null}};
function save(k,v,db='sessionStorage'){try{window[db].setItem('lp:'+k,v)}catch{}}
let state=null,selfId='',token=uid(),code='',single=false,delta=0,busy=false,mode='',noticeTimer,polling=false,controller,progressText='',reconnecting=false;
let nickname=safeGet('name','localStorage')||'',sound=safeGet('sound','localStorage')!=='off',audioCtx,lastSync='',lastSeenChat=0;
const timeString=x=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0');
const player=()=>state?.players.find(x=>x.id===selfId);
const isHost=()=>state?.host===selfId;
const active=()=>single||player()?.team===sideFor(state);
const inviter=()=>new URL(location.pathname+'?room='+code,location.href).href;
const defaultRoom=(new URLSearchParams(location.search).get('room')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
const hexagon=(action,name,title)=>'<button type="button" class="square" data-act="'+action+'" title="'+title+'" aria-label="'+title+'">'+icon(name)+'</button>';
const btn=(label,action,style='',symbol='',extra='')=>'<button type="button" class="btn '+style+'" data-act="'+action+'" '+extra+'>'+(symbol?icon(symbol):'')+label+'</button>';
const field=(id,label,limit,placeholder,value='',rows=3)=>'<label for="'+id+'">'+label+'</label><textarea id="'+id+'" maxlength="'+limit+'" rows="'+rows+'" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea>';
function beep(kind='click'){
 if(!sound)return;
 try{
  audioCtx??=new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended')audioCtx.resume();
  (kind==='win'?[392,523,659,784,1046]:kind==='step'?[440,659,880]:kind==='tick'?[294]:[587,783]).forEach((note,i)=>{
    const o=audioCtx.createOscillator(),g=audioCtx.createGain(),t=audioCtx.currentTime+i*(kind==='click'?.055:.12);
    o.type='triangle';o.frequency.value=note;o.connect(g);g.connect(audioCtx.destination);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.085,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.2);o.start(t);o.stop(t+.22);
  });
 }catch{}
}
function toast(msg){
 const t=modal.open?modal.querySelector('.error'):$('#toast');if(!t)return;
 t.textContent=msg;t.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{t.classList.remove('show');t.textContent=''},4600);
}
function head(){
 const tools=hexagon('sound',sound?'volume':'mute',sound?'Mute sound':'Enable sound');
 bar.innerHTML=(state?'<div class="brand">'+logotype()+'</div>':'')+'<div class="toolrow">'+(state?hexagon('help','book','How to play'):'')+tools+(state?hexagon('leave','exit',isHost()&&!single?'Close room':'Leave room'):'')+'</div>';
}
function home(){
 document.body.className='home';head();
 main.innerHTML='<section class="title-screen"><h1>'+scales()+logotype()+'</h1><p class="tagline">Write the rules. Find the loopholes.</p><div class="main-actions">'+btn('Create room','create','','add')+btn('Join room','join','lilac','people')+'</div><button class="how" data-act="help">'+icon('book')+'How to play</button></section>';
 $('#sparks').innerHTML=Array.from({length:22},(_,i)=>'<i style="--x:'+((i*37)%57+21)+'%;--y:'+((i*23)%58+4)+'%;--wait:-'+i*.29+'s;--s:'+(i%3+1)*3+'px"></i>').join('');
}
function closeModal(){mode='';modal.close();modal.innerHTML='';modal.className=''}
function dialog(title,body,next,wide=''){
 mode=next;modal.className=wide;
 modal.innerHTML='<div class="dialog-inner"><div class="between"><h2 id="dialog-title">'+title+'</h2>'+hexagon('close','x','Close')+'</div>'+body+'<div class="error" role="alert"></div></div>';
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function roomForm(join=false){
 dialog(join?'Join room':'Create room','<form id="enter"><label for="name">Your nickname</label><input id="name" maxlength="20" autocomplete="nickname" placeholder="Enter a nickname" value="'+esc(nickname)+'" required>'+(join?'<label for="code">Room code</label><input id="code" required maxlength="6" autocapitalize="characters" placeholder="ABC123" value="'+esc(defaultRoom)+'">':'')+'<button class="btn full" type="submit">'+(join?'Join room':'Create room')+'</button></form>'+(!join?'<div class="divider">or</div>'+btn('Play on one device','single','quiet full','people'):'') ,'enter');
 $(join&&nickname&&!defaultRoom?'#code':'#name').focus();
}
function help(){
 dialog('How to play','<div class="guide"><div>'+portrait('A')+'<div><h3>Contractors write the rules</h3><p>Turn the brief into a contract. Be precise. Only the words you publish are binding.</p></div></div><div>'+portrait('B')+'<div><h3>Contractees find the gap</h3><p>Before time runs out, describe a new way to obey every word while defeating the goal. Each valid move earns one step.</p></div></div></div><div class="example"><strong>For example</strong><p>“Print our logo on every shirt.” You print it inside the collar. The wording is satisfied, but nobody sees the logo.</p></div><h3>Make the call</h3><p>Contractors accept or explain why the move fails. Contractees can accept that decision or contest it. The AI ruling is final for that move. The clock pauses during review and resumes with the time left after a failed attempt.</p><h3>Five steps to win</h3><p>After each step the contractors revise the contract. The next hunt starts with a fresh timer. Five steps win for the contractees. A timeout or concession wins for the contractors.</p><p class="meta">Play online with one or more players per team, or pass one device between sides. In team play, the first submission counts. The host must keep their tab open.</p>'+btn('Got it','close','full'),'help','wide');
}
function listCases(){
 const filter=$('#search').value.trim().toLowerCase(),subject=$('#subject').value;
 const chosen=briefs.filter(x=>(!subject||x.subject===subject)&&(!filter||(x.title+' '+x.subject+' '+x.brief).toLowerCase().includes(filter)));
 $('#results').innerHTML=chosen.slice(0,75).map(x=>'<button class="choice" data-act="topic" data-id="'+x.id+'"><strong>'+esc(x.title)+'</strong><span class="meta">'+esc(x.subject)+' · Level '+x.level+'</span><span>'+esc(x.brief)+'</span></button>').join('')+(chosen.length>75?'<p class="meta">Showing the first 75 matches. Search to narrow the list.</p>':!chosen.length?'<p>No briefs found. Try another search.</p>':'');
}
function cases(){
 dialog('Choose a brief','<div class="toolbar">'+btn('Surprise me','random','small','dice')+btn('Write your own','custom','small quiet','edit')+'</div><div class="filters"><input aria-label="Search briefs" type="search" placeholder="Search 450 briefs" id="search"><div class="select"><select aria-label="Subject" id="subject"><option value="">All subjects</option>'+[...new Set(briefs.map(c=>c.subject))].map(x=>'<option>'+esc(x)+'</option>').join('')+'</select>'+icon('down')+'</div></div><div id="results"></div>','cases','wide');
 listCases();$('#search').oninput=listCases;$('#subject').onchange=listCases;
}
function custom(){
 const c=state.topic.id?null:state.topic;
 dialog('Write a brief','<label for="ctitle">Topic</label><input id="ctitle" maxlength="56" placeholder="The festival T-shirt" value="'+esc(c?.title)+'">'+field('cgoal','What should the contract achieve?',360,'Give both teams a clear goal to play for.',c?.brief,5)+btn('Use this brief','saveTopic','full'),'custom');
}
function topicCard(editable=false){
 const t=state.topic;
 return '<section class="case"><div class="between"><span class="eyebrow">'+esc(t.subject)+(t.level?' · Level '+t.level:'')+'</span>'+(editable?'<button class="textbtn" data-act="cases">'+icon('edit')+'Change brief</button>':'')+'</div><h3>'+esc(t.title)+'</h3><p>'+esc(t.brief)+'</p></section>';
}
function teamBox(t){
 const members=state.players.filter(p=>p.team===t);
 return '<section class="team t'+t+'"><div class="teamhd">'+portrait(t)+'<div><h3>'+teams[t]+'</h3><p class="meta">'+(t==='A'?'Write the rules':'Find loopholes')+'</p></div></div>'+(!single?'<div class="roster">'+(members.map(p=>'<div class="member">'+(p.id===state.host?icon('crown'):'')+'<span>'+esc(p.name)+(p.id===selfId?' (you)':'')+(p.away?' · away':'')+'</span>'+(isHost()&&p.id!==selfId?'<button class="kick" data-act="kick" aria-label="Remove '+esc(p.name)+'" data-id="'+p.id+'">'+icon('x')+'</button>':'')+'</div>').join('')||'<span class="meta">Waiting for a player…</span>')+'</div>'+(player()?.team===t?'<span class="my-side">'+icon('check')+'Your team</span>':btn('Switch team','switch','quiet small full','', 'data-team="'+t+'"')):'')+'</section>';
}
function lobby(){
 const host=isHost(),ready=single||['A','B'].every(t=>state.players.some(p=>p.team===t&&!p.away));
 return '<section class="panel lobby"><div class="lobbyhd"><div><span class="eyebrow">'+(single?'Pass and play':'Room code')+'</span><h2>'+(single?'One device':'<button class="roomcode" data-act="copyCode">'+code+icon('copy')+'</button>')+'</h2></div>'+(single?'<span class="meta">Take turns on this screen</span>':btn('Copy invite link','invite','small lilac','link'))+'</div>'+(!single?'<div class="net meta" id="status">'+esc(peerStatus().message)+'</div>':'')+'<div class="teams">'+teamBox('A')+teamBox('B')+'</div>'+topicCard(host)+'<div class="foot"><div class="clocksetting">'+icon('time')+'<label for="limit">Time per hunt</label>'+(host?'<div class="select"><select id="limit">'+[30,60,90,120,180,300].map(n=>'<option value="'+n+'" '+(n===state.seconds?'selected':'')+'>'+timeString(n)+'</option>').join('')+'</select>'+icon('down')+'</div>':timeString(state.seconds))+'</div>'+(host?btn('Start game','start','','',ready?'':'disabled'):'<strong class="meta">Waiting for the host to start…</strong>')+'</div>'+(host&&!ready?'<p class="meta center">Invite a friend to fill the other team.</p>':'')+'</section>';
}
function remaining(){return Math.max(0,Math.ceil((state.phase==='hunt'?state.until-Date.now()-delta:state.left)/1000))}
let lastTick=0;
function tick(){
 if(!state||!$('#clock'))return;
 const n=remaining();$('#clock').textContent=timeString(n);$('#clock').classList.toggle('urgent',state.phase==='hunt'&&n<=15);
 if(n!==lastTick&&state.phase==='hunt'&&n<=5&&n>0)beep('tick');lastTick=n;
}
function clock(){return ['draft','over'].includes(state.phase)?'':'<span class="clock">'+icon('time')+'<span id="clock">'+timeString(remaining())+'</span>'+(state.phase!=='hunt'?'<small>Paused</small>':'')+'</span>'}
function quote(label,text,style=''){return '<div class="quote '+style+'"><span class="eyebrow">'+label+'</span><p>'+esc(text)+'</p></div>'}
function roundView(){
 const r=state,p=r.phase,my=active(),role=sideFor(r),step=r.rounds.length;
 let out='<div class="between turn"><div class="side">'+portrait(role)+'<span><strong>'+teams[role]+'</strong><span class="meta">'+(single?'Pass to this team':my?'Your turn':'Their turn')+'</span></span></div>'+clock()+'</div>'+topicCard();
 const wait=t=>'<div class="wait"><i></i>'+t+'</div>';
 if(p==='draft'){
   if(step)out+=quote('Loophole to close',r.rounds.at(-1).move,'accent');
   if(my)out+=field('draft',step?'Revise the contract':'Write the contract',1200,'Write the rules that protect the goal…',r.contract,5)+'<div class="foot"><span class="meta">Publishing starts the clock.</span>'+btn('Publish contract','publish')+'</div>';
   else out+=(step?quote('Previous contract',r.contract):'')+wait(step?'Contractors are closing the gap…':'Contractors are writing the rules…');
   return out;
 }
 out+=quote('Current contract',r.contract);
 if(p==='hunt'){
   if(my)out+=field('move','Find a loophole',400,'How can you follow the wording but defeat the goal?')+'<div class="foot"><button data-act="giveup" class="textbtn">Concede</button>'+btn('Submit loophole','submit')+'</div>';
   else out+=wait('Contractees are looking for a loophole…');
   return out;
 }
 out+=quote('Proposed loophole',r.move,'accent');
 if(p==='review'){
   if(my)out+='<p class="hint">Does it obey the exact wording, defeat the goal and use a new gap?</p>'+field('reason','Reason if rejecting',350,'Quote the rule it breaks or explain why it fails.', '',2)+'<div class="actions">'+btn('Reject','reject','quiet','x')+btn('Accept loophole','accept','','check')+'</div>';
   else out+=wait('Contractors are reviewing the move…');
   return out;
 }
 out+=quote('Rejection',r.objection,'objection');
 if(p==='reject'){
   if(my)out+='<p class="hint">'+(r.aiError?esc(r.aiError):'Accept and retry with your remaining time, or ask the AI for a final ruling.')+'</p><div class="actions">'+btn('Accept rejection','retry','quiet')+btn('Contest with AI','appeal','','gavel')+'</div>';
   else out+=wait('Contractees can accept or contest the rejection…');
 }else if(p==='appeal'){
   out+='<div class="wait"><i></i><span id="progress">'+esc(progressText||'The AI judge is deliberating…')+'</span></div>'+(r.juror===selfId||my&&Date.now()+delta-r.askedAt>30000?btn('Cancel appeal','cancel','small quiet'):'');
 }else if(p==='ruling'){
   out+=quote('AI ruling · '+(r.verdict.valid?'Loophole allowed':'Rejection upheld'),r.verdict.reason,'ruling');
   out+=my?btn(r.verdict.valid?'Advance one step':'Resume hunt','continue','full'):wait('Waiting for the contractees to continue…');
 }
 return out;
}
function gameScreen(){
 const r=state,pos=r.rounds.length,ended=r.phase==='over',msg=r.chat.at(-1),unread=msg&&msg.at>lastSeenChat&&msg.id!==selfId;
 return '<div class="match"><aside class="panel trail"><div class="between"><strong>'+(ended?'Final board':'Round '+(pos+1))+'</strong><span class="badge">'+pos+' / 5</span></div>'+board(pos)+'<div class="mini">'+(single?'One device':esc(player()?.name)+' · '+teams[player()?.team])+'</div><div class="strip">'+btn('History','history','small quiet','history')+(!single?btn('Team'+(unread?' •':''),'chat','small quiet','chat'):'')+'</div></aside><section class="panel play">'+(ended?'<div class="ending">'+portrait(r.win)+'<span class="eyebrow">Final verdict</span><h2>'+teams[r.win]+' win!</h2><p>'+esc(r.reason)+'</p>'+(r.verdict&&r.win==='B'?quote('AI ruling',r.verdict.reason):'')+(isHost()?btn('Play again','reset','full'):'<p class="meta">Waiting for the host to start a rematch.</p>')+btn('Back to menu','leave','quiet full')+'</div>':roundView())+'</section></div>';
}

function historyLog(){
 dialog('Match history',state.attempts.length?state.attempts.slice().reverse().map((a,i)=>'<div class="record"><h3>Step '+a.step+' · '+(a.valid?'Accepted':'Rejected')+'</h3>'+quote('Contract',state.rounds[a.step-1]?.contract||state.contract)+quote('Attempt',a.move,'accent')+(a.objection?quote('Objection',a.objection):'')+(a.judgment?quote('AI ruling',a.judgment):'')+'</div>').join(''):'<p>Your reviewed moves and contract revisions will appear here.</p>','history','wide');
}
function chatMessages(){
 if(!$('#messages'))return;
 $('#messages').innerHTML=state.chat.length?state.chat.map(x=>'<div class="message"><b>'+esc(x.name)+'</b><p>'+esc(x.text)+'</p></div>').join(''):'<p class="meta">Share ideas with your teammates. Only your team sees these notes in the game.</p>';
 $('#messages').scrollTop=$('#messages').scrollHeight;lastSeenChat=state.chat.at(-1)?.at||0;
}
function teamChat(){
 dialog('Team notes','<div id="messages"></div><form id="send"><input required id="note" maxlength="240" placeholder="Write a note…" aria-label="Team note"><button class="btn small">Send</button></form>','chat');
 chatMessages();$('#note').focus();
}
function confirmChoice(title,description,action,label){
 dialog(title,'<p>'+description+'</p><div class="actions">'+btn('Cancel','close','quiet')+btn(label,action)+'</div>','confirm');
}
function render(previous){
 if(!state)return home();
 const changed=previous?.turn!==state.turn;
 const editing=changed?null:main.querySelector('textarea'),draft=editing&&[editing.id,editing.value,editing.selectionStart,editing.selectionEnd,editing.scrollTop,document.activeElement===editing];
 if(changed){
   if(modal.open)closeModal();
   window.scrollTo(0,0);
   if(state.phase==='over')beep('win');else if(previous?.rounds.length<state.rounds.length)beep('step');
   if(state.phase!=='appeal'){controller?.abort();controller=null;progressText=''}
 }
 document.body.className=state.phase==='lobby'?'waiting':'playing';head();
 if(mode==='chat')chatMessages();
 main.innerHTML=state.phase==='lobby'?lobby():gameScreen();
 if(draft){
   const t=document.getElementById(draft[0]);if(t){t.value=draft[1];if(draft[5])t.focus({preventScroll:true});t.setSelectionRange(draft[2],draft[3]);t.scrollTop=draft[4]}
 }
 tick();
}
function remember(){
 if(!state)return;
 save('session',JSON.stringify({code,token,single,host:isHost(),name:nickname}));
 if(isHost())save('host',JSON.stringify(match));
}
function update(res){
 if(res?.error)throw new Error(res.error);
 if(!res?.room||res.room.code!==code||state&&res.room.version<state.version)return;
 const prev=state;state=res.room;selfId=res.me;delta=res.now-Date.now();
 const sync=state.version+'-'+state.players.map(x=>+x.away).join('')+'-'+(state.phase==='appeal'&&Date.now()+delta-state.askedAt>30000);
 if(lastSync!==sync||!prev||reconnecting){lastSync=sync;reconnecting=false;remember();render(prev)}
}
function network(q){return single?Promise.resolve(dispatch(q)):remoteCall(q)}
async function launch(join,local){
 if(busy)return;
 if(!local){
   nickname=$('#name').value.trim();
   if(!nickname)return toast('Pick a nickname first.');
   save('name',nickname,'localStorage');
 }
 single=local;code=join?$('#code').value.trim().toUpperCase():makeCode();
 if(!/^[A-Z0-9]{6}$/.test(code))return toast('Enter the six-character room code.');
 token=uid();busy=true;
 const submitBtn=$('#enter .btn');if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='Connecting…'}
 try{
   const reply=await network({action:join?'join':'create',single,code,token,name:nickname});
   if(reply?.error)throw new Error(reply.error);
   closeModal();update(reply);
 }catch(e){
   closePeer();toast(e.message);if(submitBtn){submitBtn.disabled=false;submitBtn.textContent=join?'Join room':'Create room'}
 }finally{busy=false}
}
async function act(action,data={}){
 if(busy||!state)return false;
 busy=true;
 try{
   const reply=await network({action,code,token,turn:state.turn,...data});update(reply);
   if(mode!=='chat'&&modal.open)closeModal();
   return true;
 }catch(e){toast(e.message);return false}
 finally{busy=false}
}
async function poll(){
 if(polling||!state||busy||single&&state.phase!=='hunt'&&state.phase!=='appeal')return;
 polling=true;const original=token;
 try{
   const reply=await network({action:'state',code,token});
   if(!state||original!==token)return;
   if(reply?.error?.includes('no longer')){quit();toast('You left the room.');return}
   update(reply);
 }catch(e){
   if(original===token&&state&&!reconnecting){reconnecting=true;toast('Reconnecting to the host…')}
 }finally{polling=false}
}
function quit(){
 if(!single&&!isHost()&&state)remoteCall({action:'leave',code,token}).catch(()=>{});
 closeModal();controller?.abort();closePeer();progressText='';lastSync='';lastSeenChat=0;state=null;match=null;code='';token=uid();selfId='';single=false;save('host','');save('session','');
 try{history.replaceState({},'',location.pathname)}catch{}
 home();
}
async function appeal(){
 if(!await act('contest'))return;
 controller=new AbortController();
 const r=state,turn=r.turn;
 try{
   const answer=await judgeAppeal({goal:r.topic.brief,contract:r.contract,move:r.move,rejection:r.objection,previous:r.rounds.map(x=>x.move)},msg=>{
     progressText=msg;if($('#progress'))$('#progress').textContent=msg;
   },controller.signal);
   if(state?.turn===turn&&state.phase==='appeal')await act('verdict',answer);
 }catch(e){
   if(state?.turn===turn&&state.phase==='appeal'){await act('cancel',{failed:true});toast(e.message)}
 }
}
async function copy(s,label){try{await navigator.clipboard.writeText(s);toast(label+' copied')}catch{dialog(label,'<input aria-label="'+label+'" id="copyme" readonly value="'+esc(s)+'">','copy');$('#copyme').select()}}
function handle(action,b){
 switch(action){
  case 'sound':sound=!sound;save('sound',sound?'on':'off','localStorage');head();if(sound)beep();break;
  case 'close':closeModal();break;
  case 'help':help();break;
  case 'create':roomForm();break;
  case 'single':launch(false,true);break;
  case 'join':roomForm(true);break;
  case 'invite':copy(inviter(),'Invite link');break;
  case 'copyCode':copy(code,'Room code');break;
  case 'switch':act('switch',{team:b.dataset.team});break;
  case 'cases':cases();break;
  case 'custom':custom();break;
  case 'saveTopic':act('topic',{title:$('#ctitle').value,brief:$('#cgoal').value});break;
  case 'topic':act('topic',{id:b.dataset.id});break;
  case 'random':{
    const pool=briefs.filter(x=>!$('#subject').value||x.subject===$('#subject').value);
    act('topic',{id:pool[Math.floor(Math.random()*pool.length)].id});break;
  }
  case 'kick':act('kick',{id:b.dataset.id});break;
  case 'leave':if(single&&['over','lobby'].includes(state.phase))quit();else confirmChoice(isHost()&&!single?'Close the room?':'Leave game?',isHost()&&!single?'This ends the session for everyone.':'Your place in this match will be lost.','quit',isHost()&&!single?'Close room':'Leave');break;
  case 'quit':quit();break;
  case 'publish':act('publish',{text:$('#draft').value});break;
  case 'submit':act('submit',{text:$('#move').value});break;
  case 'reject':act('reject',{text:$('#reason').value});break;
  case 'appeal':confirmChoice('Contest the rejection?','The AI ruling is final for this attempt. Your device reviews the goal, contract and challenge locally. If your browser has no ready AI, the first appeal may download about 550 MB. Use Wi-Fi. The clock stays paused.','judge','Ask the judge');break;
  case 'judge':appeal();break;
  case 'cancel':act('cancel');break;
  case 'giveup':confirmChoice('Concede the match?','The contractors will win immediately.','concede','Concede');break;
  case 'concede':act('giveup');break;
  case 'history':historyLog();break;
  case 'chat':teamChat();break;
  case 'accept':case 'retry':case 'continue':case 'start':case 'reset':act(action);break;
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');
 if(b){if(b.dataset.act!=='sound')beep();handle(b.dataset.act,b)}
 if(e.target===modal&&modal.open){const rect=modal.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeModal()}
});
document.addEventListener('submit',async e=>{
 e.preventDefault();beep();
 if(e.target.id==='enter')launch(!!$('#code'),false);
 if(e.target.id==='send'){const input=$('#note');if(await act('chat',{text:input.value})){input.value='';input.focus()}}
});
document.addEventListener('change',e=>{if(e.target.id==='limit')act('time',{seconds:+e.target.value})});
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
window.addEventListener('loophole-network',e=>{if($('#status'))$('#status').textContent=e.detail.message});
window.addEventListener('beforeunload',e=>{if(state&&!single&&isHost()&&state.players.length>1&&state.phase!=='over'){e.preventDefault();e.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
setInterval(tick,220);setInterval(poll,650);
async function init(){
 home();
 let prior;
 try{prior=JSON.parse(safeGet('session')||'null')}catch{}
 const reload=performance.getEntriesByType('navigation')[0]?.type==='reload';
 if(reload&&prior&&(!defaultRoom||prior.code===defaultRoom)){
   try{
     code=prior.code;token=prior.token;single=prior.single;
     if(prior.host){
       match=JSON.parse(safeGet('host'));check(match?.code===code);
       const res=single?dispatch({action:'state',code,token}):await remoteCall({action:'create',code,token,restore:true});
       update(res);
     }else update(await remoteCall({action:'join',code,token,name:prior.name}));
     if(state?.phase==='appeal'&&state.juror===selfId)await act('cancel');
     return;
   }catch{quit();toast('The room could not be restored. Join again or start a new game.')}
 }
 if(defaultRoom)roomForm(true);
}
init();
