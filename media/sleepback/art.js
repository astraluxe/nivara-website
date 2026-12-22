/* SleepBack artwork: same drawings as the app screens and the videos */
const FPS=30;
// SleepBack artwork, same shapes as the approved OpenPencil screens
const C={ink:'#1B2A44',mute:'#566279',paper:'#FFF8EC',coral:'#F2704A',sand:'#F3DDAF',cream:'#FFF3DE'};
const st=(c,w)=>`fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
const HB=["#3F63AB","#2F4C88","#A9C1EA","#FFF3DE","#E3CFA8"];
function hat(sw=0,c=HB,y=86){return `<g transform="translate(130 ${y}) rotate(-4) scale(1.02)">
<path d="M-46 -22 C-45 -58 -30 -92 4 -99 C42 -107 78 -84 91 -42 C93 -35 87 -32 83 -37 C72 -53 60 -60 47 -57 C45 -46 46 -34 46 -22 Q0 -38 -46 -22Z" fill="${c[0]}"/>
<path d="M47 -57 C60 -60 72 -53 83 -37 C87 -32 93 -35 91 -42 C82 -62 66 -74 40 -70 C43 -66 46 -62 47 -57Z" fill="${c[1]}"/><path d="M40 -70 C32 -71 25 -68 20 -62" ${st(c[1],4.5)}/>
${[[-22,-50,4.5],[2,-74,4.5],[10,-46,4.5],[36,-86,4.5],[-14,-80,3.5]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c[2]}"/>`).join('')}
<path d="M-56 -6 Q-57 4 -48 1 Q0 -14 48 1 Q57 4 56 -6 L53 -21 Q51 -28 43 -27 Q0 -42 -43 -27 Q-51 -28 -53 -21Z" fill="${c[3]}"/><path d="M-36 -21 L-38 -9 M-18 -26 L-19 -14 M0 -28 L0 -15 M18 -26 L19 -14 M36 -21 L38 -9" ${st(c[4],3.5)}/>
<g transform="rotate(${sw} 84 -44)"><circle cx="92" cy="-30" r="14" fill="${c[3]}"/><path d="M85 -30 A8 8 0 0 1 91 -37" ${st(c[4],3)}/></g></g>`}
function bear(m,blink=1,sw=0){let f='';const I=C.ink;
if(m==='happy')f=`<path d="M82 141 Q93 127 104 141 M156 141 Q167 127 178 141" ${st(I,5)}/><path d="M118 165 Q130 169 142 165 Q141 181 130 181 Q119 181 118 165Z" fill="${I}"/><ellipse cx="130" cy="176" rx="6" ry="3.2" fill="#FF7A4D"/>`;
else if(m==='asleep')f=`<path d="M82 138 Q93 148 104 138 M156 138 Q167 148 178 138" ${st(I,5)}/><ellipse cx="130" cy="173" rx="5" ry="5.5" fill="${I}"/>`;
else if(m==='worried')f=`<ellipse cx="93" cy="139" rx="7.5" ry="${9.5*blink}" fill="${I}"/><ellipse cx="167" cy="139" rx="7.5" ry="${9.5*blink}" fill="${I}"/>${blink>.5?`<circle cx="95.5" cy="143" r="3" fill="#fff"/><circle cx="169.5" cy="143" r="3" fill="#fff"/>`:''}<path d="M82 122 L98 118 M178 122 L162 118" ${st('#5E3F30',4.5)}/><path d="M121 174 Q130 168 139 174" ${st(I,4.5)}/>`;
else f=`<ellipse cx="93" cy="138" rx="7.5" ry="${9.5*blink}" fill="${I}"/><ellipse cx="167" cy="138" rx="7.5" ry="${9.5*blink}" fill="${I}"/>${blink>.5?`<circle cx="95.5" cy="134" r="3" fill="#fff"/><circle cx="169.5" cy="134" r="3" fill="#fff"/>`:''}<path d="M120 168 Q130 178 140 168" ${st(I,4.5)}/>`;
return `<circle cx="62" cy="88" r="27" fill="#7A5443"/><circle cx="198" cy="88" r="27" fill="#7A5443"/><circle cx="62" cy="90" r="14" fill="#F0B79A"/><circle cx="198" cy="90" r="14" fill="#F0B79A"/>
<ellipse cx="130" cy="140" rx="86" ry="74" fill="#96694F"/><ellipse cx="130" cy="170" rx="38" ry="28" fill="#F6DAC0"/><ellipse cx="130" cy="154" rx="12" ry="8.5" fill="${I}"/><ellipse cx="74" cy="166" rx="15" ry="9" fill="#EE8F6F"/><ellipse cx="186" cy="166" rx="15" ry="9" fill="#EE8F6F"/>${f}${hat(sw)}`}
const BAGS=[[54,290],[206,290],[30,290],[230,290],[54,326],[206,326],[30,326],[230,326]];
function bag(x,y,z=1,rot=0){return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${z})"><rect x="-10" y="-10" width="20" height="26" rx="8" fill="${C.sand}"/><path d="M4 -8 Q9 4 4 15 Q10 14 10 7 L10 -3 Q9 -9 4 -8Z" fill="#DFC48C"/><rect x="-6" y="-13" width="12" height="6" rx="3" fill="#C99C5A"/></g>`}
// bags: [{i, dy, rot, on, rope}]
function balloon(m,bags,o={}){return `<path d="M130 0 C186 0 222 36 218 76 C214 108 178 126 160 142 L100 142 C82 126 46 108 42 76 C38 36 74 0 130 0Z" fill="${C.coral}"/><path d="M130 0 C166 6 186 42 182 78 C178 106 160 126 148 142 L112 142 C100 126 82 106 78 78 C74 42 94 6 130 0Z" fill="#FFC56B"/><path d="M130 0 C148 18 154 48 152 78 C150 106 142 126 138 142 L122 142 C118 126 110 106 108 78 C106 48 112 18 130 0Z" fill="${C.cream}"/>
<path d="M130 0 C186 0 222 36 218 76 C214 108 178 126 160 142 L148 142 C178 118 196 96 196 66 C196 34 170 8 130 0Z" fill="#B8432A" opacity=".16"/>
<path d="M101 142 L76 266 M159 142 L184 266" ${st('#5B4636',4)}/>
${o.bar>0?`<path d="M${130-108*o.bar} 270 L${130+108*o.bar} 270" ${st('#7A5636',6)}/>`:''}
${bags.map(b=>{const[x,y]=BAGS[b.i];return `${b.rope?`<path d="M${x} 270 L${x} ${y-10}" ${st('#7A5636',2.5)}/>`:''}${bag(x+(b.dx||0),y+(b.dy||0),b.z||1,b.rot||0)}`}).join('')}
<g transform="translate(130 ${238+(o.by||0)}) scale(.62) rotate(${o.br||0}) translate(-130 -140)">${(o.who||bear)(m,o.blink??1,o.sw||0)}</g>
<path d="M74 268 L186 268 L177 320 Q175 328 167 328 L93 328 Q85 328 83 320Z" fill="#DBA469"/><path d="M80 292 L180 292 M83 311 L177 311" ${st('#BE8349',3)}/><rect x="66" y="263" width="128" height="15" rx="7.5" fill="#BE8349"/>`}
const PUFF='M18 36 C6 36 0 29 0 22 C0 14 7 9 15 10 C19 3 28 0 36 3 C42 -1 52 1 56 8 C66 5 78 10 80 20 C92 18 100 24 100 30 C100 34 96 36 90 36 Z';
const puff=(x,y,w,op,c='#fff')=>`<path d="${PUFF}" fill="${c}" opacity="${op}" transform="translate(${x} ${y}) scale(${w/100})"/>`;
const T=(x,y,s,txt,o={})=>`<text x="${x}" y="${y}" font-family="${o.f==='F'?'Figtree':'Bricolage Grotesque'}" font-weight="${o.w||700}" font-size="${s}" letter-spacing="${o.ls??(o.f==='F'?0:-s*.03)}" fill="${o.c||C.ink}" text-anchor="${o.a||'start'}" opacity="${o.op??1}">${txt}</text>`;
const ICON={"Today": "M172,72a76.35,76.35,0,0,0-12.36,1A71.93,71.93,0,0,0,104.17,9.83a8,8,0,0,0-9.59,9.58A56.05,56.05,0,0,1,40,88a56.45,56.45,0,0,1-12.59-1.42,8,8,0,0,0-9.59,9.59,72.22,72.22,0,0,0,32.29,45.06A52,52,0,0,0,92,224h80a76,76,0,0,0,0-152ZM37.37,104c.87,0,1.75,0,2.63,0a72.08,72.08,0,0,0,72-72c0-.89,0-1.78,0-2.67a55.64,55.64,0,0,1,32,48.05A76.4,76.4,0,0,0,101,120.78a52.38,52.38,0,0,0-9-.78,51.69,51.69,0,0,0-30,9.59A56.22,56.22,0,0,1,37.37,104Z", "Plan": "M208,28H188V24a12,12,0,0,0-24,0v4H92V24a12,12,0,0,0-24,0v4H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28ZM68,52a12,12,0,0,0,24,0h72a12,12,0,0,0,24,0h16V76H52V52ZM52,204V100H204V204Z", "Skies": "M208,28H48A20,20,0,0,0,28,48V208a20,20,0,0,0,20,20H208a20,20,0,0,0,20-20V48A20,20,0,0,0,208,28Zm-4,24v63.72L186.14,97.86a20,20,0,0,0-28.28,0L52,203.72V52ZM85.66,204,172,117.66l32,32V204ZM76,96a20,20,0,1,1,20,20A20,20,0,0,1,76,96Z", "Me": "M234.38,210a123.36,123.36,0,0,0-60.78-53.23,76,76,0,1,0-91.2,0A123.36,123.36,0,0,0,21.62,210a12,12,0,1,0,20.77,12c18.12-31.32,50.12-50,85.61-50s67.49,18.69,85.61,50a12,12,0,0,0,20.77-12ZM76,96a52,52,0,1,1,52,52A52.06,52.06,0,0,1,76,96Z"};

