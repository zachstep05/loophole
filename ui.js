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
 return '<button class="auth-link" data-act="account" title="Your profile" aria-label="Your profile">'+'<span>'+esc(accountData.nickname)+'</span></button>';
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
     try{await updateAccount({nickname:$('#first-nick').value});if(mode==='auth')await finishAuth()}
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
async function updateAccount({nickname:name}){
 if(!accountId||!name.trim()||name.trim().length>20)throw Error('Use a nickname of 1–20 characters.');
 const values={nickname:name.trim()};
 try{await databaseAPI.update(databaseAPI.ref(gameStore,'players/'+accountId),values)}
 catch{throw Error('Could not save your profile. Check your connection and retry.')}
 accountData={...accountData,nickname:values.nickname};nickname=values.nickname;head();
}
async function logOut(){
 prospectiveNick='';clearDraft(accountId,readCheckpoint()?.game);clearCheckpoint(accountId,readCheckpoint()?.token||token);
 save(backupKey(accountId),'','localStorage');save('writing:'+accountId,'','localStorage');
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
 if(!restored){restored=true;const p=readCheckpoint();if(p?.auto)return restoreGame(p)}
 if(!state)home();
}
function accountChange(user){
 stopAccount?.();stopAccount=null;
 const old=accountId;
 accountData=null;accountId=user?.uid||'';
 authIssue='';
 if(state&&old!==accountId){clearDraft(old);clearCheckpoint(old);quit()}
 if(!user){
   restored=false;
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
   accountData={nickname:d.nickname||'',games:d.games||{}};
   if(!first){
     if(accountData.nickname){nickname=accountData.nickname;head()}
     return;
   }
   first=false;
   if(!accountData.nickname&&prospectiveNick){
     try{await updateAccount({nickname:prospectiveNick})}catch{}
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

function openProfile() {
  if (!accountData) return toast('Sign in to see your profile.');
  const games = Object.values(accountData.games || {}).filter(g => g?.role === 'A' || g?.role === 'B')
    .sort((a,b) => b.at-a.at);
  const roleName = t => t==='A'?'Writing clauses':'Finding loopholes';
  const date = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric'});
  const fmt = n => n.toLocaleString('en-GB');
  function track(t) {
    const r = profileRank(games,t);
    const progress = r.next ? Math.round(100*(r.xp-r.start)/(r.next-r.start)) : 100;
    return '<section class="pf-track pf-'+t+'" aria-label="'+roleName(t)+'">'+
      '<div class="pf-trackhead"><div class="pf-role">'+
        '<strong>'+roleName(t)+'</strong><span>Level '+r.level+' · '+fmt(r.xp)+' XP</span></div>'+
        '<div class="pf-counts"><span><b>'+fmt(r.wins)+'</b> '+(r.wins===1?'win':'wins')+'</span><span><b>'+fmt(r.played)+'</b> played</span></div></div>'+
      '<div class="pf-meter" role="progressbar" aria-label="'+roleName(t)+' level progress" aria-valuenow="'+progress+
        '" aria-valuetext="Level '+r.level+', '+fmt(r.xp)+' XP, '+progress+'%"><span style="width:'+progress+'%"></span></div></section>';
  }
  function historyItem(g) {
    const d = new Date(g.at);
    const place = ['EW','UK'].includes(g.region) ? 'UK'
      : typeof regions !== 'undefined' && Object.hasOwn(regions,g.region) ? regions[g.region] : g.region;
    const stamp = Number.isFinite(+d) ? '<time datetime="'+d.toISOString()+'">'+date.format(d)+'</time>' : '';
    return '<li><div class="pf-summary"><strong>'+esc(g.title || 'Custom brief')+'</strong>'+
      '<span>'+esc(place || 'Worldwide')+(stamp?' · '+stamp:'')+'</span></div>'+
      (g.win === true ? '<b class="pf-win">Won</b>' : '<b class="pf-loss">Lost</b>')+'</li>';
  }
  let original=accountData.nickname || '',waiting=false;
  const log = games.length
    ? '<ol class="pf-log" tabindex="0" aria-label="Match history, most recent first">'+games.map(historyItem).join('')+'</ol>'
    : '<p class="pf-empty">Finish a solo or online match to see it here.</p>';
  dialog('Your profile',
    '<div id="pf-profile"><form id="pf-form">'+
      '<div class="pf-info"><label for="pf-name">Nickname</label>'+
      '<input id="pf-name" autocomplete="nickname" maxlength="20" value="'+esc(original)+'" required></div>'+
      '<button type="submit" id="pf-save" class="btn small" disabled>Save changes</button>'+
      '<div id="pf-status" class="pf-status" role="status"></div></form>'+
      track('A')+track('B')+'<h3 class="pf-heading">Match history <span>'+fmt(games.length)+'</span></h3>'+log+
      '<div class="pf-footer"><div id="pf-out-status" class="pf-status" role="status"></div>'+
        '<button type="button" id="pf-out">'+icon('exit')+'Sign out</button></div></div>',
    'profile','wide pf-sheet');

  const get = id => document.getElementById('pf-'+id);
  const form=get('form'),name=get('name'),saveButton=get('save'),signOut=get('out'),saveStatus=get('status');
  const sheet=document.getElementById('modal');
  // The shared closeModal clears the dialog immediately. Keep its contents in
  // place until the native top-layer exit transition finishes on small screens.
  if (window.CSS?.supports('overlay:auto') && CSS.supports('transition-behavior:allow-discrete') && sheet?.getAnimations) {
    const events=new AbortController();
    const onClose=event=>{
      if (!sheet.open || !form.isConnected) return;
      if (event.type==='click' && !event.target.closest('[data-act="close"]')) {
        if (event.target!==sheet) return;
        const {left,right,top,bottom}=sheet.getBoundingClientRect();
        if (event.clientX>=left && event.clientX<=right && event.clientY>=top && event.clientY<=bottom) return;
      }
      if (!getComputedStyle(sheet).getPropertyValue('--pf-slide')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      sheet.close();
      Promise.allSettled(sheet.getAnimations().map(animation=>animation.finished)).then(()=>{
        if (!sheet.open && form.isConnected) closeModal();
      });
    };
    const opts={capture:true,signal:events.signal};
    sheet.addEventListener('click',onClose,opts);
    sheet.addEventListener('cancel',onClose,opts);
    sheet.addEventListener('close',()=>events.abort(),{once:true});
  }
  function message(text='',error=false,notice=saveStatus) {
    notice.classList.toggle('pf-warning',error);
    notice.textContent = text;
  }
  function refresh(){
    name.disabled=signOut.disabled=waiting;
    const nick=name.value.trim();
    saveButton.disabled=waiting||!nick||nick===original;
  }
  name.oninput=()=>{message();refresh()};
  form.onsubmit = async event => {
    event.preventDefault();
    event.stopPropagation();
    if (waiting || saveButton.disabled) return;
    const nickname = name.value.trim();
    waiting = true; refresh(); message('Saving…');
    try {
      await updateAccount({nickname});
      original = name.value = nickname;
      message('Changes saved.');
    } catch (e) { message(e.message || 'Could not save your changes.',true); }
    finally { waiting = false; refresh(); }
  };
  signOut.onclick = async () => {
    if (waiting) return;
    const notice=get('out-status');
    waiting = true; refresh(); message('Signing out…',false,notice);
    try { await logOut(); if (form.isConnected) closeModal(); }
    catch (e) { message(e.message || 'Could not sign out.',true,notice); }
    finally { waiting = false; refresh(); }
  };
  refresh();
}


// Drafts are editable, and bracketed prompts cannot be submitted as moves.
function writingHint(room,id) {
 const n=Math.min(room.rounds.length,4);
 if(id==='reason')return 'The clause says “[exact words]”, but your move [how it breaks the rule].';
 if(id==='draft')return [
  'The '+challengerName(room.topic)+' must [required action] by [deadline].',
  'This also applies when [gap from the last round].',
  'In this clause, “[term]” means [precise meaning].',
  'The '+challengerName(room.topic)+' must show [proof] before [event].',
  'The '+challengerName(room.topic)+' must meet [condition] even if [exception].'
 ][n];
 const old=room.attempts.at(-1);
 if(old&&!old.valid&&old.step===n+1)return 'This follows “[exact words]” because [why it fits].';
 return [
  'I can [your move] because the clause only says “[exact words]”.',
  'I still meet [requirement] by [new approach].',
  'I read “[term]” to mean [another meaning], so I can [your move].',
  'I can do [required action] and still [unexpected result].',
  'This time I use [new gap] to [your move].'
 ][n];
}
function blanks(field){
 if(!field?.value?.includes('['))return [];
 const prompts=writingHint(state,field.id);
 return [...field.value.matchAll(/\[[^\]\n]+\]/g)].filter(m=>prompts.includes(m[0]));
}
function selectPrompt(field,slot){
 if(slot)field.setSelectionRange(slot.index,slot.index+slot[0].length);
}
function useHint(button){
 const field=document.getElementById(button.getAttribute('aria-controls'));
 if(!field||button.hidden||field.dataset.hintUsed)return;
 if(!blanks(field).length){
   const text=field.value+(field.value.trim()?'\n':'')+writingHint(state,field.id);
   if(text.length>field.maxLength)return toast('Make a little space for the hint first.');
   field.value=text;
 }
 field.dataset.hintUsed='true';
 button.hidden=true;
 rememberDraft(field);
 field.focus({preventScroll:true});
 selectPrompt(field,blanks(field)[0]);
 validateAction();
}


// Signed-in case library. Opening a preview never marks a brief played.
let shelf=null;
const scenes={
 'C-N-FR-02':{paper:'#FFECC0',draw:()=>pastryScene()},
 'C-L07-15':{paper:'#D6E9FA',draw:()=>parkingScene()},
 'C-L05-16':{paper:'#D8F1E5',draw:()=>skiScene()}
};
const accents=['#f8d9d9','#d5e5ff','#cfece2','#fbe5b0','#e3defb','#f8d8e5'];
const term=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').trim();
const placeLabel=t=>'<span class="feed-country">'+countryFlag(t.zone)+esc(regions[t.zone])+'</span>';
const caseHook=t=>esc(hooks[t.id]||t.intro);
function shuffled(a){
 const items=a.slice();
 for(let i=items.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [items[i],items[j]]=[items[j],items[i]];
 }
 return items;
}
function prepareShelf(){
 const seen=new Set(playedIds());
 if(!shelf||shelf.owner!==accountId){
   const ordered=[],ids=new Set();
   function include(t){if(t&&!ids.has(t.id)){ordered.push(t);ids.add(t.id)}}
   // Lead with a mix of lighter disputes and a few meatier cases.
   for(const id of ['N-HK-02','C-L05-16','N-SG-01','L09-15','C-L07-15','C-N-PH-02','N-FR-02','N-NZ-03','C-L17-12'])include(localById.get(id));
   for(const t of shuffled(localCases.filter(t=>hooks[t.id])))include(t);
   for(const t of shuffled(localCases))include(t);
   shelf={owner:accountId,ordered,search:'',level:0,count:9,featured:0,scroll:0,
    index:new Map(ordered.map(t=>[t.id,term([t.title,t.company,t.client,t.intro,t.aim,t.brief,t.subject,t.zone,regions[t.zone],hooks[t.id],challengerName(t)].join(' '))]))};
 }
 shelf.seen=seen;
 const picks=Object.keys(scenes).map(id=>localById.get(id)).filter(t=>t&&!seen.has(t.id));
 const fresh=shelf.ordered.filter(t=>!seen.has(t.id));
 shelf.heroes=[...picks,...fresh.filter(t=>!scenes[t.id])].slice(0,3);
 shelf.featured%=Math.max(1,shelf.heroes.length);
}
function caseMatches(){
 const words=term(shelf.search).split(/\s+/).filter(Boolean);
 const current=shelf.heroes[shelf.featured];
 return shelf.ordered.filter(t=>(!shelf.level||t.level===shelf.level)&&
   (words.length||shelf.level||t.id!==current?.id)&&
   (!shelf.seen.has(t.id)||words.length)&&words.every(w=>shelf.index.get(t.id).includes(w)));
}
function spotlight(){
 const t=shelf.heroes[shelf.featured];if(!t)return '';
 const scene=scenes[t.id];
 const arrows=shelf.heroes.length<2?'':'<div class="feature-arrows">'+
    hexagon('previousCase','arrow','Previous featured case')+hexagon('nextCase','arrow','Next featured case')+'</div>';
 return '<article class="spotlight" style="--scene:'+(scene?.paper||'#d6e9fa')+'">'+
  '<div class="spot-copy"><div aria-live="polite"><h2>'+esc(t.title)+'</h2><p>'+caseHook(t)+'</p></div>'+
  '<div class="spot-actions">'+btn('Play case','openCase','', 'arrow','data-id="'+t.id+'"')+placeLabel(t)+'</div></div>'+
  '<div class="spot-picture">'+(scene?scene.draw():briefArt(t))+'</div>'+arrows+'</article>';
}
function feedCard(t,i){
 const played=shelf.seen.has(t.id);
 return '<article class="case-card" style="--tint:'+accents[i%accents.length]+'">'+
  '<div class="card-picture">'+briefArt(t)+'</div>'+
  '<div class="card-copy"><h3>'+esc(t.title)+'</h3><p>'+caseHook(t)+'</p>'+
  '<div class="case-bottom">'+placeLabel(t)+'<button type="button" class="card-open" aria-label="'+(played?'Replay ':'Play ')+esc(t.title)+'" data-act="openCase" data-id="'+t.id+'">'+(played?'Replay':'Play')+icon('arrow')+'</button></div></div></article>';
}
function listings(){
 const results=caseMatches();
 if(!results.length)return '<div class="empty-feed"><p>'+(shelf.search||shelf.level?'No cases match.':'You’ve played every case.')+'</p>'+
 (shelf.search||shelf.level?btn('Clear filters','clearFeed','quiet small'):btn('Open map','openMap','quiet small'))+'</div>';
 return '<div class="case-grid">'+results.slice(0,shelf.count).map(feedCard).join('')+'</div>'+
 (results.length>shelf.count?btn('More cases','moreCases','quiet more-cases','down'):'');
}
function refreshFeed(){
 const list=$('#case-list');
 if(list)list.innerHTML=listings();
}
function feedPage(){
 prepareShelf();
 const empty=!shelf.heroes.length;
 return '<div class="feed">'+recoveryButton()+
 '<div id="spotlight"'+(empty?' hidden':'')+'>'+spotlight()+'</div>'+
 '<section class="library" aria-label="Cases"><div class="feed-tools"><h2>Browse cases</h2>'+
 '<div class="feed-filters"><label class="case-search">'+icon('search')+'<input type="search" id="case-search" maxlength="80" aria-label="Search cases" placeholder="Search cases" value="'+esc(shelf.search)+'"></label>'+
 '<div class="select"><select id="case-level" aria-label="Filter by difficulty">'+[0,1,2,3,4,5].map(n=>'<option value="'+n+'"'+(n===shelf.level?' selected':'')+'>'+(n?'Level '+n:'All levels')+'</option>').join('')+'</select>'+icon('down')+'</div></div></div>'+
 '<div id="case-list">'+listings()+'</div></section></div>';
}
function feedAction(action,button){
 if(state||!accountId||!shelf)return;
 if(action==='previousCase'||action==='nextCase'){
   const n=shelf.heroes.length;if(!n)return;
   shelf.featured=(shelf.featured+(action==='nextCase'?1:n-1))%n;
   $('#spotlight').innerHTML=spotlight();refreshFeed();
   $('#spotlight [data-act="'+action+'"]')?.focus({preventScroll:true});
 }else if(action==='moreCases'){
   const count=shelf.count;shelf.count+=12;refreshFeed();
   if(!document.documentElement.classList.contains('pointer-input'))main.querySelectorAll('.card-open')[count]?.focus({preventScroll:true});
 }else if(action==='clearFeed'){
   shelf.search='';shelf.level=0;shelf.count=9;
   $('#case-search').value='';$('#case-level').value='0';refreshFeed();
 }else{
   const t=action==='openCase'?localById.get(button.dataset.id):null;
   if(!t&&action==='openCase')return;
   const summary=t?'<div class="case-preview">'+placeLabel(t)+'<span>Level '+t.level+'</span></div>'+briefIntro(t)+positions(t)+
      '<p class="match-rule"><span>Local rule</span> '+esc(t.rule)+'</p>':'';
   const route=t?'data-id="'+t.id+'"':'';
   dialog(t?esc(t.title):'Play by map',summary+'<div class="play-options">'+
     btn('Single player','chooseSolo','full','solo',route)+
     btn('Multiplayer','chooseRoom','quiet full','people',route)+
     btn('Pass and play','chooseShared','quiet full','',route)+'</div>','chooseMode','case-picker');
 }
}
function setFeedFilter(el){
 if(!shelf||state)return;
 if(el.id==='case-search')shelf.search=el.value;
 else shelf.level=+el.value;
 shelf.count=9;refreshFeed();
}


'use strict';
const $=s=>document.querySelector(s), main=$('#main'),bar=$('#bar'),modal=$('#modal');
const esc=x=>String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const teams={A:'Company',get B(){return challengerName(state?.topic)}};
const safeGet=(k,db='sessionStorage')=>{try{return window[db].getItem('lp:'+k)}catch{return null}};
function save(k,v,db='sessionStorage'){try{window[db].setItem('lp:'+k,v)}catch{}}
let state=null,selfId='',token=uid(),code='',single=false,delta=0,busy=false,mode='',noticeTimer,polling=false,controller,progressText='',reconnecting=false;
let nickname='',sound=safeGet('sound','localStorage')!=='off',audioCtx,lastSync='',lastSeenChat=0;
const timeString=x=>String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');
const player=()=>state?.players.find(x=>x.id===selfId);
const isHost=()=>state?.host===selfId;
const active=()=>state.solo?state.solo===sideFor(state):single||player()?.team===sideFor(state);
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
 const left=state?'<div class="brand">'+logotype()+'</div>':'<h1 class="brand">'+logotype()+'</h1>';
 const invited=defaultRoom&&new URLSearchParams(location.search).get('room');
 const right=state?soundButton+hexagon('leave','exit',isHost()&&!single?'Close room':'Leave game'):
    '<button class="map-link" data-act="openMap" aria-label="Play by map">'+icon('globe')+'<span>Map</span></button>'+
    btn(invited?'Join '+defaultRoom:'Join room','join','small join-game')+soundButton+profileButton();
 bar.innerHTML=left+'<div class="toolrow">'+right+'</div>';
}
function home(){
 if(!authReady||!accountData?.nickname){authPage();return}
 document.body.className='home';head();
 main.innerHTML=feedPage();
 if(shelf.scroll)window.scrollTo(0,shelf.scroll);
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
function party(t,side){return side==='A'?t?.company:t?.client}
const seat=side=>side==='A'?'Player 1':'Player 2';
function positions(t,shared=false){
 if(!t.client||!t.company)return '<p>'+esc(t.brief)+'</p>';
 return '<div class="positions">'+['A','B'].map(side=>{
  const name=esc(party(t,side)),tag=shared?seat(side)+' · '+teams[side]:teams[side]+' · ';
  return '<div class="position side-'+side+'"><strong>'+tag+(shared?'':name)+'</strong> '+(shared?'<span class="actor-name">'+name+'</span>':'')+'<p>'+esc(side==='A'?t.brief:t.aim)+'</p></div>';
 }).join('')+'</div>';
}
function roleAction(side){
 return ' <span class="role-action">'+(side==='A'?'Write the clause':'Find a loophole')+'</span>';
}
function roleInfo(side){
 const t=state.topic,name=party(t,side);
 return (name?'<span class="actor-name">'+esc(name)+'</span>':'')+
  '<span class="role-aim">'+esc(side==='A'?t.brief:t.aim)+'</span>';
}
function teamBox(t){
 const members=state.players.filter(p=>p.team===t),mine=player()?.team===t;
 return '<section class="team t'+t+(mine?' mine':'')+'"><div class="teamhd"><div><h3>'+teams[t]+roleAction(t)+'</h3><p class="meta">'+roleInfo(t)+'</p></div>'+
 (!single&&!mine?btn('Switch','switch','quiet small','','data-team="'+t+'" aria-label="Switch to '+teams[t]+'"'):'')+'</div>'+
 (!single?'<div class="roster">'+(members.map(p=>'<div class="member">'+(p.id===state.host?icon('crown'):'')+'<span>'+esc(p.name)+(p.id===selfId?' (you)':'')+(p.away?' · away':'')+'</span>'+(isHost()&&p.id!==selfId?'<button class="kick" data-act="kick" aria-label="Remove '+esc(p.name)+'" data-id="'+p.id+'">'+icon('x')+'</button>':'')+'</div>').join('')||'<span class="meta">Waiting for a player…</span>')+'</div>':'')+'</section>';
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
function briefIntro(t){
 return t.intro?'<p class="brief-intro">'+esc(t.intro)+'</p>':'';
}
function backButton(label){
 return isHost()?'<button class="back" data-act="back" aria-label="Back to '+label+'">'+icon('arrow')+'<span><span class="back-prefix">Back to </span>'+label+'</span></button>':'';
}
function roomStatus(connection=peerStatus()){
 if(connection.state==='connecting')return 'Connecting…';
 if(connection.state==='offline'||connection.state==='local'&&isHost())return connection.message;
 const here=state.players.filter(p=>!p.away).length;
 if(!isHost()&&state.players.some(p=>p.id===state.host&&p.away))return 'Waiting for the host to reconnect…';
 return here>1?here+' players in the room':'Waiting for players to join';
}
function updateRoomStatus(connection){
 const status=$('#status');
 if(status&&state?.phase==='lobby'&&!single)status.textContent=roomStatus(connection);
}
function roomTools(){
 if(single)return '';
 return '<div class="room-tools"><span class="room-key">Game code <strong class="roomcode">'+esc(code)+'</strong></span>'+
 '<span class="net" id="status" role="status">'+esc(roomStatus())+'</span></div>';
}
function placeMap(){
 const host=isHost(),choice=state.mapChoice??null;
 const controls=host?'<div class="map-next"><small>Your choice sets which local rules apply.</small><button type="button" class="btn next-region" data-act="nextRegion" '+(choice===null?'disabled':'')+'>Next step'+icon('arrow')+'</button></div>':'';
 return '<section class="atlas"><header><h2>Where are we playing?</h2>'+
  '<p aria-live="polite" class="'+(choice?'picked-place':'')+'">'+(choice?countryFlag(choice)+esc(regions[choice]):host?'Choose from the countries below.':'The host is choosing a location…')+'</p></header>'+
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
 '<div class="level-slider"><span class="level-line" aria-hidden="true"></span>'+
 '<input type="range" id="difficulty" aria-label="Difficulty" aria-valuetext="'+level+' of 5" min="1" max="5" step="0.01" value="'+level+'" '+(host?'':'disabled')+'></div>'+
 '<div class="level-ticks">'+steps+'</div><div class="level-ends"><span>Easy</span><span>Hard</span></div></div></div></section>'+
 setupFooter(host?btn('Next step'+icon('arrow'),'nextDifficulty'):'');
}
function nearestDifficulty(value){
 const levels=levelsFor(state.zone);
 return levels.sort((a,b)=>Math.abs(a-value)-Math.abs(b-value)||Math.abs(b-state.difficulty)-Math.abs(a-state.difficulty))[0];
}
// Let the thumb follow the pointer. Only whole levels go into the room.
function previewDifficulty(input){
 const value=Number(input.value),level=nearestDifficulty(value);
 const section=input.closest('.level-control');
 section.style.setProperty('--fraction',((value-1)*25)+'%');
 input.setAttribute('aria-valuetext',level+' of 5');
 section.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.level===level)));
}
function snapDifficulty(input,level){
 input.value=String(level);
 if(!input.closest)return;
 input.closest('.level-control').classList.remove('sliding');
 previewDifficulty(input);
}
function setDifficulty(value){
 if(!isHost()||state.setup!=='difficulty')return;
 const level=nearestDifficulty(value);
 const slider=$('#difficulty');
 if(slider)snapDifficulty(slider,level);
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
  '<article class="brief-reveal"><div class="illustrated-title">'+briefArt(t)+'<div><h2 aria-live="polite">'+esc(t.title)+'</h2>'+briefIntro(t)+'</div></div>'+positions(t)+briefRule(t)+'</article>';
 return '<section class="panel setup brief-stage"><div class="setup-paper" aria-hidden="true"></div><div class="setup-content">'+shuffle+body+'</div></section>'+
  setupFooter(host?(exhausted?btn('Change difficulty','back'):btn('Use this brief','chooseBrief')):'',!exhausted&&state.replay?'Played':'');
}
function soloTeams(){
 return '<div class="teams" role="group" aria-label="Play as">'+['A','B'].map(t=>'<button class="pickteam '+(state.solo===t?'chosen':'')+'" aria-pressed="'+(state.solo===t)+'" data-act="role" data-role="'+t+'"><span><b>'+teams[t]+roleAction(t)+'</b><small>'+roleInfo(t)+'</small></span>'+icon('check')+'</button>').join('')+'</div>';
}
function rolesStage(){
 const host=isHost(),bot=!!state.solo,shared=single&&!bot;
 const ready=single||['A','B'].every(t=>state.players.some(p=>p.team===t&&!p.away));
 const clockControl='<div class="clocksetting">'+icon('time')+'<label for="limit">Time per loophole</label>'+(host?'<div class="select"><select id="limit">'+[30,60,90,120,180,300].map(n=>'<option value="'+n+'" '+(n===state.seconds?'selected':'')+'>'+timeString(n)+'</option>').join('')+'</select>'+icon('down')+'</div>':timeString(state.seconds))+'</div>';
 const teamsBlock=shared?'':bot?soloTeams():'<div class="teams">'+teamBox('A')+teamBox('B')+'</div>';
 const start=host?btn(state.replay?'Replay brief':'Start game','start','','',ready?'':'disabled'):'';
 return '<section class="panel setup role-stage'+(shared?' shared':'')+'"><div class="setup-paper" aria-hidden="true"></div><div class="setup-content"><h2>'+(shared?'Pass and play':bot?'Choose your role':'Choose your side')+'</h2>'+
 (shared?'<div class="shared-brief"><h3>'+esc(state.topic.title)+'</h3>'+briefIntro(state.topic)+positions(state.topic,true)+'<p class="match-rule"><span>Local rule</span> '+esc(state.topic.rule)+'</p></div>':'')+
 (state.fromFeed&&!shared?'<p class="picked-case">'+esc(state.topic.title)+'</p>':'')+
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
let openedTurn=-1;
function matchBrief(t){
 return '<aside class="match-brief" aria-label="Brief"><div class="match-title"><h3>'+esc(t.title)+'</h3><span>'+countryFlag(t.zone)+esc(t.zone||'')+'</span></div>'+briefIntro(t)+positions(t)+
  (t.rule?'<p class="match-rule"><span>Local rule</span> '+esc(t.rule)+'</p>':'')+'</aside>';
}
function writer(id,label,limit,placeholder,value='',rows=3){
 const saved=readDraft(),draft=saved?.field===id?saved:null;
 if(draft)value=draft.text;
 const used=draft?.hintUsed||blanks({id,value}).length>0;
 return '<div class="writer"><div class="between"><label for="'+id+'">'+label+'</label>'+
 '<button type="button" data-act="hint" class="hint-toggle" aria-controls="'+id+'"'+(used?' hidden':'')+'>'+icon('bulb')+'<span>Hint</span></button></div>'+
 '<textarea id="'+id+'"'+(used?' data-hint-used="true"':'')+' maxlength="'+limit+'" rows="'+rows+'" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea></div>';
}
function handover(){
 const r=state,shared=single&&!r.solo;
 const letter=r.phase==='sealed';
 const what=letter?'clause':r.phase==='review'?'loophole':'objection';
 const title=shared?'Pass to '+seat(sideFor(r))+'.':active()?'The clause is ready.':'Clause sent.';
 return '<section class="handover">'+icon('letter')+'<h2>'+title+'</h2>'+
 (letter&&active()?'<p>Open the clause to start the clock.</p>':'')+
 (active()?btn('Reveal '+what,letter?'reveal':'uncover'):'<p>Waiting for the '+teams.B+'…</p>')+'</section>';
}
function faceDown(r){
 return r.phase==='sealed'||(single&&!r.solo&&['review','reject'].includes(r.phase)&&openedTurn!==r.turn);
}
// Only public, revealed turns belong in the exchange. No team notes or drafts.
function exchange(r){
 if(faceDown(r))return '';
 const mine=r.solo||(!single&&player()?.team);
 const messages=[];
 const bubble=(side,what,text)=>{
   if(!text)return;
   const own=side===mine;
   const align=own||(!mine&&side==='B')?' outgoing':'';
   messages.push('<div class="turn-message by-'+side+align+'"><span class="sender">'+teams[side]+'</span><div class="bubble">'+
    (what?'<strong>'+esc(what)+'</strong>':'')+'<p>'+esc(text)+'</p></div></div>');
 };
 const decision=(ok,reason)=>{
   const words=reason?'Judge · '+(ok?'Accepted':'Rejected'):'Accepted';
   if(reason||ok)messages.push('<div class="decision"><strong>'+words+'</strong>'+(reason?'<p>'+esc(reason)+'</p>':'')+'</div>');
 };
 let lastStep=0;
 const clause=(n,text)=>{
   if(n===lastStep||!text)return;
   lastStep=n;bubble('A','Clause '+n,text);
 };
 for(const a of r.attempts){
   clause(a.step,r.rounds[a.step-1]?.contract||r.contract);
   bubble('B','',a.move);
   bubble('A','Objection',a.objection);
   decision(a.valid,a.judgment);
 }
 if(r.phase!=='draft'&&r.rounds.length<5){
   const n=r.rounds.length+1;
   if(r.phase!=='over'||r.contract!==r.rounds.at(-1)?.contract)clause(n,r.contract);
   if(r.move&&r.move!==r.attempts.at(-1)?.move){
     bubble('B','',r.move);
     bubble('A','Objection',r.objection);
     if(r.verdict)decision(r.verdict.valid,r.verdict.reason);
   }
 }
 if(!messages.length)return '';
 return '<div class="exchange" role="log" aria-label="Game conversation" aria-live="off" tabindex="0">'+messages.join('')+'</div>';
}
function roundView(){
 const r=state,p=r.phase,my=active(),step=r.rounds.length;
 if(faceDown(r))return handover();
 const waiting=text=>'<div class="wait" role="status"><i></i>'+text+'</div>';
 const caption=title=>'<div class="between turn"><h2>'+title+'</h2>'+clock()+'</div>';
 const pending=text=>'<div class="between turn">'+waiting(text)+clock()+'</div>';
 let out='';
 if(p==='draft'){
   if(!my)return waiting('The Company is writing the clause…');
   out=caption(step?'Close the loophole.':'What must the '+teams.B+' do?');
   out+=writer('draft',step?'Revised clause':'Your clause',1200,step?'Block the last move without losing your original rule…':'The '+teams.B+' must…',r.contract,step?3:4)+'<div class="foot">'+btn('Seal clause','publish','','','disabled')+'</div>';
 }else if(p==='hunt'){
   if(!my)return pending('<span id="thinking">The '+teams.B+' is looking for a loophole…</span>');
   const prior=r.attempts.at(-1);
   const retryMove=prior&&!prior.valid&&prior.step===step+1?prior.move:'';
   out=caption(retryMove?'Revise your argument.':'Find a loophole.')+writer('move','Your argument',400,'I can … because the clause only says …',retryMove)+'<div class="foot"><button data-act="giveup" class="textbtn">Concede</button>'+btn('Submit argument','submit','','','disabled')+'</div>';
 }else if(p==='robotError'){
   out=caption('Review paused.')+'<p class="hint">The computer couldn’t start. The timer is paused.</p><div class="actions">'+btn('Game setup','reset','quiet')+btn('Try again','robotRetry')+'</div>';
 }else if(p==='review'){
   if(!my)return pending('The Company is reviewing your argument…');
   out=caption('Does the clause allow it?')+'<div class="actions">'+btn('Object','object','quiet')+btn('Accept','accept','positive','check')+'</div>';
 }else if(p==='reject'&&r.solo){
   out=caption('Review paused.')+'<p class="hint">'+esc(r.aiError||'Your argument is saved.')+'</p><div class="actions">'+btn('Game setup','reset','quiet')+btn('Retry AI check','soloJudge')+'</div>';
 }else if(p==='reject'){
   if(!my)return pending('The '+teams.B+' can try again or appeal…');
   out=caption('The Company objects.')+(r.aiError?'<p class="hint">'+esc(r.aiError)+'</p>':'')+'<div class="actions">'+btn('Revise argument','retry','quiet')+btn('Appeal','appeal','','gavel')+'</div>';
 }else if(p==='appeal'){
   out=pending('<span id="progress">'+esc(progressText||'Reviewing the wording…')+'</span>')+(r.juror===selfId||my&&Date.now()+delta-r.askedAt>30000?btn(r.solo?'Pause review':'Cancel appeal','cancel','small quiet'):'');
 }else if(p==='ruling'){
   out=caption(r.verdict.valid?'That counts.':my?'Try again.':'The clause holds.')+
    ((my||r.solo)?btn(r.verdict.valid?(step===4?'Finish game':'Next round'):my?'Edit move':'Resume round','continue','full'):waiting('Waiting for the '+teams.B+'…'));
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
 const who=ended?pos+' / 5':[(yourTurn?teams[side]:shared&&!judging&&!ruling?seat(side):''),(!judging&&!ruling&&name?name:''),'Round '+(pos+1)+'/5'].filter(Boolean).join(' · ');
 const top='<div class="match-head '+(ended||judging||ruling?'neutral':'team-'+side)+'"><div class="identity" role="status" aria-live="polite">'+(ended?icon('flag'):judging||ruling?icon('gavel'):'')+
 '<span><strong>'+turn+'</strong><small>'+esc(who)+'</small></span></div><div class="strip">'+(!single?hexagon('chat','chat','Team notes'+(unread?' · unread':'')):'')+'</div></div>';
 const track=top+(ended?'':matchBrief(r.topic))+exchange(r);
 const result='<div class="ending by-'+r.win+'">'+stars()+'<h2>'+((r.solo||(!single&&player()?.team))===r.win?'You win!':r.win==='A'?'The Company wins.':'The '+teams.B+' wins.')+'</h2><p>'+esc(r.reason)+'</p>'+
   '<div class="actions">'+(isHost()?btn('Rematch','reset',''):'')+btn('Home','leave','quiet')+'</div><button hidden id="sync-game" data-act="sync" class="textbtn">Retry save</button></div>';
 return '<section class="panel match'+(ended?' ended':'')+'">'+track+(ended?result:'<div class="play">'+roundView()+'</div>')+'</section>';
}
function validateAction(){
 for(const [id,name,min] of [['draft','publish',5],['move','submit',4],['reason','reject',4]]){
   const field=$('#'+id),button=$('[data-act="'+name+'"]');
   if(!field||!button)continue;
   const val=field.value.trim();
   const repeated=id==='draft'?state.rounds.some(a=>normal(a.contract)===normal(val)):id==='move'&&state.attempts.some(a=>normal(a.move)===normal(val));
   const incomplete=blanks(field).length>0;
   const hint=$('[data-act="hint"][aria-controls="'+id+'"]');
   if(hint)hint.hidden=incomplete||field.dataset.hintUsed==='true';
   button.disabled=val.length<min||!!repeated||incomplete;
   button.title=incomplete?'Replace the words in brackets.':repeated?'Try different wording.':val.length<min?'Use at least '+min+' characters.':'';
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

function chatMessages(){
 if(!$('#messages'))return;
 $('#messages').innerHTML=state.chat.length?state.chat.map(x=>'<div class="message by-'+(x.team==='A'?'A':'B')+'"><b>'+esc(x.name)+'</b><p>'+esc(x.text)+'</p></div>').join(''):'<p class="meta">Share ideas with your teammates. Only your team sees these notes in the game.</p>';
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
 const priorThread=!changed&&main.querySelector('.exchange');
 const keepScroll=priorThread&&priorThread.scrollHeight-priorThread.clientHeight-priorThread.scrollTop>6?priorThread.scrollTop:null;
 const expandedRule=keepDetails&&main.querySelector('.rule-toggle[aria-expanded="true"]');
 const focused=!changed&&state.phase==='lobby'?document.activeElement:null;
 const editing=changed?null:main.querySelector('textarea'),draft=editing&&[editing.id,editing.value,editing.selectionStart,editing.selectionEnd,editing.scrollTop,document.activeElement===editing];
 if(changed){
   endAdvance(false);
   if(previous)clearDraft(accountId,previous.gameId);
   openedTurn=-1;
   if(previous?.gameId!==state.gameId||!previous)rememberBrief();
   if(modal.open)closeModal();
   window.scrollTo(0,0);
   if(state.phase==='over'){if(previous)beep('win');recordResult(state)}
   if(state.phase!=='appeal'){controller?.abort();controller=null;progressText=''}
 }
 document.body.className=state.phase==='lobby'?'waiting'+(state.setup==='map'?' mapping':''):'playing';head();
 if(mode==='chat')chatMessages();
 main.innerHTML=state.phase==='lobby'?lobby():gameScreen();
 const thread=main.querySelector('.exchange');
 if(thread)thread.scrollTop=keepScroll??thread.scrollHeight;
 if(keepDetails&&expandedRule&&$('.rule-toggle'))toggleRule($('.rule-toggle'));
 if(focused?.dataset?.act==='pin')$('[data-act="pin"][data-id="'+focused.dataset.id+'"]')?.focus({preventScroll:true});
 if(focused?.id==='difficulty')$('#difficulty')?.focus({preventScroll:true});
 if(focused?.dataset?.act==='setDifficulty')$('[data-act="setDifficulty"][data-level="'+focused.dataset.level+'"]')?.focus({preventScroll:true});
 if(['nextRegion','random','toggleRule'].includes(focused?.dataset?.act))$('[data-act="'+focused.dataset.act+'"]')?.focus({preventScroll:true});
 if(draft){
   const t=document.getElementById(draft[0]);if(t){t.value=draft[1];if(draft[5])t.focus({preventScroll:true});t.setSelectionRange(draft[2],draft[3]);t.scrollTop=draft[4]}
 }
 tick();validateAction();
 if(changed){
   const boot=!previous||(state.phase==='lobby'&&previous.phase!=='lobby');
   const started=previous?.phase==='lobby'&&state.phase==='draft';
   if(!recovering&&(globalThis.compactJudge?started:boot))globalThis.preloadJudge?.();
   if(!showAdvance(previous)&&!(recovering&&state.phase==='appeal'))driveSolo();
 }
}
// Checkpoint one room per tab. A short-lived, account-specific backup survives
// a discarded tab even when Safari loses the tab's session storage.
const recoveryTTL=2*60*60*1000;
const backupKey=owner=>'resume:'+owner;
const jsonAt=(key,store)=>{try{return JSON.parse(safeGet(key,store))}catch{return null}};
let tabTag='',recovering=false,restoreError='',lastCheckpoint=0;
function ownCheckpoint(){
 const p=jsonAt('session');
 return p?.owner===accountId&&(!defaultRoom||p.code===defaultRoom)?p:null;
}
function readCheckpoint(){
 if(!accountId)return null;
 let p=ownCheckpoint(),auto=!!p;
 const backup=jsonAt(backupKey(accountId),'localStorage');
 const valid=b=>b&&b.owner===accountId&&/^[A-Z0-9]{6}$/.test(b.code)&&/^[a-f0-9]{32}$/.test(b.token)
    &&(!defaultRoom||b.code===defaultRoom)&&(!b.at||Date.now()-b.at<recoveryTTL)
    &&(!b.host||(b.room?.code===b.code&&b.room.keys?.[b.token]===b.room.host));
 if(p?.host&&!p.room)p.room=jsonAt('host'); // pre-checkpoint tabs
 if(!valid(p)){p=null;auto=false}
 if(valid(backup)&&(!p||p.token===backup.token&&backup.at>p.at)){
   if(!p){
     const tag=globalThis.history?.state?.loopholeTab;
     auto=!!(tag&&tag===backup.tag)||performance.getEntriesByType?.('navigation')?.[0]?.type==='reload';
   }
   p=backup;
 }
 if(backup?.at&&Date.now()-backup.at>=recoveryTTL)save(backupKey(accountId),'','localStorage');
 return p?{...p,auto}:null;
}
function clearCheckpoint(owner=accountId,roomToken=token){
 const key=backupKey(owner);
 if(owner&&jsonAt(key,'localStorage')?.token===roomToken)save(key,'','localStorage');
 save('host','');save('session','');save('draft','');
 tabTag='';lastCheckpoint=0;restoreError='';
}
function remember(){
 if(!state||!accountId||!code)return;
 const host=isHost(),room=host?match:state;
 if(!room||room.code!==code)return;
 if(room.phase==='over'&&state.phase==='over'){clearCheckpoint();return}
 if(!tabTag){
   tabTag=uid();
   try{history.replaceState({...history.state,loopholeTab:tabTag},'')}catch{}
 }
 const at=lastCheckpoint=Date.now();
 const data={code,token,single,host,owner:accountId,tag:tabTag,at,game:room.gameId,turn:room.turn};
 if(host)data.room=room;
 const raw=JSON.stringify(data);
 save('session',raw);
 save(backupKey(accountId),raw,'localStorage');
}
function rememberDraft(field){
 if(!state?.gameId||!accountId||!['draft','move','reason'].includes(field?.id))return;
 const raw=JSON.stringify({owner:accountId,game:state.gameId,turn:state.turn,field:field.id,hintUsed:field.dataset.hintUsed==='true',text:field.value.slice(0,1200),at:Date.now()});
 save('draft',raw);
 save('writing:'+accountId,raw,'localStorage');
}
function readDraft(){
 const ok=d=>d?.owner===accountId&&d.game===state?.gameId&&d.turn===state?.turn&&typeof d.text==='string'&&Date.now()-d.at<recoveryTTL;
 const saved=jsonAt('draft');
 if(ok(saved))return saved;
 const other=jsonAt('writing:'+accountId,'localStorage');
 if(ok(other))return other;
}
function clearDraft(owner=accountId,id=state?.gameId){
 save('draft','');
 const key='writing:'+owner;
 if(owner&&jsonAt(key,'localStorage')?.game===id)save(key,'','localStorage');
}
function restoreDraft(){
 const d=readDraft();
 if(!d||!active()||!['draft','move','reason'].includes(d.field))return;
 if(d.field==='reason'&&state.phase==='review'){
    openedTurn=state.turn;
    render(state);handle('object',{});
 }
 const t=document.getElementById(d.field);
 if(t){t.value=d.text;if(d.hintUsed)t.dataset.hintUsed='true';validateAction()}
}
function checkpointNow(){
 if(!state||!accountId||state.phase==='over')return;
 const writing=modal.open?modal.querySelector('#reason'):main.querySelector('textarea');
 if(writing)rememberDraft(writing);
 remember();
}
// Only animate actual navigation and shuffles. Presence, timers and controls stay live.
function drawUpdate(prev){
 const room=state;
 const steps=['map','difficulty','brief','roles'];
 // Keep the live range in place when presence changes or the host picks a level.
 if(prev?.phase==='lobby'&&room.phase==='lobby'&&prev.setup==='difficulty'&&room.setup==='difficulty'){
   const slider=main.querySelector('#difficulty');
   if(slider){
     updateRoomStatus();
     if(!isHost()||prev.difficulty!==room.difficulty)snapDifficulty(slider,room.difficulty);
     return;
   }
 }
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
async function launch(join,local,solo=false,caseId){
 if(busy)return;
 if(!accountId||!accountData?.nickname)return authPage();
 if(!local){
   nickname=accountData.nickname;
   if(!nickname)return toast('Pick a nickname first.');

 }
 if(shelf)shelf.scroll=window.scrollY||0;
 single=local;code=join?$('#code').value.trim().toUpperCase():makeCode();
 if(!/^[A-Z0-9]{6}$/.test(code))return toast('Enter the six-character room code.');
 if(join){const p=readCheckpoint();if(p&&!p.host&&p.code===code){closeModal();return restoreGame(p)}}
 token=uid();tabTag='';busy=true;
 const submitBtn=$('#enter .btn')||$('#modal [data-act=create]');if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='Connecting…'}
 try{
   const reply=await network({action:join?'join':'create',single,solo,code,token,caseId,name:nickname,played:playedIds()});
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
 if(polling||!state||busy||recovering||single&&state.phase!=='hunt'&&state.phase!=='appeal')return;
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
 if(globalThis.releaseJudge)globalThis.releaseJudge();else globalThis.cancelJudgePreload?.();
 clearDraft();clearCheckpoint();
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
   const answer=await judgeAppeal({role:teams.B,goal:r.topic.brief,company:r.topic.company,client:r.topic.client,intent:r.topic.aim,contract:fullTerms(r),move:r.move,rejection:r.objection,previous:r.rounds.map(x=>x.move)},msg=>{
     progressText=msg;if($('#progress'))$('#progress').textContent=msg;
   },controller.signal);
   if(state?.turn===turn&&state.phase==='appeal')await act('verdict',answer);
 }catch(e){
   if(state?.turn===turn&&state.phase==='appeal'){await act('cancel',{failed:true});toast(e.message)}
 }
}

function handle(action,b){
 const editor=({publish:'draft',submit:'move',reject:'reason'})[action];
 if(editor&&blanks(document.getElementById(editor)).length)return toast('Replace the words in brackets.');
 switch(action){
  case 'skipAdvance':endAdvance();break;
  case 'sound':sound=!sound;save('sound',sound?'on':'off','localStorage');head();if(sound)beep();break;
  case 'close':closeModal();break;
  case 'openCase':case 'openMap':case 'previousCase':case 'nextCase':case 'moreCases':case 'clearFeed':feedAction(action,b);break;
  case 'chooseSolo':case 'chooseRoom':case 'chooseShared':launch(false,action!=='chooseRoom',action==='chooseSolo',b.dataset.id);break;
  case 'account':case 'solo':case 'multi':enterGame(action);break;
  case 'sync':b.hidden=true;recordResult(state);break;
  case 'reconnect':location.reload();break;
  case 'resume':restoreGame();break;
  case 'dismissResume':{const p=readCheckpoint();if(p){clearCheckpoint(accountId,p.token);clearDraft(accountId,p.game)}home();break}
  case 'signout':logOut();break;
  case 'register':authPage('create');break;
  case 'forgot':authPage('reset');break;
  case 'login':authPage('login');break;
  case 'role':act('role',{role:b.dataset.role});break;
  case 'setDifficulty':setDifficulty(+b.dataset.level);break;
  case 'nextDifficulty':act('nextDifficulty');break;
  case 'nextRegion':if(state.mapChoice!=null)act('nextRegion');break;
  case 'back':act('back');break;
  case 'chooseBrief':act('chooseBrief',{id:state.topic.id});break;
  case 'reveal':act('reveal');break;
  case 'uncover':openedTurn=state.turn;render(state);break;
  case 'hint':useHint(b);break;
  case 'pin':chooseRegion(b.dataset.id);break;
  case 'soloJudge':act('contest');break;
  case 'robotRetry':act('robotRetry');break;
  case 'create':launch(false,false);break;
  case 'single':launch(false,true);break;
  case 'join':roomForm(true);break;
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
    dialog('Your objection',matchBrief(state.topic)+quote('Clause',state.contract,'clause')+quote(teams.B+'’s argument',state.move,'accent')+writer('reason','Why doesn’t it count?',350,'Which words does the '+teams.B+' break?','',3)+btn('Send objection','reject','full','','disabled'),'objection','wide');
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
  case 'chat':teamChat();break;
  case 'accept':case 'retry':case 'continue':case 'reset':act(action);break;
 }
}
document.addEventListener('input',e=>{
 if(e.target.id==='case-search')setFeedFilter(e.target);
 else if(e.target.id==='difficulty')previewDifficulty(e.target);
 else if(['draft','move','reason'].includes(e.target.id)){rememberDraft(e.target);validateAction()}
 else validateAction();
});
// Keep the insertion point and mobile keyboard when a writer opens a hint.
document.addEventListener('pointerdown',e=>{
 if(document.documentElement)document.documentElement.classList.add('pointer-input');
 if(e.target.closest('.hint-toggle')&&document.activeElement?.matches('.writer textarea'))e.preventDefault();
});
document.addEventListener('pointermove',e=>{
 if(e.target.id==='difficulty'&&e.buttons===1)e.target.closest('.level-control').classList.add('sliding');
});
document.addEventListener('pointercancel',e=>{
 if(e.target.id==='difficulty'&&state?.setup==='difficulty')snapDifficulty(e.target,state.difficulty);
});
document.addEventListener('pointerup',()=>{
 main.querySelector('.level-control.sliding')?.classList.remove('sliding');
});
document.addEventListener('click',e=>{
 const field=e.target;
 if(field.dataset?.hintUsed&&field.selectionStart===field.selectionEnd){
   const at=field.selectionStart;
   selectPrompt(field,blanks(field).find(slot=>slot.index<=at&&at<=slot.index+slot[0].length));
 }
 const b=e.target.closest('[data-act]');
 if(b&&!b.disabled){handle(b.dataset.act,b)}
 if(e.target===modal&&modal.open){const rect=modal.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)closeModal()}
});
document.addEventListener('submit',async e=>{
 e.preventDefault();
 if(e.target.id==='enter')launch(!!$('#code'),false);
 if(e.target.id==='send'){const input=$('#note');if(await act('chat',{text:input.value})){input.value='';input.focus()}}
});
document.addEventListener('change',e=>{if(e.target.id==='case-level')setFeedFilter(e.target);if(e.target.id==='difficulty')setDifficulty(+e.target.value);if(e.target.id==='limit')act('time',{seconds:+e.target.value})});
modal.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
window.addEventListener('loophole-network',e=>updateRoomStatus(e.detail));
window.addEventListener('beforeunload',e=>{if(state&&!single&&isHost()&&state.players.length>1&&state.phase!=='over'){e.preventDefault();e.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpointNow();else poll()});
window.addEventListener('pagehide',checkpointNow);
window.addEventListener('pageshow',()=>poll());
window.addEventListener('online',()=>poll());
setInterval(()=>{if(state&&!document.hidden&&state.phase!=='over'&&Date.now()-lastCheckpoint>=60000)remember()},60000);
setInterval(tick,220);setInterval(poll,650);
function recoveryButton(){
 const prior=readCheckpoint();
 if(!prior)return '';
 return '<div class="recover">'+(restoreError?'<p role="status">'+esc(restoreError)+'</p>':'')+
  btn(prior.single?'Resume game':'Rejoin '+prior.code,'resume','quiet','history')+
  '<button class="textbtn" data-act="dismissResume">Dismiss</button></div>';
}
async function restoreGame(prior=readCheckpoint()){
 if(!prior||state||recovering||prior.owner!==accountId)return;
 recovering=true;restoreError='';
 const owner=accountId;
 const legacy=prior.room;
 code=prior.code;token=prior.token;single=!!prior.single;nickname=accountData.nickname;tabTag=prior.tag||'';
 document.body.className='waiting';
 bar.innerHTML='';
 main.innerHTML='<div class="setup-stage"><div class="wait" role="status"><i></i>'+(single?'Resuming game…':'Rejoining room…')+'</div></div>';
 try{
   let reply;
   if(prior.host){
     match=legacy;
     check(match?.code===code&&Array.isArray(match.players));
     const q={action:'create',code,token,restore:true,played:playedIds()};
     reply=single?dispatch(q):await remoteCall(q);
   }else reply=await remoteCall({action:'join',code,token,name:nickname,played:playedIds()});
   if(accountId!==owner||prior.token!==token)return;
   if(reply?.error||reply?.room?.code!==code)throw Error(reply?.error||'Could not rejoin.');
   await update(reply);
   if(!state)return;
   restoreDraft();
   // Do not restart an interrupted model automatically. Keep the submitted
   // move and its paused clock until the player chooses to retry.
   if(state.phase==='appeal'&&state.juror===selfId)await act('cancel');
 }catch(e){
   if(owner!==accountId||prior.token!==token)return;
   closePeer();controller?.abort();clearTimeout(robotTimer);state=null;match=null;lastSync='';
   if(prior.host||e.message?.includes('no longer in this room')){
     clearCheckpoint(owner,prior.token);clearDraft(owner,prior.game);
     home();toast('That match is no longer available.');
   }else{
     restoreError='Couldn’t reach the host. Your place is saved.';
     home();
   }
 }finally{recovering=false}
}
document.addEventListener('keydown',e=>{
  if(['Tab','ArrowLeft','ArrowDown','ArrowRight','ArrowUp','Home','End','PageUp','PageDown'].includes(e.key))
   document.documentElement?.classList.remove('pointer-input');
 if(e.target?.id==='difficulty'&&['ArrowLeft','ArrowDown','ArrowRight','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key)){
    e.preventDefault();
    const up=['ArrowRight','ArrowUp','PageUp'].includes(e.key),levels=levelsFor(state.zone);
    const next=e.key==='Home'?levels[0]:e.key==='End'?levels.at(-1):up?levels.find(n=>n>state.difficulty):levels.reverse().find(n=>n<state.difficulty);
    if(next)setDifficulty(next);
    return;
 }
 if(e.key==='Escape'&&$('#advance')?.hidden===false){endAdvance();return}
  if(['Enter',' '].includes(e.key)&&e.target.dataset?.act==='pin'){e.preventDefault();chooseRegion(e.target.dataset.id)}
});
authPage();
startAccounts();
