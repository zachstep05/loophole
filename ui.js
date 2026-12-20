// Public web app configuration. Access to profiles is controlled by Firebase rules.
let accountData=null, accountId='', authReady=false, prospectiveNick='', authIssue='', gameStore, databaseAPI, signAPI, loginService, stopAccount;
const personalConfig={
 apiKey:'AIzaSyAV4qj6CshAT1HwRbiBbAxvYSitZdvzt_4',
 authDomain:'loophole-9960d.firebaseapp.com',
 databaseURL:'https://loophole-9960d-default-rtdb.europe-west1.firebasedatabase.app',
 projectId:'loophole-9960d',
 appId:'1:177540027939:web:eb02e7f2f0b5841495c396'
};
function profileButton(){
 if(state)return '';
 if(!accountData?.nickname)return '';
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
function showEntry(title,body){
 if(modal.open)closeModal();
 mode='auth';
 document.body.className='entry';
 bar.innerHTML='';
 main.innerHTML='<section class="entry-page">'+
  '<div class="entry-logo"><h1>'+logotype()+'</h1></div>'+
  '<div class="login-sheet"><h2>'+esc(title)+'</h2>'+body+'<div role="alert" class="error"></div></div></section>';
}
function authPage(kind='login'){
 if(authIssue){
   showEntry('Connection issue','<p>'+esc(authIssue)+'</p>'+btn('Try again','reconnect','full'));return;
 }
 if(!authReady){
   showEntry('Signing in','<div class="wait"><i></i>Checking your account…</div>');return;
 }
 if(accountData?.nickname){home();return}
 if(accountId){
   showEntry('Choose a nickname','<p>This is how other players will see you.</p><form id="setup-account"><label for="first-nick">Nickname</label><input id="first-nick" required maxlength="20" autocomplete="nickname" value="'+esc(prospectiveNick)+'" placeholder="Choose a name"><button class="btn full">Save and continue</button></form><button class="textbtn auth-switch" data-act="signout">Sign out</button>');
   $('#setup-account').onsubmit=async e=>{
     e.preventDefault();e.stopPropagation();
     const form=e.currentTarget;
     form.querySelector('button').disabled=true;
     try{await updateAccount({nickname:$('#first-nick').value,photo:''});if(mode==='auth')await finishAuth()}
     catch(err){toast(err.message);form.querySelector('button').disabled=false}
   };
   return;
 }
 const create=kind==='create',reset=kind==='reset';
 const nick=create?'<label for="signup-nick">Nickname</label><input id="signup-nick" maxlength="20" autocomplete="nickname" placeholder="Choose a name" required>':'';
 const pass=reset?'':'<label for="auth-pass">Password</label><input type="password" id="auth-pass" autocomplete="'+(create?'new':'current')+'-password" minlength="6" required placeholder="At least 6 characters">';
 const title=reset?'Reset password':create?'Create account':'Sign in';
 showEntry(title,(reset?'<p>Enter your email to get a password reset link.</p>':'<button class="btn full google" id="google-sign" type="button"><span aria-hidden="true">G</span>Continue with Google</button><div class="divider">or use email</div>')+
 '<form id="sign-form">'+nick+'<label for="auth-email">Email</label><input type="email" id="auth-email" autocomplete="email" required placeholder="you@example.com">'+pass+
 (!reset&&!create?'<button type="button" class="textbtn forgot" data-act="forgot">Forgot password?</button>':'')+
 '<button class="btn full" type="submit">'+(reset?'Send reset link':title)+'</button></form>'+
 '<button class="textbtn auth-switch" data-act="'+(create||reset?'login':'register')+'">'+(create||reset?'Back to sign in':'Create an account')+'</button>');
 const work=async google=>{
  const buttons=[...main.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
  try{
   const email=$('#auth-email').value.trim(),password=$('#auth-pass')?.value;
   prospectiveNick='';
   if(google){const provider=new signAPI.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});await signAPI.signInWithPopup(loginService,provider)}
   else if(reset){
    await signAPI.sendPasswordResetEmail(loginService,email);
    showEntry('Check your email','<p>If that email has an account, you’ll receive a reset link.</p>'+btn('Back to sign in','login','full'));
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
 prospectiveNick='';save('session','');save('host','');
 await signAPI.signOut(loginService);if(modal.open)closeModal();
}
function enterGame(target){
 if(!accountId||!accountData?.nickname){authPage();return}
 nickname=accountData.nickname;
 if(target==='solo')launch(false,true,true);
 else if(target==='multi')multiplayer();
 else if(target==='invite')roomForm(true);
 else if(target==='account')openProfile();
}
let restored=false;
async function finishAuth(){
 if(!accountId||!accountData?.nickname)return;
 nickname=accountData.nickname;
 authReady=true;
 mode='';
 home();
 if(!restored){restored=true;await restoreGame()}
}
function accountChange(user){
 stopAccount?.();stopAccount=null;
 const old=accountId;
 accountData=null;accountId=user?.uid||'';
 authIssue='';
 if(state&&old!==accountId)quit();
 if(!user){
   restored=true;
   authReady=true;
   authPage();
   return;
 }
 authReady=false;
 authPage();
 const id=accountId;
 let first=true;
 stopAccount=databaseAPI.onValue(databaseAPI.ref(gameStore,'players/'+id),async snap=>{
   if(accountId!==id)return;
   const d=snap.val()||{};
   accountData={nickname:d.nickname||'',photo:validPhoto(d.photo)?d.photo:'',games:d.games||{}};
   if(!first){
     if(accountData.nickname){nickname=accountData.nickname;head()}
     return;
   }
   first=false;
   if(!accountData.nickname&&prospectiveNick){
     try{await updateAccount({nickname:prospectiveNick,photo:''})}catch{}
   }
   if(accountId!==id)return;
   authReady=true;prospectiveNick='';
   if(!accountData.nickname){authPage();return}
   await finishAuth();
 },()=>{
   if(accountId!==id)return;
   authReady=true;authIssue='Could not open your profile. Reconnect to load your game history.';authPage()
 });
}
async function startAccounts(){
 const root='https://www.gstatic.com/firebasejs/12.5.0/';
 try{
  const [base,auth,database]=await Promise.all(['app','auth','database'].map(mod=>import(root+'firebase-'+mod+'.js')));
  signAPI=auth;databaseAPI=database;
  const app=base.initializeApp(personalConfig);
  gameStore=database.getDatabase(app);loginService=auth.getAuth(app);
  auth.onAuthStateChanged(loginService,accountChange);
 }catch(e){authReady=true;authIssue='Firebase could not connect. Check your connection and reload the game.';authPage()}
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
  const thresholds = [0,30,100,250,500,1000];
  const records = Object.values(games || {}).filter(g => g?.role === role);
  const played = records.length, wins = records.filter(g => g.win === true).length;
  const xp = 10 * played + 20 * wins;
  const level = thresholds.filter(n => xp >= n).length;
  return {level,xp,played,wins,start:thresholds[level-1],next:thresholds[level] ?? null};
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
  const roleName = t => teams[t];
  const date = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'});
  const fmt = n => n.toLocaleString('en-GB');
  function track(t) {
    const r = profileRank(games,t);
    const progress = r.next ? Math.round(100*(r.xp-r.start)/(r.next-r.start)) : 100;
    return '<section class="pf-track pf-'+t+'" aria-label="'+roleName(t)+'">'+
      '<div class="pf-trackhead">'+portrait(t)+'<div class="pf-role">'+
        '<strong>'+roleName(t)+'</strong><span>Level '+r.level+' · '+fmt(r.xp)+' XP</span></div>'+
        '<div class="pf-counts"><span><b>'+fmt(r.wins)+'</b> '+(r.wins===1?'win':'wins')+'</span><span><b>'+fmt(r.played)+'</b> played</span></div></div>'+
      '<div class="pf-meter" role="progressbar" aria-label="'+roleName(t)+' level progress" aria-valuenow="'+progress+
        '" aria-valuetext="Level '+r.level+', '+fmt(r.xp)+' XP, '+progress+'%"><span style="width:'+progress+'%"></span></div></section>';
  }
  function historyItem(g) {
    const d = new Date(g.at);
    const place = ['EW','UK'].includes(g.region) ? 'UK'
      : typeof regions !== 'undefined' && Object.hasOwn(regions,g.region) ? regions[g.region] : g.region;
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


// Short prompts help people start writing without suggesting the solution.
function writingHint(room,role) {
  const step=Math.min(room.rounds?.length||0,4);
  if(role==='A')return [
    'Start with “The Client must…” and name one action.',
    'Close the last gap with “This must include…”',
    'Define a tricky word. “In this clause, … means …”',
    'How could the Company check that the Client complied?',
    'Check all four moves. What does your clause still allow?'
  ][step];
  const last=room.attempts?.at(-1);
  if(last&&!last.valid&&last.step===step+1)
    return 'Quote the words that allow your move. Why do they fit?';
  return [
    'Try “I can follow the clause by… and still…”',
    'What can you still do under the new wording?',
    'Could a phrase mean two things? “I read … to mean …”',
    'Try “I can do everything asked and the Company still…”',
    'What makes this loophole different from the last four?'
  ][step];
}


'use strict';
const $=s=>document.querySelector(s), main=$('#main'),bar=$('#bar'),modal=$('#modal');
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const teams={A:'Company',B:'Client'};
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
 const t=modal.open?modal.querySelector('.error'):mode==='auth'?$('.entry .error'):$('#toast');if(!t)return;
 t.textContent=msg;t.classList.add('show');clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{t.classList.remove('show');t.textContent=''},4600);
}
function head(){
 if(mode==='auth'||!accountData?.nickname){bar.innerHTML='';return}
 if(!state||state.phase==='lobby')document.title='Loophole';
 const soundButton=hexagon('sound',sound?'volume':'mute',sound?'Mute sound':'Enable sound');
 const guide='<button class="how" data-act="help">'+icon('book')+'How to play</button>';
 const left=state?'<div class="brand">'+logotype()+'</div>':guide;
 const right=state?hexagon('help','book','How to play')+soundButton+hexagon('leave','exit',isHost()&&!single?'Close room':'Leave game'):soundButton+profileButton();
 bar.innerHTML=left+'<div class="toolrow">'+right+'</div>';
}
function home(){
 if(!authReady||!accountData?.nickname){authPage();return}
 document.body.className='home';head();
 main.innerHTML='<section class="title-screen"><div class="welcome">'+
 '<h1>'+logotype()+'</h1>'+ 
 '<p class="tagline">Write the rules. Find the loopholes.</p>'+ 
 '<div class="main-actions">'+btn('Multiplayer','multi','','people')+btn('Single player','solo','quiet','solo')+'</div>'+(defaultRoom&&new URLSearchParams(location.search).get('room')?btn('Join room '+defaultRoom,'join','invite-home quiet','link'):'')+'</div></section>';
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
 dialog('How to play','<div class="guide"><div>'+portrait('A')+'<div><h3>Company</h3><p>Write a clause for the Client. Close each loophole they find.</p></div></div>'+
 '<div>'+portrait('B')+'<div><h3>Client</h3><p>Follow the clause and the local rule. Show how the Company still loses out.</p></div></div></div>'+
 '<div class="example"><p><strong>Hotel</strong> “Guests may not take bathrobes home.”</p><p><strong>Guest</strong> “I took mine to work. The rule only mentions home.”</p><p><strong>Hotel</strong> “Bathrobes must stay in the hotel.”</p></div>'+
 '<p>If the Company objects, revise your argument or ask the judge. In solo games, the judge checks every move.</p>'+
 '<p><strong>Five different loopholes win the game for the Client. If time runs out, the Company wins.</strong></p>'+
 '<p class="meta">Local rules are simplified for play.</p>'+btn('Got it','close','full'),'help','wide');
}
function party(t,side){return side==='A'?t?.company:t?.client}
function positions(t,compact=false){
 if(!t.client||!t.company)return '<p>'+esc(t.brief)+'</p>';
 return '<div class="positions">'+['A','B'].map(side=>{
  const name=esc(party(t,side)),tag=compact?'<span class="sr-only">'+teams[side]+' · </span>':teams[side]+' · ';
  return '<div class="position side-'+side+'"><strong>'+tag+name+'</strong> <p>'+esc(side==='A'?t.brief:t.aim)+'</p></div>';
 }).join('')+'</div>';
}
function roleInfo(side){
 const name=party(state.topic,side);
 return (name?'<span class="actor-name">'+esc(name)+'</span>':'')+(side==='A'?'Write the clause':'Find loopholes');
}
function teamBox(t){
 const members=state.players.filter(p=>p.team===t),mine=player()?.team===t;
 return '<section class="team t'+t+(mine?' mine':'')+'"><div class="teamhd">'+portrait(t)+'<div><h3>'+teams[t]+'</h3><p class="meta">'+roleInfo(t)+'</p></div>'+
 (!single&&!mine?btn('Switch','switch','quiet small','','data-team="'+t+'" aria-label="Switch to '+teams[t]+'"'):'')+'</div>'+
 (!single?'<div class="roster">'+(members.map(p=>'<div class="member">'+(validPhoto(p.photo)?'<img class="team-photo" alt="" src="'+p.photo+'">':'')+(p.id===state.host?icon('crown'):'')+'<span>'+esc(p.name)+(p.id===selfId?' (you)':'')+(p.away?' · away':'')+'</span>'+(isHost()&&p.id!==selfId?'<button class="kick" data-act="kick" aria-label="Remove '+esc(p.name)+'" data-id="'+p.id+'">'+icon('x')+'</button>':'')+'</div>').join('')||'<span class="meta">Waiting for a player…</span>')+'</div>':'')+'</section>';
}
function multiplayer(){
 dialog('Multiplayer','<div class="mode-list">'+btn('Create room','create','full','add')+btn('Join room','join','quiet full','people')+'<div class="divider">or</div><button class="textbtn" data-act="single">Play on one device</button></div>','multi');
}
function chooseRegion(zone){
 if(!isHost())return toast('The host chooses the location.');
 act('region',{zone:state.mapChoice===zone?null:zone});
}
function sourceNote(t){
 return t?.citation?'<a class="source" href="'+esc(t.url)+'" target="_blank" rel="noopener noreferrer">'+esc(t.citation)+' ↗</a>':'';
}
function rule(t){
 if(!t.rule)return '';
 const label=state.setup==='brief'&&t.zone===state.zone?'Local rule':esc(regions[t.zone])+' · Local rule';
 return '<details class="localrule"><summary><strong>'+label+'</strong>'+icon('down')+'</summary>'+
  '<div><p>'+esc(t.rule)+'</p>'+sourceNote(t)+'</div></details>';
}
function backButton(label){
 return isHost()?'<button class="back" data-act="back" aria-label="Back to '+label+'">'+icon('arrow')+'<span><span class="back-prefix">Back to </span>'+label+'</span></button>':'';
}
function roomTools(){
 if(single)return '';
 return '<div class="room-tools"><button class="roomcode" data-act="copyCode" aria-label="Copy room code '+code+'">'+code+icon('copy')+'</button>'+
 '<button class="textbtn" data-act="invite">'+icon('link')+'Copy invite link</button><span class="net meta" id="status">'+esc(peerStatus().message)+'</span></div>';
}
function placeMap(){
 const host=isHost(),choice=state.mapChoice??null;
 const controls=host?'<div class="map-controls">'+
  '<button type="button" class="textbtn pick-country" data-act="randomRegion">'+icon('dice')+'Random</button>'+
  '<button type="button" class="btn next-region" data-act="nextRegion" '+(choice===null?'disabled':'')+'>Next step'+icon('arrow')+'</button></div>':'';
 return '<section class="atlas"><header><h2>Where are we playing?</h2>'+
  '<p aria-live="polite" class="'+(choice?'picked-place':'')+'">'+(choice?esc(regions[choice]):host?'Choose from the countries below.':'The host is choosing a location…')+'</p></header>'+
  '<div class="globe" '+(host?'':'inert')+'>'+worldMap(choice)+'</div>'+controls+'</section>';
}
function setupFooter(action,extra=''){
 const status=action||'<span class="meta">Waiting for the host…</span>';
 return '<footer class="setup-footer"><div class="location" aria-live="polite">'+countryFlag(state.zone)+
  '<div>'+esc(regions[state.zone])+(extra?'<small>'+esc(extra)+'</small>':'')+'</div></div>'+status+'</footer>';
}
function difficultyStage(){
 const host=isHost(),level=state.difficulty;
 const steps=difficulties.map(n=>'<button type="button" data-act="setDifficulty" data-level="'+n+'" aria-pressed="'+(n===level)+'" '+(host?'':'disabled')+'>'+n+'</button>').join('');
 return '<section class="panel setup difficulty-stage"><div class="setup-paper" aria-hidden="true"></div><div class="setup-content"><h2>'+(host?'Choose your difficulty':'Choosing difficulty…')+'</h2>'+
 '<div class="level-control" style="--fraction:'+((level-1)*25)+'%">'+
 '<input type="range" id="difficulty" aria-label="Difficulty" min="1" max="5" step="1" value="'+level+'" '+(host?'':'disabled')+'>'+
 '<div class="level-ticks">'+steps+'</div><div class="level-ends"><span>Easy</span><span>Hard</span></div></div></div></section>'+
 setupFooter(host?btn('Next step'+icon('arrow'),'nextDifficulty'):'',state.remainingCount?state.remainingCount+' new brief'+(state.remainingCount===1?'':'s'):'All played');
}
function nearestDifficulty(value){
 const levels=levelsFor(state.zone);
 return levels.sort((a,b)=>Math.abs(a-value)-Math.abs(b-value)||Math.abs(b-state.difficulty)-Math.abs(a-state.difficulty))[0];
}
function previewDifficulty(input){
 const level=nearestDifficulty(+input.value);
 const section=input.closest('.level-control');
 section.style.setProperty('--fraction',((level-1)*25)+'%');
 section.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.level===level)));
}
function setDifficulty(value){
 if(!isHost()||state.setup!=='difficulty')return;
 const level=nearestDifficulty(value);
 const slider=$('#difficulty');
 if(slider)slider.value=String(level);
 if(level!==state.difficulty)act('difficulty',{level});
}
function briefRule(t){
 // The hidden copy still takes up its natural height, including wrapped citations.
 return '<div class="rule-slot"><button class="rule-toggle" type="button" data-act="toggleRule" aria-controls="local-copy" aria-expanded="false"><strong>Local rule</strong>'+icon('down')+'</button>'+
  '<div class="rule-copy" id="local-copy" aria-hidden="true" inert><p>'+esc(t.rule)+'</p>'+sourceNote(t)+'</div></div>';
}
function toggleRule(button){
 const expanded=button.getAttribute('aria-expanded')!=='true',copy=$('#local-copy');
 button.setAttribute('aria-expanded',String(expanded));
 copy.setAttribute('aria-hidden',String(!expanded));
 copy.inert=!expanded;
}
function briefStage(){
 const t=state.topic,host=isHost(),exhausted=state.replay&&!state.remainingCount&&!state.picked;
 const shuffle=host?'<button class="textbtn shuffle" data-act="'+(exhausted?'shufflePlayed':'random')+'">'+icon('shuffle')+'Shuffle</button>':'';
 const body=exhausted?'<div class="empty-level"><h2>All played!</h2><p>Try another difficulty or shuffle past briefs.</p></div>':
  '<article class="brief-reveal"><div class="illustrated-title">'+briefArt(t)+'<h2 aria-live="polite">'+esc(t.title)+'</h2></div>'+positions(t)+briefRule(t)+'</article>';
 return '<section class="panel setup brief-stage"><div class="setup-paper" aria-hidden="true"></div><div class="setup-content">'+shuffle+body+'</div></section>'+
  setupFooter(host?(exhausted?btn('Change difficulty','back'):btn('Use this brief','chooseBrief')):'',!exhausted&&state.replay?'Played':'');
}
function soloTeams(){
 return '<div class="teams" role="group" aria-label="Play as">'+['A','B'].map(t=>'<button class="pickteam '+(state.solo===t?'chosen':'')+'" aria-pressed="'+(state.solo===t)+'" data-act="role" data-role="'+t+'">'+portrait(t)+'<span><b>'+teams[t]+'</b><small>'+roleInfo(t)+'</small></span>'+icon('check')+'</button>').join('')+'</div>';
}
function rolesStage(){
 const host=isHost(),bot=!!state.solo,shared=single&&!bot;
 const ready=single||['A','B'].every(t=>state.players.some(p=>p.team===t&&!p.away));
 const clockControl='<div class="clocksetting">'+icon('time')+'<label for="limit">Time per loophole</label>'+(host?'<div class="select"><select id="limit">'+[30,60,90,120,180,300].map(n=>'<option value="'+n+'" '+(n===state.seconds?'selected':'')+'>'+timeString(n)+'</option>').join('')+'</select>'+icon('down')+'</div>':timeString(state.seconds))+'</div>';
 const teamsBlock=shared?'':bot?soloTeams():'<div class="teams">'+teamBox('A')+teamBox('B')+'</div>';
 const start=host?btn(state.replay?'Replay brief':'Start game','start','','',ready?'':'disabled'):'';
 return '<section class="panel setup role-stage'+(shared?' shared':'')+'"><div class="setup-paper" aria-hidden="true"></div><div class="setup-content"><h2>'+(shared?'Pass and play':bot?'Choose your role':'Choose your side')+'</h2>'+
 '<details class="recap"><summary>'+esc(state.topic.title)+'</summary>'+positions(state.topic)+rule(state.topic)+'</details>'+
 teamsBlock+'<div class="startblock">'+clockControl+'</div></div></section>'+setupFooter(start);
}
function lobby(){
 const step=state.setup||'map';
 const stage=step==='map'?placeMap():step==='difficulty'?difficultyStage():step==='brief'?briefStage():rolesStage();
 const nav=step==='map'||!isHost()?'':'<nav class="setup-nav" aria-label="Setup controls">'+backButton({difficulty:'map',brief:'difficulty',roles:'brief'}[step])+'</nav>';
 return roomTools()+'<div class="setup-stage at-'+step+'">'+nav+stage+'</div>';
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
let openedTurn=-1,hintTurn=-1;
function matchBrief(t){
 const ruleTitle=t.url?'<a href="'+esc(t.url)+'" title="'+esc(t.citation)+'" target="_blank" rel="noopener noreferrer" aria-label="Local rule source: '+esc(t.citation)+'">Local rule ↗</a>':'<b>Local rule</b>';
 return '<aside class="match-brief" aria-label="Brief"><div class="match-title"><h3>'+esc(t.title)+'</h3><span>'+esc(regions[t.zone]||'')+'</span></div>'+positions(t,true)+
  (t.rule?'<p class="match-rule">'+ruleTitle+' '+esc(t.rule)+'</p>':'')+'</aside>';
}
function writer(id,label,limit,placeholder,value='',rows=3){
 const open=state.turn===hintTurn,starter=id==='reason'?'Try “That breaks the words … because …”':writingHint(state,sideFor(state));
 return '<div class="writer"><div class="between"><div class="writing-label" data-space="'+esc(starter)+'"><label for="'+id+'">'+label+'</label>'+
 '<p class="starter" id="starter" '+(open?'':'hidden')+'>'+esc(starter)+'</p></div>'+
 '<button type="button" data-act="hint" class="hint-toggle" aria-controls="starter" aria-expanded="'+open+'">'+icon('bulb')+'Hint</button></div>'+
 '<textarea id="'+id+'" maxlength="'+limit+'" rows="'+rows+'" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea></div>';
}
function flipHint(b){
 const panel=$('#starter');if(!panel)return;
 panel.hidden=!panel.hidden;
 hintTurn=panel.hidden?-1:state.turn;
 b.setAttribute('aria-expanded',String(!panel.hidden));
}
function handover(){
 const r=state,shared=single&&!r.solo;
 const letter=r.phase==='sealed';
 const what=letter?'clause':r.phase==='review'?'loophole':'objection';
 const title=shared?'Pass to the '+teams[sideFor(r)]+'.':active()?'The clause is ready.':'Clause sent.';
 return '<section class="handover">'+icon('letter')+'<h2>'+title+'</h2>'+
 (letter&&active()?'<p>Open the clause to start the clock.</p>':'')+
 (active()?btn('Reveal '+what,letter?'reveal':'uncover'):'<p>Waiting for the Client…</p>')+'</section>';
}
function faceDown(r){
 return r.phase==='sealed'||(single&&!r.solo&&['review','reject'].includes(r.phase)&&openedTurn!==r.turn);
}
function roundView(){
 const r=state,p=r.phase,my=active(),step=r.rounds.length;
 if(faceDown(r))return handover();
 const waiting=text=>'<div class="wait" role="status"><i></i>'+text+'</div>';
 const caption=(title)=>'<div class="between turn"><h2>'+title+'</h2>'+clock()+'</div>';
 const pending=text=>'<div class="between turn">'+waiting(text)+clock()+'</div>';
 const details='<details class="recap"><summary>View clause</summary><p>'+esc(r.contract)+'</p></details>';
 let out='';
 if(p==='draft'){
   out=my?caption(step?'Close the loophole.':'Write a rule for the Client.'):'';
   if(step)out+=quote('Last loophole',r.rounds.at(-1).move,'accent');
   if(my)out+=writer('draft',step?'Revised clause':'Your clause',1200,step?'Block the last move without losing your original rule…':'The Client must…',r.contract,4)+'<div class="foot">'+btn('Seal clause','publish','','','disabled')+'</div>';
   else out+=(step?details:'')+waiting('The Company is writing the clause…');
   return out;
 }
 if(p==='hunt'){
   out=(my?caption('Find a loophole.'):pending('<span id="thinking">The Client is looking for a loophole…</span>'))+quote('Clause',r.contract,'clause');
   const prior=r.attempts.at(-1);
   const retryMove=prior&&!prior.valid&&prior.step===step+1?prior.move:'';
   if(my)out+=writer('move','Your argument',400,'I can … because the clause only says …',retryMove)+'<div class="foot"><button data-act="giveup" class="textbtn">Concede</button>'+btn('Submit argument','submit','','','disabled')+'</div>';
   return out;
 }
 if(p==='robotError')return caption('Review paused.')+'<p class="hint">The computer couldn’t start. The timer is paused.</p><div class="actions">'+btn('Game setup','reset','quiet')+btn('Try again','robotRetry')+'</div>';
 if(p==='review'){
   out=(my?caption('Does it count?'):pending('The Company is reviewing your argument…'))+quote('Clause',r.contract,'clause')+quote('Client’s argument',r.move,'accent');
   if(my)out+='<div class="actions">'+btn('Object','object','quiet')+btn('Accept','accept','positive','check')+'</div>';
   return out;
 }
 if(p==='reject'&&r.solo)return caption('Review paused.')+'<p class="hint">'+esc(r.aiError||'Continue when you’re ready.')+'</p><div class="actions">'+btn('Game setup','reset','quiet')+btn('Retry AI check','soloJudge')+'</div>';
 if(p==='reject'){
   out=(my?caption('The Company objects.'):pending('The Client can revise or appeal…'))+quote('Clause',r.contract,'clause')+quote('Client’s argument',r.move,'accent')+quote('Objection',r.objection,'objection');
   if(my)out+=(r.aiError?'<p class="hint">'+esc(r.aiError)+'</p>':'')+'<div class="actions">'+btn('Revise argument','retry','quiet')+btn('Appeal','appeal','','gavel')+'</div>';
 }else if(p==='appeal'){
   out=pending('<span id="progress">'+esc(progressText||'Reviewing the wording…')+'</span>')+details+quote('Client’s argument',r.move,'accent')+(r.juror===selfId||my&&Date.now()+delta-r.askedAt>30000?btn(r.solo?'Pause review':'Cancel appeal','cancel','small quiet'):'');
 }else if(p==='ruling'){
   out=caption(r.verdict.valid?'That counts.':my?'Try again.':'The clause holds.')+details+quote('Client’s argument',r.move,'accent')+
    '<p class="ruling '+(r.verdict.valid?'yes':'no')+'">'+esc(r.verdict.reason)+'</p>'+
    ((my||r.solo)?btn(r.verdict.valid?(step===4?'Finish game':'Next round'):my?'Edit move':'Resume round','continue','full'):waiting('Waiting for the Client…'));
 }
 return out;
}
function gameScreen(){
 const r=state,pos=r.rounds.length,ended=r.phase==='over',msg=r.chat.at(-1),unread=msg&&msg.at>lastSeenChat&&msg.id!==selfId;
 const judging=['appeal','robotError'].includes(r.phase)||r.solo&&r.phase==='reject';
 const ruling=r.phase==='ruling',shared=single&&!r.solo,side=ended?r.win:sideFor(r);
 const yourTurn=!shared&&active()&&!ended&&!judging&&!ruling;
 const turn=ended?'Final score':ruling?'Judge’s decision':judging?'AI judge':yourTurn?'Your turn':teams[side]+'’s turn';
 document.title=(ended?'Game over':yourTurn?'Your turn · '+teams[side]:turn)+' — Loophole';
 const name=party(r.topic,side);
 const who=ended?pos+' / 5':[(yourTurn?teams[side]:''),(!judging&&!ruling&&name?name:''),'Round '+(pos+1)+'/5'].filter(Boolean).join(' · ');
 const top='<div class="match-head '+(ended||judging||ruling?'neutral':'team-'+side)+'"><div class="identity" role="status" aria-live="polite">'+(ended?icon('flag'):judging||ruling?icon('gavel'):portrait(side))+
 '<span><strong>'+turn+'</strong><small>'+esc(who)+'</small></span></div><div class="strip">'+hexagon('history','history','Match history')+(!single?hexagon('chat','chat','Team notes'+(unread?' · unread':'')):'')+'</div></div>';
 const track=top+(ended?'':matchBrief(r.topic));
 const result='<div class="ending">'+stars()+'<h2>'+((r.solo||(!single&&player()?.team))===r.win?'You win!':r.win==='A'?'The Company wins.':'The Client wins.')+'</h2><p>'+esc(r.reason)+'</p>'+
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
 const games=new Set(Object.values(accountData?.games||{}).map(g=>g.title+'|'+(g.region==='EW'?'UK':g.region)));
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
 dialog('Match history',state.attempts.length?state.attempts.slice().reverse().map((a,i)=>'<div class="record"><h3>Round '+a.step+' · '+(a.valid?'Accepted':'Rejected')+'</h3>'+quote('Clause',state.rounds[a.step-1]?.contract||state.contract)+quote('Client’s argument',a.move,'accent')+(a.objection?quote('Objection',a.objection):'')+(a.judgment?quote('AI ruling',a.judgment):'')+'</div>').join(''):'<p>No arguments reviewed yet.</p>','history','wide');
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
// Keep the interlude outside the live room. Chat and presence changes can redraw
// the game underneath it without restarting the animation or forcing a skip.
let advanceTimer,landingSound;
function endAdvance(resume=true){
 clearTimeout(advanceTimer);clearTimeout(landingSound);
 const layer=$('#advance');
 if(!layer||layer.hidden)return;
 layer.hidden=true;layer.innerHTML='';
 main.inert=bar.inert=false;
 main.focus?.({preventScroll:true});
 if(resume)driveSolo();
}
function showAdvance(previous){
 const layer=$('#advance'),n=state.rounds.length;
 if(!layer||!previous?.gameId||previous.gameId!==state.gameId||previous.rounds.length+1!==n||
    !['draft','over'].includes(state.phase)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const vertical=matchMedia('(max-aspect-ratio: 4/5)').matches;
 layer.innerHTML='<h2 id="step-title">'+(n===5?'Finish!':'Step '+n+' of 5')+'</h2>'+board(n,true,true,vertical)+
    '<button type="button" class="textbtn" id="skip-advance" data-act="skipAdvance">Skip'+icon('arrow')+'</button>';
 main.inert=bar.inert=true;
 layer.hidden=false;
 $('#skip-advance')?.focus({preventScroll:true});
 if(n<5)landingSound=setTimeout(()=>beep('step'),1340);
 advanceTimer=setTimeout(endAdvance,2300);
 return true;
}
function render(previous){
 if(!state)return home();
 const changed=previous?.turn!==state.turn||previous?.setup!==state.setup;
 const keepDetails=!changed&&previous?.topic?.id===state.topic?.id;
 const ruleOpen=keepDetails&&main.querySelector('.localrule[open]'),recapOpen=keepDetails&&main.querySelector('.recap[open]');
 const expandedRule=keepDetails&&main.querySelector('.rule-toggle[aria-expanded="true"]');
 const focused=!changed&&state.phase==='lobby'?document.activeElement:null;
 const editing=changed?null:main.querySelector('textarea'),draft=editing&&[editing.id,editing.value,editing.selectionStart,editing.selectionEnd,editing.scrollTop,document.activeElement===editing];
 if(changed){
   endAdvance(false);
   hintTurn=openedTurn=-1;
   if(previous?.gameId!==state.gameId||!previous)rememberBrief();
   if(modal.open)closeModal();
   window.scrollTo(0,0);
   if(state.phase==='over'){if(previous)beep('win');recordResult(state)}
   if(state.phase!=='appeal'){controller?.abort();controller=null;progressText=''}
 }
 document.body.className=state.phase==='lobby'?'waiting'+(state.setup==='map'?' mapping':''):'playing';head();
 if(mode==='chat')chatMessages();
 main.innerHTML=state.phase==='lobby'?lobby():gameScreen();
 if(ruleOpen&&$('.localrule'))$('.localrule').open=true;
 if(recapOpen&&$('.recap'))$('.recap').open=true;
 if(keepDetails&&expandedRule&&$('.rule-toggle'))toggleRule($('.rule-toggle'));
 if(focused?.dataset?.act==='pin')$('[data-act="pin"][data-id="'+focused.dataset.id+'"]')?.focus({preventScroll:true});
 if(focused?.id==='difficulty')$('#difficulty')?.focus({preventScroll:true});
 if(focused?.dataset?.act==='setDifficulty')$('[data-act="setDifficulty"][data-level="'+focused.dataset.level+'"]')?.focus({preventScroll:true});
 if(['randomRegion','nextRegion','random','toggleRule'].includes(focused?.dataset?.act))$('[data-act="'+focused.dataset.act+'"]')?.focus({preventScroll:true});
 if(draft){
   const t=document.getElementById(draft[0]);if(t){t.value=draft[1];if(draft[5])t.focus({preventScroll:true});t.setSelectionRange(draft[2],draft[3]);t.scrollTop=draft[4]}
 }
 tick();validateAction();
 if(changed){
   if(!previous||(state.phase==='lobby'&&previous.phase!=='lobby'))globalThis.preloadJudge?.();
   if(!showAdvance(previous))driveSolo();
 }
}
function remember(){
 if(!state)return;
 save('session',JSON.stringify({code,token,single,host:isHost(),name:nickname,owner:accountId}));
 if(isHost())save('host',JSON.stringify(match));
}
// Only animate actual navigation and shuffles. Presence, timers and controls stay live.
function drawUpdate(prev){
 const room=state;
 const steps=['map','difficulty','brief','roles'];
 const moved=prev?.phase==='lobby'&&room.phase==='lobby'&&
  (prev.setup!==room.setup||room.setup==='brief'&&(prev.topic?.id!==room.topic?.id||prev.picked!==room.picked));
 if(!moved||document.hidden||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return render(prev);
 const dir=steps.indexOf(prev.setup)>steps.indexOf(room.setup)?-1:1;
 // Move the paper and the navigation independently. Keep real buttons available
 // even on a quick second tap, including in browsers that suspend hit testing
 // during a document view transition.
 const layers=['.setup-paper','.setup-nav','.setup-footer'];
 const before=layers.map(selector=>main.querySelector(selector)?.getBoundingClientRect?.());
 render(prev);
 const timing={duration:280,easing:'cubic-bezier(.22,.7,.28,1)'};
 layers.forEach((selector,i)=>{
   const el=main.querySelector(selector);
   if(!el?.animate)return;
   const from=before[i],to=el.getBoundingClientRect();
   if(!from||!to.height){el.animate([{opacity:0},{opacity:1}],timing);return}
   const dy=from.top-to.top,scale=i===0?from.height/to.height:1;
   if(dy||scale!==1)el.animate([{transform:'translateY('+dy+'px) scaleY('+scale+')'},{transform:'none'}],timing);
 });
 main.querySelector('.setup-content,.atlas')?.animate?.([{opacity:0,transform:'translateX('+dir*12+'px)'},{opacity:1,transform:'none'}],{...timing,duration:220});
}
function update(res){
 if(res?.error)throw new Error(res.error);
 if(!res?.room||res.room.code!==code||state&&res.room.version<state.version)return;
 if($('#disconnected'))$('#disconnected').remove();const prev=state;state=res.room;selfId=res.me;delta=res.now-Date.now();
 const sync=state.version+'-'+state.players.map(x=>+x.away).join('')+'-'+(state.phase==='appeal'&&Date.now()+delta-state.askedAt>30000);
 if(lastSync!==sync||!prev||reconnecting){lastSync=sync;reconnecting=false;remember();return drawUpdate(prev)}
}
function network(q){return single?Promise.resolve(dispatch(q)):remoteCall(q)}
async function launch(join,local,solo=false){
 if(busy)return;
 if(!accountId||!accountData?.nickname)return authPage();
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
   const reply=await network({action,code,token,turn:state.turn,...data});await update(reply);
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
 endAdvance(false);
 globalThis.cancelJudgePreload?.();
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
   const answer=await judgeAppeal({goal:r.topic.brief,company:r.topic.company,client:r.topic.client,intent:r.topic.aim,contract:fullTerms(r),move:r.move,rejection:r.objection,previous:r.rounds.map(x=>x.move)},msg=>{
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
  case 'skipAdvance':endAdvance();break;
  case 'sound':sound=!sound;save('sound',sound?'on':'off','localStorage');head();if(sound)beep();break;
  case 'close':closeModal();break;
  case 'help':help();break;
  case 'account':case 'solo':case 'multi':enterGame(action);break;
  case 'sync':b.hidden=true;recordResult(state);break;
  case 'reconnect':location.reload();break;
  case 'signout':logOut();break;
  case 'register':authPage('create');break;
  case 'forgot':authPage('reset');break;
  case 'login':authPage('login');break;
  case 'role':act('role',{role:b.dataset.role});break;
  case 'randomRegion':act('randomRegion');break;
  case 'setDifficulty':setDifficulty(+b.dataset.level);break;
  case 'nextDifficulty':act('nextDifficulty');break;
  case 'nextRegion':if(state.mapChoice!=null)act('nextRegion');break;
  case 'back':act('back');break;
  case 'chooseBrief':act('chooseBrief',{id:state.topic.id});break;
  case 'reveal':act('reveal');break;
  case 'uncover':openedTurn=state.turn;render(state);break;
  case 'hint':flipHint(b);break;
  case 'pin':chooseRegion(b.dataset.id);break;
  case 'soloJudge':act('contest');break;
  case 'robotRetry':act('robotRetry');break;
  case 'create':launch(false,false);break;
  case 'single':launch(false,true);break;
  case 'join':roomForm(true);break;
  case 'invite':copy(inviter(),'Invite link');break;
  case 'copyCode':copy(code,'Room code');break;
  case 'switch':act('switch',{team:b.dataset.team});break;
  case 'toggleRule':toggleRule(b);break;
  case 'random':
    if(state.remainingCount===1&&!state.replay)confirmChoice('Shuffle past briefs?','This is the last new brief at this difficulty.','shufflePlayed','Shuffle');
    else act('random',{replay:!state.remainingCount});
    break;
  case 'shufflePlayed':act('random',{replay:true});break;
  case 'start':
    if(sound)try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume()}catch{}
    act('start',{id:state.topic.id,replay:state.replay});break;
  case 'object':
    dialog('Your objection',matchBrief(state.topic)+quote('Clause',state.contract,'clause')+quote('Client’s argument',state.move,'accent')+writer('reason','Why doesn’t it count?',350,'The clause says … but you …','',3)+btn('Send objection','reject','full','','disabled'),'objection','wide');
    $('#reason').focus();break;
  case 'kick':act('kick',{id:b.dataset.id});break;
  case 'leave':if(single&&['over','lobby'].includes(state.phase))quit();else confirmChoice(isHost()&&!single?'Close the room?':'Leave game?',isHost()&&!single?'This ends the session for everyone.':'Your place in this match will be lost.','quit',isHost()&&!single?'Close room':'Leave');break;
  case 'quit':quit();break;
  case 'publish':act('publish',{text:$('#draft').value});break;
  case 'submit':act('submit',{text:$('#move').value});break;
  case 'reject':act('reject',{text:$('#reason').value});break;
  case 'appeal':confirmChoice('Ask the AI judge?','The ruling is final for this move.','judge','Ask for a ruling');break;
  case 'judge':appeal();break;
  case 'cancel':act('cancel');break;
  case 'giveup':confirmChoice('Concede the match?','The Company will win.','concede','Concede');break;
  case 'concede':act('giveup');break;
  case 'history':historyLog();break;
  case 'chat':teamChat();break;
  case 'accept':case 'retry':case 'continue':case 'reset':act(action);break;
 }
}
document.addEventListener('input',e=>{
 if(e.target.id==='difficulty')previewDifficulty(e.target);
 else validateAction();
});
// Keep the insertion point and mobile keyboard when a writer opens a hint.
document.addEventListener('pointerdown',e=>{
 if(e.target.closest('.hint-toggle')&&document.activeElement?.matches('.writer textarea'))e.preventDefault();
});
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
document.addEventListener('change',e=>{if(e.target.id==='difficulty')setDifficulty(+e.target.value);if(e.target.id==='limit')act('time',{seconds:+e.target.value})});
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
 
}
document.addEventListener('keydown',e=>{
  if(e.target?.id==='difficulty'&&['ArrowLeft','ArrowDown','ArrowRight','ArrowUp'].includes(e.key)){
    e.preventDefault();
    const up=['ArrowRight','ArrowUp'].includes(e.key),levels=levelsFor(state.zone);
    const next=up?levels.find(n=>n>state.difficulty):levels.reverse().find(n=>n<state.difficulty);
    if(next)setDifficulty(next);
    return;
  }
  if(e.key==='Escape'&&$('#advance')?.hidden===false){endAdvance();return}
  if(['Enter',' '].includes(e.key)&&e.target.dataset?.act==='pin'){e.preventDefault();chooseRegion(e.target.dataset.id)}
});
authPage();
startAccounts();
