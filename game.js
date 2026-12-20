// Authoritative rules run in the host tab. Only player-specific snapshots cross the wire.
let match=null;
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
function makeCode(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>chars[x%chars.length]).join('')}
function check(condition,msg='That turn has already ended.'){if(!condition)throw new Error(msg)}
function entry(s,max,min=1){check(typeof s==='string'&&s.trim().length>=min&&s.trim().length<=max,'Enter '+min+'–'+max+' characters.');return s.trim()}
const normal=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
// Both sides must give the judge words to consider. The judge weighs their merits.
function validArgument(text,limit=350){
  if(typeof text!=='string')return false;
  const s=text.trim();
  if(s.length<4||s.length>limit)return false;
  const words=s.normalize('NFKC').toLowerCase().match(/\p{L}[\p{L}\p{M}]*/gu)||[];
  const filler=/^(?:(.)\1*|dummy|placeholder|test(?:ing)?|(?:asdf?|qwerty|abcd|blah)+|lorem|ipsum|idk|nope|none|tbd)$/u;
  return words.some(w=>!filler.test(w));
}
// A/B are permanent score keys across all disputes.
const challengerName=topic=>topic&&!topic.customer?'Challenger':'Customer';
const sideFor=r=>['draft','review'].includes(r.phase)?'A':'B';
const briefsById=new Map(briefs.map(b=>[b.id,b]));
// Preserve old results, but only offer cases tied to a local rule and a citation.
const localCases=briefs.filter(b=>Object.hasOwn(regions,b.zone)&&b.rule&&b.citation&&b.url?.startsWith('https://'));
const localById=new Map(localCases.map(b=>[b.id,b]));
const locations=Object.keys(regions).filter(zone=>localCases.some(b=>b.zone===zone));
// Feed cards keep their original ID. Only the published local version can supply a different rule.
function feedCase(id,zone){
  const original=localById.get(id);
  if(!original||zone==null||zone===original.zone)return original;
  if(!locations.includes(zone)||typeof caseAt!=='function')return;
  const local=caseAt(id,zone);
  if(local?.id===id&&local.zone===zone&&local.level===original.level&&local.rule&&local.citation&&local.url?.startsWith('https://'))return local;
}
const casesFor=(zone,level=null)=>localCases.filter(b=>b.zone===zone&&(level==null||b.level===level));
const difficulties=[1,2,3];
function levelsFor(zone){
  return difficulties.filter(n=>casesFor(zone,n).length);
}
function initialDifficulty(r){
  const seen=briefCounts(r),levels=levelsFor(r.zone);
  const fresh=levels.filter(n=>casesFor(r.zone,n).some(b=>!seen.has(b.id)));
  return fresh[0]??levels[0];
}
function isFeaturedCase(id){
  return localById.has(id)&&typeof featuredCases!=='undefined'&&Object.hasOwn(featuredCases,id);
}
function fixedBrief(r){
  return r.fromFeed&&isFeaturedCase(r.topic?.id);
}
function openFeaturedMap(r,id){
  // Only the pin is provisional here. Attach the local rule once the host confirms it.
  Object.assign(r,{setup:'map',featuredId:id,fromFeed:true,zone:null,topic:null,difficulty:null,picked:false});
}
function confirmRegion(r){
  check(r.setup==='map'&&locations.includes(r.mapChoice),'Choose a location.');
  if(r.fromFeed&&r.featuredId){
    const topic=feedCase(r.featuredId,r.mapChoice);
    check(topic,'Choose a location.');
    Object.assign(r,{topic,zone:r.mapChoice,difficulty:topic.level,picked:true,previews:[topic.id],setup:'brief'});
    return;
  }
  if(r.zone!==r.mapChoice||!levelsFor(r.mapChoice).includes(r.difficulty)){
    r.zone=r.mapChoice;r.difficulty=initialDifficulty(r);r.topic=null;r.picked=false;
  }
  r.setup='difficulty';
}
// Keep each person's history on the host. Prefer replays familiar to the fewest people.
function briefCounts(r){
  const counts=new Map();
  for(const p of r.players)for(const id of r.playedBy[p.id]||[])counts.set(id,(counts.get(id)||0)+1);
  return counts;
}
function markBriefPlayed(r){
  if(!briefsById.has(r.topic?.id))return;
  for(const p of r.players){
    if(r.single&&p.id!==r.host)continue;
    const ids=r.playedBy[p.id]??=[];
    if(!ids.includes(r.topic.id))ids.push(r.topic.id);
  }
}
function drawBrief(r,zone=r.zone,subject='',shuffle=false,replay=false){
  const counts=briefCounts(r);
  const pool=casesFor(zone,r.difficulty).filter(b=>!subject||b.subject===subject);
  check(pool.length,'No cases available for this selection.');
  const score=b=>counts.get(b.id)||0;
  const minimum=Math.min(...pool.map(score));
  // An exhausted pool only yields a preview. Starting it requires explicit replay consent.
  if(shuffle&&minimum>0&&!replay)return;
  const options=pool.filter(b=>score(b)===minimum);
  // A shuffle deck tracks previews only for this selection, never as played games.
  const allowReplay=shuffle&&replay&&pool.some(b=>score(b)>0)&&!pool.some(b=>b.id!==r.topic?.id&&!score(b));
  const deck=allowReplay?pool.filter(b=>score(b)>0):options;
  const choices=deck.length>1?deck.filter(b=>b.id!==r.topic?.id):deck;
  const viewed=new Set(shuffle?r.previews:[]);
  let next=choices.filter(b=>!viewed.has(b.id));
  if(!next.length){viewed.clear();next=choices}
  r.topic=next[Math.floor(Math.random()*next.length)];
  viewed.add(r.topic.id);r.previews=[...viewed];
  r.zone=zone;r.picked=allowReplay;r.fromFeed=false;
  // A replacement brief needs host confirmation again, even if a new player caused it.
  if(r.setup==='roles')r.setup='brief';
}
// Clause numbers survive revisions. Rounds store the version the move faced.
function contractWords(clauses){
 return clauses.length<2?(clauses[0]||''):clauses.map((c,i)=>(i+1)+'. '+c).join('\n');
}
const pointsToWin=5,clauseLimit=35;
function clauseWords(s){return s.trim().split(/\s+/).filter(Boolean).length}
// The host draws once, when the opening clause is revealed. Older rooms
// kept one private fact on each round instead of a single persistent hand.
const handSize=5;
function evidenceFor(r){
 return r.hand??[...r.rounds.map(x=>x.evidence),r.evidence].filter(Boolean);
}
function dealEvidence(r){
 if(r.hand?.length)return;
 const held=new Set(evidenceFor(r));
 const deck=[...new Set(evidenceDeck[r.topic.id]||[])].filter(f=>!held.has(f));
 while(held.size<handSize&&deck.length){
   const i=Math.floor(Math.random()*deck.length);
   held.add(deck.splice(i,1)[0]);
 }
 r.hand=[...held];
 delete r.evidence;
 for(const round of r.rounds)delete round.evidence;
}
// A citation is one dealt fact. It is separate from the player's reasoning.
function argumentIssue(r,move,exhibit=''){
 const held=evidenceFor(r);
 if(typeof exhibit!=='string'||exhibit&&!held.includes(exhibit))return 'Choose one fact from your evidence.';
 const key=normal(move);
 if(!validArgument(move,400))return 'Write your argument before submitting.';
 if(r.attempts.some(p=>normal(p.move)===key&&(!exhibit||p.exhibit===exhibit)))return 'That move was already tried. What changes this time?';
 let bare=key.replace(/^(?:(?:your|my|the|this) )?(?:private )?(?:new )?(?:evidence|fact|exhibit|card|proof)(?: (?:shows|says|states|reads|is))?(?: that)? /,'');
 for(const card of held){
   const fact=normal(card);
   const extra=bare.replaceAll(fact,' ').replace(/\s+/g,' ').trim();
   if(extra!==bare&&/^(?:|and|so|therefore|because|i win|i should win|this proves it|that s why|i agree|please|so i win|obviously)$/.test(extra))
     return 'That’s the evidence. Explain how it changes what the clause allows.';
   bare=extra;
 }
 if(r.clauses.some(c=>normal(c)===key))return 'You’ve quoted the clause. What does it let you do?';
 return '';
}
function clauseIssue(r,index,text){
 if(clauseWords(text)>clauseLimit)return 'Use 35 words or fewer per clause.';
 const unfair=globalThis.unsportingClause?.(text);
 if(unfair)return unfair;
 if(!Number.isInteger(index)||index<0||index>r.clauses.length||index>=pointsToWin*2-1)return 'Choose a clause to edit or add.';
 const key=normal(text);
 if(!key||r.clauses.some(c=>normal(c)===key))return 'Change the wording or add a different condition.';
 const next=r.clauses.slice();next[index]=text;
 if(r.rounds.some(p=>normal(contractWords(next))===normal(p.contract)))return 'That version has already been played.';
 if(/\b(?:all|any|no|these|previous|earlier|last|same|similar|prior|above|your) (?:previous |prior |other |possible |earlier |similar |accepted |successful |such )*(?:moves?|loopholes?|arguments?|tricks?|workarounds?|tactics?|variations?|strategies)\b|\b(?:no longer|cannot|can t|may not|must not) (?:do|use|try|repeat) (?:this|that|it|the same)\b|\b(?:loophole|move|argument) (?:is |now |is now )*(?:not valid|invalid|no longer valid|banned|forbidden)\b/.test(key))
   return 'Name the action you want to restrict and when the rule applies.';
 return '';
}
function restoreClauses(r){
 // A saved game from before numbered clauses has a single free-text draft.
 // Reconstruct computer updates without importing its old move blacklist.
 if(Array.isArray(r.clauses))return;
 const recover=(record,completed)=>{
   const rebuilt=r.solo==='B'&&record.contract?.includes('may no longer use these moves')&&typeof soloContract==='function'
     ?soloContract({topic:r.topic,rounds:completed}):null;
   record.clauses=rebuilt?.clauses||(record.contract?[record.contract]:[]);
   record.clauseIndex=rebuilt?.clauseIndex||0;
   record.contract=contractWords(record.clauses);
 };
 r.rounds.forEach((record,i)=>recover(record,r.rounds.slice(0,i)));
 const complete=r.rounds.at(-1);
 if(complete&&['draft','over'].includes(r.phase)&&complete.move===r.move){
   r.clauses=complete.clauses.slice();r.clauseIndex=complete.clauseIndex;r.contract=complete.contract;
 }else recover(r,r.rounds);
}
function dispatch(q){
  const {action:a,token}=q,now=Date.now();
  if(a==='create'&&match?.keys?.[token])check(match.keys[token]===match.host,'Only the host can change this.');
  if(a==='create'&&q.single)check(q.solo===true,'Choose solo or online play.');
  if(a==='create'&&!q.restore){
    check(q.zone==null||locations.includes(q.zone),'Choose a location.');
    check(q.pickLocation==null||typeof q.pickLocation==='boolean','Choose a location.');
    check(q.waitForPlayers==null||typeof q.waitForPlayers==='boolean','Choose a game mode.');
    const wait=!q.single&&q.waitForPlayers===true;
    const pickLocation=q.pickLocation||wait&&q.caseId!=null;
    if(pickLocation)check(q.zone==null&&isFeaturedCase(q.caseId),'Choose a featured case before choosing a location.');
    const topic=pickLocation||q.caseId==null?null:feedCase(q.caseId,q.zone);
    check(pickLocation||q.caseId==null||topic,'Choose an available brief.');
    const zone=topic?.zone??q.zone??null;
    let person={id:uid(),team:'A',name:q.single?'Company':entry(q.name,20)};
    match={code:q.code,host:person.id,players:[person],keys:{[token]:person.id},seen:{[person.id]:now},single:!!q.single,solo:q.single?'B':'',zone,phase:'lobby',setup:'map',mapChoice:null,difficulty:null,topic:null,playedBy:{},seconds:120,turn:1,version:1,rounds:[],score:{A:0,B:0},kept:false,hand:[],exhibit:'',attempts:[],chat:[],clauses:[],clauseIndex:0,contract:'',move:'',objection:'',appealReason:'',until:0,left:0};
    if(pickLocation)openFeaturedMap(match,q.caseId);
    else if(topic)Object.assign(match,{setup:'roles',mapChoice:zone,difficulty:topic.level,topic,picked:true,previews:[topic.id],fromFeed:true});
    if(wait)Object.assign(match,{waitForPlayers:true,setup:'waiting',mapChoice:zone,zone:null});
    if(q.single)match.players.push({id:uid(),name:'Customer',team:'B'});
  }
  const r=match;
  check(r&&r.code===q.code,'This room is closed.');
  check(!r.single||r.solo==='A'||r.solo==='B','Choose solo or online play.');
  let me=r.players.find(p=>p.id===r.keys[token]);
  const joining=a==='join'&&!me;
  if(joining){
    check(r.phase==='lobby'&&!r.single,'This game has already started.');
    const name=entry(q.name,20);
    check(!r.players.some(p=>normal(p.name)===normal(name)),'That nickname is taken.');
    const count=r.players.filter(p=>p.team==='A').length;
    me={id:uid(),name,team:count*2>=r.players.length?'B':'A'};
    r.players.push(me);r.keys[token]=me.id;r.version++;
  }
  check(me,'You are no longer in this room.');
  // Migrate saved rooms while preserving the exact brief, contract and timer.
  restoreClauses(r);
  // Old checkpoints recorded only successful challenges in rounds.
  if(!r.score){
    r.score={A:0,B:r.rounds.length};
    for(const round of r.rounds)round.winner='B';
  }
  if(r.zone==='EW')r.zone='UK';
  if(r.topic?.zone==='EW')r.topic={...r.topic,zone:'UK'};
  r.setup??=r.phase==='lobby'?(r.zone||r.picked?'brief':'map'):'roles';
  r.fromFeed??=false;
  if(typeof r.appealReason!=='string')r.appealReason='';
  if(r.mapChoice===undefined)r.mapChoice=r.zone||null;
  if(!locations.includes(r.mapChoice))r.mapChoice=null;
  if(a==='create'&&q.restore){
    for(const p of r.players)delete p.photo;
    const savedCase=r.fromFeed?feedCase(r.topic?.id,r.zone):localById.get(r.topic?.id);
    // Older checkpoints had five levels. A saved case knows its new level.
    if(savedCase){
      r.difficulty=savedCase.level;
      if(r.topic.level!==savedCase.level)r.topic={...r.topic,level:savedCase.level};
    }else if(Number.isInteger(r.difficulty)&&r.difficulty>3)r.difficulty=3;
    if(r.single)for(const p of r.players)p.name=p.team==='A'?'Company':challengerName(r.topic);
    if(r.phase!=='lobby'){
      if(savedCase)r.zone=savedCase.zone;
      if(!r.hand?.length&&r.phase!=='over'&&(r.rounds.length||!['sealed','draft'].includes(r.phase)))dealEvidence(r);
    }else if(r.setup==='waiting'&&r.waitForPlayers&&!r.single){
      // A restored invitation stays open until the host explicitly continues.
      check(!r.fromFeed||isFeaturedCase(r.featuredId),'Choose a featured case.');
    }else if(r.setup==='map'&&r.fromFeed&&isFeaturedCase(r.featuredId??savedCase?.id)){
      openFeaturedMap(r,r.featuredId??savedCase.id);
    }else if(r.setup==='difficulty'&&locations.includes(r.zone)&&levelsFor(r.zone).includes(r.difficulty)){
      r.mapChoice=r.zone;
    }else if(savedCase&&['roles','brief'].includes(r.setup)){
      r.topic=savedCase;r.mapChoice=r.zone=savedCase.zone;
    }else{
      r.setup='map';r.zone=null;r.topic=null;r.difficulty=null;r.picked=false;r.fromFeed=false;
    }
  }
  if(!r.playedBy){
    r.playedBy={};
    if(r.phase!=='lobby')markBriefPlayed(r);
  }
  if(a==='create'||a==='join'){
    const saved=r.playedBy[me.id]||[];
    const supplied=Array.isArray(q.played)?q.played.filter(id=>briefsById.has(id)):[];
    const ids=r.playedBy[me.id]=[...new Set([...saved,...supplied])];
    if(ids.length!==saved.length)r.version++;
    // Direct map launches use the same history-aware default as pressing Next on the map.
    if(a==='create'&&!q.restore&&r.zone&&!r.topic){
      r.mapChoice=r.zone;
      confirmRegion(r);
    }
    const newConflict=ids.includes(r.topic?.id)&&!saved.includes(r.topic?.id);
    // A feed selection is deliberate. New history changes Start to Replay without replacing the host's case.
    if(r.phase==='lobby'&&['brief','roles'].includes(r.setup)&&newConflict&&!r.fromFeed)drawBrief(r);
  }
  if(now-(r.seen[me.id]??now)>=18000)r.version++;
  r.seen[me.id]=now;
  const host=me.id===r.host;
  const team=r.single?sideFor(r):me.team;
  const active=p=>r.single||now-r.seen[p.id]<18000;
  function transition(phase){r.phase=phase;r.turn++;r.until=0;r.version++}
  function end(win,reason){transition('over');r.win=win;r.reason=reason}
  function award(winner,outcome=''){
    const record={winner,exhibit:r.exhibit,kept:!!r.kept,contract:r.contract,clauses:r.clauses.slice(),clauseIndex:r.clauseIndex,move:r.move,objection:r.objection,appealReason:r.appealReason,judged:!!r.verdict,reason:r.verdict?.reason||'',outcome};
    r.rounds.push(record);
    r.attempts.push({step:r.rounds.length,move:r.move,exhibit:r.exhibit,objection:r.objection,appealReason:r.appealReason,valid:winner==='B',judgment:r.verdict?.reason,outcome});
    r.exhibit='';r.score[winner]++;
    if(r.score[winner]>=pointsToWin)end(winner,(winner==='A'?'The Company':'The '+challengerName(r.topic))+' reached five points.');
    else transition('draft');
  }
  function remove(id){
    check(id!==r.host,'The host closes the room by leaving.');
    const person=r.players.find(p=>p.id===id);if(!person)return;
    r.players=r.players.filter(p=>p.id!==id);delete r.seen[id];delete r.playedBy[id];
    if(r.phase==='lobby'&&['brief','roles'].includes(r.setup)&&!r.picked&&briefCounts(r).has(r.topic?.id))drawBrief(r);
    for(const key of Object.keys(r.keys))if(r.keys[key]===id)delete r.keys[key];
    if(!['lobby','over'].includes(r.phase)&&!r.players.some(p=>p.team===person.team))end(person.team==='A'?'B':'A','The other team left the room.');
    r.version++;
  }
  const expired=r.phase==='hunt'&&r.until<=now;
  if(expired){r.left=0;award('A','Time ran out.')}
  if(r.phase==='appeal'&&now-r.askedAt>620000){transition('reject');r.aiError='The judge timed out. Try again.'}
  if(!['state','join','create'].includes(a)&&!(expired&&['submit','giveup','robotFailed'].includes(a))){
    if(r.phase==='lobby'&&r.setup==='waiting'){
      check(['leave','kick','readyRoom'].includes(a),'Wait for the host to continue.');
    }
    if(a==='leave')remove(me.id);
    else if(a==='reset'){
      check(host);transition('lobby');r.setup='brief';
      if(locations.includes(r.zone||r.topic?.zone))drawBrief(r,r.zone||r.topic.zone);
      else{r.setup='map';r.topic=null;r.mapChoice=null;r.zone=null;r.picked=false;r.fromFeed=false}
      delete r.gameId;
      Object.assign(r,{rounds:[],score:{A:0,B:0},kept:false,hand:[],exhibit:'',attempts:[],chat:[],clauses:[],clauseIndex:0,contract:'',move:'',objection:'',appealReason:'',left:0,verdict:null,win:'',reason:'',aiError:''});
    }else if(a==='chat'){
      check(r.phase!=='lobby'&&!r.single);r.chat.push({name:me.name,team,id:me.id,text:entry(q.text,240),at:now});r.chat=r.chat.slice(-60);r.version++;
    }else if(r.phase==='lobby'){
      if(a==='switch'){
        check(!r.waitForPlayers||r.setup==='roles','Choose a team at the roles step.');
        check(!r.single&&['A','B'].includes(q.team));me.team=q.team;r.version++;
      }else{
        check(host,'Only the host can change this.');
        if(a==='kick')remove(q.id);
        else if(a==='readyRoom'){
          check(r.waitForPlayers&&!r.single&&r.setup==='waiting');
          check(r.players.filter(active).length>=2,'Wait for another player to join.');
          r.setup='map';r.version++;
        }else if(a==='reopenRoom'){
          check(r.waitForPlayers&&!r.single&&r.setup==='map');
          r.setup='waiting';r.version++;
        }else if(a==='role'){
          check(r.solo&&['A','B'].includes(q.role));r.solo=q.role;r.version++;
        }else if(a==='region'){
          check(r.setup==='map','Return to the map to change location.');
          check(q.zone===null||locations.includes(q.zone),'Choose a location.');
          r.mapChoice=q.zone;r.version++;
        }else if(a==='nextRegion'){
          confirmRegion(r);r.version++;
        }else if(a==='difficulty'){
          check(r.setup==='difficulty'&&levelsFor(r.zone).includes(q.level),'Choose an available difficulty.');
          if(r.difficulty!==q.level){r.difficulty=q.level;r.topic=null;r.picked=false;r.version++}
        }else if(a==='nextDifficulty'){
          check(r.setup==='difficulty'&&levelsFor(r.zone).includes(r.difficulty),'Choose a difficulty first.');
          if(!r.topic||r.topic.zone!==r.zone||r.topic.level!==r.difficulty||briefCounts(r).has(r.topic.id))drawBrief(r);
          r.setup='brief';r.version++;
        }else if(a==='chooseBrief'){
          check(r.setup==='brief','Choose a location first.');
          check(q.id===r.topic.id,'The case changed. Check the new brief and try again.');
          r.setup='roles';r.version++;
        }else if(a==='back'){
          const pinned=fixedBrief(r);
          const before={roles:'brief',brief:pinned?'map':'difficulty',difficulty:'map'}[r.setup];
          check(before);
          if(before==='difficulty'){
            // Returning to the standard picker leaves any location-specific feed variant behind.
            if(r.fromFeed&&localById.get(r.topic?.id)?.zone!==r.zone){r.topic=null;r.picked=false}
            r.fromFeed=false;
          }
          if(before==='map'){
            r.mapChoice=r.zone;
            if(pinned)openFeaturedMap(r,r.topic.id);
          }
          r.setup=before;r.version++;
        }else if(a==='random'){
          check(r.setup==='brief'&&!fixedBrief(r),'Choose a new game to change this case.');
          drawBrief(r,r.zone,q.subject,!q.subject,q.replay===true);r.version++;
        }else if(a==='time'){check([30,60,90,120,180,300].includes(q.seconds));r.seconds=q.seconds;r.version++}
        else if(a==='topic'){
          check(r.setup==='brief'&&!fixedBrief(r),'Choose a new game to change this case.');
          const chosen=localById.get(q.id);
          check(chosen&&chosen.zone===r.zone&&chosen.level===r.difficulty,'Choose a brief from the selected location.');
          r.topic=chosen;r.previews=[chosen.id];r.picked=true;r.fromFeed=false;r.version++;
        }else if(a==='start'){
          check(r.setup==='roles','Choose a location and confirm the brief first.');
          const selected=r.fromFeed?feedCase(r.topic?.id,r.zone):localById.get(r.topic?.id);
          check(selected&&selected.zone===r.zone&&selected.level===r.difficulty,'Choose a brief from the selected location.');
          r.topic=selected;
          check(['A','B'].every(t=>r.players.some(p=>p.team===t&&active(p))),'You need a player on each team.');
          check(!q.id||q.id===r.topic.id,'The case changed. Check the new brief and try again.');
          if(briefCounts(r).has(r.topic.id))check(q.replay===true&&q.id===r.topic.id,'This case has been played. Choose another or confirm a replay.');
          // The host seals the case author's opening, never text supplied by a client.
          const opening=tactics[selected.id]?.[0];
          check(opening&&clauseWords(opening)<=clauseLimit,'This case has no opening clause.');
          markBriefPlayed(r);
          Object.assign(r,{gameId:uid(),clauses:[opening],clauseIndex:0,contract:opening,kept:false,
            move:'',objection:'',appealReason:'',exhibit:'',hand:[],verdict:null,left:r.seconds*1000});
          transition('sealed');
        }else throw Error('Return to the lobby to set up your game.');
      }
    }else{
      check(q.turn===r.turn&&r.phase!=='over');check(team===sideFor(r),'It’s the other team’s turn.');
      if((a==='publish'||a==='keep')&&r.phase==='draft'){
        if(a==='keep'){
          check(r.rounds.at(-1)?.winner==='A'&&r.clauses.length,'Update the rule after a successful challenge.');
        }else{
          const c=entry(q.text,1200,5),index=q.clauseIndex===undefined?0:q.clauseIndex;
          const issue=clauseIssue(r,index,c);check(!issue,issue);
          r.clauses[index]=c;r.clauseIndex=index;r.contract=contractWords(r.clauses);
        }
        r.kept=a==='keep';r.exhibit='';r.move='';r.objection='';r.appealReason='';r.verdict=null;r.left=r.seconds*1000;transition('sealed');
      }else if(a==='reveal'&&r.phase==='sealed'){
        dealEvidence(r);
        transition('hunt');r.until=now+r.left;
      }else if(a==='submit'&&r.phase==='hunt'){
        const move=entry(q.text,400,4);
        const exhibit=q.exhibit===undefined?'':q.exhibit;
        const issue=exhibit===null?'Choose a fact from your evidence.':argumentIssue(r,move,exhibit);check(!issue,issue);
        r.exhibit=exhibit;
        r.move=move;r.left=r.until-now;r.appealReason='';r.aiError='';if(r.solo==='B'){r.juror=me.id;r.askedAt=now;transition('appeal')}else transition('review');
      }else if(a==='robotFailed'&&r.solo==='A'&&r.phase==='hunt'){
        r.left=r.until-now;transition('robotError');
      }else if(a==='robotRetry'&&r.solo==='A'&&r.phase==='robotError'){
        transition('hunt');r.until=now+r.left;
      }else if(a==='giveup'&&r.phase==='hunt')award('A','Round passed.');
      else if(a==='accept'&&r.phase==='review')award('B');
      else if(a==='reject'&&r.phase==='review'){
        check(validArgument(q.text),'Explain your objection in 4–350 characters.');
        r.objection=q.text.trim();
        if(r.solo==='A'){
          r.juror=me.id;r.askedAt=now;r.aiError='';transition('appeal');
        }else transition('reject');
      }
      else if(a==='retry'&&r.phase==='reject'&&!r.solo)award('A','Objection accepted.');
      else if(a==='contest'&&r.phase==='reject'){
        if(!r.solo){
          check(validArgument(q.text),'Explain your appeal in 4–350 characters.');
          r.appealReason=q.text.trim();
        }
        r.juror=me.id;r.askedAt=now;r.aiError='';transition('appeal');
      }
      else if(a==='cancel'&&r.phase==='appeal'){
        check(r.juror===me.id||now-r.askedAt>30000);
        r.aiError=q.failed?'The judge could not run. Check your connection and try again.':'';transition('reject');
      }else if(a==='verdict'&&r.phase==='appeal'){
        check(r.juror===me.id&&typeof q.valid==='boolean');r.verdict={valid:q.valid,reason:entry(q.reason,700,2)};transition('ruling');
      }else if(a==='continue'&&r.phase==='ruling'){
        award(r.verdict.valid?'B':'A');
      }else throw Error('That action is no longer available.');
    }
  }
  if(!r.fromFeed)delete r.featuredId;
  if(r.single)r.players[1].name=challengerName(r.topic);
  const {keys,seen,chat,playedBy,previews,...rest}=r;
  const unavailable=[...briefCounts(r).keys()].sort();
  const replay=r.phase==='lobby'&&unavailable.includes(r.topic?.id);
  // Shuffle counts the current fresh preview too, even if it came from outside the local deck.
  const extraPreview=r.fromFeed&&!!r.topic&&!replay&&localById.get(r.topic.id)?.zone!==r.zone;
  const remainingCount=r.phase==='lobby'?casesFor(r.zone,r.difficulty).filter(b=>!unavailable.includes(b.id)).length+Number(extraPreview):0;
  const room={...rest,unavailable:host?unavailable:[],remainingCount,replay,players:r.players.map(p=>({...p,away:!active(p)})),chat:chat.filter(c=>c.team===team)};
  if(r.waitForPlayers&&r.phase==='lobby'&&r.setup!=='roles'){
    for(const p of room.players)delete p.team;
    if(r.setup==='waiting'){
      delete room.featuredId;
      Object.assign(room,{fromFeed:false,zone:null,mapChoice:null,topic:null,difficulty:null,picked:false,replay:false,remainingCount:0});
    }
  }
  // Filter the active and all archived exhibits before serialising, including solo Company views.
  const viewer=r.single?r.solo:me.team;
  if(viewer!=='B'){
    delete room.hand;
    delete room.evidence;
    room.rounds=r.rounds.map(({evidence,...round})=>round);
  }else if(!room.evidence)delete room.evidence;
  // Keep the clause off the other side's device until somebody there opens it.
  if(r.phase==='sealed'&&(r.single?r.solo!=='A':me.team==='B')){room.contract='';room.clauses=[];delete room.clauseIndex}
  return {now,room:JSON.parse(JSON.stringify(room)),me:me.id};
}

