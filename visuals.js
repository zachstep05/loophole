const shapes={
 globe:"M12 2a10 10 0 1 1-.01 0M2 12h20M12 2C6 7 6 17 12 22 18 17 18 7 12 2Z",
 bulb:"M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9z M10 21h4 M12 17v-6 M9 9l3 2 3-2",
 letter:"M2 5h20v14H2ZM2 6l10 7L22 6",
 arrow:'M3 12h18m-7-7 7 7-7 7', shuffle:'M3 6h2c5 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3m4-6c2-2 3-3 5-3h2m-3-3 3 3-3 3',
 solo:'M12 3a4 4 0 1 1-.01 0 M5 21v-2a7 5 0 0 1 14 0v2z',
 book:'M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1z M12 6v14',
 volume:'M3 9h4l5-4v14l-5-4H3z M15.5 9q3 3 0 6 M18 5.5q6.5 6.5 0 13',
 mute:'M3 9h4l5-4v14l-5-4H3z M16 9l5 6m0-6-5 6',
 add:'M12 4v16 M4 12h16',people:'M2 20v-2a6 4 0 0 1 12 0v2 M8 4a3.5 3.5 0 1 1-.01 0 M16 5a3 3 0 0 1 0 6 M17 14q5 0 5 5',
 x:'M6 6l12 12M6 18L18 6',copy:'M9 8h11v13H9z M5 16H3V3h12v2',
 exit:'M11 3H4v18h7 M10 12h11 M17 8l4 4-4 4',time:'M12 3a9 9 0 1 1-.01 0 M12 7v5l4 2',
 edit:'M4 16L16 4l4 4L8 20H4z M14 6l4 4', search:'M10 3a7 7 0 1 1-.01 0 M15 15l6 6',
 check:'M4 12l5 5L20 6',link:'M10 7l2-2a5 5 0 0 1 7 7l-3 3 M14 17l-2 2a5 5 0 0 1-7-7l3-3 M9 15l6-6',
 gavel:'M5 8l7-6 7 7-7 6z M3 10l7 7 M14 1l7 7 M16 12l6 6-2 2-6-6 M2 21h11',
 chat:'M3 4h18v13H9l-6 4z M7 9h10 M7 13h6',history:'M4 10a8 8 0 1 1 1 7 M4 5v5h5 M12 8v5l3 1',
 crown:'M2 6l5 4 5-7 5 7 5-4-3 11H5z M6 21h12',
 down:'M6 9l6 6 6-6',flag:'M5 21V3 Q9 1 13 4T21 4v10q-4 2-8 0T5 14',
};
function icon(n){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(n==='add'?2:1.8)+'" aria-hidden="true"><path d="'+shapes[n]+'"/></svg>'}
function logotype(){
 return '<span class="logo">Loophole.</span>';
}
const sparkle='<path d="M10 0Q10 10 20 10Q10 10 10 20Q10 10 0 10Q10 10 10 0Z"/>';
function stars(){
 return '<span class="stars" aria-hidden="true">'+Array.from({length:5},()=>'<svg viewBox="0 0 20 20">'+sparkle+'</svg>').join('')+'</span>';
}
function board(step,wide=false,unfold=false,portraitView=false){
 const title=step+' of five steps completed';
 if(!wide)return '<div role="img" aria-label="'+title+'" class="track">'+Array.from({length:6},(_,n)=>
    '<span class="'+(n===step?'current':n<step?'taken':'')+'">'+(n===0?'Start':n)+'</span>').join('')+'</div>';
 // Sample the edges along the normal, keeping the width even through each bend.
 const orient=(x,y)=> (portraitView?[206-y,x]:[x,y]).map(n=>Number(n.toFixed(1)));
 const point=(t,offset=0)=>{
   const a=t*Math.PI/3, slope=-46*Math.PI/300*Math.cos(a), d=offset/Math.sqrt(1+slope*slope);
   return orient(45+t*100-slope*d,102-46*Math.sin(a)+d);
 };
 const colours=['pink','mint','gold','blue','paper','mint'];
 const path=colours.map((c,i)=>{
   const edge=n=>Array.from({length:21},(_,k)=>point(i+k/20,n));
   const d=edge(-41).concat(edge(41).reverse()).join('L');
   const ink=c==='blue'?'paper':'ink',angle=portraitView?0:-23*Math.cos((i+.5)*Math.PI/3);
   const fold=unfold?' class="fold" style="transform-origin:'+point(i).join('px ')+'px;--delay:'+(50+i*95)+'ms;--tilt:'+(i%2?1:-1)+'"':'';
   return '<g'+fold+'><path d="M'+d+'Z" fill="var(--'+c+')" stroke="var(--ink)" stroke-width="2"/>'+
     (!unfold&&i===step?'':'<text transform="translate('+point(i+.5)+') rotate('+angle+')" fill="var(--'+ink+')" text-anchor="middle" y="'+(i?14:7)+'" class="'+(i?'num':'origin')+'">'+(i||'Start')+'</text>')+'</g>';
 }).join('');
 const pos=point(step+.5),prev=point(step-.5),mid=point(step);
 // Follow the same route in either orientation. Lift off the paper, then settle into the square.
 mid[portraitView?0:1]-=32;
 const variables=(p,name)=>'--x'+name+':'+p[0]+'px;--y'+name+':'+p[1]+'px;';
 const token=unfold?'<g class="piece" style="'+variables(prev,'a')+variables(mid,'m')+variables(pos,'b')+'">':'<g transform="translate('+pos+')">';
 const shine=[[52,30,'blue'],[165,166,'mint'],[490,60,'pink'],[590,48,'gold']].map(([x,y,c])=>
   '<g fill="var(--'+c+')" transform="translate('+orient(x,y)+')"><g class="glint" transform="translate(-10 -10)">'+sparkle+'</g></g>').join('');
 const accent=unfold?'<g transform="translate('+pos+')"><g class="landing" stroke="var(--ink)" stroke-width="2.8" stroke-linecap="round">'+Array.from({length:8},(_,i)=>'<path transform="rotate('+(22.5+45*i)+')" d="M0 -37v-10"/>').join('')+'</g></g>':'';
 const pieceMark='<text x="0" y="8" text-anchor="middle" fill="var(--ink)" font-size="23" font-weight="800">'+step+'</text>';
 return '<svg class="ribbon'+(portraitView?' vertical':'')+'" viewBox="0 0 '+(portraitView?'206 690':'690 206')+'" role="img" aria-label="'+title+'">'+path+shine+accent+token+
   '<rect x="-21" y="-21" width="42" height="42" rx="6" transform="rotate(45)" fill="var(--gold)" stroke="var(--paper)" stroke-width="7"/><rect x="-21" y="-21" width="42" height="42" rx="6" transform="rotate(45)" fill="var(--gold)" stroke="var(--ink)" stroke-width="2"/>'+pieceMark+'</g></svg>';
}

const caseInk=Object.create(null);
function briefArt(t){
 const art=caseInk[t.id]||caseInk[t.illustration];
 if(!art)return '';
 const ink=art.replace(/(fill|stroke)="(gold|mint|paper|blue|pink|ink|sky)"/g,'$1="var(--$2)"');
 return '<svg class="brief-art" viewBox="0 0 100 88" aria-hidden="true" stroke="var(--ink)" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+
  ink+'</svg>';
}


