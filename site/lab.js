'use strict';
const $ = id => document.getElementById(id);
const range = n => Array.from({length:n},(_,i)=>i);
const hex = (v,d=2) => Number(v).toString(16).toUpperCase().padStart(d,'0');
const bits=(v,w)=> (v&((1<<w)-1)).toString(2).padStart(w,'0');
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const num=(v,min,max)=>Math.round(Math.min(max,Math.max(min,Number(v)||0)));
const signed=(v,w)=>((v&(1<<(w-1))) ? (v&((1<<w)-1))-(1<<w) : v&((1<<w)-1));
function button(label,action,value='',kind='',extra=''){return '<button class="'+kind+'" data-a="'+action+'" data-v="'+esc(value)+'" '+extra+'>'+label+'</button>'}
function input(label,action,value,min,max){return '<label class="control">'+label+'<input type="number" min="'+min+'" max="'+max+'" value="'+value+'" data-input="'+action+'"></label>'}
function textInput(label,action,value){return '<label class="control">'+label+'<input type="text" value="'+esc(value)+'" data-input="'+action+'" spellcheck="false"></label>'}
function group(...s){return '<div class="group">'+s.join('')+'</div>'}
function table(headers,rows){return '<div class="scrolltable"><table><thead><tr>'+headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function svg(body,view='0 0 480 150',label='Signal diagram',cls=''){return '<svg class="board '+cls+'" role="img" aria-label="'+esc(label)+'" viewBox="'+view+'">'+body+'</svg>'}
const field=(k,t)=>'<div class="unit labels">'+k+'</div>'+t;
const slot=(v,i)=>'<span class="cell '+(v?'high':'')+'">'+v+'</span>';
const regs=v=>'<div class="bitrow">'+range(8).map(i=>slot(v>>(7-i)&1,i)).join('')+'</div>';
const chip=v=>'<span class="chip">'+esc(v)+'</span>';
function scenario(title,detail,steps,check,answer){return {title,detail,steps,check,answer}}
const repeat=(n,act,val)=>range(n).map(()=>[act,val]);
const primary=(label,act,disabled=false)=>button(label,act,'','primary',disabled?'disabled':'');
const labs=[];


const projectIndex=6;
const catalog=[
  {
    "slug": "scan-chain-registers",
    "title": "Scan Chain Register Bank"
  },
  {
    "slug": "content-addressable-memory",
    "title": "Content-Addressable Memory"
  },
  {
    "slug": "signed-booth-multiplier",
    "title": "Signed Booth Multiplier"
  },
  {
    "slug": "sar-adc-controller",
    "title": "Successive Approximation ADC Controller"
  },
  {
    "slug": "streaming-histogram",
    "title": "Streaming Histogram Counter"
  },
  {
    "slug": "bresenham-line-engine",
    "title": "Bresenham Line Engine"
  },
  {
    "slug": "windowed-watchdog",
    "title": "Windowed Watchdog Timer"
  },
  {
    "slug": "manchester-codec",
    "title": "Manchester Data Encoder and Decoder"
  },
  {
    "slug": "two-bit-branch-predictor",
    "title": "Two-Bit Branch Predictor"
  },
  {
    "slug": "two-port-packet-switch",
    "title": "Two-Port Packet Switch"
  }
];
const siteURL=i=>"https://thinh-2149.github.io/"+catalog[(i+10)%10].slug+"/";
const sampleDescription="No service command. Fault 2 latches on tick 7 and remains set.";

labs[6]={
 title:'Windowed Watchdog Timer',category:'Timing supervision',stage:'Service window',desk:'Clock and service',
 intro:'A service pulse is legal on ticks 3 through 6. Service too soon or miss the window and the fault stays latched until reset.',
 palette:['#4a2c24','#893f27','#fff4eb','#f6dfc9','#fffaf5','#c3a085','#3e2a21','#685043'],icon:'M8 24a18 18 0 1 1 36 0 M26 24l9-11 M7 28h38',
 init:()=>({t:0,fault:0,cycles:0,serviced:[],msg:'Elapsed time starts at 0. Each button supplies one rising edge.'}),
 act(s,a){if(!['step','service'].includes(a))return;s.cycles++;if(s.fault){s.msg='The fault is latched. Reset the lab to re-arm.';return}const now=s.t+1;if(now>6){s.t=7;s.fault=2;s.msg='Deadline missed on tick 7.'}else if(a==='service'&&now<3){s.t=now;s.fault=1;s.msg='Early service on tick '+now+'.'}else if(a==='service'){s.serviced.push(now);s.t=0;s.msg='Service accepted on tick '+now+'. A new window starts now.'}else{s.t=now;s.msg='Advanced to tick '+s.t+'.'}},
 view(s){const coords=i=>{const a=Math.PI-i*Math.PI/7;return [120+91*Math.cos(a),108-91*Math.sin(a)]};const needle=coords(s.t);return svg(range(8).map(i=>{const [x,y]=coords(i);return '<circle cx="'+x+'" cy="'+y+'" r="10" fill="'+(i===s.t?'var(--accent)':'var(--card)')+'" stroke="var(--edge)"/><text x="'+x+'" y="'+(y+3.6)+'" text-anchor="middle" font-size="10" style="fill:'+(i===s.t?'white':'var(--ink)')+'">'+i+'</text>'}).join('')+'<path class="ink" stroke-width="3" d="M120 108 L'+(120+(needle[0]-120)*.78)+' '+(108+(needle[1]-108)*.78)+'"/><circle cx="120" cy="108" r="5" fill="var(--accent)"/>','0 0 240 125','Watchdog elapsed ticks','dial')+'<div class="panel"><b>Service window · ticks 3–6</b><div class="sub">Ticks 1–2: early service · tick 7: timeout</div></div>'},
 controls(s){return group(primary('Tick ↑','step'),button('Service + tick ↑','service'))+'<p class="hint">Service is evaluated at the incoming edge. From elapsed 2, Service lands on tick 3.</p>'},
 metrics:s=>[['Elapsed',s.t],['Fault',['None','Early','Timeout'][s.fault]],['Services',s.serviced.length]],
 cases:[scenario('Early service','Attempt service on tick 2.',[['step'],['service']],s=>s.fault===1,'Early fault latched at tick 2.'),
 scenario('Both legal edges','Service on tick 3, then on tick 6.',[...repeat(2,'step'),['service'],...repeat(5,'step'),['service']],s=>s.serviced.join(',')==='3,6'&&s.t===0&&s.fault===0,'Both edge services accepted. Elapsed reset to 0.'),
 scenario('Miss the deadline','Clock past tick 6 without servicing.',repeat(8,'step'),s=>s.fault===2&&s.t===7,'Timeout latched on tick 7 and held on tick 8.')]
};
// Drawing helpers. coordinates are fixed in viewBox space and scale with the panel.
const word=(v,w=8)=>bits(v,w).split('');
const line=(x,y,X,Y,cl='rule')=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" class="'+cl+'"/>';
const label=(x,y,t,cl='',anchor='start')=>'<text x="'+x+'" y="'+y+'" class="'+cl+'" text-anchor="'+anchor+'">'+esc(t)+'</text>';
const box=(x,y,w,h,fill,rx=0,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" '+extra+'/>';
const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const graph=(v,content,name,attrs='')=>'<svg viewBox="'+v+'" role="img" aria-label="'+esc(name)+'" class="drawing" '+attrs+'>'+content+'</svg>';
const title=(k,t,d)=>'<div class="headline"><p class="eyebrow">'+k+'</p><h1>'+t+'</h1><p class="lead">'+d+'</p></div>';
const readout=(name,value)=>'<div class="readout"><small>'+name+'</small><strong>'+value+'</strong></div>';
const btn=(name,a,v='',c='',disabled=false)=>button(name,a,v,c,disabled?'disabled':'');
const action=(name,a,off=false)=>btn(name,a,'','action',off);
const play=(name,off=false)=>'<button class="play" data-ui="play" '+(off&&!timer?'disabled':'')+'>'+(timer?'Ⅱ Pause':'▷ '+name)+'</button>';
const note=(a,b)=>'<div class="annotation"><b>'+a+'</b><span>'+b+'</span></div>';
const groupRow=(...a)=>'<div class="row">'+a.join('')+'</div>';
const gridDefs=(id,stroke,s=20)=>'<defs><pattern id="'+id+'" width="'+s+'" height="'+s+'" patternUnits="userSpaceOnUse"><path d="M'+s+' 0H0V'+s+'" fill="none" stroke="'+stroke+'" stroke-width=".7"/></pattern></defs>';
const faces=[];

function polar(cx,cy,r,deg){const a=deg*Math.PI/180;return [cx+r*Math.cos(a),cy+r*Math.sin(a)]}
const arc=(r,a,b)=>{const p=polar(160,151,r,a),q=polar(160,151,r,b);return 'M'+p.join(',')+' A'+r+' '+r+' 0 0 1 '+q.join(',')};
faces[6]=s=>{
 const deg=t=>140+t*260/7;const needle=polar(160,151,91,deg(s.t));
 const ticks=range(8).map(i=>{const a=polar(160,151,104,deg(i)),b=polar(160,151,114,deg(i)),c=polar(160,151,130,deg(i));return line(...a,...b,'dialtick')+label(c[0],c[1]+5,i,'dialnum','middle')}).join('');
 const arcDraw=(a,b,c)=>'<path d="'+arc(104,deg(a),deg(b))+'" stroke="'+c+'" fill="none" stroke-width="12" stroke-linecap="round"/>';
 const dial=graph('0 0 320 294','<defs><radialGradient id="metal"><stop stop-color="#fff6d8"/><stop offset=".83" stop-color="#efe5c4"/><stop offset="1" stop-color="#c4a76e"/></radialGradient></defs>'+dot(160,151,139,'#4c3527')+dot(160,151,134,'url(#metal)')+arcDraw(0,2.35,'#b75a32')+arcDraw(2.65,6.35,'#398677')+arcDraw(6.68,7,'#a22f3a')+ticks+label(160,105,'SERVICE WINDOW','dialface','middle')+'<g class="needle">'+line(160,151,needle[0],needle[1],'pointer')+'</g>'+dot(160,151,8,'#46372c')+label(160,197,['ARMED','EARLY','TIMEOUT'][s.fault],'dialstate','middle')+label(160,217,'tick '+s.t,'dialface','middle'),'Watchdog dial. Service is allowed on incoming ticks three to six.');
 return '<div class="watchface"><div class="watchtitle">'+title('Timing supervision','Windowed watchdog','Service the timer when the next tick falls in the green sector. An early or late pulse latches a fault.')+'</div><div class="watchrig"><aside class="watchnote">'+readout('Elapsed ticks',s.t+' / 7')+note('Incoming edge',s.fault?'Fault latched. Reset to re-arm.':'Service now lands on tick '+(s.t+1)+'.')+'</aside><div class="dialmount">'+dial+'</div><div class="watchbuttons">'+action('Service + tick','service',!!s.fault)+btn('Advance one tick','step','','',!!s.fault)+play('Run clock',!!s.fault)+readout('Accepted services',s.serviced.length)+'</div></div><div class="watchbands"><div><b>01–02</b> Too early</div><div><b>03–06</b> Service allowed</div><div><b>07</b> Timeout</div></div></div>'
};
let index=0,state,timer=null,remaining=0,motion=null,lastCase=null,cursor=null,drag=null;
const model=()=>labs[index],reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function travel(x,y,X,Y,color){return reduce()?'':'<circle cx="'+x+'" cy="'+y+'" r="6" fill="'+color+'"><animate attributeName="cx" from="'+x+'" to="'+X+'" dur=".55s" fill="freeze"/><animate attributeName="cy" from="'+y+'" to="'+Y+'" dur=".55s" fill="freeze"/><animate attributeName="opacity" values="1;1;0" keyTimes="0;0.8;1" dur=".55s" fill="freeze"/></circle>'}
const copy=v=>JSON.parse(JSON.stringify(v));
function apply(a,v){
 const s=state;
 if(index===0){if(a==='trace'){s.traceAt=s.traceFrom=num(v,0,7);s.msg='Tracking the bit in Q'+s.traceAt+'.';return}
 if(a==='shift'&&s.traceAt>=0)s.traceAt--;if(a==='capture'||a==='clear')s.traceAt=s.traceFrom=s.traceFrom??7}
 if(index===1&&a==='queryBit'){model().act(s,'query',s.query^(1<<Number(v)));s.msg='Toggled query bit '+v+'. All eight rows compared the updated key.';return}
 if(a==='photoStep'||a==='photoPick'){const pos=a==='photoStep'?(s.photoNext??0):num(v,0,191);s.photoPos=pos;s.photoNext=(pos+1)%192;const n=photo(pos%16,pos/16|0);model().act(s,'bin',n);model().act(s,'sample');s.msg='Pixel ('+pos%16+', '+(pos/16|0)+') has intensity '+n+'. Bin '+hex(n,1)+' now holds '+s.bins[n]+'.';return}
 if(a==='probe'||a==='probePrev'||a==='probeNext'){s.probe=a==='probe'?num(v,0,7):((s.probe??0)+(a==='probeNext'?1:7))%8;s.msg='Probing bit '+(7-s.probe)+'. Its two half levels are '+s.halves[s.probe].join('')+'.';return}
 if(a==='checkpoint'){if(index===3)s.saved=s.acc;else if(index===7)s.saved=decoded(s).join('');else if(index===9)s.saved=[s.received[0].join(','),s.q[0][0]?.v,s.owners[0]].join('/');return}
 model().act(s,a,v)
}
function stop(){if(timer!==null)clearInterval(timer);timer=null;remaining=0}
function finished(){return (index===2&&state.log.length>=4)||(index===3&&state.log.length>=8)||(index===5&&state.done)||(index===6&&state.fault)||(index===9&&(!state.q.some(v=>v.length)||winners(state).every((i,p)=>i==null||!state.ready[p])))}
function driving(){const plan=({0:['shift',8],2:['step',4],3:['step',8],4:['photoStep',192-(state.photoNext||0)],5:['step',16],6:['step',7],7:['probeNext',8],9:['step',Array.isArray(state.q)?state.q.flat().length:0]})[index];return plan}
function startPlay(){if(timer!==null){stop();motion=null;paint(false);return}const p=driving();if(!p||finished())return;clearReport();remaining=p[1];timer=setInterval(()=>{if(document.hidden){stop();motion=null;paint(false);return}advance(p[0]);if(--remaining<=0||finished()){stop();const live=el.querySelector('[data-ui="play"]');if(live){const panel=document.createElement('template');panel.innerHTML=faces[index](state);const next=panel.content.querySelector('[data-ui="play"]');if(next)live.replaceWith(next)}}},index===4?240:720);motion=null;paint(false)}
function advance(a,v,animate=true){
 const pre=animate?copy(state):null;
 motion=pre?{act:a,pre,moves:[]}:null;
 if(index===9&&a==='step'&&motion){winners(pre).forEach((i,p)=>{if(i!==null&&pre.ready[p])motion.moves.push([i,p,pre.q[i][0].v])})}
 apply(a,v);paint(animate)
}
const el=$('scene');
function paint(animate=true){
 el.innerHTML=faces[index](state);$('status').textContent=state.msg;
 if(!animate||!motion||reduce())return;
 const pre=motion.pre,a=motion.act;
 const effect=(selector,frames,duration=420)=>el.querySelectorAll(selector).forEach(e=>e.animate(frames,{duration,easing:'cubic-bezier(.18,.75,.24,1)'}));
 if(index===0&&a==='capture')effect('.diecase .signal-one,.diecase .signal-zero',[{opacity:.15,transform:'translateY(-8px)'},{opacity:1,transform:'translateY(0)'}]);
 if(index===1&&['query','write','invalidate'].includes(a))effect('.camrow.match .badge',[{opacity:0,transform:'translateX(-11px)'},{opacity:1,transform:'none'}]);
 if(index===2&&a==='step')effect('.tape i',[{transform:'translateX(-65%)',opacity:.25},{transform:'none',opacity:1}]);
 if(index===3&&a==='step')effect('.decisionrail div:nth-child('+state.log.length+')',[{transform:'translateY(-8px)',opacity:.35},{transform:'none',opacity:1}]);
 if(index===4){const n=state.bins.findIndex((v,i)=>v!==pre.bins[i]);if(n>=0){const start=Math.max(2,100*pre.bins[n]/Math.max(4,...pre.bins)),end=Math.max(2,100*state.bins[n]/Math.max(4,...state.bins));effect('.histbin:nth-child('+(n+1)+') span',[{height:start+'%'},{height:end+'%'}],300)}}
 if(index===6&&pre.t!==state.t){const e=el.querySelector('.needle');e.setAttribute('style','transform-origin:160px 151px');effect('.needle',[{transform:'rotate('+((pre.t-state.t)*260/7)+'deg)'},{transform:'rotate(0deg)'}])}
 if(index===7&&pre.probe!==state.probe){effect('.probe',[{transform:'translateX('+(((pre.probe||0)-(state.probe||0))*64)+'px)'},{transform:'none'}])}
 if(index===8&&a==='outcome'){const i=state.pc&3,delta=pre.arr[i]-state.arr[i];if(delta)effect('.stateflag.current span',[{opacity:.1,transform:'translateX('+(delta*35)+'px)'},{opacity:1,transform:'none'}])}
}
function seed(){
 const actions=[
 [['capture']],
 [[0,17],[1,50],[2,42],[3,177],[4,9],[5,42]].flatMap(([r,k])=>[['row',r],['key',k],['write']]).concat([['row',2],['key',42]]),
 [],[['step'],['step']],
 Array.from({length:35},(_,n)=>['photoPick',(n*17)%192]),
 [['step'],['step'],['step']], [['step'],['step']],[],
 [],[['enqueue'],['src',1],['dst',1],['bytes','B1 B2'],['enqueue'],['src',0],['dst',0],['bytes','A1 A2']]
 ];actions[index].forEach(([a,v])=>apply(a,v));if(index===0)apply('trace',7);
 const intros=['A5 is loaded. Shift once and watch Q0 leave while the other seven bits move.','Two rows hold key 42. Try query 17, then return to 42.','Operands −8 and 7 are loaded. Start with decision pair 10.','Two decisions are shown for input 173. Drag the target to restart with a new level.','The chart starts with 35 sampled pixels. Tap the image or scan the plate to add more.','The first three pixels are plotted. Drag endpoint B or draw the rest.','Elapsed time is 2. A service pulse on the next edge lands on legal tick 3.','Probe b7 of A5. Flip either half to remove its transition.','All four counters start at 01. Reveal Taken twice, then Not taken once.','Two packets are queued on independent routes. Pause output 1, then clock the switch.'];
 state.msg=intros[index]
}
function clearReport(){lastCase=null;cursor=null;$('feedback').hidden=true;$('result').textContent='';delete $('result').dataset.pass}
function select(i,hash=true,example=true){stop();drag=null;motion=null;index=(i+10)%10;state=model().init();clearReport();document.body.dataset.lab=index;
 document.title=model().title;$('project').textContent=model().title;$('counter').textContent=(index+1)+' / 10';
 if(example)seed();paint(false);if(hash){try{history.replaceState(null,'','#'+catalog[index].slug)}catch{}}}
function modal(t,body){stop();motion=null;paint(false);$('dialogTitle').textContent=t;$('dialogBody').innerHTML=body;if(!$('modal').open)$('modal').showModal()}
function openCatalog(){modal('All 10 demos','<div class="catalog">'+catalog.map((l,i)=>'<button data-go="'+i+'" '+(index===i?'aria-current="page"':'')+'><img src="'+siteURL(i)+'preview.webp" alt="" width="400" height="155"><b>'+esc(l.title)+'</b></button>').join('')+'</div>')}
function openTests(){modal('Test scenarios',model().cases.map((c,i)=>'<button class="case" data-case="'+i+'"><strong>'+esc(c.title)+'</strong><span>'+esc(c.detail)+'</span></button>').join(''))}
async function openRecord(){
  modal('Recorded RTL samples','<p>Loading the Icarus Verilog trace…</p>');
  try {
    const revision=document.querySelector('meta[name="revision"]').content;
    const response=await fetch('samples.json?revision='+encodeURIComponent(revision));
    if(!response.ok)throw Error('Trace request failed');
    const sample=await response.json();
    if(sample.revision!==revision)throw Error('Trace and page revisions differ');
    if($('dialogTitle').textContent!=='Recorded RTL samples')return;
    $('dialogBody').innerHTML='<p>'+esc(sampleDescription)+'</p>'+table(sample.columns,sample.rows.map(row=>row.map(v=>v.replaceAll('_',' '))))+'<p>Recorded from the SystemVerilog testbench with Icarus Verilog. Each row is a simulator observation.</p>';
  } catch(error) {
    if($('dialogTitle').textContent==='Recorded RTL samples')$('dialogBody').textContent='Could not load this revision’s RTL trace. Close and reopen the sample viewer to retry.';
  }
}
function completeCase(){const c=model().cases[lastCase],ok=c.check(state);$('result').dataset.pass=String(ok);$('result').textContent=c.title+' · '+(ok?'Passed. '+c.answer:'Failed.');cursor=null;$('replay').textContent='Replay one step'}
function chooseCase(j){stop();$('modal').close();lastCase=j;cursor=null;motion=null;state=model().init();for(const [a,v] of model().cases[j].steps)apply(a,v);paint(false);$('feedback').hidden=false;completeCase()}
function replay(){if(lastCase===null)return;const c=model().cases[lastCase];if(cursor===null){state=model().init();cursor=0}const [a,v]=c.steps[cursor++];advance(a,v);if(cursor===c.steps.length)completeCase();else{delete $('result').dataset.pass;$('result').textContent=c.title+' · step '+cursor+' / '+c.steps.length;$('replay').textContent='Next step →'}}
$('record').onclick=openRecord;$('all').onclick=openCatalog;$('tests').onclick=openTests;
$('next').onclick=()=>location.assign(siteURL(index+1));$('prev').onclick=()=>location.assign(siteURL(index-1));$('reset').onclick=()=>select(index,true,false);
$('close').onclick=()=>$('modal').close();$('replay').onclick=replay;$('dismiss').onclick=clearReport;
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if('go' in b.dataset){$('modal').close();location.assign(siteURL(+b.dataset.go));return}if('case' in b.dataset){chooseCase(+b.dataset.case);return}
 if(b.dataset.ui==='play'){startPlay();return}
 if(!b.dataset.a)return;stop();clearReport();advance(b.dataset.a,b.dataset.v);const nb=Array.from(el.querySelectorAll('button[data-a]')).find(x=>x.dataset.a===b.dataset.a&&x.dataset.v===b.dataset.v);if(nb&&!nb.disabled)nb.focus({preventScroll:true})});
