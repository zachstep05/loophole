// Public web app configuration. Access to profiles is controlled by Firebase rules.
let accountData=null, accountId='', authReady=false, pendingPlay='', prospectiveNick='', authIssue='', gameStore, databaseAPI, signAPI, loginService, stopAccount;
const personalConfig={
 apiKey:'AIzaSyAV4qj6CshAT1HwRbiBbAxvYSitZdvzt_4',
 authDomain:'loophole-9960d.firebaseapp.com',
 databaseURL:'https://loophole-9960d-default-rtdb.europe-west1.firebasedatabase.app',
 projectId:'loophole-9960d',
 appId:'1:177540027939:web:eb02e7f2f0b5841495c396'
};
function profileButton(){
 if(state)return '';
 if(!accountData?.nickname)return btn('Sign in','account','small quiet auth-link','solo');
 return '<button class="auth-link" data-act="account" title="Your profile" aria-label="Your profile">'+(accountData.photo?'<img alt="" src="'+accountData.photo+'">':icon('solo'))+'<span>'+esc(accountData.nickname)+'</span></button>';
}
function explainAuth(e){
 return ({
  'auth/email-already-in-use':'An account already uses this email. Try signing in.',
  'auth/invalid-email':'Enter a valid email address.',
  'auth/weak-password':'Use a password of at least six characters.',
  'auth/invalid-credential':'The email or password didn’t match. Try again or reset your password.',
  'auth/wrong-password':'The password didn’t match. Try again.',
  'auth/user-not-found':'Check your details or create an account.',
  'auth/popup-blocked':'Allow pop-ups to sign in with Google, or use email instead.',
  'auth/popup-closed-by-user':'Google sign-in closed. You can try again.',
  'auth/unauthorized-domain':'Sign in on the live Loophole site.',
  'auth/network-request-failed':'Check your internet connection and try again.',
  'auth/too-many-requests':'Too many attempts. Please wait a little and try again.'
 })[e.code]||'Could not complete sign-in. Try again or use a different sign-in method.';
}
function authDialog(kind='login'){
 if(authIssue){
   dialog('Connection issue','<p>'+esc(authIssue)+'</p>'+btn('Try again','reconnect','full'),'auth');return;
 }
 if(!authReady){
   dialog('Signing in','<div class="wait"><i></i>Checking your account…</div>','auth');return;
 }
 if(accountData?.nickname){openProfile();return}
 if(accountId){
   dialog('Choose a nickname','<p>This is how other players will see you.</p><form id="setup-account"><label for="first-nick">Nickname</label><input id="first-nick" required maxlength="20" autocomplete="nickname" value="'+esc(prospectiveNick)+'" placeholder="Choose a name"><button class="btn full">Save and continue</button></form><button class="textbtn auth-switch" data-act="signout">Sign out</button>','auth');
   $('#setup-account').onsubmit=async e=>{
     e.preventDefault();e.stopPropagation();
     const form=e.currentTarget;
     form.querySelector('button').disabled=true;
     try{await updateAccount({nickname:$('#first-nick').value,photo:''});if(mode==='auth')finishAuth()}
     catch(err){toast(err.message);form.querySelector('button').disabled=false}
   };
   return;
 }
 const create=kind==='create',reset=kind==='reset';
 const nick=create?'<label for="signup-nick">Nickname</label><input id="signup-nick" maxlength="20" autocomplete="nickname" placeholder="Choose a name" required>':'';
 const pass=reset?'':'<label for="auth-pass">Password</label><input type="password" id="auth-pass" autocomplete="'+(create?'new':'current')+'-password" minlength="6" required placeholder="At least 6 characters">';
 const title=reset?'Reset password':create?'Create account':'Sign in';
 dialog(title,(reset?'<p>Enter your email to get a password reset link.</p>':'<button class="btn full google" id="google-sign" type="button"><span>G</span>Continue with Google</button><div class="divider">or use email</div>')+
 '<form id="sign-form">'+nick+'<label for="auth-email">Email</label><input type="email" id="auth-email" autocomplete="email" required placeholder="you@example.com">'+pass+
 (!reset&&!create?'<button type="button" class="textbtn forgot" data-act="forgot">Forgot password?</button>':'')+
 '<button class="btn full" type="submit">'+(reset?'Send reset link':title)+'</button></form>'+
 '<button class="textbtn auth-switch" data-act="'+(create||reset?'login':'register')+'">'+(create||reset?'Back to sign in':'Create an account')+'</button>','auth');
 const work=async google=>{
  const buttons=[...modal.querySelectorAll('button:not(.square)')];buttons.forEach(b=>b.disabled=true);
  try{
   const email=$('#auth-email').value.trim(),password=$('#auth-pass')?.value;
   prospectiveNick='';
   if(google){const provider=new signAPI.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await signAPI.signInWithPopup(loginService,provider)}
   else if(reset){
    await signAPI.sendPasswordResetEmail(loginService,email);
    dialog('Check your email','<p>If that email has an account, you’ll receive a reset link.</p>'+btn('Back to sign in','login','full'),'auth');
   }else if(create){
    prospectiveNick=$('#signup-nick').value.trim();if(!prospectiveNick)return toast('Choose a nickname.');
    await signAPI.createUserWithEmailAndPassword(loginService,email,password);
   }else await signAPI.signInWithEmailAndPassword(loginService,email,password);
  }catch(e){toast(explainAuth(e))}
  finally{buttons.forEach(b=>b.disabled=false)}
 };
 $('#sign-form').onsubmit=e=>{e.preventDefault();e.stopPropagation();work(false)};
 if($('#google-sign'))$('#google-sign').onclick=()=>work(true);
}
async function updateAccount({nickname:name,photo}){
 if(!accountId||!name.trim()||name.trim().length>20)throw Error('Use a nickname of 1–20 characters.');
 if(photo&&!validPhoto(photo))throw Error('That picture could not be saved.');
 const values={nickname:name.trim(),photo:photo||null};
 try{await databaseAPI.update(databaseAPI.ref(gameStore,'players/'+accountId),values)}
 catch{throw Error('Could not save your profile. Check your connection and retry.')}
 accountData={...accountData,nickname:values.nickname,photo:photo||''};nickname=values.nickname;head();
}
function validPhoto(s){return typeof s==='string'&&s.length<=32000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(s)}
async function logOut(){
 pendingPlay='';prospectiveNick='';save('session','');save('host','');
 await signAPI.signOut(loginService);if(modal.open)closeModal();
}
function enterGame(target){
 if(!accountId||!accountData?.nickname){pendingPlay=target;authDialog();return}
 pendingPlay='';nickname=accountData.nickname;
 if(target==='solo')launch(false,true,true);
 else if(target==='multi')multiplayer();
 else if(target==='invite')roomForm(true);
 else if(target==='account')openProfile();
}
let restored=false;
async function finishAuth(){
 if(!accountData?.nickname)return;
 nickname=accountData.nickname;
 if(mode==='auth')closeModal();
 head();
 if(!restored){
  restored=true;
  if(!pendingPlay){await restoreGame();return}
 }
 if(pendingPlay)enterGame(pendingPlay);
}
function accountChange(user){
 stopAccount?.();stopAccount=null;
 if(state&&accountId!==user?.uid)quit();
 accountData=null;accountId=user?.uid||'';head();
 if(!user){authReady=true;if(mode==='auth'||pendingPlay)authDialog();return}
 authReady=false;
 const id=accountId;
 let first=true;
 stopAccount=databaseAPI.onValue(databaseAPI.ref(gameStore,'players/'+id),async snap=>{
   if(accountId!==id)return;
   const d=snap.val()||{};
   accountData={nickname:d.nickname||'',photo:validPhoto(d.photo)?d.photo:'',games:d.games||{}};
   if(!first){if(accountData.nickname){nickname=accountData.nickname;head()}return}
   first=false;
   if(!accountData.nickname&&prospectiveNick){
     try{await updateAccount({nickname:prospectiveNick,photo:''})}catch{}
   }
   authReady=true;prospectiveNick='';
   if(!accountData.nickname){authDialog();return}
   await finishAuth();
 },()=>{authReady=true;authIssue='Could not open your profile. Reconnect to load your game history.';authDialog()});
}
async function startAccounts(){
 const root='https://www.gstatic.com/firebasejs/12.5.0/';
 try{
  const [base,auth,database]=await Promise.all(['app','auth','database'].map(mod=>import(root+'firebase-'+mod+'.js')));
  signAPI=auth;databaseAPI=database;
  const app=base.initializeApp(personalConfig);
  gameStore=database.getDatabase(app);loginService=auth.getAuth(app);
  auth.onAuthStateChanged(loginService,accountChange);
 }catch(e){authReady=true;authIssue='Firebase could not connect. Check your connection and reload the game.';if(mode==='auth')authDialog()}
}
const savingMatches=new Set();
async function recordResult(room){
 if(!accountId||!room.gameId||room.phase!=='over'||room.single&&!room.solo)return;
 const id=room.gameId,who=room.solo||player()?.team;
 if(!['A','B'].includes(who)||accountData.games[id]||savingMatches.has(id))return;
 savingMatches.add(id);
 const result={title:room.topic.title,region:room.topic.zone||'Worldwide',at:databaseAPI.serverTimestamp(),role:who,mode:room.solo?'solo':'online',steps:room.rounds.length,win:who===room.win};
 try{await databaseAPI.set(databaseAPI.ref(gameStore,'players/'+accountId+'/games/'+id),result)}
 catch{toast('This result hasn’t synced. Reconnect and retry.');if($('#sync-game'))$('#sync-game').hidden=false}
 finally{savingMatches.delete(id)}
}


