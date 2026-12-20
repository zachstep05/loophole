// Browser transport for the standalone edition. Only the creator runs dispatch.
// Each guest maintains one data channel and uses request IDs to match responses.
const {remoteCall, closePeer, peerStatus} = (() => {
  let current, loading, status = {state:'idle',message:''};
  const closed = 'Room closed. Create or join a room to play.';
  const lost = 'No reply from the host. Check that their tab is still open.';
  const blocked = 'Online play unavailable. Check your internet connection or try a different network.';
  const randomId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2,'0')).join('');
  function announce(s,state,message) {
    if (current !== s || (state === status.state && message === status.message)) return;
    status = {state,message};
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('loophole-network',{detail:status}));
  }
  function loadPeer() {
    if (globalThis.Peer) return Promise.resolve(globalThis.Peer);
    if (!loading) loading = new Promise((resolve,reject) => {
      const script = document.createElement('script');
      const timeout = setTimeout(() => finish(false),7000);
      function finish(ok) {
        clearTimeout(timeout);
        script.onload = script.onerror = null;
        if (ok && globalThis.Peer) resolve(globalThis.Peer);
        else { script.remove(); reject(new Error(blocked)); }
      }
      script.src = 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
      script.referrerPolicy = 'no-referrer';
      script.onload = () => finish(true);
      script.onerror = () => finish(false);
      document.head.appendChild(script);
    }).finally(() => { loading = null; });
    return loading;
  }
  function disconnect(s,reason) {
    const conn = s.conn, peer = s.peer;
    s.conn = s.peer = null;
    clearTimeout(s.reconnect);
    for (const pending of s.waiting.values()) pending.fail(new Error(reason));
    s.waiting.clear();
    try { conn?.close(); } catch {}
    try { peer?.destroy(); } catch {}
    if (!s.host) announce(s,'offline',reason);
  }
  function closePeer() {
    const s = current;
    if (!s) return;
    current = null;
    s.cancel?.();
    disconnect(s,closed);
    s.discovery?.close();
    for (const c of s.links.values()) c.close();
    s.links.clear();
    announce(undefined,'idle','');
  }
  async function answer(s,raw,reply) {
    if (s !== current || !s.host || typeof raw !== 'string' || raw.length > 64000) return;
    let packet;
    try { packet = JSON.parse(raw); } catch { return; }
    const {id,req} = packet || {};
    if (typeof id !== 'string' || id.length > 64) return;
    let result;
    try {
      if (req?.code !== s.code || typeof req.action !== 'string' || req.action === 'create' ||
          typeof req.token !== 'string' || !req.token || req.token === s.hostToken)
        throw new Error('Invalid room request.');
      const priorVersion=match?.version;
      result = await dispatch(req);
      // Save remote turns before acknowledging them, even if the host's next
      // UI poll is delayed by a suspended tab.
      if(s===current && match?.version!==priorVersion && typeof remember==='function')remember();
    } catch(e) { result = {error:e?.message || 'The host could not process your turn.'}; }
    if (s === current) {
      try { reply(JSON.stringify({id,result})); } catch {}
    }
  }
  function receive(s,raw) {
    if (current !== s || typeof raw !== 'string') return;
    try {
      const {id,result} = JSON.parse(raw);
      if (result && typeof result === 'object') s.waiting.get(id)?.finish(result);
    } catch {}
  }

  // Only discovery travels on the shared channel. Each guest gets its own inbox.
  function listenLocal(s) {
    try {
      s.discovery = new BroadcastChannel(s.name);
      s.discovery.onmessage = ({data:id}) => {
        if (s !== current || !/^[a-f0-9]{32}$/.test(id) || s.links.has(id)) return;
        const ch = new BroadcastChannel(s.name + '-' + id);
        s.links.set(id,ch);
        ch.onmessage = ({data}) => {
          if (data === 'bye') { s.links.delete(id); ch.close(); }
          else answer(s,data,r => ch.postMessage(r));
        };
        ch.postMessage('here');
      };
    } catch {}
  }
  function findLocal(s) {
    return new Promise(resolve => {
      let ch, discovery, timer;
      function done(found) {
        clearTimeout(timer);
        discovery?.close();
        s.cancel = null;
        if (!found) { ch?.close(); return resolve(false); }
        ch.onmessage = ({data}) => receive(s,data);
        s.conn = {send:data => ch.postMessage(data),close:() => {ch.postMessage('bye'); ch.close();}};
        announce(s,'local','Connected in this browser.');
        resolve(true);
      }
      try {
        const id = randomId();
        discovery = new BroadcastChannel(s.name);
        ch = new BroadcastChannel(s.name + '-' + id);
        s.cancel = () => done(false);
        ch.onmessage = ({data}) => { if (data === 'here' && current === s) done(true); };
        timer = setTimeout(() => done(false),260);
        discovery.postMessage(id);
      } catch { done(false); }
    });
  }
  function hostFallback(s,message) {
    if (s !== current) return;
    announce(s,s.discovery?'local':'offline',s.discovery ? 'Same browser only. ' + message : message);
  }
  async function hostOnline(s) {
    try {
      const Peer = await loadPeer();
      if (current !== s) return;
      const peer = s.peer = new Peer(s.name,{secure:true});
      function retry() {
        if (s !== current || s.peer !== peer) return;
        hostFallback(s,'Reconnecting to online play…');
        clearTimeout(s.reconnect);
        s.reconnect = setTimeout(() => {
          if (s !== current || s.peer !== peer) return;
          if (peer.destroyed) hostOnline(s);
          else if (peer.disconnected) { try { peer.reconnect(); } catch { retry(); } }
        },4000);
      }
      s.reconnect = setTimeout(() => hostFallback(s,'Still trying to connect online…'),9000);
      peer.on('open',() => {
        if (s.peer !== peer) return;
        clearTimeout(s.reconnect);
        announce(s,'online','Online · Keep this tab open.');
      });
      peer.on('connection',c => {
        c.on('error',() => c.close());
        c.on('data',raw => answer(s,raw,r => { if (c.open) c.send(r); }));
      });
      peer.on('disconnected',retry);
      peer.on('close',retry);
      peer.on('error',err => {
        if (s.peer !== peer) return;
        if (err.type === 'unavailable-id' || err.type === 'browser-incompatible') {
          disconnect(s,blocked);
          if(err.type==='unavailable-id'&&s.restoreTries>0){
            --s.restoreTries;hostFallback(s,'Reconnecting to online play…');
            s.reconnect=setTimeout(()=>{if(s===current)hostOnline(s)},3000);
            return;
          }
          hostFallback(s,err.type === 'unavailable-id' ? 'Code in use online. Please create another room.' : 'Use a browser with WebRTC for online play.');
        } else if (peer.disconnected || peer.destroyed) retry();
      });
    } catch { hostFallback(s,blocked); }
  }
  async function connect(s) {
    if (await findLocal(s)) return;
    if (s !== current) throw new Error(closed);
    const Peer = await loadPeer();
    if (s !== current) throw new Error(closed);
    return new Promise((resolve,reject) => {
      const p = s.peer = new Peer('loophole-guest-'+randomId(),{secure:true});
      const timer = setTimeout(() => fail('Could not reach the room. Check the code or try another network.'),11000);
      function fail(message) {
        if (s.peer !== p) return;
        clearTimeout(timer);
        s.cancel = null;
        disconnect(s,message);
        reject(new Error(message));
      }
      s.cancel = () => fail(closed);
      p.on('error',e => {
        if (!s.conn?.open) fail(e.type === 'peer-unavailable' ? 'Room not found. Check the code and ask the host to stay online.' : blocked);
      });
      p.on('close',() => fail(lost));
      p.on('open',() => {
        if (current !== s || s.peer !== p || s.conn) return;
        let c;
        try { c = p.connect(s.name,{reliable:true}); } catch {}
        if (!c) return fail(blocked);
        c.on('close',() => fail(lost));
        c.on('error',() => fail(lost));
        c.on('data',raw => receive(s,raw));
        c.on('open',() => {
          if (s.peer !== p) return c.close();
          clearTimeout(timer);
          s.cancel = null;
          s.conn = c;
          announce(s,'online','Connected to the host.');
          resolve();
        });
      });
    });
  }
  async function remoteCall(req) {
    if (!/^[A-Z0-9]{6}$/.test(req?.code)) throw new Error('Enter a six-character room code.');
    if (req.action === 'create' || current?.code !== req.code) {
      if (req.action !== 'create' && req.action !== 'join') throw new Error(closed);
      closePeer();
      current = {code:req.code,name:'loophole-v1-'+req.code,host:req.action==='create',links:new Map(),waiting:new Map()};
    }
    const s = current;
    if (s.host) {
      const result = await dispatch(req);
      if (req.action === 'create' && current === s) {
        if (result?.error) { closePeer(); return result; }
        s.hostToken = req.token;
        s.restoreTries = req.restore?4:0;
        listenLocal(s);
        if (req.localOnly) hostFallback(s,'Keep the host tab open.');
        else {
          announce(s,'connecting','Connecting to online play…');
          hostOnline(s);
        }
      }
      return result;
    }
    if (!s.conn) {
      if (!s.connecting) {
        announce(s,'connecting','Connecting to the host…');
        s.connecting = connect(s).catch(e => {
          announce(s,'offline',e.message);
          throw e;
        }).finally(() => { s.connecting = null; });
      }
      await s.connecting;
    }
    if (current !== s || !s.conn) throw new Error(lost);
    return new Promise((resolve,reject) => {
      const id = randomId();
      const timer = setTimeout(() => disconnect(s,lost),7500);
      function clean() { clearTimeout(timer); s.waiting.delete(id); }
      s.waiting.set(id,{finish:r => {clean(); resolve(r);},fail:e => {clean(); reject(e);}});
      try { s.conn.send(JSON.stringify({id,req})); }
      catch { disconnect(s,lost); }
    });
  }
  return {remoteCall,closePeer,peerStatus:() => status};
})();