el.addEventListener('click',e=>{const stage=e.target.closest('[data-trace]');if(stage){stop();clearReport();advance('trace',stage.dataset.trace)}});
// Preserve native form elements while their values and neighbouring displays change.
function syncNode(node,next){
 if(node.nodeType!==next.nodeType||node.nodeName!==next.nodeName){node.replaceWith(next.cloneNode(true));return}
 if(node.nodeType!==1){if(node.nodeValue!==next.nodeValue)node.nodeValue=next.nodeValue;return}
 const editing=node===document.activeElement&&node.tagName==='INPUT';
 for(const at of [...node.attributes])if(!next.hasAttribute(at.name))node.removeAttribute(at.name);
 for(const at of next.attributes)if(node.getAttribute(at.name)!==at.value)node.setAttribute(at.name,at.value);
 if(node.tagName==='INPUT'&&!editing)node.value=next.value;
 const children=[...next.childNodes];children.forEach((child,i)=>{const old=node.childNodes[i];if(old)syncNode(old,child);else node.append(child.cloneNode(true))});
 while(node.childNodes.length>children.length)node.lastChild.remove()
}
function changeInput(e){
 const box=e.target,k=box.dataset.input;if(!k)return;
 if(box.type==='number'&&(!box.value||!box.validity.valid)){if(e.type==='change'){box.value=num(box.value,+box.min,+box.max)}else return}
 const value=box.value;if(index===9&&k==='bytes'){state.bytes=value;clearReport();return}
 if(Number(value)===state[k])return;
 stop();clearReport();motion=null;apply(k,value);
 const panel=document.createElement('template');panel.innerHTML=faces[index](state);
 syncNode(el.firstElementChild,panel.content.firstElementChild);$('status').textContent=state.msg;
 if(index===1&&!reduce())el.querySelectorAll('.camrow.match .badge').forEach(b=>b.animate([{opacity:.35,transform:'translateX(-8px)'},{opacity:1,transform:'none'}],{duration:300}))
}
document.addEventListener('input',changeInput);
document.addEventListener('change',changeInput);
el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset.input){e.preventDefault();e.target.blur()}});
const point=(e,svg)=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())};
function direct(e,initial){const canvas=el.querySelector('[data-drag]');if(!canvas)return;const p=point(e,canvas),kind=canvas.dataset.drag;let a,v;
 if(kind==='adc'){a='level';v=num((168-p.y)*255/144,0,255)}
 if(kind==='photo'){if(!initial)return;a='photoPick';v=num(Math.floor(p.y/8),0,11)*16+num(Math.floor(p.x/8),0,15)}
 if(kind==='wire'){a='probe';v=num(Math.floor((p.x-16)/64),0,7)}
 if(kind==='raster'){const x=num(Math.floor((p.x-19)/16),0,15),y=num(Math.floor((p.y-19)/16),0,15);if(initial){if(x===state.x0&&y===state.y0)state.pick=0;else if(x===state.x1&&y===state.y1)state.pick=1}a='grid';v=16*y+x}
 if(a&&(!drag||drag.v!==v||initial)){if(drag)drag.v=v;stop();clearReport();advance(a,v,false)}
}
el.addEventListener('pointerdown',e=>{if(!e.target.closest('[data-drag]')||e.button!==0)return;e.preventDefault();drag={id:e.pointerId};el.setPointerCapture(e.pointerId);direct(e,true)});
el.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)direct(e,false)});
for(const event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,e=>{if(drag?.id===e.pointerId)drag=null});
select(projectIndex,false);