// Profile stats are derived from the finished match records, separately by side.
function profileRank(games,role) {
  const names = role === 'A'
    ? ['Clerk','Drafter','Associate','Counsel','Partner','Master Drafter']
    : ['Scout','Sleuth','Detective','Inspector','Strategist','Master Sleuth'];
  const thresholds = [0,30,100,250,500,1000];
  const records = Object.values(games || {}).filter(g => g?.role === role);
  const played = records.length, wins = records.filter(g => g.win === true).length;
  const xp = 10 * played + 20 * wins;
  const level = thresholds.filter(n => xp >= n).length;
  return {name:names[level-1],level,xp,played,wins,start:thresholds[level-1],
    next:thresholds[level] ?? null,nextName:names[level] ?? null};
}

async function pfPhoto(file) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type))
    throw new Error('Choose a JPG, PNG or WebP image.');
  const image = new Image(), url = URL.createObjectURL(file);
  try {
    image.src = url;
    try { await image.decode(); }
    catch { throw new Error('This image could not be opened. Try another photo.'); }
    const w = image.naturalWidth, h = image.naturalHeight, side = Math.min(w,h);
    if (!side) throw new Error('Choose a photo with a visible image.');
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#fff3d5';
    ctx.fillRect(0,0,128,128);
    ctx.drawImage(image,(w-side)/2,(h-side)/2,side,side,0,0,128,128);
    for (const quality of [.90,.80,.65,.48,.30]) {
      const photo = canvas.toDataURL('image/jpeg',quality);
      if (photo.startsWith('data:image/jpeg;base64,') && photo.length <= 32000) return photo;
    }
    throw new Error('This image could not be resized. Try another photo.');
  } finally { URL.revokeObjectURL(url); }
}

