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