// A schematic location picker. The coastlines trace land, not political borders.
function worldMap(selected) {
  const locations = [
    // Code, accessible name, longitude, latitude, label centre
    ['US','United States',-99,39,128,141],
    ['CA','Canada',-106,55,199,47],
    ['UK','United Kingdom',-3,54,309,51],
    ['EU','European Union',12,51,423,56],
    ['FR','France',2,46,315,134],
    ['ZA','South Africa',25,-29,460,301],
    ['IN','India',78,22,468,174],
    ['SG','Singapore',104,1,526,237],
    ['HK','Hong Kong',114,22,573,109],
    ['PH','Philippines',122,13,638,165],
    ['AU','Australia',135,-25,587,301],
    ['NZ','New Zealand',173,-42,673,266]
  ];
  const px = lon => Math.round(360 + lon*1.9);
  const py = lat => Math.round(212 - lat*2.42);
  const ocean='#EAF4F6',land='#A8D8C1',ink='#192D45',blue='#3159B7',paper='#FFFEF9',gold='#FFD875';
  if(!worldMap.coast) {
    const shapes = [
      // Northern mainland, Arctic islands, Greenland
      '-168 66 -162 70 -152 71 -141 69 -130 70 -123 69 -115 67 -108 68 -102 65 -97 70 -89 67 -86 62 -94 60 -94 56 -82 52 -80 55 -78 62 -72 62 -70 59 -65 60 -59 54 -55 52 -65 49 -69 47 -62 47 -60 45 -66 44 -71 42 -75 39 -76 35 -80 32 -80 25 -83 26 -84 30 -89 29 -95 29 -97 25 -96 20 -92 18 -90 21 -87 21 -88 17 -83 15 -83 10 -79 9 -77 9 -77 7 -83 8 -88 13 -94 15 -99 16 -105 20 -108 24 -113 30 -115 31 -110 23 -113 24 -118 32 -123 38 -125 47 -123 49 -130 53 -134 58 -141 60 -149 60 -156 57 -163 55 -165 56 -158 60 -166 61 -165 64 -159 65',
      '-130 51 -124 48 -125 51 -129 53','-125 73 -118 76 -113 73 -119 71', '-116 70 -110 73 -103 73 -103 71 -108 69',
      '-99 73 -96 75 -90 74 -94 72','-96 77 -86 78 -80 76 -92 75','-92 79 -80 82 -63 80 -66 76 -79 74',
      '-88 72 -79 73 -67 70 -62 66 -66 63 -73 66 -79 70 -84 69','-58 51 -54 49 -53 47 -58 47',
      '-72 78 -58 81 -35 81 -22 79 -17 76 -22 72 -22 69 -36 65 -42 60 -48 61 -54 68 -54 73 -65 76',
      '-25 65 -21 67 -14 66 -13 64 -21 63',
      // Caribbean and South America
      '-85 23 -79 23 -74 20 -78 20','-74 20 -69 20 -68 18 -74 18', '-67 19 -65 19 -65 18 -67 18', '-79 18 -76 18 -77 17', '-79 26 -77 27 -78 25',
      '-80 8 -75 12 -71 11 -68 12 -61 10 -57 6 -51 4 -49 0 -42 -3 -35 -6 -35 -11 -39 -16 -41 -22 -46 -25 -49 -28 -53 -33 -58 -35 -58 -38 -63 -40 -65 -46 -69 -51 -65 -55 -72 -54 -76 -49 -74 -39 -72 -30 -71 -22 -73 -17 -77 -13 -81 -6 -80 -1 -78 4',
      // Eurasia
      '-9 36 -9 43 -2 43 -5 48 0 49 5 52 8 55 11 54 15 55 21 54 25 59 30 60 23 60 20 65 18 62 17 58 13 56 11 59 6 58 5 62 12 66 20 70 29 71 39 68 40 66 33 66 39 64 44 66 55 68 64 69 67 72 70 73 73 68 78 73 86 73 101 77 112 75 113 72 124 73 130 71 141 73 150 70 163 69 175 69 180 66 172 64 177 62 163 61 159 56 157 51 155 56 158 61 150 60 141 59 136 55 140 51 139 47 133 43 129 42 129 37 126 34 125 39 120 40 122 37 119 36 122 31 120 26 115 22 109 21 106 20 109 15 107 11 105 9 103 12 100 13 100 7 104 2 102 1 99 6 98 12 96 16 94 16 91 22 87 21 85 18 81 15 80 10 77 8 73 15 71 20 68 22 66 25 60 25 56 27 54 26 51 27 49 30 50 25 55 24 57 26 60 22 57 17 52 15 44 12 42 16 39 22 35 29 34 32 36 36 32 36 27 37 26 40 30 41 34 42 39 41 41 43 36 46 32 46 30 45 28 42 24 39 23 36 20 38 19 41 15 44 13 45 15 42 18 40 16 38 12 42 8 44 3 43 1 40 -2 37',
      '-6 50 -4 51 -5 52 -3 53 -3 54 -5 55 -6 57 -5 59 -3 58 -2 57 -3 56 -1 54 1 53 2 52 1 51', '-10 51 -10 53 -9 54 -8 55 -6 55 -6 52',
      '9 54 9 58 11 58 12 54', '13 37 15 38 15 36','8 39 8 43 10 43 10 39',
      '53 72 57 76 65 77 58 74 56 71', '139 44 143 44 146 43 141 41',
      '141 41 142 38 139 35 135 34 130 31 130 34 137 36', '142 54 144 53 143 47 141 46',
      '120 25 122 25 121 22 120 22','80 10 82 7 80 5 79 8',
      // Africa
      '-17 15 -16 22 -12 27 -10 31 -6 35 0 36 10 37 11 34 16 32 20 33 26 31 32 31 35 29 38 22 42 14 44 11 51 12 50 7 44 1 41 -2 40 -11 39 -16 35 -19 35 -25 32 -29 27 -34 19 -35 16 -30 14 -23 11 -16 13 -10 12 -5 9 0 9 4 6 4 3 6 -4 5 -9 5 -14 10',
      '44 -15 49 -12 50 -16 47 -25 44 -25 43 -20',
      // Maritime Asia and Oceania
      '95 6 101 3 106 -4 104 -6 99 -1','105 -6 113 -7 115 -9 107 -8',
      '108 2 115 7 118 6 119 2 116 -4 111 -3','119 1 125 2 122 0 124 -4 120 -5',
      '120 19 123 17 122 13 120 14','123 13 126 12 126 10 123 10','121 8 126 9 126 6 123 5',
      '131 -2 137 -3 141 -2 147 -5 152 -10 147 -10 143 -7 137 -8 134 -5',
      '113 -22 119 -19 123 -17 127 -14 131 -11 137 -12 140 -17 142 -10 146 -17 150 -22 153 -28 150 -35 147 -39 141 -38 136 -35 132 -32 126 -32 119 -35 115 -34 114 -29',
      '144 -41 149 -41 147 -44 145 -44','166 -46 171 -42 174 -40 173 -44 169 -47','173 -35 176 -38 179 -38 176 -41 174 -40'
    ];
    const lakes = [
      '-92 47 -88 49 -84 47 -87 46', '-87 46 -85 45 -86 41 -87 42',
      '-84 46 -82 46 -81 44 -82 43', '-83 42 -79 43 -81 42',
      '47 46 51 47 52 45 50 41 54 39 53 37 49 38 49 41 47 43',
      '30 0 34 0 34 -2 32 -3 31 -2', '33 -9 35 -11 35 -14 34 -13',
      '104 52 109 56 110 54 107 52'
    ];
    // Round only the corners of the traced coast to preserve narrow straits.
    function outline(coords) {
      const values=coords.split(' ').map(Number), pts=[];
      for(let i=0;i<values.length;i+=2)pts.push([px(values[i]),py(values[i+1])]);
      const adjacent=([x,y],[u,v])=>{
        const fraction=Math.min(.36,3.5/(Math.hypot(u-x,v-y)||1));
        return [x+(u-x)*fraction,y+(v-y)*fraction].map(a=>+a.toFixed(1)).join(' ');
      };
      return pts.map((p,i)=> (i?'L':'M')+adjacent(p,pts.at(i-1))+
        'Q'+p.join(' ')+' '+adjacent(p,pts[(i+1)%pts.length])).join('')+'Z';
    }
    // Small maritime islands on the same projection.
    for(const island of [
      '-177 52 -174 53 -173 52 -176 51', '-172 53 -168 54 -168 53 -170 52',
      '-158 22 -157 22 -157 21 -158 21','-156 20 -155 20 -155 19 -156 19',
      '-8 61 -6 62 -6 61 -7 60', '-31 39 -28 39 -28 38 -30 38', '-24 16 -22 16 -23 14', '-60 -51 -57 -51 -58 -52 -60 -52', '11 79 15 80 21 79 18 76 14 77', '55 -20 56 -21 55 -21', '57 -20 58 -20 57 -21', '73 4 74 3 73 2','-19 29 -16 29 -15 28 -17 28',
      '10 37 12 38 12 37 11 36','24 36 26 36 26 35 24 35','32 35 35 36 34 35 32 34',
      '108 19 111 20 110 18 109 18', '124 -9 127 -8 126 -10 123 -10',
      '166 -21 168 -22 166 -22 164 -20', '177 -18 179 -17 178 -19 177 -19'
    ])shapes.push(island);
    let texture='';
    for(let row=0;row<6;row++)for(let col=0;col<8-row;col++){
      texture+='<circle cx="'+(10+11*col)+'" cy="'+(349-11*row)+'" r="1.35"/>';
    }
    const star=(x,y,r,fill)=>'<path transform="translate('+x+' '+y+') scale('+r/10+')" fill="'+fill+'" d="M0-10Q1-1 10 0Q1 1 0 10Q-1 1-10 0Q-1-1 0-10Z"/>';
    worldMap.coast='<rect width="720" height="360" fill="'+ocean+'"/>'+
      '<g fill="'+blue+'" opacity=".16">'+texture+'<g transform="rotate(180 360 180)">'+texture+'</g></g>'+
      '<path d="'+shapes.map(outline).join('')+'" fill="'+land+'" stroke="'+land+'" stroke-width="1.2" stroke-linejoin="round"/>'+
      '<path d="'+lakes.map(outline).join('')+'" fill="'+ocean+'" stroke="'+ocean+'" stroke-width=".9"/>'+
      star(76,223,8,gold)+star(94,232,4,blue)+star(289,269,6,blue)+
      star(303,258,3,gold)+star(484,60,6,paper)+star(618,66,5,paper);
  }
  const lines=[],pins=[];
  for(const [id,name,lon,lat,x,y] of locations){
    const on=selected===id,a=px(lon),b=py(lat);
    lines.push('<path stroke="'+blue+'" stroke-linecap="round" stroke-width="1.55" d="M'+a+' '+b+'L'+x+' '+y+'"/>'+
      '<circle cx="'+a+'" cy="'+b+'" r="3.15" fill="'+(on?blue:'#FFFFFF')+'" stroke="'+blue+'" stroke-width="1.7"/>');
    pins.push('<g transform="translate('+x+' '+y+')" role="button" tabindex="0" aria-label="'+name+'" aria-pressed="'+on+'" data-act="pin" data-id="'+id+'" style="cursor:pointer;touch-action:manipulation">'+
      '<title>'+name+'</title><circle r="34" fill="transparent"/>'+
      '<g class="pin-face"><path class="pin-disc" d="M-20 0a20 20 0 1 1 40 0a20 20 0 1 1-40 0Z" fill="'+(on?blue:'#FFFFFF')+'" stroke="'+blue+'" stroke-width="2"/>'+
      '<text y="6" text-anchor="middle" font-size="17.5" font-weight="800" letter-spacing="-.4" fill="'+(on?'#FFFFFF':ink)+'" pointer-events="none">'+id+'</text></g></g>');
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 360" width="100%" role="group" aria-label="Choose a jurisdiction" font-family="Nunito Sans, sans-serif">'+
    worldMap.coast+'<g pointer-events="none">'+lines.join('')+'</g>'+pins.join('')+'</svg>';
}


Object.assign(caseInk,{
'L02-11':'<path d="M34 26c-7-5 5-8 0-13m15 8c-5-4 4-6 1-10m14 13c-6-5 4-8 1-11"/><path fill="gold" d="M17 56c-4-18 19-29 37-29 17 0 31 8 31 23q0 15-19 16l-32 3Q18 69 17 56Z"/><path fill="paper" d="M18 60c-7-21 20-31 29-13q8 20-9 22H28q-8 0-10-9Z"/><path d="M43 29q10 2 13 12m1-14q9 2 12 11M26 55l1-2m9 7 1-2"/>',
'L02-12':'<g transform="rotate(-12 50 44)"><path d="M63 31C63 6 99 20 80 34l-8 4"/><path fill="mint" d="M16 23h42l22 20-22 20H16z"/><circle cx="67" cy="43" r="4" fill="paper"/><path d="M61 43h-5M72 42l9-5"/><circle fill="paper" cx="32" cy="36" r="5"/><circle fill="paper" cx="47" cy="51" r="5"/><path d="M30 55l19-23"/></g>',
'L02-13':'<g transform="rotate(9 50 44)"><path fill="pink" d="M15 23h70v12a9 9 0 0 0 0 18v12H15V53a9 9 0 0 0 0-18Z"/><path d="M64 24v5m0 6v6m0 6v6m0 6v5M28 31h25M28 57h25"/><path fill="paper" d="M32 37h16l4 7-4 7H32l-4-7z"/><path d="M32 38l11 5-7 3 7 5M72 32v23"/></g>',
'L03-14':'<path fill="paper" d="M22 16h34l11 11v45H22z"/><path d="M55 16v12h12M30 31h14m-14 9h21m-21 9h14m-14 9h10"/><g transform="rotate(33 64 44)"><rect x="59" y="12" width="10" height="46" rx="3" fill="pink"/><path fill="gold" d="M59 58h10l-5 13z"/><path d="M59 23h10m0-4h5v14M59 52h10"/></g>',
'L03-11':'<path fill="sky" d="M77 51H23a9 9 0 0 0 0 18h54"/><path fill="paper" d="M78 55H25q-7 4 0 10h53q-4-5 0-10Z"/><path fill="gold" d="M24 34h52a9 9 0 0 1 0 18H24"/><path fill="paper" d="M23 38h51q7 5 0 10H23q4-5 0-10Z"/><g transform="rotate(-7 48 24)"><path fill="sky" d="M73 15H29a9 9 0 0 0 0 18h44Z"/><path d="M31 16v16m6-16v16m26-16v16"/></g><path d="M31 60h25m-8-17h19"/>',
'L03-19':'<g transform="rotate(-6 50 44)"><rect x="15" y="19" width="69" height="46" rx="4" fill="paper"/><path d="M22 57V26h55v27M39 33h22m-30 9h37m-37 8h21"/><path fill="pink" d="M59 58l-4 16 9-4 7 5 2-17Z"/><circle cx="66" cy="57" r="11" fill="gold"/><path d="M61 57l4 4 6-8"/></g>',
'L03-15':'<g transform="rotate(8 49 44)"><rect x="19" y="14" width="60" height="60" rx="3" fill="paper"/><path fill="sky" d="M26 21h46v39H26z"/><circle cx="60" cy="31" r="5" fill="paper"/><path fill="mint" d="M26 52l13-17 15 16 8-9 10 11v7H26Z"/><path d="M37 67h24"/></g>',
'L03-12':'<g transform="rotate(-7 48 44)"><path fill="mint" d="M21 24h54v42H21q-5 0-5-5V30q0-6 5-6Z"/><path fill="paper" d="M26 16h38v41H26z"/><path d="M34 24h23m-23 7h15"/><path fill="mint" d="M16 29q2 6 7 6h54v32H22q-6 0-6-6Z"/><path fill="gold" d="M81 43H63a8 8 0 0 0 0 16h18Z"/><circle cx="64" cy="51" r="2" fill="ink"/></g>',
'L03-13':'<path fill="sky" d="M16 25q17-5 34 4 16-9 34-4v43q-18-5-34 3-15-8-34-3z"/><path fill="paper" d="M21 18q17-4 29 5 13-9 29-5v43q-16-4-29 5-14-9-29-5z"/><path d="M50 23v42M28 30q7-2 15 2m-15 7q7-2 15 2m-15 7q6-2 11 0m18-16q6-4 15-2m-15 11q7-4 15-2"/><path fill="pink" d="M60 48h10v23l-5-5-5 5z"/>',
'L03-17':'<path fill="gold" d="M24 17h32q7 0 7 8v18q0 7-7 7H37L24 60V50q-8 0-8-7V25q0-8 8-8Z"/><path d="M25 28h28m-28 9h12"/><path fill="sky" d="M50 37h26q8 0 8 8v13q0 8-8 8h-1v9l-11-9H50q-8 0-8-8V45q0-8 8-8Z"/><path d="M51 48h24m-24 8h15"/>',
'L03-18':'<g transform="rotate(-6 50 44)"><rect x="26" y="18" width="48" height="55" rx="6" fill="mint"/><rect x="32" y="24" width="36" height="43" fill="paper"/><path fill="gold" d="M40 18h5a5 5 0 0 1 10 0h5v9H40Z"/><path d="M37 37l3 3 5-7m5 4h11M37 47l3 3 5-7m5 4h11m-24 9h7v6h-7zm13 3h8"/></g>',
'L03-16':'<rect x="16" y="15" width="68" height="47" rx="5" fill="sky"/><rect x="22" y="21" width="56" height="34" fill="paper"/><path fill="gold" d="M30 29q10-4 20 2 10-6 20-2v18q-10-4-20 2-10-6-20-2Z"/><path d="M50 31v18M36 35l8 1m12 0 8-1"/><path fill="sky" d="M43 62h14l2 8 8 3H33l8-3Z"/>',
'L04-11':'<g transform="rotate(15 34 41)"><path d="M34 46v24m-11 0h22"/><path fill="paper" d="M23 17h22l3 15a14 14 0 0 1-28 0Z"/><path fill="pink" d="M21 29q8-3 15 0t11 0a14 14 0 1 1-26 0Z"/><path d="M27 33q0 4 2 5"/></g><g transform="rotate(-15 66 41)"><path d="M66 46v24m-11 0h22"/><path fill="paper" d="M55 17h22l3 15a14 14 0 0 1-28 0Z"/><path fill="gold" d="M53 29q8 3 15 0t11 0a14 14 0 1 1-26 0Z"/><path d="M59 33q0 4 2 5"/></g>',
'L04-12':'<rect x="20" y="20" width="60" height="51" rx="5" fill="paper"/><path fill="pink" d="M20 35V25q0-5 5-5h50q5 0 5 5v10Z"/><path d="M33 14v12m34-12v12M29 45h6m-6 9h6m-6 8h6m7-17h6m-6 9h6m-6 8h6"/><path fill="pink" d="M63 62c-26-16-4-27 0-14 7-13 25-2 0 14Z"/>',
'L04-13':'<circle cx="50" cy="44" r="24" fill="gold"/><circle cx="50" cy="44" r="18" fill="paper"/><path d="M14 21v14q5 7 10 0V21m-5 0v45m60-45v45"/><path fill="mint" d="M79 21q10 10 6 27h-6z"/><path fill="mint" d="M40 48q-4-13 8-17 3 12-8 17Zm0 0q7-11 19-5-4 11-19 5Z"/><path d="M41 48l-4 5"/>',
'L05-16':'<path d="M39 29V17q0-4 4-4h14q4 0 4 4v12M26 67v6h6v-6m36 0v6h6v-6"/><rect x="16" y="26" width="68" height="41" rx="7" fill="gold"/><path fill="paper" d="M28 26h7v41h-7zm37 0h7v41h-7z"/><path fill="sky" d="M39 55l9-14 4 7 4-4 6 11Z"/><path d="M48 41l3-4 3 5"/>',
'L05-19':'<g transform="rotate(-8 50 44)"><path fill="pink" d="M21 36h58v32H21z"/><path fill="paper" d="M50 29q-32-5-20-15 9-5 20 15 9-20 19-15 13 10-19 15Z"/><rect x="17" y="28" width="66" height="12" rx="3" fill="pink"/><path fill="gold" d="M44 28h12v40H44z"/><path d="M28 48v12m42-12v4"/></g>',
'L05-13':'<path fill="sky" d="M22 14h56v38H22z"/><path d="M50 14v38M22 31h56M31 25l5-5m28 22 5-5M19 52h62"/><path fill="mint" d="M34 55h32l9 14-13-2-12 5-12-5-13 2Z"/><path d="M34 69v6m32-6v6"/><path fill="paper" d="M44 43h12l-2 12h-8z"/><path d="M50 43q0-10-8-11m8 11q0-7 9-8"/>',
'L05-11':'<g transform="rotate(-21 50 44)"><path fill="sky" d="M40 39 29 18h12l19 21m-20 11L29 71h12l19-21"/><path fill="paper" d="M16 34h9l9 4h39q11 0 13 7-2 6-13 6H29L16 47l5-3Z"/><path d="M70 39l4 6h9M42 44h1m8 0h1m8 0h1"/></g>',
'L05-12':'<path fill="gold" d="M36 28V14h12v14m7 0V14h12v14"/><path fill="paper" d="M20 43V32h9v-7h44v7h7v11Z"/><path d="M29 33h44M33 38h2m9 0h2m9 0h2m9 0h2"/><path fill="sky" d="M14 44h72L74 63H28Z"/><path d="M31 51h37M17 68q8 8 16 0 8 8 16 0 8 8 16 0 8 8 16 0"/>',
'L05-17':'<circle cx="43" cy="42" r="27" fill="mint"/><circle cx="43" cy="42" r="21" fill="paper"/><path d="M43 26v16l10 6M26 42h2m15 15v2m15-17h2"/><path fill="gold" d="M64 65V45l17-6v19q0 8-8 8-7 0-5-6 2-4 8-4v-9l-7 3v14q0 8-8 9-7 0-5-6 2-4 8-2Z"/>',
'L05-20':'<rect x="15" y="18" width="69" height="47" rx="5" fill="paper"/><path fill="sky" d="M15 33V23q0-5 5-5h59q5 0 5 5v10Z"/><path d="M25 26h25m13 0h11M24 43h16m-16 11h22m3-11h3"/><circle fill="pink" cx="68" cy="56" r="16"/><path d="M62 50l12 12m0-12L62 62"/>',
'L05-23':'<path fill="sky" d="M31 57a16 16 0 0 1-2-32 19 19 0 0 1 35 6 13 13 0 0 1 3 26Z"/><path d="M23 37q0-5 7-6"/><path fill="mint" d="M45 63q-4-20 19-20 13 0 21-9-1 42-34 33Z"/><path d="M36 73q14-15 32-19m-13 4 1-7m5 6 8 4"/>',
'L05-15':'<path fill="gold" d="M15 67V39Q15 16 50 16t35 23v28Z"/><path fill="paper" d="M24 67V35h52v32Z"/><path d="M24 41h52m-52 6h52m-33-21h14"/><path fill="sky" d="M34 60h13l2-8h3l2 8h12v3H34z"/><circle fill="paper" cx="50" cy="61" r="5"/><path d="M41 63v4m18-4v4"/>',
'L05-18':'<path fill="sky" d="M14 47q6-7 12 0t12 0 12 0 12 0 12 0 12 0v19q-6 7-12 0t-12 0-12 0-12 0-12 0-12 0Z"/><path d="M29 50V24a8 8 0 0 1 16 0v5m13 21V24a8 8 0 0 1 16 0v5M29 30h29M29 39h29m-37 17q5 6 11 0m7 4q5 6 11 0m15-4q5 6 11 0"/>',
'L05-21':'<path fill="mint" d="M22 20h56v26q0 6-6 6H53L39 64V52H22q-6 0-6-6V26q0-6 6-6Z"/><path d="M26 30h38m-38 9h21"/><path fill="paper" d="M58 54l17-18 8 8-18 18-12 4Z"/><path fill="gold" d="M71 40l6-6 8 8-6 6z"/><path d="M58 54l7 8m-10-1 3 3"/>',
'L05-14':'<path fill="gold" d="M23 70V26h9V15h36v11h9v44Z"/><path fill="sky" d="M40 70V51h20v19zM33 32h8v10h-8zm26 0h8v10h-8z"/><path d="M40 23h20M50 51v19m-21-3v-8m42 8v-8M20 70h60"/><path fill="paper" d="M33 46h34l4 8H29z"/>',
'L05-22':'<path fill="paper" d="M16 57V23q4-6 8 0v26h51V37q4-5 8 0v31h-8V58H24v10h-8Z"/><path fill="sky" d="M24 38h41q10 0 10 11H24z"/><path fill="paper" d="M25 38l-1-8q1-4 6-3l12 5 1 6Z"/><path fill="gold" d="M60 15h15l9 9-9 9H60z"/><circle fill="paper" cx="76" cy="24" r="2.5"/>',
'L06-11':'<path d="M21 73l13-59" stroke-width="5"/><path fill="paper" d="M33 17c17-8 29 12 51 4L75 57c-18 9-34-13-51-4Z"/><path fill="ink" stroke="none" d="M33 17q6-3 13-1l-3 9q-6-2-12 1Zm10 8 13 4-2 9-13-4Zm15-5q7 2 13 3l-2 9-13-3Zm11 12 13-2-3 9-13 2ZM29 35l12-1-2 9-13 1Zm10 8 13 4-2 9-13-4Zm15-5 12 3-2 9-12-3Zm10 12 13-2-2 9-13 2Z"/>',
'L06-12':'<path d="M27 27v27m39-27 7 26"/><path fill="mint" d="M17 27q2-10 11-10h43q6 0 9 10Z"/><path fill="paper" d="M21 52V39q0-6 6-4l7 12h13v7H24ZM54 53l9-11m-5-4 9 7"/><path fill="gold" d="M16 51h43l4-6h10l11 9v9H16Z"/><circle cx="30" cy="62" r="10" fill="ink"/><circle cx="70" cy="62" r="10" fill="ink"/><path d="M28 62h4m36 0h4" stroke="paper" stroke-width="4"/>',
'L06-13':'<g transform="rotate(-20 50 44)"><circle cx="50" cy="44" r="30" fill="paper"/><path d="M30 22q21 21 0 44m40-44Q49 44 70 66" stroke="pink" stroke-width="5"/><path d="M31 25l5 4m-1 5 7-2m-5 9 7-1m-7 8 7 1m-9 5 6 3m-11 4 5 4M69 25l-5 4m1 5-7-2m5 9-7-1m7 8-7 1m9 5-6 3m11 4-5 4" stroke-width="2"/></g>',
'L06-16':'<g transform="rotate(-13 50 44)"><path fill="mint" d="M16 23h68v12a9 9 0 0 0 0 18v12H16V53a9 9 0 0 0 0-18Z"/><path d="M62 23v7m0 6v6m0 6v6m0 6v5M68 32v24m5-24v24"/><circle cx="40" cy="44" r="15" fill="paper"/><path fill="ink" d="M40 37l7 5-3 7h-8l-3-7Z"/><path d="M40 37v-8m7 13 7-2m-10 9 5 7m-13-7-5 7m2-14-7-2"/></g>',
'L06-17':'<g transform="rotate(38 48 41)"><rect x="37" y="29" width="22" height="49" rx="4" fill="gold"/><path fill="mint" d="M44 7h8v23l-4 6-4-6Z"/><path d="M44 13h8m-8 6h8M37 39h22m-17 7v23"/></g><circle cx="70" cy="54" r="12" fill="pink"/><path d="M62 46q1 10 16 16m-11-18q0 7 14 13"/>',
'L06-14':'<path fill="pink" d="M26 46V26q0-10 10-10h28q10 0 10 10v20l-8 10H34Z"/><path d="M37 23v16m13-16v16m13-16v16M30 57v15h8V57m24 0v15h8V57"/><rect x="24" y="46" width="52" height="16" rx="8" fill="pink"/><rect x="15" y="37" width="15" height="25" rx="6" fill="gold"/><rect x="70" y="37" width="15" height="25" rx="6" fill="gold"/><path d="M37 54h26"/>',
'L06-15':'<path fill="sky" d="M37 16q13 10 26 0l19 10-6 18-11-4v31H35V40l-11 4-6-18Z"/><path fill="paper" d="M37 16q13 10 26 0l5 3q-18 20-36 0Z"/><path d="M22 38l12-4m44 4-12-4M35 64h30"/><path fill="paper" d="M43 42h11v-6l8 8-8 8v-5H43z"/>',
'L07-11':'<path fill="mint" d="M40 18h20l15 9 9 29-11 4-8-18 3 29H32l3-29-8 18-11-4 9-29Z"/><path fill="paper" d="M40 18l10 23-16-13 4-3-5-2zm20 0L50 41l16-13-4-3 5-2z"/><path d="M50 41v30m-13-13 7-4m19 4-7-4M20 51l9 4m51-4-9 4"/><circle cx="55" cy="44" r="1.5" fill="ink"/>',
'L07-12':'<rect x="24" y="13" width="38" height="61" rx="7" fill="sky"/><rect x="29" y="22" width="28" height="41" rx="2" fill="paper"/><path d="M39 18h8m-6 50h4"/><path fill="mint" d="M49 26h28q6 0 6 6v12q0 6-6 6H61l-10 8v-8h-2q-6 0-6-6V32q0-6 6-6Z"/><path d="M52 34h22m-22 8h12"/>',
'L07-13':'<g transform="rotate(-7 50 44)"><path fill="sky" d="M18 34q5-15 19-11l6 3h14l6-3q14-4 19 11l5 24q-2 15-14 9L61 54H39L27 67Q15 73 13 58Z"/><path fill="paper" d="M28 31h7v6h6v7h-6v6h-7v-6h-6v-7h6z"/><circle cx="65" cy="43" r="5" fill="gold"/><circle cx="74" cy="34" r="5" fill="paper"/><path d="M47 46h6"/></g>',
'L07-15':'<path fill="paper" d="M44 14h12l-1 55h-10Z"/><circle cx="50" cy="40" r="26" fill="mint"/><path fill="paper" d="M32 37l6-9h24l6 9 5 3v11H27V40Z"/><path d="M33 37h34M33 44h4m26 0h4M35 51v4m30-4v4M40 69h20" stroke-width="3.5"/>',
'L07-14':'<path fill="paper" d="M29 14h42v22H29z"/><path d="M37 21h24m-24 7h15"/><rect x="16" y="32" width="68" height="28" rx="6" fill="sky"/><path d="M24 51h52"/><path fill="paper" d="M30 51h40l3 21H27z"/><path d="M37 59h25m-25 6h19"/><circle cx="73" cy="41" r="3" fill="gold"/>',
'L07-16':'<g transform="rotate(8 50 44)"><path fill="gold" d="M24 56q9-6 9-19a17 17 0 0 1 34 0q0 13 9 19Z"/><path fill="paper" d="M44 21a6 6 0 0 1 12 0m1 42a7 7 0 0 1-14 0Z"/><rect x="21" y="55" width="58" height="8" rx="4" fill="gold"/><path d="M41 37q0-6 6-8m-6 15v1"/></g>',
'L07-17':'<path d="M82 44V18M18 44V18" stroke-width="5"/><path fill="sky" d="M15 48l9-16h52l9 16v16H15Z"/><path fill="paper" d="M15 48h70v16H15z"/><path d="M26 64v4m48-4v4M26 56h3m5 0h3m5 0h3m13 0h16" stroke-width="3.5"/><path d="M36 24q14-13 28 0m-22 6q8-7 16 0"/>',
'L08-11':'<g transform="rotate(-6 50 44)"><path fill="paper" d="M27 32l11-13v-5h26v5l9 13v39H27Z"/><path fill="sky" d="M27 32h29v39H27Zm29 0 8-13 9 13Z"/><path d="M38 19h26M56 32v39m5-21 7-3m-7 10 7-3"/><path fill="paper" d="M42 41c-3 6-9 10-9 15a9 9 0 0 0 18 0c0-5-6-9-9-15Z"/></g>',
'L08-20':'<path d="M65 31h9q10 0 10 10v7q0 11-11 11h-8m0-7h8q4 0 4-5v-5q0-4-4-4h-8"/><path fill="gold" d="M23 26h45v40q0 5-5 5H28q-5 0-5-5Z"/><path fill="paper" d="M22 31c-9-5-3-18 6-15 4-6 12-5 16 0 6-7 16-3 17 2 12-2 13 14 3 14H40v12a5 5 0 0 1-10 0V31Z"/><path d="M33 55v6m12-21v21m12-21v21"/>',
'L08-13':'<circle cx="50" cy="44" r="30" fill="sky"/><circle cx="50" cy="44" r="23" fill="paper"/><path fill="gold" d="M27 40h46v8Q58 49 55 66H45Q42 49 27 48Z"/><circle cx="50" cy="44" r="10" fill="sky"/><path d="M46 44h8"/>'
});


Object.assign(caseInk,{
'L08-14':'<path fill="gold" d="M37 22l2-8h15l2 8M16 63V46l6-6 6-16q1-2 5-2h27q4 0 5 3l6 15 5 5v18z"/><path fill="paper" d="M29 40l4-12h26l5 12z"/><path fill="ink" d="M21 63h10v7H21z"/><path d="M16 37h5m50 0h5M23 51h6m8 2h18m-16 5h14"/><circle fill="mint" cx="71" cy="58" r="15"/><path d="M71 49v10l6 3"/>',
'L08-15':'<g transform="rotate(-5 50 43)"><path d="M39 23v-4q0-5 5-5h12q5 0 5 5v4M22 38q-9 1-7 19l6 9m57-28q9 1 7 19l-6 9"/><rect x="22" y="23" width="56" height="48" rx="6" fill="mint"/><path fill="paper" d="M22 37l28 7 28-7V27q0-4-4-4H26q-4 0-4 4z"/><path fill="gold" d="M32 36h7v11h-7zm29 0h7v11h-7z"/><path d="M39 54h22l-5-4m5 11H39l5 4"/></g>',
'L08-16':'<path fill="mint" d="M48 16a28 28 0 1 0 26 38L48 44z"/><path fill="paper" d="M54 15v25l24 9q3-29-24-34z"/><path d="M28 44q0-9 10-15"/><circle cx="70" cy="59" r="15" fill="gold"/><path d="M61 58a9 9 0 0 1 10-8m-6 13 10-9m-10 1v1m10 6v1"/>',
'L08-17':'<path fill="paper" d="M36 29V18q0-4 4-4h20q4 0 4 4v11h-7v-8H43v8z"/><rect fill="mint" x="18" y="27" width="64" height="44" rx="7"/><path d="M28 28v42m44-42v42"/><path fill="paper" d="M45 36h10v8h8v10h-8v8H45v-8h-8V44h8z"/>',
'L08-19':'<g transform="rotate(-4 50 45)"><rect fill="pink" x="20" y="34" width="61" height="37" rx="3"/><path fill="paper" d="M20 34l1 9h60v-9zM20 34l-2-10 59-10 2 10z"/><path fill="ink" d="M29 34l7 9h8l-7-9zm20 0 7 9h8l-7-9zM28 32l5-11 8-1-5 11zm21-4 5-10 8-2-5 11z"/><path d="M47 62V51l13-3v11"/><path fill="ink" d="M47 62a4 3 0 1 1-8 0 4 3 0 1 1 8 0m13-3a4 3 0 1 1-8 0 4 3 0 1 1 8 0"/></g>',
'L08-21':'<path fill="sky" d="M14 61V25q0-4 4-4h38v12h13l13 14 4 2v12z"/><path fill="paper" d="M62 38h5l8 9H62zM25 49l12-11q-2-9 7-10l-2 5 3 3 5-2q-1 9-10 8L29 53z"/><path d="M56 33v28m6-9h4"/><circle cx="29" cy="62" r="8" fill="ink"/><circle cx="70" cy="62" r="8" fill="ink"/><circle cx="29" cy="62" r="4" fill="paper"/><circle cx="70" cy="62" r="4" fill="paper"/>',
'L08-12':'<path fill="gold" d="M16 32l29-13 29 11v32L44 74 16 61z"/><path d="M16 32l28 12 30-14M44 44v30M23 55l11 5"/><path fill="paper" d="M27 27l9-4 29 11-8 4z"/><path fill="pink" d="M71 49S57 34 57 26a14 14 0 1 1 28 0q0 9-14 23z"/><circle cx="71" cy="26" r="5" fill="paper"/>',
'L08-18':'<path fill="paper" d="M16 21l7-1 11 10 16-3-14-11 8-3 21 11q15-3 20 4 2 5-14 7l-8 1-19 15-9 1 11-14-20 1z"/><path d="M68 29h2m-9 1h-1m-9 1h-1"/><path fill="gold" d="M48 52l17-8 17 6v17l-16 7-18-6z"/><path d="M48 52l18 6 16-8M66 58v16m-9-26 17 6v6"/>',
'L08-22':'<path d="M45 31L30 70"/><path fill="pink" d="M16 31q12-24 38-16 23 7 21 35-6-8-15-5-4-9-15-6-6-9-15-5-6-8-14-3z"/><path fill="paper" d="M30 34q9-17 24-19-9 11-9 24-6-9-15-5zM54 15q11 9 6 30 9-3 15 5 2-28-21-35z"/><path fill="gold" d="M47 58v11a17 5 0 0 0 34 0V58z"/><ellipse cx="64" cy="58" rx="17" ry="5" fill="gold"/><path d="M47 63q17 10 34 0"/>',
'L09-15':'<path fill="sky" d="M20 48V26h7V16h17v32m8 0V22h13v9h13v17"/><path d="M32 23h5m-5 7h5m21-1v4m12 5v4"/><path fill="mint" d="M14 68l9-23 16-6q7 0 7 9l-3 20zm43 0-3-20q0-9 7-9l16 6 9 23z"/><path d="M45 49h10m-11 7h12"/><ellipse fill="paper" cx="29" cy="63" rx="15" ry="11"/><ellipse fill="paper" cx="71" cy="63" rx="15" ry="11"/><path d="M22 63q1-4 6-5m37 5q1-4 6-5"/>',
'L09-18':'<path fill="gold" d="M80 13a12 12 0 1 0 7 19q-15 0-7-19z"/><path fill="paper" d="M20 70l2-27h-6l18-30 16 24 20-3 12 17-7 1 3 18z"/><path fill="blue" d="M16 43l18-30 16 24 20-3 12 17-36 2-12-25-10 15z"/><path d="M48 54v16m-21 0V54q6-10 12 0v16"/><path fill="gold" d="M30 39h7v6h-7zm27 18h10v8H57z"/><path d="M59 33v-9h7v9"/>',
'L09-11':'<path fill="paper" d="M15 26l48-11 17 45-50 14z"/><path fill="mint" d="M15 26l43 29 22 5-50 14z"/><path d="M20 32l13 36 37-9" stroke-dasharray="3 5"/><path d="M32 33l19-5m-12 9 8-2m-2 8q7-9 6-3t7-1"/><path fill="gold" d="M54 47l4-12 21-22 7 7-22 22z"/><path d="M58 35l6 7m9-22 6 6"/>',
'L09-16':'<g transform="rotate(-5 50 44)"><path fill="gold" d="M21 25a18 18 0 1 0 22 28l8 7 7-3 2 8 8-1 2 8h13V60L49 37A18 18 0 0 0 21 25z"/><circle cx="28" cy="35" r="6" fill="paper"/><path d="M48 44l28 20M27 29Q20 9 48 17q11 4 15 10"/><path fill="mint" d="M56 31l13-12 14 12v15H56z"/><path d="M66 46V35h7v11"/></g>',
'L09-17':'<path fill="mint" d="M18 22Q48 6 80 22q5 3 5 15l-17 3-5-11q-15-5-27 0l-4 11-17-3q-1-11 3-15zM18 70V60l13-18h7v-7h5v7h14v-7h5v7h7l13 18v10z"/><circle cx="50" cy="55" r="12" fill="paper"/><circle cx="50" cy="55" r="6" fill="gold"/><path d="M19 64h20m22 0h20M50 44v2m-8 8h-2m18 0h2m-10 10v2"/>',
'L09-19':'<path fill="mint" d="M15 57a29 29 0 0 1 58 0z"/><path fill="paper" d="M12 57h66l-5 7H19zM39 28l-3-7h15l-3 7z"/><path d="M24 49q2-9 13-13"/><path fill="paper" d="M62 39h21c0 9-1 11-8 17 7 6 8 9 8 17H62q0-11 8-17-8-6-8-17z"/><path fill="gold" d="M64 72l8-9 9 9zM65 47h15l-8 8z"/><path d="M59 39h27M59 73h27"/>',
'L09-12':'<path fill="paper" d="M22 35h55v34H22z"/><path fill="pink" d="M15 35l8-17h53l8 17q-6 12-14 1-7 12-14 0-7 12-14 0-7 12-14 0-7 11-13-1z"/><path fill="paper" d="M28 36l6-18h10l-2 18q-7 12-14 0zm28 0-1-18h11l4 18q-7 12-14 0z"/><path d="M30 69V48h13v21"/><circle fill="gold" cx="69" cy="60" r="14"/><path d="M70 67a7 7 0 1 0-6-11m-1-5v6h6"/>',
'L09-13':'<path fill="gold" d="M20 41h49v29H20z"/><path fill="paper" d="M14 42l30-27 31 27-5 5-26-21-25 21z"/><path d="M20 55h19m-19 8h19m-7 7V50h11v20M51 48h8v8h-8z"/><path fill="mint" d="M54 70l19-30 6 4-19 30z"/><path fill="paper" d="M58 31l9-2 18 11-5 9-8-5-2-5z"/>',
'L09-14':'<path fill="mint" d="M20 72V16h39v56zM59 28h15v44H59"/><path d="M28 24v5m11-5v5m11-5v5M28 37v5m11-5v5m11-5v5M28 50v5m11-5v5m11-5v5M32 72v-9h15v9"/><path fill="gold" d="M50 50l20-11 12 2 4 13-22 17z"/><circle cx="76" cy="48" r="3" fill="paper"/><path d="M66 57h-1m4 6h-1m-7 0 10-9"/>',
'L09-20':'<g transform="rotate(-4 47 43)"><rect x="18" y="20" width="54" height="48" rx="4" fill="paper"/><path fill="sky" d="M18 34V23q0-3 4-3h46q4 0 4 3v11z"/><path d="M31 15v10m28-10v10M28 43h4m9 0h4m9 0h4M28 52h4m9 0h4m-17 9h4"/><circle cx="68" cy="58" r="15" fill="gold"/><path d="M68 49v9l-7 4"/></g>',
'L09-21':'<rect x="15" y="18" width="69" height="45" rx="5" fill="paper"/><path fill="sky" d="M15 29h69v-7q0-4-4-4H19q-4 0-4 4zM43 63l-2 8h-8v3h34v-3h-8l-2-8z"/><path d="M22 24h2m5 0h2m5 0h2m18 16h19m-19 7h13m-13 7h15"/><path fill="mint" d="M24 45l12-10 12 10h-3v11H27V45z"/><path d="M34 56v-7h5v7"/>',
'L09-22':'<path fill="mint" d="M18 31l55-15v30L18 55z"/><path fill="paper" d="M26 35l36-21 9 24-40 8z"/><rect x="16" y="31" width="67" height="41" rx="6" fill="gold"/><path d="M23 37h51M24 66h27" stroke-dasharray="4 5"/><path fill="paper" d="M86 44H67a8 8 0 0 0 0 16h19z"/><circle cx="69" cy="52" r="3" fill="ink"/>',
'L09-23':'<path d="M31 46l-9-20q-5-10 3-12 6-2 12 7l15 23" fill="gold"/><path d="M25 30l6-5m-1 13 6-5"/><path fill="mint" d="M54 41Q37 23 51 21q1-12 14-5 14-3 11 10 11 7-8 16z"/><path d="M62 38l3-13m-2 7-6-5"/><path fill="paper" d="M18 34l7 4 7-4 7 4 7-4 7 4 7-4 7 4 7-4 7 4-6 35H24z"/><path d="M36 45q12 29 26 0M70 70l-3-25"/>',
'L10-11':'<path fill="pink" d="M20 38h60v34H20z"/><path fill="paper" d="M16 44V34l11-9h46l11 9v10z"/><path d="M16 34h68m-51-4h35"/><path fill="gold" d="M37 30l-4-10q6-2 4-7h26q0 5 5 7l-6 10z"/><path d="M46 16v13" stroke-dasharray="3 4"/><path fill="paper" d="M43 56c-1-8 7-8 7-3 5-8 13 0 5 7l-5 4z"/>',
'L10-14':'<path fill="gold" d="M79 12a12 12 0 1 0 9 18Q73 30 79 12z"/><rect x="21" y="18" width="49" height="46" rx="12" fill="blue"/><rect x="27" y="27" width="37" height="18" rx="3" fill="paper"/><path d="M46 27v18m-12-9 4-4m-6 32-11 11m37-11 11 11M28 70h36M39 22h12"/><path fill="gold" d="M37 54a4 4 0 1 1-8 0 4 4 0 1 1 8 0m25 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0"/>',
'L10-12':'<g transform="rotate(-6 39 41)"><rect x="19" y="15" width="37" height="57" rx="6" fill="paper"/><path fill="sky" d="M24 25h27v36H24z"/><path d="M33 20h9m-7 47h5"/></g><path fill="gold" d="M47 47l7 23 10-3-8-20z"/><path fill="paper" d="M39 36h15l24-14 6 34-28-7H39q-6-7 0-13z"/><path d="M54 36l2 13m16-23 5 27M44 37v11"/>',
'L10-13':'<path fill="paper" d="M21 72V14h36l13 13v45z"/><path d="M57 14v14h13M30 53h24m-24 9h15"/><path fill="sky" d="M28 34l12-11 12 11h-3v11H31V34z"/><path d="M39 45v-7h4v7m15 14V46a9 9 0 1 1 18 0v13"/><rect x="52" y="51" width="30" height="22" rx="4" fill="gold"/><path d="M67 59v6" stroke-width="4"/>',
'L10-15':'<path fill="gold" d="M46 50h11v24H46z"/><path fill="sky" d="M20 56V35q0-14 14-14h31q16 0 16 14v21z"/><path fill="paper" d="M20 56V35a14 14 0 1 1 28 0v21z"/><path fill="ink" d="M26 36q7-18 16 0v16H26z"/><path fill="paper" d="M13 61l13-19h16L29 61z"/><path d="M26 42l3 10 13-10"/><path fill="gold" d="M62 39V13h19v10H62"/>',
'L10-16':'<path fill="mint" d="M15 27l22-9 25 10 22-8v42l-22 9-25-10-22 9z"/><path fill="paper" d="M37 18l25 10v43L37 61z"/><path d="M26 57q-5-23 17-10t22 6" stroke-dasharray="4 5"/><path fill="pink" d="M65 51S50 33 50 27a15 15 0 1 1 30 0q0 8-15 24z"/><circle cx="65" cy="27" r="6" fill="paper"/>',
'L10-17':'<path d="M43 31q-6-5 2-9t3-9"/><path fill="mint" d="M28 29q-10 0-13 21l-2 11q1 15 11 8l11-13h19l10 12q12 8 11-9l-4-17q-2-14-13-13z"/><path d="M25 43h12m-6-6v12" stroke-width="4"/><circle fill="paper" cx="55" cy="43" r="4"/><path fill="paper" d="M64 43V29a9 9 0 1 1 18 0v14z"/><rect fill="gold" x="60" y="34" width="26" height="21" rx="4"/><path d="M73 42v6"/>',
'L10-18':'<g transform="rotate(-7 48 41)"><rect x="15" y="20" width="65" height="44" rx="5" fill="sky"/><path fill="paper" d="M15 50h65v8H15zM23 35l7 1 10-10 3 1-6 10 12 3-1 3-17-2-6 3z"/><path d="M56 31h16m-16 8h12"/></g><path fill="pink" d="M46 69l23-25 15 14-14 16H52z"/><path fill="paper" d="M46 69l9-10 16 14-1 1H52z"/>',
'L11-12':'<path fill="mint" d="M14 39l32-22q4-3 8 0l30 22v30H14z"/><path fill="paper" d="M23 57V20h44v37z"/><path d="M31 29h21m-21 8h13"/><path fill="paper" d="M14 39l35 17 35-17v31H14z"/><path d="M14 69l23-18m47 18L61 51"/><path fill="gold" d="M47 48l5-13 22-22 8 8-22 22z"/><path d="M52 35l8 8m8-24 8 8"/>',
'L11-11':'<path fill="gold" d="M31 55l31-33-3-4 6-6 15 13-6 6-5-3-32 34z"/><path fill="paper" d="M39 39l18 17-11 13q-10 9-23-2l-6-6z"/><path d="M40 49L28 62m19-6-9 10"/><path fill="sky" d="M13 72q-1-12 10-11 4-10 16-2 6 1 7 6 7-2 10 7z"/><path d="M64 23l5 5"/>',
'L11-16':'<g fill="paper"><circle cx="28" cy="56" r="15"/><circle cx="72" cy="56" r="15"/></g><path fill="mint" d="M28 56l13-23h20L47 56z"/><path d="M28 56l13-23h20L47 56zM47 56L37 26h-6 13m28 30L57 20h10m-24 43h8m-4 0v-7"/><path fill="gold" d="M16 36V20h20v16z"/><path d="M25 20v7m-9-2h20"/><circle cx="47" cy="56" r="5" fill="paper"/>',
'L11-13':'<path fill="gold" d="M24 72V28h12v44zM14 22h71v8H14z"/><path d="M17 22l13-10 38 10M24 31l12 10-12 10 12 10-12 10m46-40v13m-7 6 7-6 8 6"/><path fill="sky" d="M36 30h12v13H36z"/><path fill="paper" d="M56 50h28v21H56z"/><path d="M61 55l18 11m-18 0 18-11"/>',
'L11-14':'<path fill="mint" d="M16 19h16l5 6h27v34H16z"/><path fill="gold" d="M23 29h16l5 6h26v34H23z"/><path fill="paper" d="M23 69l8-24h45l-6 24z"/><g transform="rotate(-29 62 43)"><path fill="ink" d="M61 27h5v47h-5z"/><path fill="gold" d="M49 21h29v19H49z"/><path d="M52 21v19m22-19v19"/></g>',
'L11-15':'<path fill="paper" d="M16 31l31-17 31 17v5H16zM23 36h8v26h-8zm18 0h8v26h-8zm18 0h8v26h-8zM18 62h56v7H18z"/><path d="M27 30h38"/><path fill="gold" d="M59 44h18v-5l11 12-11 11v-5H59z"/><path d="M70 58v16"/>',
'L11-17':'<path fill="pink" d="M14 61V45l11-3 12-16h28l9 16 9 4-6 6 6 4v5z"/><path fill="paper" d="M34 42l7-11h19l7 11z"/><path d="M50 31v11m-7 5h-5m-22 6h6"/><circle cx="30" cy="61" r="9" fill="paper"/><circle cx="65" cy="61" r="9" fill="paper"/><path fill="gold" d="M46 42l18-17q-1-12 12-12l-5 7 5 5 7-5q0 12-12 11L52 49z"/>',
'L12-11':'<path fill="sky" d="M15 55l7-13 12 1 13-10-23-8 7-6 33 5q16-11 22-6 5 6-11 16L62 67l-9 5 3-28-15 9-3 14-5 3-4-13z"/><path fill="paper" d="M68 23q8 2 8 10l-6 3-7-9z"/><path d="M28 57l11-8m10-16 13-8M27 25l11-1"/>',
'L12-12':'<rect x="15" y="19" width="66" height="48" rx="7" fill="sky"/><path d="M23 59h31"/><path fill="paper" d="M37 29v23l19-11z"/><circle cx="71" cy="58" r="15" fill="pink"/><path fill="paper" d="M60 55h4l5-4v14l-5-4h-4z"/><path d="M74 55l6 6m-6 0 6-6"/>',
'L12-17':'<path fill="gold" d="M15 37l30-21q5-4 10 0l30 21v34H15z"/><path fill="paper" d="M24 52V21h52v31z"/><path fill="gold" d="M41 27h18q0 15-9 15t-9-15z"/><path d="M41 29h-6q0 9 9 9m15-9h6q0 9-9 9m-6 4v5m-4 0h8"/><path fill="gold" d="M15 37l35 19 35-19v34H15z"/><path d="M15 71l26-20m44 20L59 51"/><circle cx="50" cy="56" r="6" fill="pink"/>',
'L12-14':'<path d="M21 50V20m53 30V20" stroke-width="4"/><rect x="14" y="45" width="68" height="22" rx="5" fill="mint"/><path d="M21 55h4m6 0h4m6 0h4M31 23q16-15 33 0m-27 6q11-10 21 0m-15 6q5-4 10 0"/><path fill="gold" d="M54 61l15-16 14-1 3 13-18 16z"/><circle cx="77" cy="51" r="2" fill="paper"/>',
'L12-15':'<g transform="rotate(-8 36 44)"><path fill="paper" d="M16 27h55v37H16z"/><path d="M16 27l26 20 29-20M16 64l19-22"/></g><path fill="pink" d="M55 14h20l2 18v24l-2 18H55l-2-18V32z"/><rect fill="gold" x="46" y="26" width="38" height="35" rx="8"/><rect fill="paper" x="51" y="33" width="28" height="20" rx="3"/><path d="M59 20h12M59 68h12M56 40h4m-4 6h4m10-6h4m-4 6h4M65 40v1m0 5v1"/>',
'L12-13':'<path fill="sky" d="M17 67V30h25v37zM59 67V30h25v37z"/><path d="M23 59h13m29 0h13"/><g transform="rotate(-16 48 37)"><path fill="gold" d="M21 24h56v9a6 6 0 0 0 0 12v8H21v-8a6 6 0 0 0 0-12z"/><path d="M61 26v26" stroke-dasharray="3 4"/><path fill="paper" d="M45 35q-5-8-9-1-4 5 9 12 12-7 9-12-4-7-9 1z"/></g>',
'L12-18':'<g transform="rotate(-5 50 43)"><path fill="pink" d="M26 13h46l-3 8 3 44 3 8H22l4-8 3-44z"/><path fill="paper" d="M29 28h40l2 32H26z"/><path d="M29 20h40M26 66h45M49 39l-3-8"/><path fill="mint" d="M49 38q3-8 12-7-1 8-12 7z"/><path fill="pink" d="M49 40c-11-8-18 8-6 16 2 1 5-1 6-1s4 2 6 1c12-9 4-24-6-16z"/></g>',
'L12-16':'<path fill="paper" d="M27 52h7v21h-7zm39 0h7v21h-7z"/><rect x="14" y="16" width="72" height="43" rx="3" fill="sky"/><circle cx="65" cy="30" r="8" fill="gold"/><path fill="paper" d="M14 53l23-25 21 23 12-10 16 10v8H14z"/><path d="M14 59h72M24 50l13-14 5 6m6 17v14m4-14v14"/>'
});


Object.assign(caseInk,{
'L12-19':'<rect x="14" y="28" width="56" height="39" rx="5" fill="paper"/><circle cx="35" cy="47" r="15" fill="mint"/><path d="M35 47q-13-5-4-13q7 4 4 13q9-10 14 0q-6 6-14 0q4 14-8 11q-2-8 8-11M56 38h7m-7 6h7m-7 6h7M22 67v5h8v-5m22 0v5h8v-5"/><path fill="paper" d="M72 46V20a5 5 0 0 1 10 0v26a10 10 0 1 1-10 0Z"/><path d="M77 34v20m-11-31h5m-4 7h4"/><circle cx="77" cy="54" r="5" fill="pink"/>',
'L12-20':'<g transform="rotate(-5 50 44)"><rect x="16" y="18" width="57" height="42" rx="7" fill="paper"/><path fill="pink" d="M36 27v22l17-11Z"/><path fill="gold" d="M57 40h21q7 0 7 7v10q0 7-7 7h-5v9l-11-9h-5q-7 0-7-7V47q0-7 7-7Z"/><path d="M59 49h17m-17 7h10"/></g>',
'L13-14':'<path fill="mint" d="M18 53v-7a32 32 0 0 1 64 0v7h-7v-7a25 25 0 0 0-50 0v7Z"/><path fill="paper" d="M25 45a12 12 0 0 0 0 24zm50 0a12 12 0 0 1 0 24Z"/><rect x="23" y="42" width="11" height="30" rx="5" fill="gold"/><rect x="66" y="42" width="11" height="30" rx="5" fill="gold"/><path d="M41 52v5m6-11v17m6-23v27m6-18v9"/>',
'L13-11':'<path d="M42 66 32 74m26-8 10 8M39 14l11 11 13-12"/><rect x="14" y="24" width="72" height="43" rx="8" fill="pink"/><rect x="20" y="30" width="49" height="31" rx="5" fill="paper"/><path d="M39 51V38l16-3v13m21-9h4m-4 6h4m-4 6h4"/><ellipse cx="35" cy="52" rx="4" ry="3" fill="ink"/><ellipse cx="51" cy="49" rx="4" ry="3" fill="ink"/>',
'L13-12':'<path fill="gold" d="M55 48q5 12-6 14c-6 1-5 9-14 11C15 78 5 49 23 43c10-3 5-14 19-12q8 1 11 9Z"/><path fill="paper" d="M43 42 70 16l8 8-28 26Z"/><path fill="mint" d="M66 20l10-7 9 9-11 7Z"/><circle cx="38" cy="51" r="6" fill="ink"/><path d="m27 55 8 8m18-25 6 6m0-12 6 6m5-22-2-3m12 14 2 3"/>',
'L13-13':'<path fill="mint" d="m19 24 43-7 9 52-44 6Z"/><path fill="paper" d="m26 14 43 5-6 54-43-6Z"/><path d="m38 27 18 2m-25 6 25 3m-26 4 15 2m-16 6 20 2m-20 5 11 1"/><path fill="gold" d="m49 59 23-33 9 7-24 32-12 6Z"/><path d="m49 59 8 6m11-32 8 6"/>',
'L13-15':'<path fill="pink" d="M20 38h60v25c0 15-60 15-60 0Z"/><ellipse cx="50" cy="38" rx="30" ry="9" fill="paper"/><path d="m21 43 10 24 12-20 11 24 12-25 9 20 5-22"/><path fill="gold" d="m44 35-26-15q-5-3-1-7l4 1 26 18ZM57 34l20-20q5-4 7 2l-2 3-23 18Z"/>',
'L14-12':'<path fill="sky" d="M15 58V41q0-11 11-11h21q6 0 11-5l5-4q9 3 10 13l9 6q6 5 1 15l-8 8H21Z"/><path fill="gold" d="M59 25 55 13q10 2 13 12Zm14 9 9-14q4 13-1 20Z"/><path d="M27 30v-7h16v7M23 42h23v12H23zm36-8 2 16 11 5"/><circle cx="30" cy="65" r="9" fill="ink"/><circle cx="68" cy="65" r="9" fill="ink"/>',
'L14-15':'<path fill="paper" d="M18 36h35v29H18Z"/><path fill="mint" d="m13 36 22-21 23 21Z"/><path d="M25 45h7v8h-7zm14 20V46h8v19"/><path fill="paper" d="M47 44h35v28H47Z"/><path fill="pink" d="m42 44 22-21 23 21Z"/><path d="M54 52h7v8h-7zm14 20V53h8v19"/>',
'L14-11':'<path fill="pink" d="M40 28q-3-20 21-14 14 2 22 17-9-7-18-4-12-4-13 5Z"/><path fill="sky" d="M24 43q1-21 21-21 20 0 23 17v24L50 75 28 64Z"/><path fill="paper" d="m19 40 42-4 9 9-8 16-19 7-24-9Z"/><path d="m27 47 25-2m-24 8 23-2m-21 8 19-2"/><circle cx="61" cy="44" r="4" fill="ink"/>',
'L14-13':'<g transform="rotate(-5 50 44)"><path fill="paper" d="M17 17h56v45q0 7 5 7H24q-7 0-7-8Z"/><path fill="mint" d="M73 31h10v31a5 7 0 0 1-10 0Z"/><path fill="gold" d="M25 36h19v15H25Z"/><path d="M25 25h39m-39 5h39M51 37h13m-13 7h13m-13 7h13M25 58h19m7 0h13"/></g>',
'L14-16':'<path fill="mint" d="M48 43Q25 46 21 24q25 0 27 19ZM49 40Q46 16 70 13q-2 22-21 27Z"/><path d="m36 35 14 10 11-21"/><ellipse cx="50" cy="47" rx="34" ry="9" fill="paper"/><path fill="gold" d="M16 47c4 32 64 32 68 0-4 12-64 12-68 0Z"/><path d="M35 68v5h30v-5M30 46l5-1m23 2 4-2"/>',
'L14-14':'<path d="M49 33V22c-14 8-16-12-5-9l5 6 5-6c11-3 9 17-5 9"/><path fill="mint" d="M14 61V50q2-5 11-5l9-13h25l13 13q14 1 14 11v5Z"/><path fill="paper" d="m33 45 6-9h16l10 9Z"/><path d="M47 36v9m-4 7h6"/><circle cx="30" cy="62" r="10" fill="gold"/><circle cx="69" cy="62" r="10" fill="gold"/><path d="M27 62h6m33 0h6"/>',
'L15-13':'<path fill="paper" d="M21 16h51q9 0 9 10H31v39q-11 2-10-8Z"/><path fill="gold" d="M21 16q10 0 10 10v35h42V25q0-9-7-9Z"/><path fill="ink" d="m32 24 13 7-13-1Zm0 14 17 4-17 3Zm0 13 11 2-11 3Zm40-27-16 5 16 2Zm0 13-12 7 12-1Zm0 14-17 3 17 4Z"/><path fill="paper" d="M18 60h49q0 13 8 13H26q-8 0-8-13Z"/><path d="M75 73q6-2 5-8h-6"/>',
'L15-14':'<path fill="paper" d="M24 25h29q-5 9 3 18 12 16-5 29H26Q10 58 21 43q8-10 3-18Z"/><path fill="mint" d="M21 43q18 6 35 0l5 11q-22 7-45 0Z"/><path d="M27 32h23M32 65h13"/><path fill="gold" d="M62 47 78 15q4-6 7 0l-15 36Z"/><path fill="mint" d="M62 47q-8 5-6 10t-2 13q20-3 16-19Z"/><path d="m65 41 8 4"/>',
'L15-11':'<g transform="rotate(6 50 44)"><path fill="pink" d="M20 26h13l5-9h21l6 9h14q6 0 6 6v30q0 6-6 6H20q-6 0-6-6V32q0-6 6-6Z"/><path d="M15 40h69M20 25v-6h8v6"/><path fill="paper" d="M67 31h11v5H67Z"/><circle cx="48" cy="46" r="19" fill="paper"/><circle cx="48" cy="46" r="13" fill="mint"/><path d="M40 45q1-6 7-7"/></g>',
'L15-12':'<path fill="gold" fill-rule="evenodd" d="M36 60C6 42 24 7 48 15S69 49 44 60Zm2-10C55 35 55 24 45 24S24 42 38 50Z"/><path d="M36 60q24-29 12-45"/><path fill="paper" d="M22 61h37v12H22Z"/><path fill="gold" d="M69 65c-21-19 14-38 14-18 0 8-4 13-9 18Zm1-7q11-16 3-13t-3 13Z" fill-rule="evenodd"/><path fill="mint" d="M61 65h23v8H61Z"/>',
'L15-15':'<path fill="gold" d="M17 16h50v54H17Z"/><path fill="paper" d="M24 23h36v40H24Z"/><path d="M17 16l7 7m36 0 7-7M17 70l7-7M29 45q12-21 8-5t7 0l3 4 7-3m-24 7 19 2"/><path fill="pink" d="m67 55 5-5 14 15q4 6-3 7Z"/><circle cx="61" cy="44" r="15" fill="paper"/><path d="M52 43q8-11 8 1t10-3"/>',
'L16-11':'<path fill="paper" d="m30 18 10-4q10 16 20 0l10 4q-8 11 1 20l-9 11 17 22H21l17-22-9-11q9-9 1-20Z"/><path fill="pink" d="m34 28 16 10 16-10 3 9-19 11-19-11ZM38 49h24l5 7H33Z"/><path d="M42 56l-6 15m14-15v15m8-15 6 15"/><path fill="mint" d="M26 65h48l5 6H21Z"/>',
'L16-12':'<path fill="paper" d="M17 23q7-9 15-7c10 12 8 37 29 38l11-5q14 3 14 14-7 6-34 1C44 59 34 36 17 40q-5-7 0-17Z"/><path fill="pink" d="M17 40c19-8 31 18 38 20q19 4 31-1v7q-13 5-34 0C41 56 34 44 26 45v24h-6Z"/><path d="M24 22q7 5 9 13m32 23 8-4"/>',
'L16-14':'<g transform="rotate(19 42 44)"><path fill="paper" d="M38 74c-13 0-7-15-8-21-1-11-16-35 4-39 20-4 24 13 16 30-6 11 5 30-12 30Z"/><path fill="blue" d="M38 69c-7 0-3-10-4-18-2-10-13-31 2-32s17 10 10 24c-6 12 5 26-8 26Z"/><path d="M33 55h12"/></g><path fill="paper" d="m57 39 21-5 8 31-21 5Z"/><path fill="blue" d="m62 43 13-3 4 14-13 3Z"/><path d="m68 63 9-2"/>',
'L16-16':'<path fill="paper" d="M34 36V28a16 16 0 0 1 32 0v8h-6v-8a10 10 0 0 0-20 0v8Z"/><path fill="mint" d="M24 32h52l7 36q0 4-5 4H22q-5 0-5-4Z"/><path fill="paper" d="M24 32h52l-5 15-21 6-21-6Z"/><rect x="44" y="46" width="12" height="12" rx="2" fill="gold"/><path d="M50 50v4M29 47l-4 17m46-17 4 17"/>',
'L16-13':'<g transform="rotate(-9 50 44)"><ellipse cx="50" cy="54" rx="36" ry="12" fill="gold"/><path fill="gold" d="M27 50q3-30 15-30h16q12 0 15 30-23 9-46 0Z"/><path fill="pink" d="M29 41q21 7 42 0l2 9q-23 10-46 0Z"/><path fill="pink" d="M60 47q-15-11-11 7l11-3q15 11 11-7Z"/><path d="M37 33q2-7 7-7"/></g>',
'L16-15':'<rect x="17" y="35" width="48" height="37" rx="10" fill="pink"/><path fill="paper" d="M27 45h28v17H27Z"/><path d="M35 51h12m-9 5h6"/><path fill="gold" d="M32 35V24h18v11zm3-11V14h12v10Z"/><path d="M48 19q17-1 17 10v6"/><ellipse cx="74" cy="39" rx="12" ry="9" fill="gold" transform="rotate(33 74 39)"/>',
'L17-12':'<path fill="pink" d="M35 20q15-9 30 0 1 27 19 43-27-7-43 6-13-11-26-5 17-21 20-44Z"/><path fill="gold" d="M34 17q16 8 32 0v9q-15 8-32 0Z"/><circle cx="50" cy="25" r="5" fill="paper"/><path d="M41 34q-2 13-9 21m25-21 3 9"/><path fill="paper" d="m57 43 25 12-10 3 7 12-6 4-7-13-8 8Z"/>',
'L17-14':'<g transform="rotate(-8 50 44)"><rect x="14" y="23" width="72" height="43" rx="12" fill="mint"/><path fill="paper" d="M32 28h36v33H32Z"/><path d="M19 43h9m-4-5v10m49-1 2-2m3-5 2-2"/><path fill="gold" d="m32 53 11-13 7 9 7-6 11 9v9H32Z"/><path d="m40 35 5-3"/></g>',
'L17-11':'<g transform="rotate(-6 44 44)"><path fill="mint" d="M21 17h36v7h7v44H21Z"/><path fill="paper" d="M28 22h23v25H28Z"/><path d="M28 55h22m-22 6h22m-14-32 8 5-8 5Z"/></g><path fill="gold" d="M52 46h30v21c0 8-30 8-30 0Z"/><ellipse cx="67" cy="46" rx="15" ry="6" fill="gold"/><path d="M52 53c0 8 30 8 30 0M52 60c0 8 30 8 30 0"/>',
'L17-13':'<path fill="mint" d="m31 23 8-9h22l8 9-19 17Z"/><path d="M31 23h38m-24-9-4 9 9 17 9-17-4-9"/><path fill="gold" d="m17 37 33 11 33-11v26L50 74 17 63Z"/><path fill="paper" d="m17 37 16-6 17 17 16-17 17 6-33 11Z"/><path d="M50 48v26M17 47l33 11 33-11"/><rect x="44" y="51" width="12" height="12" rx="2" fill="paper"/>',
'L18-15':'<path fill="paper" d="m23 36 5-12 11 1 8-9 10 4 4 15Z"/><path fill="gold" d="M14 29h49l-8 23H25Zm43 24V31h15l11 14v16H17v-8Z"/><path fill="paper" d="M64 37h7l6 10H64Z"/><path d="m27 35 5 11m5-11 4 11m6-11 3 11m29 8h4"/><circle fill="ink" cx="30" cy="62" r="10"/><circle fill="ink" cx="68" cy="62" r="10"/><path fill="paper" d="M25 62a5 5 0 1 1 10 0 5 5 0 1 1-10 0m38 0a5 5 0 1 1 10 0 5 5 0 1 1-10 0"/>',
'L18-11':'<path fill="mint" d="M25 21h10v11q6 4 6 11v9H19v-9q0-7 6-11Zm40 0h10v11q6 4 6 11v9H59v-9q0-7 6-11Z"/><path fill="gold" d="M44 14h12v15q6 4 6 11v10H38V40q0-7 6-11Z"/><path d="M24 25h12m7-6h14m7 6h12"/><path fill="paper" d="M15 47h70v25H15Z"/><path d="M15 54h70M15 65h70M23 47v25m54-25v25m-33-13h12"/>',
'L18-12':'<rect x="17" y="18" width="46" height="53" rx="4" fill="mint"/><path fill="paper" d="M23 23h34v42H23Z"/><rect x="28" y="13" width="24" height="11" rx="4" fill="gold"/><path d="M30 33h18m-18 8h11m-11 8h9m-9 8h13"/><path fill="gold" d="m68 54 5-5 12 16q1 6-6 6Z"/><circle cx="60" cy="42" r="16" fill="paper"/><path d="m53 42 5 5 9-10"/>',
'L18-13':'<path fill="paper" d="M16 64V36l16-9v11l16-9v11l16-9v33Z"/><path fill="pink" d="m50 38 1-22h8l2 17Z"/><path d="M51 23h9M24 47h6v8h-6zm14 0h6v8h-6Z"/><path fill="mint" d="m61 48 9 3q2 14-6 24l-23-8q13-7 20-19Z"/><path fill="paper" d="m61 48 15-31q4-5 7 0L70 51Z"/><path d="m57 54 13 5m-13 5-6 6m12-5-4 7"/>',
'L18-14':'<path fill="pink" d="m24 13 43 6-7 52-6-5-6 4-6-6-6 4-7-6-6 4-6-5Z"/><g transform="rotate(-6 56 43)"><path fill="paper" d="M35 19h43v52l-7-5-7 5-7-5-7 5-8-5-7 5Z"/><path fill="gold" d="M42 26h29v10H42Z"/><path d="M42 44h14m10 0h5m-29 7h10m13 0h6m-29 8h29"/></g>',
'L18-16':'<path fill="mint" d="m15 35 35-21 35 21v34H15Z"/><path fill="paper" d="M26 52V22h48v30L50 65Z"/><path d="M35 30h30m-30 7h18m-18 7h20"/><path fill="paper" d="m15 35 35 22 35-22v34H15Z"/><path d="m15 69 25-19m45 19L60 50"/><circle cx="50" cy="55" r="10" fill="pink"/><path d="m45 54 4 5 6-8"/>',
'L18-17':'<path fill="mint" d="M33 73q0-6 13-9V20h8v44q13 3 13 9Z"/><path d="m21 26 58-6M24 26l-11 25h22Zm52-5L65 45h22Z"/><path fill="gold" d="M13 51h22a11 10 0 0 1-22 0Zm52-6h22a11 10 0 0 1-22 0Z"/><circle cx="50" cy="23" r="8" fill="paper"/>',
'L18-18':'<path fill="mint" d="M24 17h32q8 0 8 8v12q0 8-8 8H41L27 55V45h-3q-9 0-9-8V25q0-8 9-8Z"/><path d="M25 27h26m-26 8h13"/><path fill="pink" d="M50 34h26q9 0 9 8v13q0 7-9 7h-5v11L59 62h-9q-9 0-9-7V42q0-8 9-8Z"/><path d="M51 44h22m-22 9h15"/>',
'L19-11':'<path fill="mint" d="m15 47 9-14h52l9 14v25H15Z"/><path d="M15 47h70M29 40h42m-27 19h12"/><path fill="paper" d="m32 40-2-17 34-9 6 26Z"/><path d="m42 30 6 5 9-13" stroke-width="4"/>',
'L19-12':'<g transform="rotate(5 50 44)"><rect x="19" y="20" width="62" height="51" rx="6" fill="paper"/><path fill="pink" d="M19 35v-9q0-6 6-6h50q6 0 6 6v9Z"/><path d="M31 15v12m19-12v12m19-12v12M28 44h7m11 0h7m11 0h7M28 57h7m29 0h7"/><rect x="42" y="51" width="15" height="13" rx="2" fill="gold"/></g>',
'L19-13':'<path fill="mint" d="M49 45Q28 44 23 26q19-1 26 19Zm2-4q3-20 27-22-2 20-27 22Z"/><path d="m36 33 14 13 15-18m-15 8v18"/><circle cx="50" cy="24" r="12" fill="gold"/><path d="M46 19q-4 3-3 7"/><path fill="paper" d="M28 47h44v8H28Zm5 8h34l-4 18H37Z"/><path d="M40 61h20"/>',
'L19-14':'<path fill="paper" d="M15 25h33v42H15Z"/><path fill="mint" d="M53 28h32v40H53Z"/><path d="M22 33h19m-19 7h13m-13 7h6m31-11h19m-19 7h14m-14 7h7M29 19Q50 9 71 20l-2-7m2 7-9 1"/><circle cx="36" cy="56" r="6" fill="gold"/><circle cx="74" cy="57" r="6" fill="gold"/>',
'L19-15':'<rect x="38" y="13" width="24" height="26" rx="8" fill="gold"/><path d="M44 21h12"/><g fill="mint"><rect x="13" y="30" width="19" height="16" rx="5"/><rect x="13" y="53" width="19" height="16" rx="5"/><rect x="68" y="30" width="19" height="16" rx="5"/><rect x="68" y="53" width="19" height="16" rx="5"/></g><rect x="25" y="27" width="50" height="44" rx="8" fill="paper"/><path d="M41 35h18v7H41ZM34 61h6m20 0h6"/>',
'L20-12':'<path fill="pink" d="M54 31V16h12v15Z"/><path fill="paper" d="M20 51V36h13V25h37l7 26Z"/><path d="M40 31h8m7 0h8M29 42h6m5 0h6m6 0h6m6 0h6M54 22h12"/><path fill="mint" d="M13 50h74L72 70H27Z"/><path d="M19 59h62M32 64h35"/>',
'L20-15':'<g transform="rotate(8 50 44)"><rect x="16" y="25" width="68" height="43" rx="6" fill="mint"/><path fill="paper" d="M16 36h68v8H16Z"/><path d="M25 57h11m7 0h8"/></g><path fill="gold" d="M50 27Q66 1 86 22l-9-1 6 9-14-6-9 10 1-7Z"/><path d="m67 25 9 23m-5-13 4-1"/>',
'L20-11':'<path fill="mint" d="m15 31 52-14 8 33-52 14Z"/><path fill="paper" d="M30 34h55v35H30Z"/><circle cx="57" cy="51" r="11" fill="gold"/><path d="M36 45v-5h6m31 0h6v5M36 58v5h6m31 0h6v-5M57 45v12"/><path d="M30 23q9-9 26-9m-26 9 2-8m-2 8 9 1"/>',
'L20-13':'<g transform="rotate(-7 38 45)"><rect x="18" y="16" width="39" height="56" rx="6" fill="mint"/><path fill="paper" d="M24 23h27v12H24Z"/><path d="M25 43h4m6 0h4m6 0h4m-24 9h4m6 0h4m6 0h4m-24 9h4m6 0h4m6 0h4"/></g><path fill="pink" d="m63 20 7 10 6-4 5 14 6-2-2 17-14-8 5-3-3-9-6 4-8-15Z"/>'
});


// Local case art · finance, insurance, business, infrastructure and trade.
Object.assign(caseInk,{
  'L20-14':'<path fill="mint" d="M17 39 44 21 69 39V64H17Z"/><path fill="paper" d="M13 39 44 18 72 37M25 64V43H56V64"/><path d="M25 51H56M25 58H56M39 34H47"/><g transform="rotate(9 67 54)"><rect x="53" y="34" width="29" height="37" rx="4" fill="gold"/><rect x="58" y="40" width="19" height="8" rx="1" fill="paper"/><path d="M59 55h3m4 0h3m4 0h3M59 62h3m4 0h3m6-1v2"/></g>',
  'L20-16':'<g transform="rotate(-7 40 42)"><rect x="22" y="17" width="41" height="51" rx="4" fill="paper"/><path d="M30 26H53M30 34H41M30 52H39M30 59H47"/></g><path fill="mint" d="M63 54 78 69Q84 73 86 66L69 49Z"/><circle cx="56" cy="41" r="18" fill="pink"/><path d="M50 35 62 47M62 35 50 47"/>',
  'L20-17':'<circle cx="26" cy="59" r="10" fill="ink"/><circle cx="26" cy="59" r="5.8" fill="paper"/><circle cx="74" cy="59" r="10" fill="ink"/><circle cx="74" cy="59" r="5.8" fill="paper"/><path d="M26 59 35 47H58L69 32 75 59M31 31H46M39 31V45M68 31 64 20H55"/><path fill="mint" d="M13 55Q15 37 33 38H45Q52 38 49 52L58 52Q68 43 62 28L71 28 79 45Q69 43 64 58H41Q38 44 22 51Z"/><rect x="26" y="31" width="22" height="7" rx="3" fill="ink"/><path fill="gold" d="M64 20Q70 15 76 16V26L65 25Z"/><path d="M78 47 84 49M27 42H35"/>',
  'L20-18':'<circle cx="34" cy="65" r="7" fill="ink"/><circle cx="34" cy="65" r="4.06" fill="paper"/><circle cx="67" cy="65" r="7" fill="ink"/><circle cx="67" cy="65" r="4.06" fill="paper"/><path fill="ink" d="M20 37 27 24 35 27 43 15 57 20 62 26 74 23 80 39Z"/><path fill="gold" d="M18 36 23 58H76L82 36Z"/><rect x="14" y="32" width="72" height="7" rx="2" fill="paper"/><path d="M34 44v9M50 44v9M66 44v9"/>',
  'L21-11':'<g transform="rotate(-6 47 41)"><rect x="15" y="22" width="61" height="41" rx="3" fill="mint"/><path fill="paper" d="M29 28H62Q62 35 69 35V49Q62 49 62 56H29Q29 49 22 49V35Q29 35 29 28Z"/><path d="M30 47 41 39 47 44 60 33M52 33H60V41"/></g><circle cx="69" cy="56" r="15" fill="gold"/><circle cx="69" cy="56" r="9" fill="gold"/><path d="M66 56l3-3v6"/>',
  'L21-12':'<path fill="mint" d="M44 18A25 25 0 1 0 69 43H44Z"/><path fill="gold" d="M50 13V37H75A25 25 0 0 0 50 13Z"/><path d="M44 43 21 54M44 43 37 67"/><path fill="paper" d="M61 56V50A8 8 0 0 1 77 50V56"/><rect x="56" y="53" width="26" height="20" rx="4" fill="paper"/><path d="M69 61v5"/>',
  'L22-13':'<path fill="paper" d="M22 40V68H77V40L49 20Z"/><path fill="mint" d="M61 27V17H71V35M14 41 48 14 86 41 81 46 48 22 19 46Z"/><rect x="30" y="45" width="15" height="23" rx="2" fill="pink"/><rect x="52" y="40" width="17" height="17" rx="1" fill="gold"/><path d="M60 40V57M52 48H69M40 56v2M37 31l2 2"/>',
  'L22-18':'<rect x="18" y="22" width="55" height="43" rx="6" fill="paper"/><path fill="pink" d="M18 35V28Q18 22 24 22H67Q73 22 73 28V35Z"/><path d="M30 16V27M60 16V27M27 44H34M41 44H48M27 54H34M41 54H48"/><circle cx="66" cy="54" r="18" fill="gold"/><path d="M66 42V54L74 59"/>',
  'L22-11':'<path fill="mint" d="M18 56A32 30 0 0 1 82 56Z"/><circle cx="50" cy="22" r="5" fill="gold"/><path d="M27 49Q30 39 39 36"/><path fill="paper" d="M13 56H87L79 65H21Z"/><path d="M27 25 22 19M73 25 78 19"/>',
  'L22-12':'<path fill="gold" d="M47 15 21 49H47Z"/><path fill="paper" d="M53 19Q75 34 76 49H53Z"/><path fill="mint" d="M15 55H85L72 67H24Z"/><path d="M50 14V55M50 15 64 19 50 23M16 69q8-7 17 0t17 0t17 0t17 0"/>',
  'L22-14':'<rect x="22" y="15" width="55" height="54" rx="2" fill="mint"/><rect x="28" y="21" width="43" height="42" rx="1" fill="sky"/><path d="M49 21V63M28 42H71M34 33l6-6M57 56l5-5M49 42l7-10 5 4 7-14M59 34l1-8M56 32l-4-3"/><rect x="16" y="67" width="67" height="6" rx="2" fill="paper"/>',
  'L22-15':'<g transform="rotate(-12 46 38)"><rect x="16" y="22" width="61" height="32" rx="3" fill="mint"/><path d="M22 29H44M54 29H68M23 36H49M23 46H60"/></g><g transform="rotate(6 55 47)"><rect x="24" y="34" width="60" height="31" rx="3" fill="paper"/><rect x="65" y="40" width="13" height="8" rx="1" fill="gold"/><path d="M30 42H50M30 49H56M30 57H38M44 58Q51 49 56 56T72 55"/></g>',
  'L22-16':'<path d="M29 23 25 31M46 15 42 23M62 17 59 23M78 24 75 31M19 33 16 39"/><path fill="mint" d="M16 58V46L31 41 38 29H62L73 41 84 47V58Z"/><path fill="sky" d="M36 41 42 32H59L67 41ZM51 33V41"/><circle cx="29" cy="59" r="9" fill="ink"/><circle cx="29" cy="59" r="5.22" fill="paper"/><circle cx="72" cy="59" r="9" fill="ink"/><circle cx="72" cy="59" r="5.22" fill="paper"/><path d="M40 51 49 48 47 54 59 50M16 51h5M79 49h4"/>',
  'L22-17':'<rect x="15" y="28" width="70" height="38" rx="6" fill="gold"/><path fill="paper" d="M33 28 38 18H60L67 28Z"/><rect x="20" y="22" width="9" height="6" rx="1" fill="pink"/><path d="M16 38H84M70 32h6"/><circle cx="49" cy="47" r="19" fill="paper"/><circle cx="49" cy="47" r="12" fill="ink"/><circle cx="45" cy="43" r="3.5" fill="paper"/><circle cx="71" cy="55" r="4" fill="paper"/>',
  'L23-11':'<g transform="rotate(-9 50 44)"><path fill="gold" d="M17 54Q17 22 45 22Q68 22 72 49Z"/><path d="M47 22Q36 30 36 52M45 22Q59 29 60 49M17 54Q42 45 72 48"/><path fill="mint" d="M19 54Q54 77 87 56L72 48Q48 48 19 54Z"/><rect x="39" y="17" width="12" height="5" rx="2" fill="mint"/></g>',
  'L23-12':'<rect x="15" y="58" width="70" height="8" rx="3" fill="mint"/><rect x="21" y="52" width="58" height="6" rx="2" fill="paper"/><path fill="gold" d="M23 52A27 25 0 0 1 77 52Z"/><path d="M32 45Q35 39 40 37M50 27V20M44 20H56M25 24l5 5M75 24l-5 5M50 13V15"/>',
  'L23-13':'<g transform="rotate(-6 45 34)"><rect x="20" y="19" width="49" height="45" rx="4" fill="paper"/><path fill="mint" d="M20 32V22Q20 19 23 19H66Q69 19 69 22V32Z"/><path d="M31 14V24M57 14V24M27 39H35M43 39H51M27 47H35M43 47H51M27 55H35"/></g><g transform="rotate(7 67 51)"><path fill="gold" d="M55 56A13 13 0 1 1 64 63L54 73H46V65Z"/><circle cx="71" cy="46" r="4" fill="paper"/></g>',
  'L24-11':'<rect x="17" y="16" width="64" height="49" rx="5" fill="paper"/><path fill="mint" d="M17 28V21Q17 16 22 16H76Q81 16 81 21V28Z"/><path d="M25 22h3m5 0h3M45 34V48M38 42 45 49 52 42M34 51V56H56V51"/><path fill="gold" d="M58 44 82 56 71 59 76 70 70 73 66 62 59 68Z"/>',
  'L24-12':'<rect x="14" y="20" width="60" height="39" rx="4" fill="paper"/><rect x="20" y="26" width="48" height="27" rx="2" fill="sky"/><path fill="mint" d="M13 59H79L74 65H19Z"/><path d="M32 34 26 39 32 44M44 34 50 39 44 44M40 31 36 47"/><path fill="paper" d="M57 35H81Q81 47 72 52Q81 57 81 69H57Q57 57 66 52Q57 47 57 35Z"/><path fill="gold" d="M61 42H77L69 49ZM61 66H77L69 59Z"/><path d="M55 34H83M55 70H83"/>',
  'L24-13':'<path fill="paper" d="M30 52V44H39V52M61 52V44H70V52"/><rect x="16" y="21" width="34" height="24" rx="3" fill="mint"/><rect x="52" y="21" width="31" height="24" rx="3" fill="gold"/><path fill="paper" d="M22 33l7-7M25 37l5-5M59 32l6-6M64 36l5-5M19 58V70H25V58M75 58V70H81V58"/><rect x="13" y="51" width="74" height="7" rx="2" fill="paper"/>',
  'L24-14':'<path fill="gold" d="M36 15A16 16 0 1 0 48 36Q29 35 36 15Z"/><path d="M19 55 36 45 47 50 72 21M62 21H72V31"/><path d="M14 70H86M27 55V67M42 50V65M57 44V59M71 35V55"/><rect x="24" y="58" width="6" height="7" rx="1" fill="mint"/><rect x="39" y="54" width="6" height="9" rx="1" fill="mint"/><rect x="54" y="46" width="6" height="12" rx="1" fill="pink"/><rect x="68" y="39" width="6" height="12" rx="1" fill="mint"/>',
  'L25-15':'<g transform="rotate(-6 45 44)"><rect x="16" y="19" width="54" height="48" rx="4" fill="sky"/><path d="M22 28H61V41H42V59H22ZM22 42H34M42 28V35M31 59V51"/></g><g transform="rotate(19 66 46)"><path d="M67 51V65Q67 73 54 73"/><path fill="gold" d="M51 34H80V39H77V45Q76 54 66 54Q56 54 55 45V39H51Z"/><path d="M58 34V24M72 34V24M55 39H77"/></g>',
  'L25-11':'<g transform="translate(0 -13) rotate(-5 50 44)"><path fill="mint" d="M16 52V33H51Q75 33 75 55V71H56V56Q56 52 51 52Z"/><rect x="16" y="29" width="8" height="27" rx="2" fill="paper"/><rect x="38" y="29" width="8" height="27" rx="2" fill="paper"/><rect x="52" y="63" width="27" height="8" rx="2" fill="paper"/><path d="M55 39Q67 39 68 51M29 39H34"/><path fill="sky" d="M65 74Q75 86 65 88Q55 86 65 74Z"/></g>',
  'L25-12':'<path fill="gold" d="M47 35 44 65H55L52 35Z"/><path fill="mint" d="M49 32 45 18 46 11Q54 17 52 33ZM52 34 67 33 79 42Q68 44 52 36ZM47 35 39 50 24 52Q33 40 47 35Z"/><circle cx="50" cy="34" r="5" fill="paper"/><path d="M13 62q6-5 12 0t12 0m25 0q6-5 12 0t12 0M24 70q6-5 12 0t12 0t12 0t12 0"/>',
  'L25-13':'<path fill="mint" d="M21 71V15H64V71Z"/><path fill="paper" d="M27 71V21H58V71Z"/><rect x="33" y="27" width="19" height="17" rx="1" fill="sky"/><circle cx="50" cy="52" r="2" fill="gold"/><g transform="rotate(25 70 47)"><rect x="65" y="33" width="9" height="38" rx="2" fill="gold"/><path fill="mint" d="M54 25Q67 21 83 30L81 36 75 34 73 38 58 35Z"/></g>',
  'L25-16':'<rect x="21" y="37" width="58" height="29" rx="2" fill="paper"/><rect x="28" y="45" width="22" height="13" rx="1" fill="sky"/><path d="M58 66V45H72V66M34 54l5-5M41 54l5-5M62 55v1"/><path fill="paper" d="M23 20H77L85 33Q85 46 71 37Q64 45 57 37Q50 45 43 37Q36 45 29 37Q15 45 15 33Z"/><path fill="pink" d="M23 20H34L29 37Q15 45 15 33ZM44 20H56L57 37Q50 45 43 37ZM66 20H77L85 33Q85 46 71 37Z"/>',
  'L25-17':'<g transform="rotate(6 49 44)"><rect x="21" y="19" width="44" height="50" rx="3" fill="paper"/><path d="M28 28H56M28 36H47M28 44H44M28 60q5-13 8-4t7-1"/></g><g transform="rotate(37 65 42)"><path fill="gold" d="M59 19H72V59L65 71 59 59Z"/><rect x="59" y="15" width="13" height="10" rx="2" fill="pink"/><path fill="paper" d="M59 58H72L65 71Z"/><path d="M65 30V54M64 68H66"/></g>',
  'L25-14':'<path fill="gold" d="M19 47H80V65H70V54H60V64H50V54H33V68H23V54H19Z"/><path fill="paper" d="M13 43H85V51H13Z"/><path fill="mint" d="M28 43V30Q20 30 20 26Q20 20 29 20H43Q49 20 49 25Q49 30 41 30V43Z"/><path d="M24 36Q43 31 57 39T83 30M14 60q6-5 12 0t12 0t12 0t12 0t12 0t12 0M20 70q6-5 12 0t12 0t12 0t12 0t12 0"/>',
  'L25-18':'<g transform="rotate(-9 39 40)"><rect x="18" y="22" width="41" height="43" rx="2" fill="paper"/><path d="M28 22V65M38 22V65M48 22V65M18 33H59M18 44H59M18 55H59"/></g><g transform="rotate(16 68 42)"><path fill="paper" d="M59 21H77V61Q77 71 68 71Q59 71 59 61Z"/><path fill="mint" d="M59 42Q65 46 77 42V61Q77 71 68 71Q59 71 59 61Z"/><rect x="56" y="17" width="24" height="6" rx="2" fill="paper"/><path d="M59 31H65M59 36H62M61 50H65"/></g>',
  'L26-11':'<path fill="mint" d="M14 55Q50 48 86 55L78 66Q50 73 22 66Z"/><path fill="paper" d="M52 35Q56 21 64 22Q69 13 74 20Q77 23 73 26Q78 35 66 32L62 39Z"/><path fill="gold" d="M20 55Q15 28 40 27Q69 21 79 54Q61 65 20 55Z"/><path fill="paper" d="M32 50Q29 36 42 36Q51 35 59 45L67 51Q77 49 74 56Q76 63 69 61L59 54Q37 61 32 50Z"/><path fill="gold" d="M32 50Q29 36 42 36Q51 35 59 45Q56 54 48 56Q35 57 32 50Z"/><path d="M38 43 42 41M26 49l-5 3"/>',
  'L26-12':'<g transform="rotate(-6 44 43)"><rect x="24" y="14" width="39" height="60" rx="6" fill="mint"/><rect x="29" y="22" width="29" height="43" rx="2" fill="paper"/><path d="M40 18H46M42 70H45"/></g><path fill="gold" d="M37 29H76Q82 29 82 35V46Q82 52 76 52H52L41 59V52H37Q33 52 33 47V34Q33 29 37 29Z"/><path d="M49 41 55 46 66 35"/>',
  'L26-13':'<path fill="pink" d="M17 28 47 17 80 27 51 63Z"/><path fill="mint" d="M17 28Q48 49 80 27L51 67Z"/><path d="M25 34Q49 53 73 34M34 46 51 58 66 45M21 34l-5 4M27 41l-5 4M33 48l-5 5M39 55l-5 6M45 62l-5 6M51 67v7M57 61l5 6M63 54l6 6M69 47l5 5M75 40l5 5M80 32l5 5"/>',
  'L26-17':'<path d="M39 60V70L33 72M49 60V70L56 72"/><path fill="pink" d="M55 24Q49 14 57 17Q60 9 64 16Q74 9 72 24Z"/><path fill="pink" d="M68 36Q74 47 62 47Z"/><path fill="paper" d="M18 30Q31 34 39 43Q51 44 51 32Q51 20 63 20Q76 20 72 38Q74 62 46 64Q23 64 20 50L14 41 23 43Z"/><path fill="gold" d="M72 27 84 33 72 36Z"/><path fill="gold" d="M29 46Q68 38 50 54Q39 62 29 46Z"/><circle cx="65" cy="28" r="1.3" fill="ink"/>',
  'L26-14':'<rect x="12" y="51" width="76" height="16" rx="8" fill="mint"/><circle cx="21" cy="59" r="3" fill="paper"/><circle cx="35" cy="59" r="3" fill="paper"/><circle cx="50" cy="59" r="3" fill="paper"/><circle cx="65" cy="59" r="3" fill="paper"/><circle cx="79" cy="59" r="3" fill="paper"/><path fill="paper" d="M19 51V30l5-7v-5h6v5l5 7v21Z"/><path fill="gold" d="M19 32h16v12h-16Z"/><path d="M22 18h10"/><path fill="paper" d="M42 51V30l5-7v-5h6v5l5 7v21Z"/><path fill="pink" d="M42 32h16v12h-16Z"/><path d="M45 18h10"/><path fill="paper" d="M65 51V30l5-7v-5h6v5l5 7v21Z"/><path fill="gold" d="M65 32h16v12h-16Z"/><path d="M68 18h10"/>',
  'L26-20':'<path d="M14 32H35M19 39H32M12 46H29"/><rect x="24" y="33" width="56" height="34" rx="4" fill="paper"/><path d="M25 36 51 56 79 35M26 64 44 50M77 64 60 51"/><circle cx="68" cy="30" r="16" fill="gold"/><path d="M68 19V30L77 32"/>',
  'L26-15':'<g transform="rotate(-7 50 44)"><rect x="16" y="27" width="68" height="38" rx="3" fill="mint"/><path fill="paper" d="M23 40Q29 40 29 33H70Q70 39 77 40V52Q70 53 70 59H29Q29 52 23 52Z"/><path d="M31 46h3M66 46h3"/><circle cx="50" cy="45" r="15" fill="gold"/><circle cx="50" cy="39" r="3" fill="paper"/><path d="M50 42V55M45 45H55M41 50Q50 59 59 50"/></g>',
  'L26-16':'<path fill="ink" d="M20 56H80V62H20Z"/><rect x="16" y="35" width="68" height="22" rx="2" fill="gold"/><rect x="20" y="14" width="48" height="21" rx="2" fill="mint"/><path d="M27 19V30M36 19V30M45 19V30M54 19V30M62 19V30M24 40V52M34 40V52M44 40V52M54 40V52M64 40V52M74 40V52"/><circle cx="32" cy="66" r="7" fill="ink"/><circle cx="32" cy="66" r="4.06" fill="paper"/><circle cx="68" cy="66" r="7" fill="ink"/><circle cx="68" cy="66" r="4.06" fill="paper"/>',
  'L26-18':'<path fill="paper" d="M27 35Q11 12 41 23L52 13 65 26 78 23 72 39Z"/><path fill="gold" d="M15 29 26 14 43 29 34 40ZM48 35 61 20 80 33 75 42Z"/><path fill="mint" d="M20 35H75L69 68H26Z"/><path d="M34 44 36 59M47 44V59M60 44 58 59M76 35 86 13 80 11 69 35"/><rect x="16" y="32" width="63" height="7" rx="2" fill="paper"/><circle cx="31" cy="68" r="5" fill="ink"/><circle cx="64" cy="68" r="5" fill="ink"/>',
  'L26-19':'<path fill="pink" d="M20 52 22 18H34L36 52Z"/><path fill="paper" d="M15 67V45L35 34V45L55 34V45L79 31V67Z"/><path fill="gold" d="M63 14H83L72 29H84L62 54 67 36H54Z"/><path fill="mint" d="M25 52h8v7h-8ZM41 52h8v7h-8Z"/><path d="M22 23H34"/>',
  'L27-14':'<path fill="mint" d="M44 33Q44 19 27 24Q28 35 44 33ZM45 31Q41 14 66 14Q63 32 45 31Z"/><path fill="gold" d="M35 32H56L59 38Q78 45 76 65Q66 75 50 69Q30 76 23 67Q19 49 39 38Z"/><path d="M34 37H59M39 39 34 49M54 38l6 7"/><path fill="mint" d="M41 61Q37 48 60 47Q59 64 41 61Z"/><path d="M37 65 51 54"/>',
  'L27-15':'<path fill="pink" d="M19 68 22 27H34L38 68Z"/><path fill="paper" d="M15 70V49L30 39V50L47 39V70Z"/><path fill="gold" d="M22 55h7v7h-7ZM34 55h7v7h-7Z"/><path fill="paper" d="M59 38 55 70H67L64 38Z"/><path fill="mint" d="M60 35Q46 17 58 13L63 34ZM64 35Q79 28 87 42L64 39ZM60 39Q53 54 43 51L57 36Z"/><circle cx="62" cy="36" r="4" fill="paper"/><path fill="sky" d="M24 20Q18 14 26 13Q33 10 36 15Q43 13 44 20Z"/>',
  'L27-11':'<circle cx="69" cy="27" r="11" fill="gold"/><path d="M69 11V14M82 16l-3 3M86 28h-4M56 15l3 3M46 58V67H54V58M34 69H66"/><path fill="paper" d="M16 58 27 28H75L85 58Z"/><path fill="mint" d="M22 54 30 32H72L79 54Z"/><path d="M40 32 37 54M50 32V54M62 32 65 54M27 43H75"/>',
  'L27-12':'<path fill="mint" d="M17 23H58V55H17Z"/><path fill="gold" d="M58 35H73L85 48V62H58Z"/><path fill="sky" d="M64 39H71L79 48H64Z"/><path fill="paper" d="M15 55H58V62H15Z"/><path d="M23 30V48M32 30V48M41 30V48M50 30V48M80 54H84M14 16H31"/><circle cx="30" cy="62" r="9" fill="ink"/><circle cx="30" cy="62" r="5.22" fill="paper"/><circle cx="69" cy="62" r="9" fill="ink"/><circle cx="69" cy="62" r="5.22" fill="paper"/>',
  'L27-13':'<path fill="gold" d="M16 38 24 54H67L73 38Z"/><path fill="paper" d="M23 38V22H44V38ZM29 16H41V22H29Z"/><path fill="sky" d="M30 28H37V33H30Z"/><path fill="mint" d="M50 38 61 13 84 36 81 40 62 23 56 38Z"/><path d="M80 40V58"/><path fill="gold" d="M73 60Q73 67 83 68L87 56Z"/><path d="M12 55q6-5 12 0t12 0t12 0t12 0t12 0M16 66q6-5 12 0t12 0t12 0t12 0"/>',
  'L27-16':'<g transform="rotate(-5 30 46)"><path fill="paper" d="M20 66 17 35Q17 31 21 29L25 26V18H37V26L41 29Q45 31 45 35L42 66Q42 71 31 71Q20 71 20 66Z"/><rect x="23" y="14" width="16" height="7" rx="2" fill="mint"/><path fill="mint" d="M18 40H44L43 57H19Z"/><circle cx="31" cy="48" r="5" fill="paper"/></g><g transform="rotate(5 66 48)"><path fill="paper" d="M54 33H82L79 69H57Z"/><path fill="pink" d="M57 40H79L76 66H60Z"/><path d="M66 47 72 20H84M52 33H84"/><circle cx="72" cy="43" r="5" fill="gold"/></g>'
});


Object.assign(caseInk,{
"N-FR-01":"<path d=\"M56 30c35-7 27 25 5 28m-3-21c19-5 17 9 4 14\"/><path fill=\"paper\" d=\"M17 17h42l-4 14q0 5 8 18c6 11 2 23-9 23H30c-13 0-17-11-11-23l8-15-2-9z\"/><path fill=\"sky\" d=\"M23 49q7-5 17-1t18-1c8 13 5 21-5 21H31c-10 0-14-9-8-19Z\"/><path d=\"M26 26h28M30 52l-2 6M68 50h22l-3 23H71z\" fill=\"paper\"/><path fill=\"sky\" d=\"M69 59q5-3 10 0t10 0l-2 14H71z\"/><path d=\"M36 13l-3-6m13 6 3-6\"/>",
"N-FR-02":"<path fill=\"paper\" d=\"M51 27h28l-4 41H55z\"/><path fill=\"mint\" d=\"M52 38h26l-2 17H54z\"/><path fill=\"mint\" d=\"M49 23h32v6H49zm4-6h24l2 6H51z\"/><path d=\"M60 13q-4-3 0-7m9 7q4-4 1-7\"/><g transform=\"rotate(-14 36 55)\"><path fill=\"gold\" d=\"M10 67Q5 40 34 36q28-2 31 31l-16-7q-14-14-24 0Z\"/><path fill=\"gold\" d=\"M17 44l8 19 11-10-6-17q-8 0-13 8Zm36-3-7 20-11-8 4-17q7-1 14 5Z\"/><path fill=\"gold\" d=\"M26 37q7-6 18-1l-4 19H30Z\"/><path d=\"M14 56l5 5m35-9 6 8M31 42l1 5\"/></g>",
"N-FR-03":"<path fill=\"mint\" d=\"M17 37 10 16q0-4 5-4h68q5 0 4 5l-7 20z\"/><path d=\"M22 30l-3-11h59l-3 11\"/><path fill=\"paper\" d=\"M17 37h63l10 24H8z\"/><path fill=\"gold\" d=\"M23 55q2-23 30-27l22 25z\"/><path fill=\"gold\" d=\"M28 49Q38 25 60 34l12 19z\"/><path d=\"M35 43q3-7 5 0t6 0 6 0 7 1 6-1M45 35l2-1m5 15 1 1\"/><path fill=\"mint\" d=\"M8 61h82l-5 13H13z\"/><path fill=\"paper\" d=\"M40 61h18v6H40z\"/>",
"N-FR-04":"<path fill=\"gold\" d=\"M77 9a19 19 0 1 0 12 29Q65 40 77 9Z\"/><path d=\"M44 9v10m-5-5h10m37 3v7m-4-3h8M22 62 12 78m44-16 10 16m-47-8h40m-43 6h47\"/><rect x=\"15\" y=\"21\" width=\"48\" height=\"44\" rx=\"11\" fill=\"sky\"/><rect x=\"22\" y=\"29\" width=\"34\" height=\"17\" rx=\"3\" fill=\"paper\"/><path d=\"M39 29v17M27 40l5-5m13 5 5-5M35 56h8\"/><circle cx=\"26\" cy=\"56\" r=\"4\" fill=\"gold\"/><circle cx=\"52\" cy=\"56\" r=\"4\" fill=\"gold\"/>",
"N-FR-05":"<path d=\"M68 42v31m-9 0h19M68 10v6\"/><path fill=\"pink\" d=\"M39 36q4-19 29-20 22 2 25 20v3q-6 8-13 0-6 8-12 0-7 8-14 0-7 8-15 0Z\"/><path fill=\"paper\" d=\"M54 39q0-15 14-23-4 10 0 23-7 8-14 0Z\"/><path d=\"M68 16q11 7 12 23M39 36h54\"/><path fill=\"gold\" d=\"M21 29h31l10 47h-6l-6-22H24l-5 22h-7z\"/><path fill=\"mint\" d=\"M21 29h31l-7 40H14Z\"/><path fill=\"paper\" d=\"M25 44h15l-4 17H26z\"/><path d=\"M32 54l5-16h6\"/><circle cx=\"25\" cy=\"43\" r=\"5\" fill=\"gold\"/>",
"N-FR-06":"<path d=\"M12 27Q27 7 48 12m-6-5 7 5-8 6m10 50q21 9 35-13m-1 9 2-10-10 1\"/><rect x=\"63\" y=\"14\" width=\"26\" height=\"35\" rx=\"5\" fill=\"sky\"/><path fill=\"paper\" d=\"M68 19h16v22H68z\"/><path d=\"M75 45h2m-4-20v9h8l-4-4v-5z\"/><path fill=\"pink\" d=\"M16 25h26v16l11 10q11 0 11 12v4H15l3-16Z\"/><path fill=\"gold\" d=\"M14 62h51v7H14zm0-40h30v8H14z\"/><path d=\"M35 36h9m-9 6h10m-5 6 9-3m-4 9 9-4M22 69v4m9-4v4m9-4v4m9-4v4m9-4v4\"/>",
"N-AU-01":"<g transform=\"rotate(-12 35 43)\"><rect x=\"9\" y=\"25\" width=\"54\" height=\"36\" rx=\"5\" fill=\"mint\"/><path fill=\"paper\" d=\"M10 39h52v8H10zm16-14h8v36h-8z\"/><path fill=\"pink\" d=\"M30 42c-21-17-16 12 0 2 19 11 19-19 0-2Z\"/><path d=\"M30 44l-6 9m6-9 7 9\"/></g><path fill=\"gold\" d=\"M49 44h35L65 79z\"/><path d=\"M55 53l15 13m-5-15 10 8m-1-7L61 65m2-13-5 7\"/><circle cx=\"67\" cy=\"25\" r=\"14\" fill=\"paper\"/><path fill=\"pink\" d=\"M47 43q1-15 19-15t20 15q-1 9-10 4-7 7-13 0-11 8-16-4Z\"/><path d=\"M59 39l3-2m8 4 3 2m1-9 3 1M61 22l3-2\"/>",
"N-HK-01":"<g transform=\"rotate(-6 50 44)\"><path fill=\"mint\" d=\"M27 16h46l-3 11 8 41-4 5H26l-4-5 8-41Z\"/><path d=\"M30 24h40m-39 4h38M28 67h44\"/><path fill=\"paper\" d=\"M45 59q-16-8-11-16 0-5 6-5 2-7 10-4 8-3 10 4 8 0 7 8 1 6-12 13Z\"/><path d=\"M50 54V39m-4 15-6-11m14 11 6-11\"/></g>",
"N-HK-02":"<g transform=\"rotate(-10 50 44)\"><path fill=\"pink\" d=\"M17 22h66v13a9 9 0 0 0 0 18v13H17V53a9 9 0 0 0 0-18Z\"/><path d=\"M64 23v6m0 6v6m0 6v6m0 6v6M72 32v24\"/><path fill=\"paper\" d=\"M36 48V34l17-4v20q0 6-7 6-8-1-4-7 2-3 7-2v-9l-9 2v12q-2 7-9 5-6-3-1-8Z\"/></g>",
"N-HK-03":"<rect fill=\"gold\" x=\"18\" y=\"20\" width=\"42\" height=\"49\" rx=\"9\"/><rect fill=\"paper\" x=\"20\" y=\"15\" width=\"38\" height=\"10\" rx=\"3\"/><path d=\"M27 18v4m8-4v4m8-4v4m8-4v4\"/><circle fill=\"paper\" cx=\"39\" cy=\"46\" r=\"13\"/><path d=\"M35 43q8-7 12 2t-11 7q-8-8-1-9Zm3-1q-1-7 5-6\"/><path fill=\"mint\" d=\"M53 70l-4-20 13-14 20 20-14 14Z\"/><circle fill=\"paper\" cx=\"60\" cy=\"49\" r=\"3\"/><path d=\"M62 60l9-9\"/>",
"N-HK-04":"<path fill=\"paper\" d=\"M25 45V30h11V19h28l8 11h5v15Z\"/><path d=\"M28 30h44M44 19v11m11-11v11M34 37h3m8 0h3m8 0h3m8 0h3\"/><path fill=\"sky\" d=\"M13 45h74L71 62H25Z\"/><path d=\"M27 52h39M17 68q8 7 16 0t16 0 16 0 16 0\"/><path fill=\"pink\" d=\"M14 45v-6h10v6Z\"/>",
"N-HK-05":"<path fill=\"paper\" d=\"M17 17h66v50H17Z\"/><path fill=\"pink\" d=\"M17 17h30q-2 20-19 26 8 8 7 24H17Zm66 0H53q2 20 19 26-8 8-7 24h18Z\"/><path d=\"M17 43h11m44 0h11M32 23q-3 9-9 13m45-13q3 9 9 13\"/><path fill=\"gold\" d=\"M14 60q36 9 72 0v10q-36 9-72 0Z\"/><path d=\"M27 63v8m15-6v9m16-9v9m15-11v8\"/>",
"N-HK-06":"<path fill=\"sky\" d=\"M26 49a13 13 0 0 1-1-26 17 17 0 0 1 32 2 12 12 0 0 1 5 24Z\"/><path d=\"M24 56l-6 11m19-11-6 11m17-11-6 11M23 33q2-5 8-4\"/><circle fill=\"gold\" cx=\"66\" cy=\"55\" r=\"17\"/><path d=\"M60 62a9 9 0 1 0-2-12m0-7v8h8\"/>",
"N-HK-07":"<path fill=\"mint\" d=\"M22 31h47q11 17 0 29-8 10-25 10T19 58q-3-10 3-27Z\"/><path fill=\"paper\" d=\"M23 31q19-20 44 0Z\"/><circle cx=\"44\" cy=\"18\" r=\"5\" fill=\"gold\"/><path fill=\"mint\" d=\"M70 38q8-4 14-13l5 3q-5 22-15 26Z\"/><path d=\"M21 36Q6 27 11 47q2 8 8 9\"/><path fill=\"paper\" d=\"M37 57q-2-16 18-16 1 17-18 16Z\"/><path d=\"M34 60l13-12\"/>",
"N-HK-08":"<rect fill=\"sky\" x=\"20\" y=\"14\" width=\"60\" height=\"59\" rx=\"4\"/><path fill=\"paper\" d=\"M28 31h44v42H28Z\"/><path d=\"M50 31v42M37 25l5-5 5 5m6-5 5 5 5-5M39 45v10m22-10v10\"/><rect fill=\"gold\" x=\"74\" y=\"41\" width=\"11\" height=\"17\" rx=\"2\"/><path d=\"M79 46v1m0 5v1\"/>",
"N-HK-09":"<path fill=\"gold\" d=\"M27 72V27l7-13 6 13v45ZM15 27h69v8H15Z\"/><path d=\"M34 14l40 13M27 35l13 12-13 12 13 12M20 72h27M66 35v13\"/><path fill=\"paper\" d=\"M15 35h12v11H15Z\"/><path fill=\"mint\" d=\"M50 55h32v16H50Z\"/><path d=\"M50 55l16-7 16 7m-23 5v6m7-6v6m7-6v6\"/>",
"N-IN-01":"<rect x=\"28\" y=\"23\" width=\"44\" height=\"49\" rx=\"7\" fill=\"mint\"/><path d=\"M29 32Q49 36 71 32M29 65Q49 69 71 65\"/><rect x=\"25\" y=\"17\" width=\"50\" height=\"10\" rx=\"4\" fill=\"gold\"/><path fill=\"paper\" d=\"M41 57Q36 40 61 40Q62 60 41 57Z\"/><path d=\"M38 60 53 47M39 21H60\"/>",
"N-IN-02":"<g transform=\"rotate(35 73 36)\"><rect x=\"70\" y=\"29\" width=\"6\" height=\"23\" rx=\"2\" fill=\"paper\"/><path fill=\"gold\" d=\"M70 33Q59 21 73 16Q86 20 76 33Z\"/></g><path fill=\"mint\" d=\"M15 46Q50 39 85 46Q80 62 64 65V70H36V65Q22 62 15 46Z\"/><path d=\"M15 46Q50 53 85 46M34 36Q25 29 35 23M47 35C37 27 59 25 49 14M60 37Q53 30 62 23\"/>",
"N-IN-03":"<circle cx=\"26\" cy=\"62\" r=\"8\" fill=\"ink\"/><circle cx=\"26\" cy=\"62\" r=\"4.64\" fill=\"paper\"/><circle cx=\"74\" cy=\"62\" r=\"8\" fill=\"ink\"/><circle cx=\"74\" cy=\"62\" r=\"4.64\" fill=\"paper\"/><path fill=\"mint\" d=\"M18 56V31Q18 20 29 20H58L66 25 74 48H80Q83 50 83 56H66L60 62H36Q33 50 18 56Z\"/><path fill=\"gold\" d=\"M16 32V29Q16 18 29 18H57Q66 18 67 26V32Z\"/><path fill=\"paper\" d=\"M23 35H47V53H23ZM53 35H65L70 47H53Z\"/><path d=\"M35 35V53M55 52h4M13 46h4M15 41h2\"/>",
"N-IN-04":"<g transform=\"rotate(-8 50 43)\"><rect x=\"26\" y=\"15\" width=\"48\" height=\"56\" rx=\"2\" fill=\"paper\"/><rect x=\"31\" y=\"22\" width=\"38\" height=\"31\" rx=\"2\" fill=\"pink\"/><circle cx=\"50\" cy=\"34\" r=\"7\" fill=\"paper\"/><path fill=\"mint\" d=\"M37 53Q48 32 63 53Z\"/><path d=\"M32 60H64M32 65H54\"/><rect x=\"40\" y=\"11\" width=\"20\" height=\"7\" rx=\"1\" fill=\"gold\"/></g>",
"N-IN-05":"<rect x=\"15\" y=\"23\" width=\"69\" height=\"42\" rx=\"6\" fill=\"gold\"/><rect x=\"20\" y=\"29\" width=\"59\" height=\"18\" rx=\"2\" fill=\"sky\"/><path d=\"M35 29V47M50 29V47M66 29V61H78V47M59 54h-4M20 53h6\"/><circle cx=\"29\" cy=\"63\" r=\"8\" fill=\"ink\"/><circle cx=\"29\" cy=\"63\" r=\"4.64\" fill=\"paper\"/><circle cx=\"55\" cy=\"63\" r=\"8\" fill=\"ink\"/><circle cx=\"55\" cy=\"63\" r=\"4.64\" fill=\"paper\"/><circle cx=\"74\" cy=\"25\" r=\"12\" fill=\"paper\"/><path d=\"M74 17V25L69 30\"/>",
"N-IN-06":"<path fill=\"mint\" d=\"M17 37 37 15 56 36 69 21 84 38Z\"/><path fill=\"paper\" d=\"M65 45Q83 39 79 52Q76 60 62 59Z\"/><path fill=\"gold\" d=\"M22 40H69Q69 66 45 68Q23 65 22 40Z\"/><path fill=\"mint\" d=\"M26 48Q40 54 66 48M18 69H75M53 16Q65 9 60 21Q50 27 53 16Z\"/>",
"N-IN-07":"<g transform=\"rotate(-10 50 44)\"><rect x=\"18\" y=\"20\" width=\"56\" height=\"37\" rx=\"4\" fill=\"mint\"/><path fill=\"paper\" d=\"M25 32Q31 32 31 26H61Q61 32 67 32V45Q61 45 61 51H31Q31 45 25 45Z\"/><circle cx=\"46\" cy=\"38\" r=\"8\" fill=\"gold\"/></g><g transform=\"rotate(8 55 54)\"><path fill=\"pink\" d=\"M27 44H81V51Q73 55 81 59V67H27V59Q35 55 27 51Z\"/><path d=\"M64 44V49M64 53V57M64 62V67M38 52H54M38 58H49\"/></g>",
"N-IN-08":"<rect x=\"20\" y=\"18\" width=\"51\" height=\"52\" rx=\"3\" fill=\"paper\"/><rect x=\"31\" y=\"48\" width=\"6\" height=\"13\" rx=\"1\" fill=\"mint\"/><rect x=\"42\" y=\"39\" width=\"6\" height=\"22\" rx=\"1\" fill=\"gold\"/><rect x=\"53\" y=\"31\" width=\"6\" height=\"30\" rx=\"1\" fill=\"pink\"/><path d=\"M27 61H64M27 27H40\"/><circle cx=\"69\" cy=\"29\" r=\"15\" fill=\"mint\"/><path d=\"M61 30 67 36 77 23\"/>",
"N-PH-01":"<path fill=\"paper\" d=\"M18 35l7-15h48l9 15v29l-8 7H24l-6-7z\"/><path fill=\"gold\" d=\"M22 43a15 15 0 0 1 29-6 14 14 0 0 1 28 6v8H22z\"/><path d=\"M30 34l5-3m27 0 5 3\"/><path fill=\"pink\" d=\"M18 44h64l-7 25H25z\"/><path fill=\"paper\" d=\"M41 44h18l-1 25H42z\"/><path d=\"M18 53h23m18 0h20\"/>",
"N-PH-02":"<path fill=\"gold\" d=\"M25 37q-14-7-4-16 5-4 11 0 5-15 19-5 12-9 17 5 15-4 12 12l-6 9z\"/><path d=\"M32 30q4-9 11-3m9-3q9-3 10 4\"/><path fill=\"paper\" d=\"M20 34h59l-9 39H29z\"/><path fill=\"pink\" d=\"M29 34h10l4 39H35zm21 0h10l-3 39h-8z\"/><g transform=\"rotate(-12 71 57)\"><rect x=\"55\" y=\"46\" width=\"31\" height=\"21\" rx=\"3\" fill=\"gold\"/><path d=\"M56 53h29m-23 7h8\"/></g>",
"N-PH-03":"<g transform=\"rotate(7 50 44)\"><path fill=\"mint\" d=\"M51 35l8-22h8l-8 23z\"/><path fill=\"paper\" d=\"M25 30h50L66 73H34z\"/><path fill=\"gold\" d=\"M27 40q11-5 23 0t23 0l-7 33H34z\"/><rect fill=\"mint\" x=\"21\" y=\"26\" width=\"58\" height=\"8\" rx=\"4\"/><g fill=\"ink\"><circle cx=\"42\" cy=\"64\" r=\"3\"/><circle cx=\"52\" cy=\"65\" r=\"3\"/><circle cx=\"61\" cy=\"61\" r=\"3\"/><circle cx=\"48\" cy=\"55\" r=\"3\"/></g><path d=\"M35 45l2 7\"/></g>",
"N-PH-04":"<path fill=\"paper\" d=\"M17 22q-2-8 6-9h9q5 0 6 7l6 26h24q12 0 12 10v4H27z\"/><path fill=\"sky\" d=\"M17 22q-2-8 6-9h9q5 0 6 7l2 9H19zM23 47h46q11 0 11 10v3H27z\"/><path d=\"M36 60v12h-6m37-12v12h6M35 48v-9h24m-4 0v8\"/><path d=\"M59 31V18l16-4v13\"/><ellipse cx=\"55\" cy=\"31\" rx=\"4\" ry=\"3\" fill=\"gold\"/><ellipse cx=\"71\" cy=\"27\" rx=\"4\" ry=\"3\" fill=\"gold\"/>",
"N-PH-05":"<rect fill=\"mint\" x=\"18\" y=\"23\" width=\"58\" height=\"43\" rx=\"7\"/><path fill=\"paper\" d=\"M28 23l4-8h18l5 8z\"/><circle fill=\"paper\" cx=\"41\" cy=\"44\" r=\"15\"/><circle fill=\"sky\" cx=\"41\" cy=\"44\" r=\"9\"/><path d=\"M37 43l3-3m21-10h7\"/><g transform=\"rotate(9 70 56)\"><path fill=\"paper\" d=\"M59 36h23v37H59z\"/><path fill=\"sky\" d=\"M63 40h15v12H63zm0 15h15v12H63z\"/><path d=\"M64 50l5-6 7 7m-12 13 7-5 6 6\"/></g>",
"N-PH-06":"<rect x=\"44\" y=\"13\" width=\"36\" height=\"61\" rx=\"6\" fill=\"sky\"/><path fill=\"paper\" d=\"M49 23h26v40H49z\"/><path d=\"M58 18h8m-6 51h4M55 29h6v6h-6zm10 0h5v6h-5zm0 11h5v6h-5z\"/><g transform=\"rotate(-11 38 52)\"><rect x=\"15\" y=\"38\" width=\"45\" height=\"29\" rx=\"4\" fill=\"gold\"/><path d=\"M22 46v13m6-13v13m4-13v13m8-13v13m7-13v13m5-13v13\"/></g>",
"N-PH-07":"<path fill=\"gold\" d=\"M48 24C33 15 20 26 18 45 17 64 6 67 27 70c24 4 45-28 21-46z\"/><path fill=\"mint\" d=\"M46 24Q58 6 79 18 64 31 46 24z\"/><path d=\"M45 25l-5-11M26 47q1-11 8-15\"/><circle fill=\"paper\" cx=\"66\" cy=\"53\" r=\"19\"/><path d=\"M66 39v3m14 11h-3m-11 14v-3m-14-11h3m11-8v8l-6-10\"/>",
"N-PH-08":"<path fill=\"paper\" d=\"M25 52V25h43l7 26z\"/><path fill=\"pink\" d=\"M31 25V14h11v11zm18 0V14h11v11z\"/><path fill=\"sky\" d=\"M13 49h73L74 68H25z\"/><path d=\"M32 32h7v8h-7zm14 0h7v8h-7zm14 0h7v8h-7zM25 57h36M18 70q8 7 16 0 8 7 16 0 8 7 16 0 8 7 16 0\"/><circle cx=\"70\" cy=\"51\" r=\"11\" fill=\"paper\"/><circle cx=\"70\" cy=\"51\" r=\"5\"/>",
"N-SG-01":"<path d=\"M32 29q5-4 1-8t0-7m13 15q5-4 1-8t0-7m13 15q5-4 1-8t0-7\"/><ellipse cx=\"49\" cy=\"65\" rx=\"35\" ry=\"7\" fill=\"mint\"/><path fill=\"paper\" d=\"M61 40q25-8 22 6-1 10-21 11v-6q18-1 14-6l-15 1Z\"/><path fill=\"gold\" d=\"M21 35h47q0 30-23 30T21 35Z\"/><ellipse cx=\"44.5\" cy=\"35\" rx=\"23.5\" ry=\"5\" fill=\"paper\"/><path d=\"M29 45q2 8 8 11\"/>",
"N-SG-02":"<g transform=\"rotate(-9 50 44)\"><path fill=\"paper\" d=\"M24 15h52v58H24Z\"/><path fill=\"mint\" d=\"M30 21h40v39H30Z\"/><path d=\"M50 40v19q2-11 13-11-3 9-13 9\"/><path fill=\"pink\" d=\"M45 34q-5-13 5-11 8 0 5 11 12-9 11 1t-11 6q7 11-4 10-10 0-6-10-13 4-11-6 2-8 11-1Z\"/><circle cx=\"50\" cy=\"37\" r=\"4\" fill=\"paper\"/></g>",
"N-SG-03":"<path fill=\"pink\" d=\"M16 43q3 24 25 27h18q22-3 25-27Z\"/><ellipse cx=\"50\" cy=\"43\" rx=\"34\" ry=\"10\" fill=\"gold\"/><path fill=\"paper\" d=\"M31 43a10 9 0 1 1 20 0q-9 4-20 0Z\"/><path d=\"M61 44 77 14m-9 31 17-27M54 42q1-8 7-3M26 57q22 9 48 0M41 70v4h18v-4\"/><circle cx=\"41\" cy=\"40\" r=\"4\" fill=\"gold\"/>",
"N-SG-04":"<path d=\"M34 35a17 17 0 1 1 33 0\" fill=\"gold\"/><path fill=\"paper\" d=\"M23 53V38h46l7 15Z\"/><path fill=\"mint\" d=\"M16 38q2-8 10-8h39l11 8Zm-2 14h72L73 68H26Z\"/><path d=\"M31 38v13m12-13v13m12-13v13m11-13v13M20 59h60m-54 9h47\"/>",
"N-SG-05":"<path fill=\"paper\" d=\"M20 16h42v55l-7-5-7 5-7-5-7 5-7-5-7 5Z\"/><path d=\"M28 25h26m-26 8h12m7 0h7m-26 8h9m10 0h7m-26 9h14\"/><circle cx=\"65\" cy=\"54\" r=\"19\" fill=\"gold\"/><path d=\"M55 52a10 10 0 1 1 4 11m-5-18 1 8 8-2\"/>",
"N-SG-06":"<path fill=\"mint\" d=\"M17 17h66v50H17Z\"/><path fill=\"paper\" d=\"M26 24h48v36H26Z\"/><path d=\"M21 27v6m0 7v6m0 7v6m58-32v6m0 7v6m0 7v6\"/><rect x=\"44\" y=\"29\" width=\"12\" height=\"19\" rx=\"6\" fill=\"pink\"/><path d=\"M38 40a12 12 0 0 0 24 0M50 52v7m-7 0h14\"/>",
"N-SG-07":"<path fill=\"gold\" d=\"M15 36Q22 14 50 14t35 22Z\"/><path fill=\"paper\" d=\"M20 36h60v35H20Z\"/><path d=\"M50 14Q37 16 31 36m19-22q13 2 19 22M50 14v22M29 36v35m10-35v35m22-35v35m10-35v35\"/><path fill=\"mint\" d=\"M42 71V53a8 8 0 0 1 16 0v18Z\"/><path d=\"M47 59h3\"/>",
"N-ZA-01":"<path d=\"M37 49 26 73m36-24 12 24M32 62h36M28 38h-9m53 0h9\"/><circle cx=\"72\" cy=\"72\" r=\"5\" fill=\"sky\"/><path fill=\"pink\" d=\"M24 37h52q-3 21-26 21T24 37Z\"/><path fill=\"paper\" d=\"M24 37q26-12 52 0-26 11-52 0Z\"/><path d=\"m35 34 9 7m3-9 10 9m2-8 7 6M36 26c-7-6 6-8 1-14m14 13c-7-6 6-8 1-16m13 17c-7-6 6-8 1-14\"/>",
"N-ZA-02":"<g transform=\"rotate(-12 38 44)\"><rect x=\"10\" y=\"19\" width=\"58\" height=\"38\" rx=\"5\" fill=\"mint\"/><path d=\"M11 30h55M26 20v36\"/><path d=\"M26 29C9 23 23 13 26 29c4-16 19-6 0 0Z\" fill=\"gold\"/></g><path d=\"M50 49q-9-7 2-11-3-7 7-9 7-1 7-9 16 6 12 17 12 4 6 12Z\" fill=\"paper\"/><path d=\"m47 49 6 24h25l6-24Z\" fill=\"pink\"/><path d=\"M46 49h39M53 38q15 1 23-6m-19 8 2 3m9-4 3 1m5 3 1-2M59 56l2 9m10-9-1 9\"/>",
"N-ZA-03":"<g transform=\"rotate(12 50 44)\"><rect x=\"29\" y=\"21\" width=\"44\" height=\"55\" rx=\"7\" fill=\"sky\"/><path d=\"M34 25h34\"/><path fill=\"paper\" d=\"M38 25V9l6 4 6-4 6 4 7-4v16Z\"/><rect x=\"36\" y=\"32\" width=\"30\" height=\"13\" rx=\"2\" fill=\"paper\"/><path d=\"M40 53h3m6 0h3m6 0h3m-21 7h3m6 0h3m6 0h3m-21 7h3m6 0h3\"/><rect x=\"57\" y=\"64\" width=\"8\" height=\"5\" rx=\"2\" fill=\"mint\"/></g><path d=\"M77 23q8 5 6 13m-3-20q13 8 10 21\"/>",
"N-ZA-04":"<g transform=\"rotate(38 49 44)\"><rect x=\"45\" y=\"5\" width=\"8\" height=\"29\" rx=\"3\" fill=\"mint\"/><path d=\"M46 13h6m-6 5h6m-6 5h6\"/><path d=\"m45 29-8 7v39q12 5 24 0V36l-8-7Z\" fill=\"gold\"/><path d=\"M38 39h22M45 47q-8 16 1 10t-2 7l11-6m-3 10 5-2\"/></g><circle cx=\"69\" cy=\"62\" r=\"12\" fill=\"pink\"/><path d=\"M59 56q12-1 14 17M64 52q11 2 14 17\"/>",
"N-ZA-05":"<g transform=\"rotate(-9 42 44)\"><rect x=\"21\" y=\"10\" width=\"39\" height=\"66\" rx=\"7\" fill=\"mint\"/><path d=\"M34 17h13M36 69h9\"/><path fill=\"paper\" d=\"M22 55q8 1 14-9t22-2q-13 2-5 12l6 2v4H22Z\"/></g><path d=\"M46 21q0-5 5-5h31q5 0 5 5v17q0 5-5 5H67l-11 9v-9h-5q-5 0-5-5Z\" fill=\"gold\"/><path d=\"M54 25h24M54 33h14\"/>",
"N-NZ-01":"<circle cx=\"27\" cy=\"61\" r=\"12\" fill=\"sky\"/><circle cx=\"72\" cy=\"55\" r=\"20\" fill=\"paper\"/><circle cx=\"72\" cy=\"55\" r=\"13\" fill=\"mint\"/><path d=\"m27 61 12-22 20-7 13 23-7 5h-6M60 34l-5-14H45M39 40l-5-8m-13 29h12\"/><rect x=\"23\" y=\"27\" width=\"23\" height=\"7\" rx=\"3\" fill=\"pink\"/><path d=\"M27 59q21 0 33-25\" stroke-width=\"5\"/><path fill=\"gold\" d=\"M54 19q-18-11-7-12 6-1 7 12 6-17 12-10t-12 10Z\"/>",
"N-NZ-02":"<path d=\"M14 42 20 19q1-5 8-5h44q7 0 8 5l6 23Z\" fill=\"mint\"/><path d=\"M28 25h44\"/><path fill=\"paper\" d=\"M17 49c0-10 6-20 11-20s11 10 11 20a11 11 0 0 1-22 0Zm22-1c0-12 7-22 12-22s11 10 11 22a11 11 0 0 1-23 0Zm23 1c0-10 6-20 11-20s11 10 11 20a11 11 0 0 1-22 0Z\"/><path d=\"M12 48h76l-6 21H64l-3-9-3 9H41l-3-9-3 9H18Z\" fill=\"gold\"/><path d=\"M16 54h68M24 40l2-4m21 1 2-4m20 7 2-4\"/>",
"N-NZ-03":"<g transform=\"rotate(-11 46 46)\"><path fill=\"sky\" d=\"M12 32h69v11a8 8 0 0 0 0 16v11H12V59a8 8 0 0 0 0-16Z\"/><path d=\"M29 32v5m0 7v5m0 7v5m0 5v4M20 41v17\"/><circle cx=\"54\" cy=\"51\" r=\"14\" fill=\"ink\"/><circle cx=\"54\" cy=\"51\" r=\"6\" fill=\"pink\"/><path d=\"M54 51h.3\" stroke-width=\"4\"/></g><path fill=\"gold\" d=\"M68 26V12l18-4v18q0 6-6 6-6 0-4-5 1-3 6-3v-9l-10 2v11q0 6-6 6-6 0-4-5 1-3 6-3Z\"/>",
"N-NZ-04":"<g transform=\"rotate(38 50 44)\"><path d=\"M50 4Q20 43 50 84 80 43 50 4Z\" fill=\"gold\"/><ellipse cx=\"50\" cy=\"44\" rx=\"9\" ry=\"16\" fill=\"ink\"/><path d=\"M42 48q8-5 16 0l-2 8H44Z\" fill=\"mint\"/><path d=\"m44 21 12 5m-12 0 12-5m-12 42 12 4m-12 0 12-4M14 42h72\"/><path fill=\"pink\" d=\"M11 35h9l9 7-9 7h-9q-6-7 0-14Zm78 0h-9l-9 7 9 7h9q6-7 0-14Z\"/></g>"
});


// A consistent 3:2 frame. Symbols keep their proportions at small display sizes.
function countryFlag(zone) {
  const white = '#fff', navy = '#012169', red = '#c8102e', gold = '#fc0';
  const repeat = (n, draw) => Array.from({length:n}, (_, i) => draw(i)).join('');
  const rect = (fill, x=0, y=0, w=90, h=60) =>
    '<rect fill="'+fill+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
  const path = (fill, d) => '<path fill="'+fill+'" d="'+d+'"/>';
  const disc = (fill,x,y,r) => '<circle fill="'+fill+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
  const rotate = (a,x,y,body) => '<g transform="rotate('+a+' '+x+' '+y+')">'+body+'</g>';
  const star = (x,y,r,color=white,points=5) => path(color,repeat(2*points,i => {
    const a = i*Math.PI/points, t = i%2 ? r*(points===7 ? 4/9 : .382) : r;
    return (i?'L':'M')+ +(x+t*Math.sin(a)).toFixed(2)+' '+ +(y-t*Math.cos(a)).toFixed(2);
  })+'Z');
  const union = () => rect(navy)+
    path(white,'M0 0H10.82L90 52.79V60H79.18L0 7.21ZM90 0H79.18L0 52.79V60H10.82L90 7.21Z')+
    path(red,'M0 0L45 30V34.81L0 4.81ZM90 60L45 30V25.19L90 55.19ZM90 0L45 30V25.19L82.79 0ZM0 60L45 30V34.81L7.21 60Z')+
    rect(white,35,0,20,60)+rect(white,0,20,90,20)+rect(red,39,0,12,60)+rect(red,0,24,90,12);
  let flag;
  switch(zone) {
    case 'UK': flag=union(); break;
    case 'US':
      flag=rect(white)+repeat(7,i=>rect('#b31942',0,i*120/13,90,60/13))+
        rect('#0a3161',0,0,39,420/13)+repeat(9,i=>repeat(6-i%2,j=>
          star(3.25*(1+i%2+2*j),42*(i+1)/13,1.73)));
      break;
    case 'CA':
      flag=rect('#d80621')+rect(white,20,0,50,60)+
        path('#d80621','M45 6L49 15L54 12L52 25L58 19L59 23L67 21L65 29L68 30L56 40L58 45L46 43L46.5 54H43.5L44 43L32 45L34 40L22 30L25 29L23 21L31 23L32 19L38 25L36 12L41 15Z');
      break;
    case 'EU':
      flag=rect('#039')+repeat(12,i=>star(45+20*Math.sin(i*Math.PI/6),30-20*Math.cos(i*Math.PI/6),3.8,gold));
      break;
    case 'FR':
      flag=rect(white)+rect('#002654',0,0,30,60)+rect('#ed2939',60,0,30,60);
      break;
    case 'ZA':
      flag=rect(white)+path('#e03c31','M18.03 0H90V20H48.03Z')+path('#001489','M18.03 60H90V40H48.03Z')+
        path('#007749','M0 0H10.82L46.82 24H90V36H46.82L10.82 60H0Z')+
        path('#ffb81c','M0 7.21L34.18 30L0 52.79Z')+path('#000','M0 12.02L26.97 30L0 47.98Z');
      break;
    case 'IN':
      flag=rect(white)+rect('#ff9933',0,0,90,20)+rect('#138808',0,40,90,20)+
        disc('#000080',45,30,9.2)+disc(white,45,30,8)+disc('#000080',45,30,1.7)+
        repeat(24,i=>rotate(i*15,45,30,path('#000080','M44.75 30L44.5 26L45 21L45.5 26L45.25 30Z')));
      break;
    case 'SG':
      flag=rect(white)+rect('#ef3340',0,0,90,30)+disc(white,19,15,11.6)+disc('#ef3340',24,15,10.6)+
        repeat(5,i=>star(25+6.5*Math.sin(i*2*Math.PI/5),15-6.5*Math.cos(i*2*Math.PI/5),2.75));
      break;
    case 'HK':
      flag=rect('#de2910')+repeat(5,i=>rotate(i*72,45,30,
        path(white,'M45 30C33 23 37 9 50 10C46 12 52 19 46 22Q41 24 45 30Z')+
        path('#de2910','M45 30Q38 24 43 19Q39.5 24 45 30Z')+star(43.7,16.4,2.7,'#de2910')));
      break;
    case 'PH':
      flag=rect('#0038a8')+rect('#ce1126',0,30,90,30)+path(white,'M0 0L39 30L0 60Z')+
        disc('#fcd116',13,30,5.7)+repeat(8,i=>rotate(45*i,13,30,
          path('#fcd116','M12 25L11 20L13 18L15 20L14 25Z')))+
        star(5,10,3.5,'#fcd116')+star(5,50,3.5,'#fcd116')+star(30,30,3.5,'#fcd116');
      break;
    case 'AU': case 'NZ':
      flag=rect(navy)+'<g transform="scale(.5)">'+union()+'</g>';
      if(zone==='AU') {
        flag+=star(22.5,45,9,white,7)+star(67.5,10,4.6,white,7)+star(56.25,26.25,4.6,white,7)+
          star(77.5,21,4.6,white,7)+star(67.5,50,4.6,white,7)+star(72,33.75,2.8);
      } else {
        for(const [x,y,r] of [[67.5,12,5.5],[55.5,26,5.5],[79,21,4.9],[67.5,48,6.2]]) {
          flag+=star(x,y,r)+star(x,y,r*.7,red);
        }
      }
      break;
    default: return '';
  }
  return '<svg class="country-flag" aria-hidden="true" viewBox="0 0 90 60" width="24" height="16" stroke="none">'+flag+'</svg>';
}


const hooks={
  "L09-15": "The museum wants privacy for its neighbours. A photographer reckons the skyline looks better with their living rooms in shot.",
  "N-HK-02": "Four mates, one booking and a promoter with a strict two-ticket limit. Who’s going to the gig in Kowloon?",
  "N-IN-01": "The tea club allows 100 g per guest. Can you take home extra Darjeeling for the family teapot?",
  "N-SG-01": "Three breakfast stalls, one free coffee per customer. Can you bring back a round for the office?",
  "N-SG-02": "The nursery hopes only the orchids will get their close-up. A visiting florist wants customers to see who turned up.",
  "N-ZA-02": "How many free scoops of sprinkles can one R100 gift card buy? The yoghurt shop insists the answer is one.",
  "C-L07-15": "Two hours of free parking fly by. Will the next £5 go to the car park or the shops?",
  "C-L07-11": "The shop’s $1 coats are limited to one per household. You’ve got a whole family to wrap up warm.",
  "C-L17-12": "Trying on a cape is free. Can you show it off to the other racers without paying the shop $5?",
  "C-L12-17": "Every envelope should look alike in the magazine’s prize draw. Yours needs to steal the show.",
  "C-L15-13": "The art shop says its tiger can’t earn a penny. You reckon it could pay its way at the school fair.",
  "C-L05-16": "Your ski kit weighs 12 kg. The airline charges €20 above 10 kg. Can you get the lot aboard without paying extra?",
  "C-L03-15": "The studio sells a class photo to families. One proud parent wants to give the whole town a free look.",
  "C-N-FR-02": "The breakfast buffet allows one pastry for the road. You’ve got a train to catch and room for two.",
  "C-N-FR-05": "The café stops pouring free lemonade at 200 ml per table. Yours could happily get through twice that.",
  "C-N-PH-02": "The cinema sets a ₱300 ticket minimum for free popcorn. Can you bag a tub for less on your gift card?",
  "C-N-PH-01": "A Cebu bakery throws in a free purple bun with every full-price dozen. Can you get lucky with fewer?",
  "C-N-IN-02": "Your flight’s delayed and the café offers ₹100 in snack vouchers. Can you stretch that to ₹200 before boarding?",
  "C-N-ZA-03": "The restaurant offers one free scoop per table after R200 of food. Your table has its sights on seconds.",
  "C-N-HK-06": "Six ferry rides, one pass and a single HK$100 rain refund. Can a passenger collect twice?",
  "C-N-AU-01": "Spend the full $10 gift card to earn a bonus cone, says the shop. You want the cone and the credit.",
  "C-L02-11": "The bakery gives away a loaf’s worth of bread per shopper at closing time. Your picnic calls for two.",
  "C-N-NZ-03": "Dunedin’s jazz club caps weekend passes at $40. One fan reckons a spare ticket is worth a little extra.",
  "C-N-NZ-04": "The shop has half-price kayaks for the first 20 people in the queue. You’re number 21.",
  "L09-18": "The seller used to love telling ghost stories. Now a buyer wants to hear every last one before signing.",
  "L12-11": "Seven million points for a jet? The drinks brand thinks it’s a joke. The director wants viewers to believe it.",
  "L26-17": "The café wants its hens out on the grass. The farmer would rather count chickens indoors.",
  "L05-17": "The plane lands just shy of three hours late. With the orchestra still stuck aboard, who keeps €80 per musician?",
  "L04-13": "The hotel can squeeze in 20 surprise wedding guests. You’ve got more cousins than that and they’re all coming to dinner.",
  "L15-15": "The gallery wants another €30,000 if its expert declares the portrait genuine within two years. The collector would rather keep it.",
  "L13-15": "The producer can’t wait to play the new beat. The label wants every borrowed second signed off first.",
  "N-SG-06": "The star withdraws permission for rehearsal adverts. The theatre allows 48 hours to take them down, but the sponsor wants longer.",
  "L14-14": "A huge toy order lands just before the patent expires. Will the inventor get 3% or will the factory keep it?",
  "L17-13": "A game designer makes a rare costume look easy to win. The app store wants the odds and the price upfront.",
  "N-FR-06": "The shoe brand promises its boot adverts will stop following shoppers within 24 hours. The agency wants to keep chasing.",
  "N-IN-08": "The tutors want the true first-time pass rate. Their analyst needs a rosier figure to win another contract."
};
function pastryScene(){
  const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
  const ink='#192D45',paper='#FFFEF9',blue='#3159B7',sun='#FFD875',rust='#BB5528';
  return `<svg class="feature-art" aria-hidden="true" viewBox="0 0 520 340" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
  <path fill="#FFECC0" stroke="none" d="M0 0h520v340H0z"/>
  <circle cx="120" cy="94" r="58" fill="${sun}" stroke="none"/>
  <path fill="${paper}" stroke="none" d="M-5 87h76q-2-11-17-10c-5-24-40-24-45-4q-12-1-14 14Zm143-6h121q-6-17-29-13c-7-27-44-30-54-2q-26-4-38 15Zm285 25h110V77q-20-17-40 4-24-13-35 11-24-2-35 14Z"/>
  <path stroke="${blue}" stroke-width="3.2" d="M208 26q12 0 16 9 3-10 14-13m-2 24q9 1 12 7 3-7 11-9M40 38q9 1 12 8 2-8 11-10"/>
  <g stroke-width="2.8">
    <path fill="#B8DDCF" d="M-5 195v-63h9v-18h8v18h26v-8h13v16h26v-18h22v18h50v-21h16v-10h10v10h22v16h42v-14h16v-10h9v10h34v20h141v-22h33v-12h10v12h13v10h33v66Z"/>
    <path fill="${blue}" d="M-4 154l8-22h34l10 22Zm40 10 10-23h39l9 23Zm105-21 8-24h48l9 24Zm89 1 9-23h59l10 23Zm203-2 6-23h56l9 23Z"/>
    <path fill="${paper}" d="M16 154v-10q4-6 8 0v10Zm141-11v-11q5-8 10 0v11Zm24 0v-11q5-8 10 0v11Zm282-1v-11q4-6 8 0v11Z"/>
    <path d="M8 165v10m12-10v10m17-4v10m418-24v10m13-10v10m13-10v10m24-21v8"/>
    <path fill="${paper}" d="M52 181Q89 140 97 51h8q6 84 46 130h-21c-6-33-52-33-58 0Z"/>
    <path d="M101 30v14m-4 7 1-8h6l1 8m-6 5q-1 61-39 121m43-118q4 67 40 118M90 99l18-11-13-8 10-7m-23 57 29-24m8 26-28-26m-13 29 8 12 11-12 11 12 11-12"/>
    <path fill="${blue}" d="M93 50h16v6H93zm-7 49h30v6H86zm-14 31h58v7H72Z"/>
    <path fill="#71B8A7" d="M-5 193v-18q13-24 30-5 6-10 17-10c-2-26 35-26 36 1q28-6 31 32Zm415 0q-1-22 17-28 4-26 28-17 10-20 28-9 15-20 41-3v57Z"/>
    <path d="M41 171q4-8 13-6m408-9q6-8 13-4m21-4q7-8 14-5"/>
  </g>
  <path fill="${paper}" stroke="none" d="M0 191h520v149H0z"/>
  <g stroke="#F16A54" stroke-width="21" stroke-linecap="butt">
    <path opacity=".52" d="${repeat(17,i=>'M'+(i*44-85)+' 191l-80 162')}"/>
    <path opacity=".52" d="M0 204h520M0 240h520M0 276h520M0 312h520M0 348h520"/>
  </g>
  <path d="M0 191h520"/>
  <ellipse cx="394" cy="270" rx="89" ry="18" fill="${ink}" stroke="none"/>
  <g transform="rotate(6 379 165)">
    <path stroke-width="3" d="M348 51c-18-16 13-22-1-36m26 31c-17-16 11-22-2-38m27 39c-12-12 9-16 3-28"/>
    <path fill="${paper}" d="M301 91l23 169c2 19 111 19 113 0l22-169Z"/>
    <path fill="#EEDDC0" stroke="none" d="M434 108q-7 86-24 162 24-2 25-12l19-152Zm-129-8 2 16q70 20 147 0l2-16Z"/>
    <path stroke="${blue}" stroke-width="3" d="M326 244q53 18 109 0m-109 8q53 17 108 0"/>
    <path fill="${blue}" d="M304 133q69 19 152 0l-12 91q-67 20-129-1Z"/>
    <path stroke="${paper}" stroke-width="2.5" d="M311 142q67 17 138 0m-129 75q60 17 119 0"/>
    <g transform="translate(380 185)" stroke="${sun}" stroke-width="3.5">
      <circle r="19" fill="${sun}"/>
      ${repeat(16,i=>'<path transform="rotate('+(22.5*i)+')" d="M0 -26v-'+(i%2?4:8)+'"/>')}
    </g>
    <path fill="${ink}" d="M298 81l8-17q7-13 74-12 68 0 73 13l7 17 5 5v14c-6 14-161 14-170 0l-1-13Z"/>
    <path fill="${blue}" d="M306 65c2-16 143-17 147 0 5 15-146 17-147 0Z"/>
    <path stroke="${paper}" stroke-width="3" d="M319 65q19-6 50-5m-61 23q66 12 143-1m-149 15q14 4 37 5"/>
    <path d="M397 66h24" stroke-width="6"/>
  </g>
  <ellipse cx="200" cy="264" rx="170" ry="57" fill="${ink}" stroke="none"/>
  <ellipse cx="190" cy="256" rx="171" ry="56" fill="${paper}"/>
  <ellipse cx="190" cy="254" rx="161" ry="49" stroke="${blue}" stroke-width="5"/>
  <ellipse cx="190" cy="252" rx="141" ry="38" stroke="${blue}" stroke-width="2.5"/>
  <path fill="#EEDDC0" stroke="none" d="M48 243q0-31 125-39t157 21q24 22-52 40c-40 7-64-13-96-5q-111 32-134-17Z"/>
  <g transform="rotate(-7 187 202)" stroke-width="4.5">
    <path fill="#ED912E" d="M97 208q-10 25 33 47c9 5 0 11-14 10-33-2-67-19-70-49q-2-19 19-26Zm182-2q8 23-29 48c-11 7-2 12 12 10 42-6 69-28 68-58l-21-15Z"/>
    <path fill="${sun}" d="M61 179c-22 11-31 45-2 62q17 10 32-2l14-17-12-52Zm251 2c29 12 31 53-1 63q-21 7-32-13l-9-26 13-38Z"/>
    <path fill="#F9AE36" d="M108 139q-32-1-50 40c-11 24 6 55 32 59l37-20Zm156 0q46 2 57 48 3 32-31 52l-41-22Z"/>
    <path fill="${sun}" d="M150 123q-32-14-58 21c-21 29-6 77 23 90q16 6 43-9Zm75-2q29-13 51 16c26 34 19 80-11 96q-12 6-42-7Z"/>
    <path d="M122 125c-8 32 3 79 23 101q10 10 41 9 35 2 46-10c20-29 28-77 19-102-6-14-35-21-62-21-31 1-62 7-67 23Z" fill="#FFBA43"/>
    <path fill="#FFE89C" stroke="none" d="M126 126q21-23 64-21 45-1 57 18-46-8-79 9l-5-6q-27 11-36 23Zm-9 5q-20 11-26 33l9-2q7-13 16-17Zm142 3q20 7 25 37l-12-14-13-6Zm-192 47q4-15 18-21l-4 12Z"/>
    <path fill="#D7712D" stroke="none" d="M134 202q30 15 48 10l-1 6q37-1 62-24-6 31-26 36-21 4-46 2-27-1-37-30Zm-45-11q20 26 44 22l8 13q-34 18-52-35Zm153 37q31-10 42-34-3 29-23 36Zm-179-21q9 15 28 21l4 4q-19 6-32-25Zm234 19q18-9 21-24-1 17-18 29Z"/>
    <path stroke="${rust}" stroke-width="3" d="M131 141q0 36 14 59m-6-52q2 17 8 28m93-51q11 27-5 70m-4-37q-2 17-8 29M100 157q-12 24 4 45m10-22q2 15 11 23m150-37q9 27-11 44m-3-38q1 11-6 23m-183-7q-5 12 4 22m226-26q8 13-1 25M82 249l13 6m190-3 8-4"/>
    <path stroke="${paper}" stroke-width="4.5" d="M147 127q13-8 29-9m13-1 6-1m-80 25-7 7m151 1 7 6m-104-9 6-3"/>
    <path stroke-width="3" d="M160 222l5 2m45-1 7-3m-111-6 7 5m159-78 4 6m-218 74 4 5m249 5-6 4"/>
  </g>
  <path fill="${sun}" stroke-width="2.6" d="M166 263l7-7 7 8-5 4Zm34-6 3-5 5 4-3 5Zm24 21 4-9 8 6-3 5Zm-79 4 4-4 4 5-5 2Z"/>
  </svg>`;
}

function parkingScene(){
  const ink='#192D45', paper='#FFFEF9', blue='#3159B7', gold='#FFD875';
  const wheel=x=>`<g transform="translate(${x} 263)">
    <circle r="34" fill="${ink}"/><circle r="26" fill="${paper}"/>
    <circle r="18" fill="#95B5DD"/><circle r="11" fill="${paper}"/>
    <path d="M-6 0q1-5 6-6" stroke="#86ADDC" stroke-width="3"/>
  </g>`;
  return `<svg class="feature-art" aria-hidden="true" viewBox="0 0 520 340" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linejoin="round" stroke-linecap="round">
  <path fill="#D6E9FA" d="M0 0h520v340H0z"/>
  <path fill="${paper}" d="M-3 59V32q13-9 24-4C30-2 73 5 75 33q22-10 31 8 25-4 32 18ZM271 68q5-15 22-13c2-23 39-29 47-3q18-4 24 16Z"/>
  <path fill="#B8D4EE" d="M0 208V118h22V91h23V78h7v13h5V80h6v11h14v40h16V110h19V89h8v21h28v33h127v-33h11V91h7v19h17v-9h19V78h9v23h28v126H0Z"/>
  <g fill="#E1EEFA">
    <path d="M2 129h8v15H2zM110 118h8v18h-8zM129 118h8v18h-8zM291 120h8v14h-8zM312 114h7v13h-7zM328 114h7v13h-7z"/>
  </g>
  <g stroke="#88AFCF" stroke-width="2.2">
    <path fill="#B8D4EE" d="M309 143V63h28v80M306 65l10-19V35l7-17 7 17v11l10 19Z"/>
    <path d="M323 13v7m-8 16h16m-17 10h18m-24 46h30m-22 7v26m7-26v26m7-26v26"/>
    <circle cx="323" cy="78" r="10" fill="#F4F8F6"/>
    <path d="M323 72v6l4 3"/>
  </g>
  <path fill="#F7EACF" d="M0 229h520v42H0z"/>
  <path fill="#91B5DB" d="M0 269h520v71H0z"/>
  <path stroke="#7094B8" stroke-width="2" d="M0 260h520M0 269h520M47 260v9m422-9v9"/>
  <path stroke="${paper}" stroke-width="5" d="M26 320h69m31 0h89m30 0h72m32 0h54m30 0h73"/>
  <g stroke="#527591" stroke-width="2.4">
   <path fill="#F9C6AD" d="M354-3h170v237H354Z"/>
   <path fill="#FDE5CB" d="M354-3h146v83H354Z"/>
   ${[373,457].map(x=>`<g transform="translate(${x} 0)">
    <path fill="${paper}" d="M0-3h52v62H0Z"/>
    <path fill="#A0C9E1" d="M6-3h40v56H6Z"/>
    <path d="M6 19h40M26 0v53"/>
    <path fill="${paper}" d="M-5 55h62v8H-5z"/>
   </g>`).join('')}
   <path fill="#89C9BC" d="M352 77h173v166H352z"/>
   <path fill="#D2EBF4" d="M373 118h113v92H373zM501 118h30v122h-30z"/>
   <path fill="#B4D6E9" stroke="none" d="M375 132h109v21H375zM503 132h17v21h-17z"/>
   <path d="M396 184l24-25m-10 32 28-30m23 10 9-10" stroke="${paper}" stroke-width="5"/>
   <path d="M430 143v67m-56-34h111m16-1h24"/>
   <path fill="#C5E8D4" d="M365 209h126v7H365zm-19 25h149v10H346zM343 74h183v9H343z"/>
   <path fill="${paper}" d="M352 83h186v39H330Z"/>
   ${Array.from({length:7},(_,i)=>`<path d="M${352+i*28} 83h28l${-21+3*i} 39v5a15.5 15.5 0 0 1-31 0v-5Z" fill="${i%2?paper:gold}"/>`).join('')}
   <path d="M330 122h192"/>
   <path fill="#8BC9AC" d="M-3 171q24-13 31 12 14-3 19 13 14-18 34-3 24-4 28 17 24-5 23 27H-3Z"/>
   <path fill="#63AC96" d="M-2 205q28-13 37 19 24-14 31 10h34v7H-2Z"/>
   <path d="M0 243h110m-96-18-5-5m68-13 6-7"/>
   <path fill="#A1DAB6" d="M448 215q-5-13 10-21-5-14 10-16 4-16 20-8 17-6 22 15 10 3 8 15l10 5v19h-80Z"/>
   <path fill="#63AC96" d="M450 220q4-17 24-12 6-15 20-10 12-16 29-12v38h-73Z"/>
   <path d="M472 186l4-4m20 33 7-6m-17-1 2-3"/>
   <path fill="#F99D80" d="M454 221h57l-6 31h-45Z"/>
   <rect x="448" y="217" width="70" height="9" rx="3" fill="#FFCE91"/>
  </g>
  <g stroke="${ink}" stroke-width="4">
   <ellipse cx="68" cy="252" rx="32" ry="5" fill="#D3C5AB" stroke="none"/>
   <path fill="#A2BEE0" d="M63 106h10v141H63z"/>
   <path fill="${ink}" d="M60 236h16l4 15H56Z"/>
   <rect x="30" y="58" width="81" height="86" rx="10" fill="${ink}"/>
   <rect x="26" y="54" width="81" height="86" rx="10" fill="${paper}"/>
   <rect x="32" y="60" width="69" height="74" rx="6" fill="${blue}" stroke="none"/>
   <path d="M56 116V78h14a12 12 0 0 1 0 24H56" stroke="${paper}" stroke-width="10"/>
   <ellipse cx="257" cy="292" rx="191" ry="10" fill="#688FBC" stroke="none"/>
   <path fill="${ink}" d="M103 224h301v37H103Z"/>
   <path fill="#F64B3F" d="M85 245l6-38q2-14 21-22l22-43q6-12 26-12h110q24 0 37 16l34 40 40 6q35 5 38 32l4 27q1 10-11 11h-12a42 42 0 0 0-84 0H192a42 42 0 0 0-84 0h-15q-11 0-8-17Z"/>
   <path fill="#D1EBF7" d="M128 185l18-37q2-5 10-5h44v42Zm85 0v-42h58q13 0 23 12l25 30Z"/>
   <path d="M277 184q12-21 26 0" stroke-width="4"/>
   <path fill="#FFA29A" d="M216 182v-15a7 7 0 0 1 14 0l2 15Z" stroke-width="3"/>
   <path d="M150 178l14-26m-2 26 12-23m71 22 16-26m-4 26 12-20" stroke="${paper}" stroke-width="5"/>
   <path d="M110 198h213q25 0 36 6M206 190v52q0 9 10 9h81q9 0 11-9l9-45" stroke-width="2.6"/>
   <path d="M99 218q-2 2-3 14m21-9q13-16 36-14m176 10q17-12 37-7m-149 30h80m48-47 32 5" stroke="#FFAA8C" stroke-width="5"/>
   <path d="M98 197h-8q-7 0-7 8v10q0 6 7 6h5Z" fill="#FFBE4C"/>
   <rect x="216" y="204" width="23" height="7" rx="3.5" fill="${paper}" stroke-width="3"/>
   <path d="M313 189l9-12" stroke-width="5"/>
   <rect x="316" y="169" width="20" height="13" rx="6" fill="${paper}"/>
   <path d="M412 207q-15-4-15 11t22 10Z" fill="${gold}"/>
   <path d="M408 237h13m-11 6h12" stroke-width="3"/>
   <path d="M102 248H85a7 7 0 0 0 0 14h17Zm304 0h17a7 7 0 0 1 0 14h-17Z" fill="${paper}"/>
   ${wheel(150)}${wheel(358)}
   <path d="M129 138q2-14 22-16 58-6 126 0 23 2 29 16Z" fill="${paper}"/>
   <path d="M162 121v-13m115 13v-13" stroke-width="6"/>
   <g transform="rotate(-8 180 108)">
    <path d="M155 64q-2-38 22-38t22 38"/>
    <path d="M140 51h66l5 57h-74Z" fill="${gold}"/>
    <path d="M194 51l-3 57h20l-5-57Z" fill="#F8AE4B" stroke-width="3"/>
    <path d="M151 64l-1 20" stroke="${paper}" stroke-width="5"/>
   </g>
   <g transform="rotate(8 265 108)">
    <path d="M248 81q-6-34 11-37t19 34"/>
    <path d="M235 62h61l5 48h-70Z" fill="#7ED8C0"/>
    <path d="M278 62l3 48h20l-5-48Z" fill="#50B599" stroke-width="3"/>
    <path d="M252 75q1 17 12 17t9-17" stroke-width="3"/>
   </g>
   <path d="M218 73c-31-3-34-25-19-24 12 1 19 24 19 24s7-24 19-24c14 0 11 22-19 24Z" fill="#FF8472" stroke-width="3.5"/>
   <rect x="178" y="77" width="80" height="33" rx="2" fill="#FFF3D6"/>
   <rect x="174" y="71" width="88" height="12" rx="2" fill="${paper}"/>
   <path d="M210 71h15v39h-15Z" fill="#FF7163" stroke-width="3"/>
   <rect x="133" y="106" width="174" height="9" rx="4.5" fill="${paper}"/>
  </g>
 </svg>`;
}

function skiScene(){
  const ski=(x,y,angle)=>`<g transform="translate(${x} ${y}) rotate(${angle})">
    <path fill="#FFD875" d="M-12 230Q-6 133-13 38C-15 17-9 0 0 0S15 17 13 38Q6 133 12 230Z"/>
    <path fill="#F66A50" d="M-13 38l26-18v18L-12 56Z"/>
    <path d="M-11 69l23-17M-10 114l20-13"/>
    <path fill="#FFFEF9" d="M-8 124H8l3 23h-22zM-9 176H9v20H-9z"/>
  </g>`;
  const boot=(x,y,angle,scale,shell)=>`<g transform="translate(${x} ${y}) rotate(${angle} 80 64) scale(${scale})">
    <path fill="#192D45" d="M10 34L6 10Q5 5 11 4L56 1q6 0 8 9l4 20z"/>
    <path fill="#FFFEF9" d="M49 33L54 5Q55 0 62 0h13q7 0 6 7l-6 29z"/>
    <path fill="${shell}" d="M13 20l66-7-1 38q0 13 14 20l31 9q28 5 28 27v8H13v-10L21 80z"/>
    <path fill="#FFD875" d="M77 52q1 11 12 17l15 6-13 21-27-11z"/>
    <path fill="#FFFEF9" d="M10 106h41l12 5h55l10-7h23q7 0 7 8v9H10z"/>
    <path fill="#192D45" d="M10 121h44v7H10zm76 0h72v7H86z"/>
    <path fill="${shell}" d="M6 21l59-7 7 30q5 22-9 35l-18 17-24-16z"/>
    <path fill="#FFFEF9" d="M9 31l56-6 2 11-55 6zm5 23 55-6 1 11-53 6z"/>
    <path fill="#FFD875" d="M41 26l16-2 2 14-17 2zm5 23 16-2 2 14-17 2z"/>
    <circle cx="38" cy="80" r="7" fill="#FFFEF9"/>
    <path d="M60 86l19 8 11 17m31-30-10 15"/>
    <path fill="#FFFEF9" d="M82 67l12 4-12 22-13-6zm23 9 12 4-9 18-13-3z"/>
    <path d="M127 89q12 2 14 8" stroke="#FFFEF9" stroke-width="4"/>
  </g>`;
  return `<svg class="feature-art" aria-hidden="true" viewBox="0 0 520 340" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <path fill="#D8F1E5" d="M0 0h520v340H0z"/>
  <circle fill="#FFD875" cx="314" cy="79" r="54"/>
  <g fill="#FFFEF9">
    <path d="M-6 69h92q-2-12-15-12-4-21-25-16-10-22-31-11Q4 37 4 50q-10-1-10 19z"/>
    <path d="M391 63h133V40q-13-4-21 2-4-15-19-15-17 0-21 17-17-6-26 9-33-4-46 10z"/>
    <path d="M219 77h55q-4-9-14-8-4-12-14-11-9 2-12 11-10-2-15 8z"/>
  </g>
  <g stroke="#192D45" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8" fill="none">
    <path d="M-4 97q32 0 65-10c33-10 47-30 34-36-19-8-25 34 24 15l13-5" stroke-dasharray="5 7"/>
    <g transform="translate(174 42) rotate(-15)">
      <path fill="#FFFEF9" d="M-38 5l-8-17h8l14 11h15l-11-21h8L9-1h18q11 0 16 8 0 6-15 6H9l-21 19h-9l11-19h-15q-12 0-13-8z"/>
      <path d="M29 0l-3 6h15" fill="#3159B7"/>
      <path d="M-23 5h2m7 0h2m7 0h2m7 0h2m7 0h2"/>
    </g>
    <path fill="#A3D9CB" d="M-8 150L46 92l45 47 44-34 39 35 73-78 32 42 18-15 35 44 51-47 46 48 45-40 54 54v101H-8Z"/>
    <path fill="#FFFEF9" d="M12 129l34-37 30 32-18-5-7 12-14-11zM202 110l45-48 32 42-16-6-9 11-15-12-12 18-7-10zM353 114l30-28 39 41-24-8-13 4-5-15-11 9zM450 116l24-22 30 30-24-8-6 7-9-11z"/>
    <path d="M247 62l-8 35m8 13-11 19m64-32 12 30m71-41-3 22"/>
    <path fill="#78B9B0" d="M-6 143l66 42 49-14 49 28 87-49 29 11 50-52 45 55 62-28 37 15 59-21v113H-6z"/>
    <path fill="#FFFEF9" d="M295 139l29-30 25 31-17-6-7 12-10-15z"/>
    <path fill="#FFFEF9" d="M-6 183q72-8 150 13 125 27 208-2 97-28 176-18v170H-6Z"/>
    <path fill="#69B3A0" d="M23 125L7 161h9L1 187h13L0 212h49l-16-25h12l-15-26h8zM489 136l-16 32h9l-15 25h10l-13 22h49l-14-22h12l-16-25h9z"/>
    <path d="M23 151v73m0-45-9-8m9 22 11-10m455-26v68m0-34 10-11m-10 24-10-9M5 224q17-5 35-2m440 4q18-6 34-5"/>
  </g>
  <path fill="#B7DCD4" d="M41 305q67-24 176-13 33-14 144-11 115 4 131 20 7 12-81 14-88 7-208 3-170 4-162-13z"/>
  <g fill="none" stroke="#192D45" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
    ${ski(343,32,16)}${ski(395,44,19)}
    <g transform="rotate(-5 165 216)">
      <path fill="#FFFEF9" d="M126 141V88q0-10 10-10h56q9 0 9 9v54h-10V90h-55v51z"/>
      <rect x="122" y="73" width="83" height="17" rx="7" fill="#192D45"/>
      <path d="M136 79h40" stroke="#FFFEF9" stroke-width="3"/>
      <rect x="49" y="173" width="21" height="53" rx="7" fill="#192D45"/>
      <rect x="86" y="274" width="25" height="23" rx="9" fill="#192D45"/>
      <rect x="220" y="274" width="25" height="23" rx="9" fill="#192D45"/>
      <rect x="58" y="126" width="223" height="159" rx="23" fill="#203F87"/>
      <rect x="58" y="126" width="203" height="159" rx="23" fill="#3159B7"/>
      <path d="M74 164v-12q0-11 12-11h37m18 0h9" stroke="#B6CFFB"/>
      <path d="M77 249v13q0 9 10 9h137m21-5v-23M271 156v62" stroke="#192D45" stroke-width="3"/>
      <path fill="#FFD875" d="M93 126h16v159H93zM209 126h16v159h-16z"/>
      <path d="M101 165v6m116-6v6m-116 70v6m116-6v6" stroke-width="3"/>
      <rect x="87" y="184" width="28" height="32" rx="5" fill="#FFFEF9"/>
      <rect x="203" y="184" width="28" height="32" rx="5" fill="#FFFEF9"/>
      <path fill="#FFD875" d="M92 191h18v12H92zm116 0h18v12h-18z"/>
      <path d="M101 199v10m116-10v10"/>
      <g transform="rotate(12 159 200)" stroke-width="3">
        <circle cx="159" cy="200" r="33" fill="#FFFEF9"/>
        <circle cx="159" cy="200" r="27" fill="#A3D9CB"/>
        <circle cx="170" cy="191" r="7" fill="#FFD875" stroke-width="2"/>
        <path d="M135 212l18-26 10 16 6-5 12 18-20 1z" fill="#FFFEF9"/>
        <path d="M139 214q21-8 39 2" stroke="#3159B7" stroke-width="4"/>
      </g>
      <path d="M191 80q28 3 32 38" stroke-width="3"/>
      <g transform="rotate(-20 227 131)" stroke-width="3">
        <path d="M206 120l12-10h14l10 10v38h-36z" fill="#F97051"/>
        <circle cx="224" cy="119" r="3" fill="#FFFEF9"/>
        <path d="M213 132h22m-22 8h15" stroke="#FFFEF9"/>
      </g>
    </g>
    ${boot(332,140,7,0.91,'#DB4F40')}
    ${boot(255,170,-4,1.06,'#FF694F')}
  </g>
  </svg>`;
}