function openProfile() {
  if (!accountData) return toast('Sign in to see your profile.');
  const games = Object.values(accountData.games || {}).filter(g => g?.role === 'A' || g?.role === 'B')
    .sort((a,b) => b.at-a.at);
  const roleName = t => t === 'A' ? 'Contractor' : 'Contractee';
  const date = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'});
  const fmt = n => n.toLocaleString('en-GB');
  function track(t) {
    const r = profileRank(games,t);
    const progress = r.next ? Math.round(100*(r.xp-r.start)/(r.next-r.start)) : 100;
    const next = r.next ? r.nextName+' at '+fmt(r.next)+' XP' : 'Highest rank reached';
    return '<section class="pf-track pf-'+t+'" aria-label="'+roleName(t)+' rank">'+
      '<div class="pf-trackhead">'+portrait(t)+'<div class="pf-rank">'+
        '<span>'+roleName(t)+' · Level '+r.level+'</span><strong>'+r.name+'</strong></div>'+
        '<div class="pf-counts"><div><b>'+fmt(r.wins)+'</b>Wins</div><div><b>'+fmt(r.played)+'</b>Played</div></div></div>'+
      '<div class="pf-meter" role="progressbar" aria-label="'+roleName(t)+' rank progress" aria-valuenow="'+progress+
        '" aria-valuetext="'+fmt(r.xp)+' XP. '+next+'"><span style="width:'+progress+'%"></span></div>'+
      '<div class="pf-next"><b>'+fmt(r.xp)+' XP</b><span>'+next+'</span></div></section>';
  }
  function historyItem(g) {
    const d = new Date(g.at);
    const place = typeof regions !== 'undefined' && Object.hasOwn(regions,g.region) ? regions[g.region] : g.region;
    const steps = Math.max(0,Math.min(5,Math.trunc(Number(g.steps)||0)));
    const stamp = Number.isFinite(+d) ? '<time datetime="'+d.toISOString()+'">'+date.format(d)+'</time>' : '';
    return '<li><div class="pf-summary"><strong>'+esc(g.title || 'Custom brief')+'</strong>'+
      '<span>'+esc(place || 'Worldwide')+(stamp?' · '+stamp:'')+'</span>'+
      '<span>'+roleName(g.role)+' · '+(g.mode === 'solo' ? 'Solo' : 'Online')+' · '+steps+'/5 steps</span></div>'+
      (g.win === true ? '<b class="pf-win">Win</b>' : '<b class="pf-loss">Loss</b>')+'</li>';
  }
  const original = {nickname:accountData.nickname || '',photo:accountData.photo || ''};
  let photo = original.photo, waiting = false;
  const log = games.length
    ? '<ol class="pf-log" tabindex="0" aria-label="Match history, most recent first">'+games.map(historyItem).join('')+'</ol>'
    : '<p class="pf-empty">Finish a solo or online match to see it here.</p>';
  dialog('Your profile',
    '<div id="pf-profile"><form id="pf-form">'+
      '<div class="pf-identity"><button type="button" id="pf-avatar" aria-label="Choose profile photo"></button>'+
        '<div class="pf-info"><label for="pf-name">Nickname</label>'+
        '<input id="pf-name" autocomplete="nickname" maxlength="20" value="'+esc(original.nickname)+'" required>'+
        '<input id="pf-file" type="file" accept="image/jpeg,image/png,image/webp" hidden>'+
        '<div class="pf-controls"><button type="button" id="pf-upload"></button><button type="button" id="pf-remove">Remove</button></div></div></div>'+
      '<div class="pf-edit"><button type="button" id="pf-out">'+icon('exit')+'Sign out</button>'+
        '<button type="submit" id="pf-save" class="btn small" disabled>Save changes</button></div>'+
      '<div id="pf-status" role="status" aria-live="polite"></div></form>'+
      '<h3 class="pf-heading">Your ranks</h3><p class="pf-explain">Earn 10 XP per match and 20 extra for a win in that role.</p>'+
      track('A')+track('B')+'<h3 class="pf-heading">Match history <span>'+fmt(games.length)+'</span></h3>'+log+'</div>',
    'profile','wide');

  const form = document.getElementById('pf-form');
  const get = id => form.querySelector('#pf-'+id);
  const name = get('name'), avatar = get('avatar'), file = get('file'), upload = get('upload'),
    remove = get('remove'), saveButton = get('save'), signOut = get('out'), notice = get('status');
  function message(text='',error=false) {
    notice.classList.toggle('pf-warning',error);
    notice.textContent = text;
  }
  function refresh() {
    for (const elem of [name,avatar,file,upload,remove,signOut]) elem.disabled = waiting;
    const nick = name.value.trim();
    saveButton.disabled = waiting || !nick || (nick === original.nickname && photo === original.photo);
    remove.hidden = !photo;
    upload.textContent = photo ? 'Change photo' : 'Upload photo';
    if (photo) {
      if (avatar.firstElementChild?.getAttribute('src') !== photo) {
        const img = new Image();
        img.alt = '';
        img.src = photo;
        avatar.replaceChildren(img);
      }
    } else avatar.textContent = Array.from(nick)[0]?.toUpperCase() || '?';
  }
  name.oninput = () => {message(); refresh();};
  avatar.onclick = upload.onclick = () => file.click();
  remove.onclick = () => {photo = ''; message(); refresh(); upload.focus();};
  file.onchange = async () => {
    const picked = file.files[0];
    if (!picked || waiting) return;
    file.value = '';
    waiting = true; refresh(); message('Preparing photo…');
    try { photo = await pfPhoto(picked); message('Save changes to use this photo.'); }
    catch (e) { message(e.message || 'Unable to load photo.',true); }
    finally { waiting = false; refresh(); }
  };
  form.onsubmit = async event => {
    event.preventDefault();
    event.stopPropagation();
    if (waiting || saveButton.disabled) return;
    const nickname = name.value.trim();
    waiting = true; refresh(); message('Saving…');
    try {
      await updateAccount({nickname,photo});
      original.nickname = name.value = nickname;
      original.photo = photo;
      message('Changes saved.');
    } catch (e) { message(e.message || 'Could not save your changes.',true); }
    finally { waiting = false; refresh(); }
  };
  signOut.onclick = async () => {
    if (waiting) return;
    waiting = true; refresh(); message('Signing out…');
    try { await logOut(); if (form.isConnected) closeModal(); }
    catch (e) { message(e.message || 'Could not sign out.',true); }
    finally { waiting = false; refresh(); }
  };
  refresh();
}


