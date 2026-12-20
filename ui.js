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
 dialog(title,(reset?'<p>Enter your email to get a password reset link.</p>':'<button class="btn full google" id="google-sign" type="button"><span aria-hidden="true">G</span>Continue with Google</button><div class="divider">or use email</div>')+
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
 const sameTitle=!room.topic.id&&briefs.some(b=>!b.zone&&b.title===room.topic.title);
 const result={title:room.topic.title+(sameTitle?' (custom)':''),region:room.topic.zone||'Worldwide',at:databaseAPI.serverTimestamp(),role:who,mode:room.solo?'solo':'online',steps:room.rounds.length,win:who===room.win};
 try{await databaseAPI.set(databaseAPI.ref(gameStore,'players/'+accountId+'/games/'+id),result)}
 catch{toast('This result hasn’t synced. Reconnect and retry.');if($('#sync-game'))$('#sync-game').hidden=false}
 finally{savingMatches.delete(id)}
}


// Profile stats are derived from the finished match records, separately by side.
function profileRank(games,role) {
  const names = role === 'A'
    ? ['Clerk','Drafter','Associate','Counsel','Partner','Principal']
    : ['Scout','Sleuth','Detective','Inspector','Strategist','Chief'];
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
    ctx.fillStyle = '#FFFEF9';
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
  const roleName = t => t === 'A' ? 'Client' : 'Company';
  const date = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'});
  const fmt = n => n.toLocaleString('en-GB');
  function track(t) {
    const r = profileRank(games,t);
    const progress = r.next ? Math.round(100*(r.xp-r.start)/(r.next-r.start)) : 100;
    const next = r.next ? r.nextName+' at '+fmt(r.next)+' XP' : 'Highest rank reached';
    return '<section class="pf-track pf-'+t+'" aria-label="'+roleName(t)+' rank">'+
      '<div class="pf-trackhead">'+portrait(t)+'<div class="pf-rank">'+
        '<strong>'+roleName(t)+'</strong><span>'+r.name+' · Level '+r.level+'</span></div>'+
        '<div class="pf-counts"><span><b>'+fmt(r.wins)+'</b> '+(r.wins===1?'win':'wins')+'</span><span><b>'+fmt(r.played)+'</b> played</span></div></div>'+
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
      '<h3 class="pf-heading">Your ranks</h3><p class="pf-explain">Each role earns 10 XP per match and 20 extra for a win.</p>'+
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
const teams={A:'Client',B:'Company'};
const safeGet=(k,db='sessionStorage')=>{try{return window[db].getItem('lp:'+k)}catch{return null}};
function save(k,v,db='sessionStorage'){try{window[db].setItem('lp:'+k,v)}catch{}}
let state=null,selfId='',token=uid(),code='',single=false,delta=0,busy=false,mode='',noticeTimer,polling=false,controller,progressText='',reconnecting=false;
let nickname='',sound=safeGet('sound','localStorage')!=='off',audioCtx,lastSync='',lastSeenChat=0;
const timeString=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
const player=()=>state?.players.find(x=>x.id===selfId);
const isHost=()=>state?.host===selfId;
const active=()=>state.solo?state.solo===sideFor(state):single||player()?.team===sideFor(state);
const inviter=()=>new URL(location.pathname+'?room='+code,location.href).href;
const defaultRoom=(new URLSearchParams(location.search).get('room')||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
const hexagon=(action,name,title)=>'<button type="button" class="square" data-act="'+action+'" title="'+title+'" aria-label="'+title+'">'+icon(name)+'</button>';
const btn=(label,action,style='',symbol='',extra='')=>'<button type="button" class="btn '+style+'" data-act="'+action+'" '+extra+'>'+(symbol?icon(symbol):'')+label+'</button>';
const field=(id,label,limit,placeholder,value='',rows=3)=>'<label for="'+id+'">'+label+'</label><textarea id="'+id+'" maxlength="'+limit+'" rows="'+rows+'" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea>';
function beep(kind='click'){
 if(!sound||kind==='tick')return;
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
 const soundButton=hexagon('sound',sound?'volume':'mute',sound?'Mute sound':'Enable sound');
 const guide='<button class="how" data-act="help">'+icon('book')+'How to play</button>';
 const left=state?'<div class="brand">'+logotype()+'</div>':guide;
 const right=state?hexagon('help','book','How to play')+soundButton+hexagon('leave','exit',isHost()&&!single?'Close room':'Leave game'):soundButton+profileButton();
 bar.innerHTML=left+'<div class="toolrow">'+right+'</div>';
}
function home(){
 document.body.className='home';head();
 main.innerHTML='<section class="title-screen"><div class="welcome">'+
 '<h1>'+stars()+logotype()+'</h1>'+
 '<p class="tagline">You write the rules.<br><em>Your friends are the reason for the small print.</em></p>'+
 '<div class="main-actions">'+btn('Multiplayer','multi','','people')+btn('Single player','solo','quiet','solo')+'</div></div></section>'+exampleStrip();
}
function closeModal(){mode='';modal.close();modal.innerHTML='';modal.className=''}
function dialog(title,body,next,wide=''){
 mode=next;modal.className=wide;
 modal.innerHTML='<div class="dialog-inner"><div class="between"><h2 id="dialog-title">'+title+'</h2>'+hexagon('close','x','Close')+'</div>'+body+'<div class="error" role="alert"></div></div>';
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function roomForm(){
 if(!accountData?.nickname)return enterGame('invite');
 nickname=accountData.nickname;
 dialog('Join room','<form id="enter"><label for="code">Room code</label><input id="code" required minlength="6" maxlength="6" autocapitalize="characters" autocomplete="off" placeholder="ABC123" value="'+esc(defaultRoom)+'"><button class="btn full" type="submit">Join room</button></form>','enter');
 $('#code').focus();
}
function help(){
 dialog('How to play','<div class="guide"><div>'+portrait('A')+'<div><h3>Client</h3><p>Write a clause that protects the brief. Close each loophole the Company finds.</p></div></div>'+
 '<div>'+portrait('B')+'<div><h3>Company</h3><p>Follow every word but spoil the plan. Find five different loopholes to win. Run out of time and the Client wins.</p></div></div></div>'+
 '<div class="example"><p>“Keep our robes in the hotel.”</p><p>“Guests may not take bathrobes home.”</p><p><em>“I posted mine to my tailor.”</em></p></div>'+
 '<p>The Client can accept a move or explain an objection. The Company can try again or ask the AI to decide. The clock pauses for review.</p><p class="meta">In single player, AI checks every move. Local rules are simplified for play.</p>'+btn('Got it','close','full'),'help','wide');
}
function listCases(){
 const filter=$('#search').value.trim().toLowerCase(),subject=$('#subject').value;
 const seen=new Set(state.unavailable),replays=$('#replays')?.checked||false;
 const chosen=zoneCases().filter(x=>seen.has(x.id)===replays&&(!subject||x.subject===subject)&&(!filter||(x.title+' '+x.subject+' '+x.brief).toLowerCase().includes(filter)));
 $('#results').innerHTML=chosen.map(x=>'<button class="choice" data-act="topic" data-id="'+x.id+'"><strong>'+esc(x.title)+'</strong><span class="meta">'+esc(x.subject)+' · Level '+x.level+'</span><span>'+esc(x.brief)+'</span></button>').join('')+(!chosen.length?'<p>No matching briefs.</p>':'');
 $('#results').scrollTop=0;
 const shuffle=modal.querySelector('[data-act="random"]');
 shuffle.disabled=replays||!chosen.length;
}
function cases(){
 const pool=zoneCases(),used=pool.filter(t=>state.unavailable.includes(t.id)).length;
 dialog('Choose a brief','<div class="filters"><input aria-label="Search briefs" type="search" placeholder="Search briefs" id="search"><div class="select"><select aria-label="Subject" id="subject"><option value="">All subjects</option>'+[...new Set(pool.map(c=>c.subject))].map(x=>'<option>'+esc(x)+'</option>').join('')+'</select>'+icon('down')+'</div></div>'+
 '<div class="toolbar">'+btn('Surprise me','random','small','shuffle')+(state.solo?'':btn('Write your own','custom','small quiet','edit'))+(used?'<label class="show-played"><input type="checkbox" id="replays" '+(used===pool.length?'checked':'')+'> Played</label>':'')+'</div><div id="results"></div>','cases','wide');
 listCases();$('#search').oninput=listCases;$('#subject').onchange=listCases;if($('#replays'))$('#replays').onchange=listCases;
}
function custom(){
 const c=state.topic.id?null:state.topic;
 dialog('Write a brief','<label for="ctitle">Title</label><input id="ctitle" maxlength="56" placeholder="The festival T-shirt" value="'+esc(c?.title)+'">'+field('cgoal','What does the Client want?',360,'Give both sides a clear goal.',c?.brief,4)+btn('Use this brief','saveTopic','full'),'custom');
}
function teamBox(t){
 const members=state.players.filter(p=>p.team===t),mine=player()?.team===t;
 return '<section class="team t'+t+(mine?' mine':'')+'"><div class="teamhd">'+portrait(t)+'<div><h3>'+teams[t]+'</h3><p class="meta">'+(t==='A'?'Write the clause':'Find loopholes')+'</p></div>'+
 (!single&&!mine?btn('Switch','switch','quiet small','','data-team="'+t+'" aria-label="Switch to '+teams[t]+'"'):'')+'</div>'+
 (!single?'<div class="roster">'+(members.map(p=>'<div class="member">'+(validPhoto(p.photo)?'<img class="team-photo" alt="" src="'+p.photo+'">':'')+(p.id===state.host?icon('crown'):'')+'<span>'+esc(p.name)+(p.id===selfId?' (you)':'')+(p.away?' · away':'')+'</span>'+(isHost()&&p.id!==selfId?'<button class="kick" data-act="kick" aria-label="Remove '+esc(p.name)+'" data-id="'+p.id+'">'+icon('x')+'</button>':'')+'</div>').join('')||'<span class="meta">Waiting for a player…</span>')+'</div>':'')+'</section>';
}
function multiplayer(){
 dialog('Multiplayer','<div class="mode-list">'+btn('Create room','create','full','add')+btn('Join room','join','quiet full','people')+'<div class="divider">or</div><button class="textbtn" data-act="single">Play on one device</button></div>','multi');
}
function zoneCases(zone=state.zone){return zone?briefs.filter(x=>x.zone===zone):briefs}
function chooseRegion(zone){
 if(!isHost())return toast('The host chooses the location.');
 if(zone!==state.zone)act('region',{zone});
}
function sourceNote(t){
 return t?.citation?'<a class="source" href="'+esc(t.url)+'" target="_blank" rel="noopener noreferrer">'+esc(t.citation)+' ↗</a>':'';
}
function rule(t){
 return t.rule?'<div class="localrule"><strong>'+esc(regions[t.zone])+' · Local rule</strong><p>'+esc(t.rule)+'</p>'+(state.phase==='lobby'?sourceNote(t):'')+'</div>':'';
}
function topicCard(editable=false){
 const t=state.topic,pool=zoneCases(),fresh=pool.filter(b=>!state.unavailable.includes(b.id));
 const exhausted=state.replay&&state.remainingCount===0&&!state.picked;
 const tools=editable?'<div class="case-tools">'+(fresh.some(x=>x.id!==t.id)?'<button class="textbtn" data-act="random">'+icon('shuffle')+'Shuffle</button>':'')+'<button class="textbtn" data-act="cases">'+icon('book')+'Browse</button></div>':'';
 return '<section class="case">'+(exhausted?'<h3>All played!</h3><p>Choose a new location or pick a brief to replay.</p>':
 '<h3>'+esc(t.title)+'</h3><p>'+esc(t.brief)+'</p>'+rule(t))+
 '<div class="case-info"><span class="meta">'+(exhausted?'':state.replay?'Played':t.level?'Level '+t.level:'Custom')+'</span>'+tools+'</div></section>';
}
function placeMap(){
 const n=state.remainingCount??zoneCases().length;
 return '<div class="atlas"><div class="atlashead"><div class="select"><select aria-label="Jurisdiction" id="zone" '+(!isHost()?'disabled':'')+'><option value="">Worldwide</option>'+Object.entries(regions).map(([id,name])=>'<option value="'+id+'" '+(state.zone===id?'selected':'')+'>'+name+'</option>').join('')+'</select>'+icon('down')+'</div><span class="meta">'+n+' unplayed</span></div><div class="globe">'+worldMap(state.zone)+'</div></div>';
}
function soloTeams(){
 return '<div class="teams" role="group" aria-label="Play as">'+['A','B'].map(t=>'<button class="pickteam '+(state.solo===t?'chosen':'')+'" aria-pressed="'+(state.solo===t)+'" data-act="role" data-role="'+t+'">'+portrait(t)+'<span><b>'+teams[t]+'</b><small>'+(t==='B'?'Find loopholes':'Write the clause')+'</small></span>'+icon('check')+'</button>').join('')+'</div>';
}
function lobby(){
 const host=isHost(),ready=single||['A','B'].every(t=>state.players.some(p=>p.team===t&&!p.away)),bot=state.solo;
 const clockControl='<div class="clocksetting">'+icon('time')+'<label for="limit">Time per round</label>'+(host?'<div class="select"><select id="limit">'+[30,60,90,120,180,300].map(n=>'<option value="'+n+'" '+(n===state.seconds?'selected':'')+'>'+timeString(n)+'</option>').join('')+'</select>'+icon('down')+'</div>':timeString(state.seconds))+'</div>';
 return '<section class="panel lobby"><div class="lobbyhd"><h2>'+(single?bot?'Single player':'Pass and play':'<button class="roomcode" data-act="copyCode" aria-label="Copy room code '+code+'">'+code+icon('copy')+'</button>')+'</h2>'+(single?'':btn('Copy invite link','invite','small quiet','link'))+'</div>'+(!single?'<div class="net meta" id="status">'+esc(peerStatus().message)+'</div>':'')+
 '<div class="setupgrid">'+placeMap()+topicCard(host)+'</div>'+
 '<div class="setupbottom">'+(bot?soloTeams():'<div class="teams">'+teamBox('A')+teamBox('B')+'</div>')+'<div class="startblock">'+clockControl+(host?btn(state.replay?(state.picked?'Replay brief':'Choose replay'):'Start game','start','full','',ready?'':'disabled'):'<p class="meta">Waiting for the host…</p>')+'</div></div>'+(bot?'<p class="botnote meta">The first AI check may download about 550 MB.</p>':'')+'</section>';
}
function remaining(){return Math.max(0,Math.ceil((state.phase==='hunt'?state.until-Date.now()-delta:state.left)/1000))}
function tick(){
 if(!state||!$('#clock'))return;
 const n=remaining();$('#clock').textContent=timeString(n);
 $('#clock').parentElement.classList.toggle('urgent',state.phase==='hunt'&&n<=10);
}
function clock(){
 return ['draft','over'].includes(state.phase)?'':'<span class="clock">'+icon('time')+'<span id="clock">'+timeString(remaining())+'</span>'+(state.phase!=='hunt'?'<small>Paused</small>':'')+'</span>';
}
function quote(label,text,style=''){
 return '<div class="quote '+style+'"><strong>'+label+'</strong><p>'+esc(text)+'</p></div>';
}
function roundView(){
 const r=state,p=r.phase,my=active(),role=sideFor(r),step=r.rounds.length,t=r.topic;
 const title=p==='draft'?(step?'Close the loophole.':'Put it in writing.'):
   p==='hunt'?(my?'How would you get round it?':'Will it hold?'):p==='review'?'Does it count?':p==='reject'&&!r.solo?'The Client objects.':
   p==='ruling'?(r.verdict.valid?'That counts.':'The clause holds.'):(p==='robotError'||p==='reject'?'Review paused.':'AI review');
 const waiting=text=>'<div class="wait" role="status"><i></i>'+text+'</div>';
 let out='<div class="between turn"><span>'+esc(t.title)+'</span>'+clock()+'</div>'+
 '<h2'+(['hunt','ruling'].includes(p)?' class="italic"':'')+'>'+title+'</h2>'+
 '<p class="brief">'+esc(t.brief)+'</p>'+rule(t);
 if(p==='draft'){
   if(step)out+=quote('Loophole',r.rounds.at(-1).move,'accent');
   if(my)out+=field('draft',step?'Revised clause':'Your clause',1200,step?'Cover the last move…':'Write the Client’s terms…',r.contract,4)+'<div class="foot">'+btn('Seal clause','publish','','','disabled')+'</div>';
   else out+=(step?quote('Previous clause',r.contract):'')+waiting('The Client is drafting…');
   return out;
 }
 out+=quote('Clause',r.contract,'clause');
 if(p==='robotError')return out+'<p class="hint">The computer couldn’t start. The timer is paused.</p><div class="actions">'+btn('Game setup','reset','quiet')+btn('Try again','robotRetry')+'</div>';
 if(p==='hunt'){
   if(my)out+=field('move','Your loophole',400,'Find a gap in the wording…')+'<div class="foot"><button data-act="giveup" class="textbtn">Concede</button>'+btn('Play loophole','submit','','','disabled')+'</div>';
   else out+=waiting('<span id="thinking">The Company is looking for a loophole…</span>');
   return out;
 }
 out+=quote('Loophole',r.move,'accent');
 if(p==='review'){
   if(my)out+='<div class="actions">'+btn('Object','object','quiet')+btn('That counts','accept','positive','check')+'</div>';
   else out+=waiting('The Client is deciding…');
   return out;
 }
 if(r.objection)out+=quote('Objection',r.objection,'objection');
 if(p==='reject'&&r.solo)return out+'<p class="hint">'+esc(r.aiError||'Continue when you’re ready.')+'</p><div class="actions">'+btn('Game setup','reset','quiet')+btn('Retry AI check','soloJudge')+'</div>';
 if(p==='reject'){
   if(my)out+=(r.aiError?'<p class="hint">'+esc(r.aiError)+'</p>':'')+'<div class="actions">'+btn('Accept & retry','retry','quiet')+btn('Ask for a ruling','appeal','','gavel')+'</div>';
   else out+=waiting('The Company can retry or appeal…');
 }else if(p==='appeal'){
   out+=waiting('<span id="progress">'+esc(progressText||'Reviewing the wording…')+'</span>')+(r.juror===selfId||my&&Date.now()+delta-r.askedAt>30000?btn(r.solo?'Pause review':'Cancel appeal','cancel','small quiet'):'');
 }else if(p==='ruling'){
   out+='<p class="ruling '+(r.verdict.valid?'yes':'no')+'">'+esc(r.verdict.reason)+'</p>';
   out+=(my||r.solo)?btn(r.verdict.valid?'Move one space':'Resume round','continue','full'):waiting('Waiting for the Company…');
 }
 return out;
}
function gameScreen(moved=false){
 const r=state,pos=r.rounds.length,ended=r.phase==='over',msg=r.chat.at(-1),unread=msg&&msg.at>lastSeenChat&&msg.id!==selfId;
 const side=r.solo||(single?(ended?r.win:sideFor(r)):player()?.team);
 const who=single&&!r.solo?teams[side]:teams[side]+' · '+(ended?pos+'/5':r.phase==='appeal'||r.phase==='ruling'?'Round '+(pos+1):active()?'Your turn':r.solo?'Computer’s turn':'Their turn');
 const wide=ended||r.phase==='ruling'||(r.phase==='draft'&&pos>0);
 const track='<div class="match-head"><span class="identity">'+portrait(side)+who+'</span><div class="strip">'+hexagon('history','history','Match history')+(!single?hexagon('chat','chat','Team notes'+(unread?' · unread':'')):'')+'</div></div>'+board(pos,wide,moved&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
 const result='<div class="ending">'+stars()+'<h2>'+(r.solo===r.win?'You win!':r.win==='A'?'The Client wins.':'The Company wins.')+'</h2><p>'+esc(r.reason)+'</p>'+
   '<div class="actions">'+(isHost()?btn('Rematch','reset',''):'')+btn('Home','leave','quiet')+'</div><button hidden id="sync-game" data-act="sync" class="textbtn">Retry save</button></div>';
 return '<section class="panel match'+(ended?' ended':'')+'">'+track+(ended?result+(r.verdict&&r.win==='B'?quote('Final ruling',r.verdict.reason,'ruling yes'):'')+sourceNote(r.topic):'<div class="play">'+roundView()+'</div>')+'</section>';
}
function validateAction(){
 for(const [id,name,min] of [['draft','publish',5],['move','submit',4],['reason','reject',4]]){
   const field=$('#'+id),button=$('[data-act="'+name+'"]');
   if(!field||!button)continue;
   const val=field.value.trim();
   const repeated=id==='draft'?state.rounds.some(a=>normal(a.contract)===normal(val)):id==='move'&&state.attempts.some(a=>normal(a.move)===normal(val));
   button.disabled=val.length<min||!!repeated;
   button.title=repeated?'Try different wording.':val.length<min?'Use at least '+min+' characters.':'';
 }
}
function playedKey(){return 'played:'+accountId}
function playedIds(){
 let stored=[];
 try{const a=JSON.parse(safeGet(playedKey(),'localStorage'));if(Array.isArray(a))stored=a}catch{}
 // Existing Firebase results have unique titles and regions, including pre-redesign games.
 const games=new Set(Object.values(accountData?.games||{}).map(g=>g.title+'|'+g.region));
 const ids=new Set(stored);
 for(const b of briefs)if(games.has(b.title+'|'+(b.zone||'Worldwide')))ids.add(b.id);
 return [...ids].filter(id=>briefsById.has(id));
}
function rememberBrief(){
 if(!accountId||state.phase==='lobby'||!state.topic?.id||!briefsById.has(state.topic.id))return;
 const ids=new Set(playedIds());ids.add(state.topic.id);
 save(playedKey(),JSON.stringify([...ids]),'localStorage');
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
   if(previous?.gameId!==state.gameId||!previous)rememberBrief();
   if(modal.open)closeModal();
   window.scrollTo(0,0);
   if(state.phase==='over'){if(previous)beep('win');recordResult(state)}
   if(state.phase!=='appeal'){controller?.abort();controller=null;progressText=''}
 }
 document.body.className=state.phase==='lobby'?'waiting':'playing';head();
 if(mode==='chat')chatMessages();
 main.innerHTML=state.phase==='lobby'?lobby():gameScreen((previous?.rounds?.length||0)<state.rounds.length);
 if(draft){
   const t=document.getElementById(draft[0]);if(t){t.value=draft[1];if(draft[5])t.focus({preventScroll:true});t.setSelectionRange(draft[2],draft[3]);t.scrollTop=draft[4]}
 }
 tick();validateAction();if(changed)driveSolo();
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
 const submitBtn=$('#enter .btn')||$('#modal [data-act=create]');if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='Connecting…'}
 try{
   const reply=await network({action:join?'join':'create',single,solo,code,token,name:nickname,photo:accountData.photo,played:playedIds()});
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
    if($('#search')?.value.trim()){
      const options=[...modal.querySelectorAll('[data-act="topic"]')].map(x=>x.dataset.id);
      const pool=options.length>1?options.filter(id=>id!==state.topic.id):options;
      if(pool.length)act('topic',{id:pool[Math.floor(Math.random()*pool.length)]});
    }else act('random',{subject:$('#subject')?.value||''});
    break;
  }
  case 'start':
    if(sound)try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume()}catch{}
    if(state.replay&&!state.picked&&zoneCases().every(x=>state.unavailable.includes(x.id))){cases();break}
    act('start',{id:state.topic.id,replay:state.replay});break;
  case 'object':
    dialog('Your objection',field('reason','Why doesn’t it count?',350,'Quote the clause or explain the problem…','',3)+btn('Send objection','reject','full','','disabled'),'objection');
    $('#reason').focus();break;
  case 'kick':act('kick',{id:b.dataset.id});break;
  case 'leave':if(single&&['over','lobby'].includes(state.phase))quit();else confirmChoice(isHost()&&!single?'Close the room?':'Leave game?',isHost()&&!single?'This ends the session for everyone.':'Your place in this match will be lost.','quit',isHost()&&!single?'Close room':'Leave');break;
  case 'quit':quit();break;
  case 'publish':act('publish',{text:$('#draft').value});break;
  case 'submit':act('submit',{text:$('#move').value});break;
  case 'reject':act('reject',{text:$('#reason').value});break;
  case 'appeal':confirmChoice('Ask the AI judge?','The ruling is final for this move. The first check may download about 550 MB.','judge','Ask for a ruling');break;
  case 'judge':appeal();break;
  case 'cancel':act('cancel');break;
  case 'giveup':confirmChoice('Concede the match?','The Client will win.','concede','Concede');break;
  case 'concede':act('giveup');break;
  case 'history':historyLog();break;
  case 'chat':teamChat();break;
  case 'accept':case 'retry':case 'continue':case 'reset':act(action);break;
 }
}
document.addEventListener('input',validateAction);
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');
 if(b&&!b.disabled){handle(b.dataset.act,b)}
 if(e.target===modal&&modal.open){const rect=modal.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeModal()}
});
document.addEventListener('submit',async e=>{
 e.preventDefault();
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
       const res=single?dispatch({action:'create',code,token,restore:true,played:playedIds()}):await remoteCall({action:'create',code,token,restore:true,played:playedIds()});
       update(res);
     }else update(await remoteCall({action:'join',code,token,name:prior.name,played:playedIds()}));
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