// Reject only explicit attempts to erase the game. Ordinary conditions,
// cancellation deadlines and clauses about future conduct stay playable.
globalThis.unsportingClause=function unsportingClause(text){
  for(const sentence of String(text).toLowerCase().split(/[.!?;\n]+/)){
    const s=sentence.replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
    if(!s)continue;
    if(/\b(?:ignore|disregard|override|supersede|waive|overrule|replace)s? (?:all |any |the |this )?(?:binding )?local (?:rules?|laws?|requirements?)\b/.test(s)&&!/(?:must not|may not|cannot|never|do not|dont|cant) (?:ignore|disregard|override|supersede|waive|overrule|replace)/.test(s)||
       /\blocal (?:rules?|laws?|requirements?) (?:no longer apply|does not apply|doesnt apply|do not apply|are void|is void|(?:are|is|can be|may be|must be) (?:now )?(?:ignored|overridden|waived|replaced))\b/.test(s))
      return 'The local rule still applies. Write a condition that works alongside it.';
    if(/\b(?:erase|delete|rewrite|change|ignore|disregard|void|invalidate) (?:all |any |the |these |your |earlier |past |previous |established |case |original |prior |existing |private )*(?:facts|evidence cards|case history|past events|brief)$/.test(s)&&!/(?:not|never|cannot|dont|cant) (?:erase|delete|rewrite|change|ignore|disregard|void|invalidate)/.test(s)||
       /\b(?:facts|brief|evidence|evidence cards|past events) (?:are|is|shall be|must be|will be) (?:now )?(?:ignored|replaced|void|invalid|false|irrelevant|untrue|cancelled|overruled)\b/.test(s)||
       /\b(?:applies|apply|applied|takes effect|effective) (?:retroactively|retrospectively)\b/.test(s)&&!/(?:not|never|cannot|dont|cant) (?:apply|applied|effective)/.test(s)||
       /\b(?:will be |are |is |shall be )deemed to have (?:already )?(?:been told|been informed|received notice|read|agreed|consented|accepted)\b/.test(s))
      return 'Keep the established facts. Set a condition for what happens next.';
    if(/\b(?:if|unless|when|until|except|after|before|provided|where|once|within|due to|for failure|without a|because)\b/.test(s))continue;
    if(/^(?:(?:we|i|the (?:company|business|hotel|shop|seller|provider|restaurant)) (?:will |shall |can |may |now |hereby )*)?(?:cancel|end|withdraw|terminate|refuse|stop|deny|suspend|discontinue)s? (?:providing |offering |serving |the |all |our |this |any |entire |your |every )*(?:services?|deals?|offers?|bookings?|contracts?|orders?|business|breakfast|customers?)(?: (?:entirely|altogether|immediately|for everyone|for any reason|to everyone|to all customers|permanently|indefinitely|from now on))?$/.test(s)||
       /^(?:(?:the|our|this|all|your|entire) )*(?:service|services|business|hotel|company|restaurant|deal|offer|booking|bookings|contract|breakfast|shop) (?:is|are|will be|shall be|has been) (?:now |hereby |permanently )?(?:cancelled|canceled|withdrawn|terminated|closed|discontinued|abolished|unavailable|suspended|void|no longer available)(?: (?:entirely|immediately|for everyone|permanently|indefinitely|from now on))?$/.test(s)||
       /^(?:no (?:more )?(?:service|breakfast|bookings)(?: (?:at all|for anyone|for anybody|will be provided))?|(?:i|we) (?:wont|will not|refuse to) (?:serve anyone|serve anyone at all|provide (?:any )?service))$/.test(s))
      return 'Keep the offer open. Set a condition for who qualifies or how it works.';
  }
  return '';
};

