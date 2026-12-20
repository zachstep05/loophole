const shapes={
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
function icon(n){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(n==='add'?3:2)+'" aria-hidden="true"><path d="'+shapes[n]+'"/></svg>'}
function logotype(){
  const tiles={
  L:['1111000','0110000','0110000','0110000','0110000','0110000','0110011','0110011','1111111'],
  O:['0111110','1100011','1100011','1100011','1100011','1100011','1100011','1100011','0111110'],
  P:['1111110','0110011','0110011','0110011','0111110','0110000','0110000','0110000','1111000'],
  H:['1110111','1100011','1100011','1100011','1111111','1100011','1100011','1100011','1110111'],
  E:['1111111','0110011','0110000','0110100','0111100','0110100','0110000','0110011','1111111']};
  let d='';
  [...'LOOPHOLE'].forEach((letter,i)=>tiles[letter].forEach((row,y)=>{
    for(let x=0;x<row.length;x++)if(row[x]==='1'){
      let start=x;while(row[x+1]==='1')x++;
      let length=(x-start+1)*10;
      d+='M'+(i*82+start*10+10)+' '+(10+y*11)+'h'+length+'v11h-'+length+'z';
    }
  }));
  return '<svg class="logo" role="img" aria-label="Loophole" viewBox="0 0 666 139"><defs><linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="109"><stop stop-color="#fff6ce"/><stop offset=".49" stop-color="#ffe9a1"/><stop offset=".50" stop-color="#ffd16e"/><stop offset=".94" stop-color="#ffbd52"/><stop offset=".95" stop-color="#f38942"/></linearGradient><path id="letters" d="'+d+'"/></defs><g stroke-linejoin="miter" stroke="#281337" stroke-width="15"><use href="#letters" y="14"/><use href="#letters"/></g><use href="#letters" fill="#b34342" y="10"/><use href="#letters" fill="#fff9d9"/><use href="#letters" fill="url(#ink)" y="4"/></svg>';
}
function scales(){
 return '<svg class="scales" aria-hidden="true" viewBox="0 0 178 36" fill="#ffe194" stroke="#381b48" stroke-width="2" paint-order="stroke fill"><path d="M11 17h46v2H11z M121 17h46v2h-46z M5 14l4 4-4 4-4-4z M173 14l4 4-4 4-4-4z M87 2h4v4h-4zM87 8h4v20h-4zM72 9h34v3H72zM83 28h12v3H83zM80 31h18v2H80z"/><path d="M67 22l6-11 6 11m20 0 6-11 6 11" stroke="#ffe194" stroke-width="1.7" fill="none"/><path d="M65 21h16v3h-3v2H68v-2h-3zM97 21h16v3h-3v2h-10v-2h-3z"/></svg>'
}
function portrait(team){return '<span aria-hidden="true" class="portrait p'+team+'"></span>'}
function board(step){
  let path='M54 292 H204 A58 58 0 0 0 204 176 H82 A58 58 0 0 1 82 60 H237';
  let points=[[54,292],[207,292],[251,200],[82,176],[54,67],[231,60]];
  let xy=points[step];
  let lines=points.map(([x,y],i)=>'<g transform="translate('+x+' '+y+')" class="tile '+(i<=step?'done':'')+'"><circle cy="4" r="24" fill="#211233"/><circle r="23" class="stone"/><text y="7" text-anchor="middle">'+(i===0?'S':i)+'</text></g>').join('');
  let pin='<g class="pawn" style="transform:translate('+xy[0]+'px,'+xy[1]+'px)"><g class="float"><path fill="#20122b" d="M-24 -22h10v5H14v-5H24v28h-5v6h-9v5H-10v-5h-9V6h-5Z"/><path fill="#ae9bb5" d="M-20 -17h5v5H15v-5h5v17h-40Z"/><path fill="#fff0cb" d="M-19 -6h12v5H7v-5H19v4H11v5H-11v-5h-8ZM-11 6H11v4H6v4H-6v-4h-5Z"/><path fill="#ffbf48" d="M-13 0h5v4h-5zM8 0h5v4H8z"/><path fill="#251735" d="M-4 5h8v4h-8Z"/></g></g>';
  return '<svg class="board" viewBox="-10 0 308 337" role="img" aria-label="'+step+' of five steps completed"><g stroke-linecap="round" fill="none"><path d="'+path+'" stroke="#170f27" stroke-width="28"/><path d="'+path+'" stroke="#776186" stroke-width="20"/><path d="'+path+'" stroke="#c3a4be" stroke-dasharray="4 10" stroke-width="3"/><path d="'+path+'" pathLength="100" stroke="#ffc04f" stroke-width="15" stroke-dasharray="'+[0,23,42,64,81,100][step]+' 100"/></g>'+lines+'<path fill="#ff815f" stroke="#241330" stroke-width="3" d="M251 45V5l28 9-28 10"/><text class="bdlabel" x="198" y="22">FINISH</text><text class="bdlabel" x="28" y="333">START</text>'+pin+'</svg>';
}


// The map is a schematic location picker. Stepped coastlines are drawn from
// hand-traced longitude/latitude outlines, with no political boundary claims.
function worldMap(selected) {
  const locations = [
    // Code, name, longitude, latitude, badge position
    ['US','United States',-99,39,119,132],
    ['CA','Canada',-106,55,197,46],
    ['UK','United Kingdom',-4,56,303,33],
    ['EW','England and Wales',-1,52,298,88],
    ['EU','European Union',12,51,425,46],
    ['FR','France',2,46,349,120],
    ['ZA','South Africa',25,-29,460,292],
    ['IN','India',78,22,480,176],
    ['SG','Singapore',104,1,533,222],
    ['HK','Hong Kong',114,22,577,107],
    ['PH','Philippines',122,13,639,158],
    ['AU','Australia',135,-25,593,295],
    ['NZ','New Zealand',173,-42,692,249]
  ];
  const px = lon => Math.round(360 + lon*1.94);
  const py = lat => Math.round(198 - lat*2.38);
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
      '-85 23 -79 23 -74 20 -78 20','-74 20 -69 20 -68 18 -74 18',
      '-80 8 -75 12 -71 11 -68 12 -61 10 -57 6 -51 4 -49 0 -42 -3 -35 -6 -35 -11 -39 -16 -41 -22 -46 -25 -49 -28 -53 -33 -58 -35 -58 -38 -63 -40 -65 -46 -69 -51 -65 -55 -72 -54 -76 -49 -74 -39 -72 -30 -71 -22 -73 -17 -77 -13 -81 -6 -80 -1 -78 4',
      // Eurasia
      '-9 36 -9 43 -2 43 -5 48 0 49 5 52 8 55 11 54 15 55 21 54 25 59 30 60 23 60 20 65 18 62 17 58 13 56 11 59 6 58 5 62 12 66 20 70 29 71 39 68 40 66 33 66 39 64 44 66 55 68 64 69 67 72 70 73 73 68 78 73 86 73 101 77 112 75 113 72 124 73 130 71 141 73 150 70 163 69 175 69 180 66 172 64 177 62 163 61 159 56 157 51 155 56 158 61 150 60 141 59 136 55 140 51 139 47 133 43 129 42 129 37 126 34 125 39 120 40 122 37 119 36 122 31 120 26 115 22 109 21 106 20 109 15 107 11 105 9 103 12 100 13 100 7 104 2 102 1 99 6 98 12 96 16 94 16 91 22 87 21 85 18 81 15 80 10 77 8 73 15 71 20 68 22 66 25 60 25 56 27 54 26 51 27 49 30 50 25 55 24 57 26 60 22 57 17 52 15 44 12 42 16 39 22 35 29 34 32 36 36 32 36 27 37 26 40 30 41 34 42 39 41 41 43 36 46 32 46 30 45 28 42 24 39 23 36 20 38 19 41 15 44 13 45 15 42 18 40 16 38 12 42 8 44 3 43 1 40 -2 37',
      '-6 50 1 51 0 54 -3 56 -2 59 -6 58 -5 54 -3 53', '-11 51 -9 55 -6 55 -7 51',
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
    // Fill in runs on a four-unit grid to keep the coast readable when scaled.
    const land = Array.from({length:85},()=>new Uint8Array(180));
    for(const shape of shapes){
      const a=shape.split(' ').map(Number),pts=[];
      for(let i=0;i<a.length;i+=2)pts.push([px(a[i]),py(a[i+1])]);
      for(let row=0;row<land.length;row++){
        const line=row*4+2,cross=[];
        for(let i=0,j=pts.length-1;i<pts.length;j=i++){
          const [x,y]=pts[i],[u,v]=pts[j];
          if((y>line)!==(v>line))cross.push(x+(line-y)*(u-x)/(v-y));
        }
        cross.sort((a,b)=>a-b);
        for(let k=0;k<cross.length;k+=2)
          land[row].fill(1,Math.round(cross[k]/4),Math.round(cross[k+1]/4));
      }
    }
    const coast=['','','',''];
    for(let y=0;y<land.length;y++){
      for(let x=0;x<180;x++){
        if(!land[y][x])continue;
        let end=x+1;
        while(land[y][end])end++;
        coast[0]+='M'+x*4+' '+y*4+'h'+(end-x)*4+'v4H'+x*4+'Z';
        for(let k=x;k<end;k++){
          const tone=!land[y-1]?.[k]?1:!land[y+1]?.[k]?2:((k*7+y*17)%41<2?3:0);
          if(tone)coast[tone]+='M'+k*4+' '+y*4+'h4v4h-4Z';
        }
        x=end-1;
      }
    }
    const line=(x,y,w,h)=>'M'+x+' '+y+'l'+w+' '+h;
    let grid='';
    for(let x=0;x<720;x+=48)grid+=line(x,0,0,338);
    for(let y=6;y<338;y+=48)grid+=line(0,y,720,0);
    worldMap.coast='<rect width="720" height="338" fill="#281a42"/><path stroke="#52365e" opacity=".42" d="'+grid+'"/>'+
      '<g shape-rendering="crispEdges"><path fill="#171332" transform="translate(0 5)" d="'+coast[0]+'"/>'+
      coast.map((d,i)=>'<path fill="'+['#56808c','#88b1ad','#3e637a','#638f94'][i]+'" d="'+d+'"/>').join('')+
      '<path fill="#281a42" d="M452 84h10v22h-6v-8h-4zM181 88h10v4h-10zm14 7h6v4h-6z"/></g>'+
      '<g transform="translate(60 276)" fill="#ddaf89" opacity=".7"><circle r="18" stroke="#ab7c9a" stroke-width="2" fill="none"/><path d="M0-30 5-5 26 0 5 5 0 28-5 5-26 0-5-5z"/><path d="M0 0V-30L5-5 26 0ZM0 0V28L-5 5-26 0Z" fill="#95658a"/><circle r="3.5" fill="#291941"/><text text-anchor="middle" y="-35" font-size="14" font-weight="800">N</text></g>';
  }
  const pins=locations.map(([id,name,lon,lat,x,y])=>{
    const on=selected===id,dx=px(lon)-x,dy=py(lat)-y;
    const gold=on?'#fff099':'#ffcf76',path='M-18-16H18V-12H22V12H18V16H-18V12H-22V-12H-18Z';
    return '<g transform="translate('+x+' '+y+')" role="button" tabindex="0" aria-label="'+name+'" aria-pressed="'+on+'" data-act="pin" data-id="'+id+'" style="cursor:pointer;touch-action:manipulation"><title>'+name+'</title>'+
      '<path d="M0 0L'+dx+' '+dy+'" stroke="#221534" stroke-width="5"/><path d="M0 0L'+dx+' '+dy+'" stroke="'+gold+'" stroke-width="2.5"/>'+
      '<circle cx="'+dx+'" cy="'+dy+'" fill="'+gold+'" r="4" stroke="#241535" stroke-width="2"/>'+
      '<rect x="-26" y="-21" width="52" height="42" fill="transparent"/>'+
      (on?'<path d="'+path+'" stroke="#fc829e" stroke-width="12" opacity=".75"/>':'')+
      '<path d="'+path+'" stroke="#1a102a" stroke-width="6" transform="translate(0 2)"/>'+
      '<path d="'+path+'" fill="'+(on?'#ffd35c':'#372246')+'" stroke="'+gold+'" stroke-width="2.5"/>'+
      '<text y="6.5" text-anchor="middle" font-family="monospace" font-size="20" font-weight="900" fill="'+(on?'#311735':'#fff0ca')+'" pointer-events="none">'+id+'</text></g>';
  });
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 338" width="100%" role="group" aria-label="Choose a jurisdiction">'+worldMap.coast+pins.join('')+'</svg>';
}