function eyes(m,x,y,g,c,blink,w,dy=0){const k=y+dy;let f='';
 if(m==='happy')f=`<path d="M${x-g-11} ${y+3} Q${x-g} ${y-11} ${x-g+11} ${y+3} M${x+g-11} ${y+3} Q${x+g} ${y-11} ${x+g+11} ${y+3}" ${st(c,5)}/><path d="M${x-12} ${k+17} Q${x} ${k+21} ${x+12} ${k+17} Q${x+11} ${k+33} ${x} ${k+33} Q${x-11} ${k+33} ${x-12} ${k+17}Z" fill="${c}"/><ellipse cx="${x}" cy="${k+28}" rx="6" ry="3.2" fill="#FF7A4D"/>`;
 else if(m==='asleep')f=`<path d="M${x-g-11} ${y} Q${x-g} ${y+10} ${x-g+11} ${y} M${x+g-11} ${y} Q${x+g} ${y+10} ${x+g+11} ${y}" ${st(c,5)}/><ellipse cx="${x}" cy="${k+25}" rx="5" ry="5.5" fill="${c}"/>`;
 else f=(w?`<circle cx="${x-g}" cy="${y}" r="12" fill="#fff"/><circle cx="${x+g}" cy="${y}" r="12" fill="#fff"/>`:'')+[-g,g].map(q=>`<ellipse cx="${x+q}" cy="${y}" rx="7.5" ry="${9.5*blink}" fill="${C.ink}"/>${blink>.5?`<circle cx="${x+q+2.5}" cy="${y-4}" r="3" fill="#fff"/>`:''}`).join('')+`<path d="M${x-10} ${k+20} Q${x} ${k+30} ${x+10} ${k+20}" ${st(c,4.5)}/>`;return f}
