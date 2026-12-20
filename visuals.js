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
 dice:'M3 3h18v18H3z M8 8h.1 M16 8h.1 M12 12h.1 M8 16h.1 M16 16h.1',
 down:'M6 9l6 6 6-6',flag:'M5 21V3 Q9 1 13 4T21 4v10q-4 2-8 0T5 14',
};
function icon(n){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(n==='add'?2:1.8)+'" aria-hidden="true"><path d="'+shapes[n]+'"/></svg>'}
function logotype(){
 return '<span class="logo">Loophole<span>.</span></span>';
}
function portrait(side){
 return '<span aria-hidden="true" class="portrait p'+side+'">'+icon(side==='A'?'edit':'search')+'</span>';
}
const sparkle='<path d="M10 0Q10 10 20 10Q10 10 10 20Q10 10 0 10Q10 10 10 0Z"/>';
function stars(){
 return '<span class="stars" aria-hidden="true">'+Array.from({length:5},()=>'<svg viewBox="0 0 20 20">'+sparkle+'</svg>').join('')+'</span>';
}
// A three-panel example in pen and ink.
function stripArt(item){
 const artwork={
  lawn:'<path d="M17 61h126M24 53l4 8 4-9m13 3 3 6 3-7m56-2 3 8 5-8m15 1 3 8 5-9"/>'+
    '<path d="M38 35h84v5H38zm0 13h84v5H38z" fill="var(--paper)"/>'+
    [40,57,74,91,108].map(x=>'<path transform="translate('+x+' 0)" d="M0 60V27l5-6 5 6v33z" fill="var(--paper)"/>').join('')+
    '<path fill="var(--mint)" d="M60 60l-3-7q5 0 8 6l3-11 3 10q2-5 7-6l-3 8m18 0-2-6 6 5 5-9-1 10"/><path d="M29 26v-8m-4 4h8m97 17v-9m-4 4h8"/>',
  sign:'<g transform="rotate(7 80 58)"><path fill="var(--paper)" d="M78 61V32h4v29"/><circle cx="80" cy="24" r="19" fill="var(--paper)"/><circle cx="80" cy="24" r="16" stroke="var(--blue)" stroke-width="2.6"/><path d="M76 33V16h5a5 5 0 0 1 0 10h-5" stroke-width="3.4"/><path d="M68 12l24 24" stroke="var(--blue)" stroke-width="2.7"/></g><path d="M46 61h68m-72 0h-6m81 0h6M57 53l5 7 2-9m32 2 2 8 6-6"/>',
  car:'<path d="M7 48h21M16 41h18M19 54h5M9 55h4"/>'+
    '<g transform="rotate(-5 88 44)"><path d="M36 54v-9l4-8 14-2 16-18q2-2 7-2h21q5 0 8 4l14 16 19 5q6 2 6 8v6z" fill="var(--gold)" stroke-width="2.5"/>'+
    '<path d="M63 34l12-14h10v14zm28-14h8l13 14H91Z" fill="var(--paper)"/>'+
    '<path d="M36 47h5m94-4 9 4M93 39h6M45 36l-1 6h-6M32 53h9m99-1h8"/>'+
    [58,124].map(x=>'<circle cx="'+x+'" cy="54" r="10" fill="var(--ink)"/><circle cx="'+x+'" cy="54" r="4.5" fill="var(--paper)"/>').join('')+'</g>'
 };
 return '<svg aria-hidden="true" class="strip-art" viewBox="0 0 160 73" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" fill="none">'+artwork[item]+'</svg>';
}
function exampleStrip(){
 return '<section aria-label="An example loophole" class="comic">'+
   '<div><p>“Keep cars off<br>my lawn.”</p>'+stripArt('lawn')+'</div>'+
   '<div><p>“No <span class="under">parking</span><br>on the lawn.”</p>'+stripArt('sign')+'</div>'+
   '<div><p><em>“I’m on my<br>seventh lap.”</em></p>'+stripArt('car')+'</div></section>';
}
function board(step,wide=false,unfold=false,portraitView=false){
 const title=step+' of five steps completed';
 if(!wide)return '<div role="img" aria-label="'+title+'" class="track">'+Array.from({length:6},(_,n)=>
    '<span class="'+(n===step?'current':n<step?'taken':'')+'">'+(n===step?portrait('B'):n===0?'Start':n)+'</span>').join('')+'</div>';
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
 const pieceMark=unfold?'<path d="'+shapes.search+'" stroke="var(--ink)" fill="none" stroke-width="2.2" stroke-linecap="round" transform="scale(1.25) translate(-12 -12)"/>':
   '<text x="0" y="8" text-anchor="middle" fill="var(--ink)" font-size="23" font-weight="800">'+step+'</text>';
 return '<svg class="ribbon'+(portraitView?' vertical':'')+'" viewBox="0 0 '+(portraitView?'206 690':'690 206')+'" role="img" aria-label="'+title+'">'+path+shine+accent+token+
   '<rect x="-21" y="-21" width="42" height="42" rx="6" transform="rotate(45)" fill="var(--gold)" stroke="var(--paper)" stroke-width="7"/><rect x="-21" y="-21" width="42" height="42" rx="6" transform="rotate(45)" fill="var(--gold)" stroke="var(--ink)" stroke-width="2"/>'+pieceMark+'</g></svg>';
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
      '<circle cx="'+a+'" cy="'+b+'" r="3.15" fill="'+(on?gold:paper)+'" stroke="'+blue+'" stroke-width="1.7"/>');
    pins.push('<g transform="translate('+x+' '+y+')" role="button" tabindex="0" aria-label="'+name+'" aria-pressed="'+on+'" data-act="pin" data-id="'+id+'" style="cursor:pointer;touch-action:manipulation">'+
      '<title>'+name+'</title><circle r="34" fill="transparent"/>'+
      (on?'<circle r="25" fill="'+gold+'"/>':'')+
      '<path class="pin-disc" d="M-20 0a20 20 0 1 1 40 0a20 20 0 1 1-40 0Z" fill="'+(on?blue:paper)+'" stroke="'+blue+'" stroke-width="2"/>'+
      '<text y="6" text-anchor="middle" font-size="17.5" font-weight="800" letter-spacing="-.4" fill="'+(on?'#FFFFFF':ink)+'" pointer-events="none">'+id+'</text></g>');
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 360" width="100%" role="group" aria-label="Choose a jurisdiction" font-family="Nunito Sans, sans-serif">'+
    worldMap.coast+'<g pointer-events="none">'+lines.join('')+'</g>'+pins.join('')+'</svg>';
}