'use strict';
const $=s=>document.querySelector(s), main=$('#main'),bar=$('#bar'),modal=$('#modal');
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const teams={A:'Contractors',B:'Contractees'};
const safeGet=(k,db='sessionStorage')=>{try{return window[db].getItem('lp:'+k)}catch{return null}};
function save(k,v,db='sessionStorage'){try{window[db].setItem('lp:'+k,v)}catch{}}
let state=null,selfId='',token=uid(),code='',single=false,delta=0,busy=false,mode='',noticeTimer,polling=false,controller,progressText='',reconnecting=false;
let nickname='',sound=safeGet('sound','localStorage')!=='off',audioCtx,lastSync='',lastSeenChat=0;
const timeString=x=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0');
const player=()=>state?.players.find(x=>x.id===selfId);
const isHost=()=>state?.host===selfId;
const active=()=>state.solo?state.solo===sideFor(state):single||player()?.team===sideFor(state);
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
 const tools=profileButton()+hexagon('sound',sound?'volume':'mute',sound?'Mute sound':'Enable sound');
 bar.innerHTML=(state?'<div class="brand">'+logotype()+'</div>':'')+'<div class="toolrow">'+(state?hexagon('help','book','How to play'):'')+tools+(state?hexagon('leave','exit',isHost()&&!single?'Close room':'Leave room'):'')+'</div>';
}
function home(){
 document.body.className='home';head();
 main.innerHTML='<section class="title-screen"><h1>'+scales()+logotype()+'</h1><p class="tagline">Write the rules. Find the loopholes.</p><div class="main-actions">'+btn('Single player','solo','','solo')+btn('Multiplayer','multi','lilac','people')+'</div><button class="how" data-act="help">'+icon('book')+'How to play</button></section>';
 $('#sparks').innerHTML=Array.from({length:22},(_,i)=>'<i style="--x:'+((i*37)%57+21)+'%;--y:'+((i*23)%58+4)+'%;--wait:-'+i*.29+'s;--s:'+(i%3+1)*3+'px"></i>').join('');
}
function closeModal(){mode='';modal.close();modal.innerHTML='';modal.className=''}
function dialog(title,body,next,wide=''){
 mode=next;modal.className=wide;
 modal.innerHTML='<div class="dialog-inner"><div class="between"><h2 id="dialog-title">'+title+'</h2>'+hexagon('close','x','Close')+'</div>'+body+'<div class="error" role="alert"></div></div>';
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function roomForm(join=false){
 if(!accountData?.nickname)return enterGame(join?'invite':'multi');nickname=accountData.nickname;
 dialog(join?'Join room':'Create room','<form id="enter"><p class="signedname">Playing as <strong>'+esc(nickname)+'</strong></p>'+(join?'<label for="code">Room code</label><input id="code" required maxlength="6" autocapitalize="characters" placeholder="ABC123" value="'+esc(defaultRoom)+'">':'')+'<button class="btn full" type="submit">'+(join?'Join room':'Create room')+'</button></form>'+(!join?'<div class="divider">or</div>'+btn('Play on one device','single','quiet full','people'):'') ,'enter');
 if(join)$('#code').focus();else $('#enter .btn').focus();
}
function help(){
 dialog('How to play','<p>Play solo against the computer or split into two teams. Pick a location on the map for a case with a binding local game rule. Worldwide includes every brief.</p><div class="guide"><div>'+portrait('A')+'<div><h3>Contractors write the rules</h3><p>Turn the brief into a contract. Be precise. Only the words you publish are binding.</p></div></div><div>'+portrait('B')+'<div><h3>Contractees find the gap</h3><p>Before time runs out, describe a new way to obey every word while defeating the goal. Each valid move earns one step.</p></div></div></div><div class="example"><strong>For example</strong><p>“Print our logo on every shirt.” You print it inside the collar. The wording is satisfied, but nobody sees the logo.</p></div><h3>Make the call</h3><p>In solo play the AI judges every move. In multiplayer, contractors accept or explain why the move fails. Contractees can accept that decision or contest it. The AI ruling is final for that move. The clock pauses during review and resumes with the time left after a failed attempt.</p><h3>Five steps to win</h3><p>After each step the contractors revise the contract. The next hunt starts with a fresh timer. Five steps win for the contractees. A timeout or concession wins for the contractors.</p><p class="meta">Play online with one or more players per team, or pass one device between sides. In team play, the first submission counts. The host must keep their tab open.</p>'+btn('Got it','close','full'),'help','wide');
}
function listCases(){
 const filter=$('#search').value.trim().toLowerCase(),subject=$('#subject').value;
 const chosen=zoneCases().filter(x=>(!subject||x.subject===subject)&&(!filter||(x.title+' '+x.subject+' '+x.brief).toLowerCase().includes(filter)));
 $('#results').innerHTML=chosen.slice(0,75).map(x=>'<button class="choice" data-act="topic" data-id="'+x.id+'"><strong>'+esc(x.title)+'</strong><span class="meta">'+esc(x.subject)+' · Level '+x.level+'</span><span>'+esc(x.brief)+'</span></button>').join('')+(chosen.length>75?'<p class="meta">Showing the first 75 matches. Search to narrow the list.</p>':!chosen.length?'<p>No briefs found. Try another search.</p>':'');
}
function cases(){
 dialog('Choose a brief','<div class="toolbar">'+btn('Surprise me','random','small','dice')+(state.solo?'':btn('Write your own','custom','small quiet','edit'))+'</div><div class="filters"><input aria-label="Search briefs" type="search" placeholder="Search cases" id="search"><div class="select"><select aria-label="Subject" id="subject"><option value="">All subjects</option>'+[...new Set(zoneCases().map(c=>c.subject))].map(x=>'<option>'+esc(x)+'</option>').join('')+'</select>'+icon('down')+'</div></div><div id="results"></div>','cases','wide');
 listCases();$('#search').oninput=listCases;$('#subject').onchange=listCases;
}
function custom(){
 const c=state.topic.id?null:state.topic;
 dialog('Write a brief','<label for="ctitle">Topic</label><input id="ctitle" maxlength="56" placeholder="The festival T-shirt" value="'+esc(c?.title)+'">'+field('cgoal','What should the contract achieve?',360,'Give both teams a clear goal to play for.',c?.brief,5)+btn('Use this brief','saveTopic','full'),'custom');
}
function teamBox(t){
 const members=state.players.filter(p=>p.team===t);
 return '<section class="team t'+t+'"><div class="teamhd">'+portrait(t)+'<div><h3>'+teams[t]+'</h3><p class="meta">'+(t==='A'?'Write the rules':'Find loopholes')+'</p></div></div>'+(!single?'<div class="roster">'+(members.map(p=>'<div class="member">'+(validPhoto(p.photo)?'<img class="team-photo" alt="" src="'+p.photo+'">':'')+(p.id===state.host?icon('crown'):'')+'<span>'+esc(p.name)+(p.id===selfId?' (you)':'')+(p.away?' · away':'')+'</span>'+(isHost()&&p.id!==selfId?'<button class="kick" data-act="kick" aria-label="Remove '+esc(p.name)+'" data-id="'+p.id+'">'+icon('x')+'</button>':'')+'</div>').join('')||'<span class="meta">Waiting for a player…</span>')+'</div>'+(player()?.team===t?'<span class="my-side">'+icon('check')+'Your team</span>':btn('Switch team','switch','quiet small full','', 'data-team="'+t+'"')):'')+'</section>';
}
function multiplayer(){
 dialog('Multiplayer','<p class="meta">Play online with friends or share a screen.</p>'+btn('Create room','create','full','add')+btn('Join room','join','lilac full','people')+'<div class="divider">or</div>'+btn('Play on one device','single','quiet full','people'),'multi');
}
function zoneCases(zone=state.zone){
 return zone?briefs.filter(x=>x.zone===zone):briefs;
}
function chooseRegion(zone){
 if(!isHost())return toast('The host chooses the jurisdiction.');
 if(zone===state.zone)return;
 act('region',{zone});
}
function sourceNote(t){
 return t?.citation?'<a class="source" href="'+esc(t.url)+'" target="_blank" rel="noopener noreferrer">Inspired by '+esc(t.citation)+'</a>':'';
}
function topicCard(editable=false){
 const t=state.topic,place=regions[t.zone];
 return '<section class="case"><div class="between"><span class="eyebrow">'+esc(place||t.subject)+(t.level?' · Level '+t.level:'')+'</span>'+(editable?'<button class="textbtn" data-act="cases">'+icon('edit')+'Change brief</button>':'')+'</div><h3>'+esc(t.title)+'</h3><p>'+esc(t.brief)+'</p>'+(t.rule?'<div class="localrule"><b>'+icon('gavel')+'Binding game rule</b><p>'+esc(t.rule)+'</p>'+(state.phase==='lobby'?sourceNote(t):'')+'</div>':'')+'</section>';
}
function placeMap(){
 const n=zoneCases().length;
 return '<div class="atlas"><div class="atlashead"><div class="select"><select aria-label="Jurisdiction" id="zone" '+(!isHost()?'disabled':'')+'><option value="">Worldwide</option>'+Object.entries(regions).map(([id,name])=>'<option value="'+id+'" '+(state.zone===id?'selected':'')+'>'+name+'</option>').join('')+'</select>'+icon('down')+'</div><span class="meta">'+n+(n===1?' case':' cases')+'</span></div><div class="globe">'+worldMap(state.zone)+'</div><p class="meta">'+(isHost()?'Select a location to play its cases.':'The host selects the location.')+' Rules are simplified for play.</p></div>';
}
function soloTeams(){
 return '<div class="pick"><div class="eyebrow">Play as</div><div class="teams">'+['B','A'].map(t=>'<button class="pickteam '+(state.solo===t?'chosen':'')+'" aria-pressed="'+(state.solo===t)+'" data-act="role" data-role="'+t+'">'+portrait(t)+'<span><b>'+(t==='B'?'Contractee':'Contractor')+'</b><small>'+(t==='B'?'Find the gaps':'Write the rules')+'</small></span></button>').join('')+'</div></div>';
}
function lobby(){
 const host=isHost(),ready=single||['A','B'].every(t=>state.players.some(p=>p.team===t&&!p.away)),bot=state.solo;
 const clockControl='<div class="clocksetting">'+icon('time')+'<label for="limit">Time per hunt</label>'+(host?'<div class="select"><select id="limit">'+[30,60,90,120,180,300].map(n=>'<option value="'+n+'" '+(n===state.seconds?'selected':'')+'>'+timeString(n)+'</option>').join('')+'</select>'+icon('down')+'</div>':timeString(state.seconds))+'</div>';
 return '<section class="panel lobby"><div class="lobbyhd"><div><span class="eyebrow">'+(single?bot?'Single player':'Pass and play':'Room code')+'</span><h2>'+(single?'Choose your case':'<button class="roomcode" data-act="copyCode">'+code+icon('copy')+'</button>')+'</h2></div>'+(single?'':btn('Copy invite link','invite','small lilac','link'))+'</div>'+(!single?'<div class="net meta" id="status">'+esc(peerStatus().message)+'</div>':'')+
 '<div class="setupgrid">'+placeMap()+'<div class="casecol">'+topicCard(host)+(host&&zoneCases().length>1?'<button class="textbtn shuffle" data-act="random">'+icon('dice')+'Another case</button>':'')+'</div></div>'+
 '<div class="setupbottom">'+(bot?soloTeams():'<div class="teams">'+teamBox('A')+teamBox('B')+'</div>')+'<div class="startblock">'+clockControl+(host?btn('Start game','start','full','',ready?'':'disabled'):'<p class="meta">Waiting for the host to start…</p>')+(host&&!ready?'<p class="meta center">Invite a friend to fill the other team.</p>':'')+'</div></div>'+(bot?'<p class="botnote meta">Play against the '+(bot==='B'?'owl':'raccoon')+'. AI checks each move on your device. First use may download about 550 MB. No API key or subscription.</p>':'')+'</section>';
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
 let out='<div class="between turn"><div class="side">'+portrait(role)+'<span><strong>'+teams[role]+'</strong><span class="meta">'+(r.solo?(p==='appeal'?'AI review':p==='ruling'?'Final ruling':my?'Your turn':'Computer’s turn'):single?'Pass to this team':my?'Your turn':'Their turn')+'</span></span></div>'+clock()+'</div>'+topicCard();
 const wait=t=>'<div class="wait"><i></i>'+t+'</div>';
 if(p==='draft'){
   if(step)out+=quote('Loophole to close',r.rounds.at(-1).move,'accent');
   if(my)out+=field('draft',step?'Revise the contract':'Write the contract',1200,'Write the rules that protect the goal…',r.contract,5)+'<div class="foot"><span class="meta">Publishing starts the clock.</span>'+btn('Publish contract','publish')+'</div>';
   else out+=(step?quote('Previous contract',r.contract):'')+wait(step?'Contractors are closing the gap…':'Contractors are writing the rules…');
   return out;
 }
 out+=quote('Current contract',r.contract);
 if(p==='robotError')return out+'<p class="hint">The computer couldn’t connect to its local model. The timer is paused.</p><div class="actions">'+btn('Game setup','reset','quiet')+btn('Try again','robotRetry')+'</div>';
 if(p==='hunt'){
   if(my)out+=field('move','Find a loophole',400,'How can you follow the wording but defeat the goal?')+'<div class="foot"><button data-act="giveup" class="textbtn">Concede</button>'+btn('Submit loophole','submit')+'</div>';
   else out+=wait(r.solo?'<span id="thinking">The raccoon is looking for a loophole…</span>':'Contractees are looking for a loophole…');
   return out;
 }
 out+=quote('Proposed loophole',r.move,'accent');
 if(p==='review'){
   if(my)out+='<p class="hint">Does it obey the exact wording, defeat the goal and use a new gap?</p>'+field('reason','Reason if rejecting',350,'Quote the rule it breaks or explain why it fails.', '',2)+'<div class="actions">'+btn('Reject','reject','quiet','x')+btn('Accept loophole','accept','','check')+'</div>';
   else out+=wait('Contractors are reviewing the move…');
   return out;
 }
 if(r.objection)out+=quote('Rejection',r.objection,'objection');
 if(p==='reject'&&r.solo)return out+'<p class="hint">'+esc(r.aiError||'Review paused. Resume when you are ready.')+'</p><div class="actions">'+btn('Game setup','reset','quiet')+btn('Retry AI check','soloJudge','','gavel')+'</div>';
 if(p==='reject'){
   if(my)out+='<p class="hint">'+(r.aiError?esc(r.aiError):'Accept and retry with your remaining time, or ask the AI for a final ruling.')+'</p><div class="actions">'+btn('Accept rejection','retry','quiet')+btn('Contest with AI','appeal','','gavel')+'</div>';
   else out+=wait('Contractees can accept or contest the rejection…');
 }else if(p==='appeal'){
   out+='<div class="wait"><i></i><span id="progress">'+esc(progressText||'The AI judge is deliberating…')+'</span></div>'+(r.juror===selfId||my&&Date.now()+delta-r.askedAt>30000?btn(r.solo?'Pause review':'Cancel appeal','cancel','small quiet'):'');
 }else if(p==='ruling'){
   out+=quote('AI ruling · '+(r.verdict.valid?'Loophole allowed':r.solo?'Move denied':'Rejection upheld'),r.verdict.reason,'ruling');
   out+=(my||r.solo)?btn(r.verdict.valid?'Advance one step':'Resume hunt','continue','full'):wait('Waiting for the contractees to continue…');
 }
 return out;
}
function gameScreen(){
 const r=state,pos=r.rounds.length,ended=r.phase==='over',msg=r.chat.at(-1),unread=msg&&msg.at>lastSeenChat&&msg.id!==selfId;
 return '<div class="match"><aside class="panel trail"><div class="between"><strong>'+(ended?'Final board':'Round '+(pos+1))+'</strong><span class="badge">'+pos+' / 5</span></div>'+board(pos)+'<div class="mini">'+(r.solo?'You · '+teams[r.solo]:single?'One device':esc(player()?.name)+' · '+teams[player()?.team])+'</div><div class="strip">'+btn('History','history','small quiet','history')+(!single?btn('Team'+(unread?' •':''),'chat','small quiet','chat'):'')+'</div></aside><section class="panel play">'+(ended?'<div class="ending">'+portrait(r.win)+'<span class="eyebrow">Final verdict</span><h2>'+(r.solo?(r.solo===r.win?'You win!':'Computer wins!'):teams[r.win]+' win!')+'</h2><p>'+esc(r.reason)+'</p>'+sourceNote(r.topic)+(r.verdict&&r.win==='B'?quote('AI ruling',r.verdict.reason):'')+(isHost()?btn('Play again','reset','full'):'<p class="meta">Waiting for the host to start a rematch.</p>')+btn('Back to menu','leave','quiet full')+'<button hidden id="sync-game" data-act="sync" class="textbtn">Retry save</button>'+'</div>':roundView())+'</section></div>';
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
   if(state.phase==='over'){beep('win');recordResult(state)}else if(previous?.rounds.length<state.rounds.length)beep('step');
   if(state.phase!=='appeal'){controller?.abort();controller=null;progressText=''}
 }
 document.body.className=state.phase==='lobby'?'waiting':'playing';head();
 if(mode==='chat')chatMessages();
 main.innerHTML=state.phase==='lobby'?lobby():gameScreen();
 if(draft){
   const t=document.getElementById(draft[0]);if(t){t.value=draft[1];if(draft[5])t.focus({preventScroll:true});t.setSelectionRange(draft[2],draft[3]);t.scrollTop=draft[4]}
 }
 tick();if(changed)driveSolo();
}
function remember(){
 if(!state)return;
 save('session',JSON.stringify({code,token,single,host:isHost(),name:nickname,owner:accountId}));
 if(isHost())save('host',JSON.stringify(match));
}
function update(res){
 if(res?.error)throw new Error(res.error);
 if(!res?.room||res.room.code!==code||state&&res.room.version<state.version)return;
 if($('#disconnected'))$('#disconnected').remove();const prev=state;state=res.room;selfId=res.me;delta=res.now-Date.now();
 const sync=state.version+'-'+state.players.map(x=>+x.away).join('')+'-'+(state.phase==='appeal'&&Date.now()+delta-state.askedAt>30000);
 if(lastSync!==sync||!prev||reconnecting){lastSync=sync;reconnecting=false;remember();render(prev)}
}
function network(q){return single?Promise.resolve(dispatch(q)):remoteCall(q)}
async function launch(join,local,solo=false){
 if(busy)return;
 if(!accountId||!accountData?.nickname)return authDialog();
 if(!local){
   nickname=accountData.nickname;
   if(!nickname)return toast('Pick a nickname first.');

 }
 single=local;code=join?$('#code').value.trim().toUpperCase():makeCode();
 if(!/^[A-Z0-9]{6}$/.test(code))return toast('Enter the six-character room code.');
 token=uid();busy=true;
 const submitBtn=$('#enter .btn');if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='Connecting…'}
 try{
   const reply=await network({action:join?'join':'create',single,solo,code,token,name:nickname,photo:accountData.photo});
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
   if(original===token&&state&&!reconnecting){reconnecting=true;toast('Reconnecting to the host…');if(!$('#disconnected'))bar.insertAdjacentHTML('afterend','<p id="disconnected" class="center">Host disconnected. Reconnecting…</p>')}
 }finally{polling=false}
}
function quit(){
 nickname='';
 if(!single&&!isHost()&&state)remoteCall({action:'leave',code,token}).catch(()=>{});
 if($('#disconnected'))$('#disconnected').remove();closeModal();controller?.abort();clearTimeout(robotTimer);robotController?.abort();closePeer();progressText='';lastSync='';lastSeenChat=0;state=null;match=null;code='';token=uid();selfId='';single=false;save('host','');save('session','');
 try{history.replaceState({},'',location.pathname)}catch{}
 home();
}
async function appeal(solo=false){
 if(!solo&&!await act('contest'))return;
 controller=new AbortController();
 const r=state,turn=r.turn;
 try{
   const answer=await judgeAppeal({goal:r.topic.brief,contract:fullTerms(r),move:r.move,rejection:r.objection,previous:r.rounds.map(x=>x.move)},msg=>{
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
  case 'close':pendingPlay='';closeModal();break;
  case 'help':help();break;
  case 'account':case 'solo':case 'multi':enterGame(action);break;
  case 'sync':b.hidden=true;recordResult(state);break;
  case 'reconnect':location.reload();break;
  case 'signout':logOut();break;
  case 'register':authDialog('create');break;
  case 'forgot':authDialog('reset');break;
  case 'login':authDialog('login');break;
  case 'role':act('role',{role:b.dataset.role});break;
  case 'pin':chooseRegion(b.dataset.id);break;
  case 'soloJudge':act('contest');break;
  case 'robotRetry':act('robotRetry');break;
  case 'create':launch(false,false);break;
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
    let pool=zoneCases().filter(x=>!$('#subject')?.value||x.subject===$('#subject').value);if(pool.length>1)pool=pool.filter(x=>x.id!==state.topic.id);
    act('topic',{id:pool[Math.floor(Math.random()*pool.length)].id});break;
  }
  case 'kick':act('kick',{id:b.dataset.id});break;
  case 'leave':if(single&&['over','lobby'].includes(state.phase))quit();else confirmChoice(isHost()&&!single?'Close the room?':'Leave game?',isHost()&&!single?'This ends the session for everyone.':'Your place in this match will be lost.','quit',isHost()&&!single?'Close room':'Leave');break;
  case 'quit':quit();break;
  case 'publish':act('publish',{text:$('#draft').value});break;
  case 'submit':act('submit',{text:$('#move').value});break;
  case 'reject':act('reject',{text:$('#reason').value});break;
  case 'appeal':confirmChoice('Contest the rejection?','The AI ruling is final for this attempt. Your device reviews the goal, contract and challenge locally. If your browser has no ready AI, the first appeal may download about 550 MB. Small models can misread a clause. Use Wi-Fi. The clock stays paused.','judge','Ask the judge');break;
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
document.addEventListener('change',e=>{if(e.target.id==='zone')chooseRegion(e.target.value);if(e.target.id==='limit')act('time',{seconds:+e.target.value})});
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
window.addEventListener('loophole-network',e=>{if($('#status'))$('#status').textContent=e.detail.message});
window.addEventListener('beforeunload',e=>{if(state&&!single&&isHost()&&state.players.length>1&&state.phase!=='over'){e.preventDefault();e.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()});
setInterval(tick,220);setInterval(poll,650);
async function restoreGame(){
 let prior;
 try{prior=JSON.parse(safeGet('session')||'null')}catch{}
 const reload=performance.getEntriesByType('navigation')[0]?.type==='reload';
 if(reload&&prior&&prior.owner===accountId&&(!defaultRoom||prior.code===defaultRoom)){
   try{
     code=prior.code;token=prior.token;single=prior.single;nickname=prior.name;
     if(prior.host){
       match=JSON.parse(safeGet('host'));check(match?.code===code);
       const res=single?dispatch({action:'state',code,token}):await remoteCall({action:'create',code,token,restore:true});
       update(res);
     }else update(await remoteCall({action:'join',code,token,name:prior.name}));
     if(!state.solo&&state?.phase==='appeal'&&state.juror===selfId)await act('cancel');
     return;
   }catch{quit();toast('The room could not be restored. Join again or start a new game.')}
 }
 if(defaultRoom&&new URLSearchParams(location.search).get('room'))roomForm(true);
}
document.addEventListener('keydown',e=>{
  if(['Enter',' '].includes(e.key)&&e.target.dataset?.act==='pin'){e.preventDefault();chooseRegion(e.target.dataset.id)}
});
home();
if(defaultRoom&&performance.getEntriesByType('navigation')[0]?.type!=='reload')pendingPlay='invite';
startAccounts();