const cs=(f,a)=>`<g fill="${f}">${a.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`,el=(x,y,a,b,f,t='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${t}/>`;
function sheep(m,b=1,sw=0){return cs('#FFFBF3',[[50,126,30],[210,126,30],[58,160,32],[202,160,32],[72,94,30],[188,94,30],[92,186,30],[168,186,30],[130,190,28],[130,130,70]])+el(66,130,23,12,'#33426A','transform="rotate(24 66 130)"')+el(194,130,23,12,'#33426A','transform="rotate(-24 194 130)"')+`<path d="M78 126 C78 98 102 90 130 90 C158 90 182 98 182 126 C182 168 160 194 130 194 C100 194 78 168 78 126Z" fill="#43557F"/>`+cs('#FFFBF3',[[100,98,19],[130,95,22],[160,98,19]])+el(94,160,11,7,'#F0866A')+el(166,160,11,7,'#F0866A')+el(130,154,7,4.5,'#FFC2A6')+eyes(m,130,140,23,'#FFF3DE',b,true,3)+hat(sw,['#FFB938','#E99A1C','#FFE3A6','#F2704A','#CF5531'],88)}
function moon(m,b=1,sw=0){return el(130,140,80,80,'#F4B04A')+`<path d="M134 60 C178 60 212 94 212 136 C212 178 178 212 138 212 C94 212 60 180 60 138 C60 94 92 60 134 60Z" fill="#FFDC82"/>`+el(76,122,8,10,'#F9C865')+el(192,118,9,8,'#F9C865')+el(178,190,8,6,'#F9C865')+el(88,164,14,9,'#FF9E7A')+el(172,164,14,9,'#FF9E7A')+eyes(m,130,142,28,C.ink,b)+hat(sw,['#7A63C7','#5D48A6','#CDBFF4','#FFFBF3','#DAD3EA'],87)}
function cloud(m,b=1,sw=0){return cs('#FFFDF8',[[54,160,38],[206,160,38],[80,120,38],[180,120,38],[130,122,60],[92,182,32],[168,182,32],[130,172,44]])+`<path d="M34 160 Q40 142 58 146 M200 186 Q220 188 224 168" ${st('#D3DDF0',5)}/>`+el(84,162,14,9,'#FFBFA3')+el(176,162,14,9,'#FFBFA3')+eyes(m,130,142,28,C.ink,b)+hat(sw,['#F2704A','#CF5531','#FFC3AC','#FFD98F','#E7B04E'],90)}
const WHO={bear,sheep,moon,cloud};

const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),P=(t,a,b)=>cl((t-a)/(b-a)),L=(a,b,k)=>a+(b-a)*k;
const io=p=>p<.5?8*p**4:1-8*(1-p)**4,out=p=>1-(1-p)**4,inn=p=>p**3,back=p=>{const c=1.35;return 1+(c+1)*(p-1)**3+c*(p-1)**2};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,k)=>{const x=hex(a),y=hex(b);return '#'+x.map((v,i)=>Math.round(L(v,y[i],cl(k))).toString(16).padStart(2,'0')).join('')};
const fmt=d=>{const m=Math.round(d*60);return m<=0?'0h':`${Math.floor(m/60)}h ${String(m%60).padStart(2,'0')}m`};
const TQ=t=>Math.round(t*FPS)/FPS;
const NIGHT=['#5F86B5','#2F5488','#142443','#142443'];
// the approved Today screen (390 x 844) as a phone
function phoneToday(t,o){const d=o.debt,TOPY=372,PX=26,rim=TOPY+d*PX,tc='#E3ECF8',on=TQ(t)>=o.tap,pr=1-.07*Math.exp(-((t-o.tap)**2)/.004),id=o.id||'pt';
 const stars=[[30,250],[330,250],[300,330],[120,420],[360,440],[150,520],[230,300],[210,230],[180,600]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${1.3+(i%3)*.5}" fill="#FFF3D6" opacity="${.65+.35*Math.sin(t*2+i*2)}"/>`).join('');
 const bags=[...Array(Math.ceil(d))].map((_,i)=>({i,rope:1,rot:Math.sin(t*2+i)*3})),wS=192/260;
 const x=a=>o.tapPos?.[a];
 return `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="642">${NIGHT.map((c,i)=>`<stop offset="${[0,.34,.66,1][i]}" stop-color="${c}"/>`).join('')}</linearGradient><clipPath id="${id}c"><rect width="390" height="844" rx="44"/></clipPath></defs>
 <rect x="-10" y="-10" width="410" height="864" rx="54" fill="${C.ink}"/><g clip-path="url(#${id}c)"><rect width="390" height="844" fill="url(#${id}g)"/>${stars}${puff(-30,470,110,.22)}${puff(300,310,130,.25)}
 ${T(34,31,16,'9:41',{f:'F',w:600,c:'#fff'})}<rect x="330" y="20" width="27" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.5"/><rect x="333" y="23" width="18" height="7" rx="2" fill="#fff"/>
 ${T(24,84,18,'You owe',{f:'F',w:600,c:tc})}${T(21,160,80,fmt(o.show??d),{c:'#fff',ls:-3.5})}
 ${[0,2,4,6,8].map(h=>`<rect x="24" y="${TOPY+h*PX-1.5}" width="${h?16:26}" height="3" rx="1.5" fill="${tc}"/>${T(h?50:60,TOPY+h*PX+5,15,h?h+'h':'All paid',{f:'F',w:600,c:tc})}`).join('')}<path d="M96 ${rim} L160 ${rim}" stroke="${tc}" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="1 7"/>
 <g transform="translate(${260-130*wS} ${rim-200+Math.sin(t*1.9)*2.5}) scale(${wS}) rotate(${Math.sin(t*1.3)*1.6} 130 60)">${balloon(o.mood||'asleep',bags,{bar:1,who:o.who,by:Math.sin(t*2.2)*2,br:4,sw:Math.sin(t*2.4)*10})}</g>
 <path d="M0 664 Q0 632 32 632 L358 632 Q390 632 390 664 L390 860 L0 860Z" fill="${C.paper}"/>${T(24,680,15,'Tonight',{f:'F',w:600,c:C.mute})}${T(24,713,30,'Bed by 22:45',{ls:-.6})}${T(24,739,16,'Pays back 45m',{f:'F',w:500,c:C.mute})}
 <g transform="translate(303.5 710) scale(${pr}) translate(-303.5 -710)"><rect x="241" y="684" width="125" height="52" rx="26" fill="${on?C.coral:C.ink}"/>${on?`<path d="M262 710 l6 6 l11 -12" ${st('#fff',3.5)}/>`:''}${T(on?290:303.5,715.5,16,on?'Set':'Remind me',{f:'F',w:600,c:C.paper,a:on?'start':'middle'})}</g>
 ${['Today','Plan','Skies','Me'].map((n,i)=>{const x=67+i*85.3,cc=i?C.mute:C.ink;return `<path d="${ICON[n]}" fill="${cc}" transform="translate(${x-12.5} 762) scale(${25/256})"/>${T(x,802,12,n,{f:'F',w:i?500:700,a:'middle',c:cc})}`}).join('')}<rect x="128" y="830" width="134" height="5" rx="2.5" fill="${C.ink}"/></g>
 ${t>o.tap-.8&&t<o.tap+.6?`<circle cx="${L(380,344,out(P(t,o.tap-.7,o.tap-.1)))}" cy="${L(820,734,out(P(t,o.tap-.7,o.tap-.1)))}" r="${17-4*Math.exp(-((t-o.tap)**2)/.006)}" fill="#fff" stroke="${C.ink}" stroke-width="2.5" opacity="${.88*P(t,o.tap-.7,o.tap-.5)*(1-P(t,o.tap+.3,o.tap+.6))}"/>`:''}`}
