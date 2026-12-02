(() => {
  const ink='#e4e2d8', soft='#a6a69e', line='#444443', panel='#1c1c1e';
  const colors=['#79a9ba','#ad99ba','#beaa87','#85a99d'];
  const root=n=>document.querySelector('[data-figure="'+n+'"]');
  const svg=(box,content,label)=>`<svg class="chart-svg" viewBox="0 0 ${box}" role="img" aria-label="${label}">${content}</svg>`;
  const path=(d,stroke=ink,extra='')=>`<path d="${d}" fill="none" stroke="${stroke}" ${extra}/>`;
  const txt=(x,y,s,anchor='start',extra='')=>`<text x="${x}" y="${y}" class="chart-text" text-anchor="${anchor}" ${extra}>${s}</text>`;
  const dot=(x,y,r,fill=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
  const spectrum=id=>`<defs><linearGradient id="${id}" x1="0" y1="1" x2="1" y2="0">${colors.map((c,i)=>`<stop offset="${i/3}" stop-color="${c}"/>`).join('')}</linearGradient></defs>`;
  const pointsToPath=pts=>pts.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ');
  const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
  const axes=[[210,49],[78,278],[342,278]], origin=[210,202];
  const along=(vertex,f)=>origin.map((v,i)=>v+(vertex[i]-v)*f);
  const poly=pts=>pointsToPath(pts)+' Z';
  const radar=values=>axes.map((v,i)=>along(v,values[i]));
  const paradigms=[
    {name:'Classical Control',gpr:[.13,.94,.98],tension:'Known dynamics allow fast, precise feedback. Open-ended instructions require a separate source of semantic understanding.'},
    {name:'Specialist Policy',gpr:[.31,.96,.77],tension:'Dense feedback on a real robot sharpens one skill. Its coverage narrows quickly as the task distribution changes.'},
    {name:'Agentic RUA + Harness',gpr:[.97,.68,.18],tension:'An agent can compose tools for unfamiliar tasks and use existing skills to place an object accurately. Fine positioning is less precise than with a VLA or WAM, and each reasoning or tool call delays the next correction.'},
    {name:'Generalist VLA',gpr:[.22,.86,.74],tension:'A VLA can place and align objects precisely in familiar tasks. Direct action keeps the response fast, but the policy transfers poorly to unfamiliar tasks and settings.'},
    {name:'Explicit WAM',gpr:[.22,.86,.25],tension:'Predicting how an object will move helps a WAM align it precisely in familiar tasks. Transfer to unfamiliar tasks is weak, and generating future frames delays corrections.'},
    {name:'Efficient / Streaming WAM',gpr:[.22,.86,.74],tension:'Streaming predictions shorten the wait for a correction while preserving precise manipulation in familiar tasks. Open-world task generalization remains weak.'},
    {name:'Adaptive Foundation System',gpr:[.90,.87,.89],tension:'This is a design target for the combined system. An agent handles unfamiliar tasks, a VLA or WAM supplies fine control, and a fast feedback loop handles disturbances.'}
  ];
  function picker(label,index) {
    return `<label class="select-label">${label}<select>${paradigms.map((p,i)=>`<option value="${i}" ${index===i?'selected':''}>${p.name}</option>`).join('')}</select></label>`;
  }
  function triangleBase(){
    const grid=[.2,.4,.6,.8,1].map(v=>path(poly(radar([v,v,v])),line,'stroke-width=".85"')).join('');
    return grid+axes.map(v=>path(pointsToPath([origin,v]),line,'stroke-dasharray="2 4"')).join('')+
      txt(210,15,'GENERALIZATION','middle')+txt(210,32,'Cognitive intelligence','middle')+
      txt(78,302,'PRECISION','middle')+txt(78,320,'Physical intelligence','middle')+
      txt(342,302,'REACTIVITY','middle')+txt(342,320,'Temporal intelligence','middle');
  }
  function frontier() {
    const el=root(1);
    el.innerHTML='<div class="diagram-pair"><div class="plot"></div><div>'+picker('Select a paradigm',3)+'<p class="fig-detail" aria-live="polite"></p></div></div>';
    const select=el.querySelector('select');
    function draw() {
      const p=paradigms[select.value], shape=radar(p.gpr);
      const contours=range(10,i=>{
        const f=.12+i*.082,[[ax,ay],[bx,by],[cx,cy]]=radar([f,f,f]);
        return path(`M ${ax} ${ay} Q ${ax-7} ${ay+39*f} ${bx} ${by} Q ${ax} ${by-29*f} ${cx} ${cy} Q ${ax+25*f} ${ay+54*f} ${ax} ${ay}Z`,'#747472','stroke-width=".65" opacity=".55"');
      }).join('');
      el.querySelector('.plot').innerHTML=svg('420 337',spectrum('frontier-rim')+triangleBase()+contours+
        `<path d="${poly(shape)}" fill="url(#frontier-rim)" fill-opacity=".18" stroke="url(#frontier-rim)" stroke-width="2.3"/>`+
        shape.map(v=>dot(...v,3.3)).join(''),'GPR triangle showing the qualitative coverage of the selected paradigm');
      el.querySelector('.fig-detail').textContent=p.tension;
    }
    select.addEventListener('change',draw);draw();
  }
  function breadth(){
    const el=root(2), names=['Generalist Policy','Specialist Policy','Target Frontier'];
    const curves=[x=>.41*Math.exp(-Math.pow((x-.53)/.56,4))+.045,
      x=>.82*Math.exp(-Math.pow((x-.40)/.107,2))+.035,
      x=>.69*Math.exp(-Math.pow((x-.52)/.53,6))+.19];
    const xPos=x=>52+x*562,yPos=y=>227-y*184;
    const detail=['A generalist covers a broad range of tasks with a relatively flat mastery profile.','A specialist reaches a higher peak within one skill. Coverage falls away on either side.','The target frontier raises attainable precision across a broad range of tasks.'];
    el.innerHTML='<div class="fig-controls">'+names.map((n,i)=>`<button type="button" aria-pressed="${i===0}">${n}</button>`).join('')+'</div><div class="plot-scroll"></div><div class="fig-detail" aria-live="polite"></div>';
    const buttons=[...el.querySelectorAll('button')];
    function draw(selected) {
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===selected)));
      const grid=range(5,i=>path(`M52 ${43+i*46}H614`,line,'stroke-dasharray="2 5"')).join('');
      const graphs=curves.map((fn,i)=>path(pointsToPath(range(151,j=>[xPos(j/150),yPos(fn(j/150))])),i===selected?'url(#breadth-rim)':soft,`stroke-width="${i===selected?3:1.4}" opacity="${i===selected?1:.7}" ${i===2?'stroke-dasharray="7 6"':''}`)).join('');
      el.querySelector('.plot-scroll').innerHTML=svg('645 275',spectrum('breadth-rim')+txt(52,21,'Physical Mastery &amp; Precision ↑')+grid+path('M52 40V227H617',soft)+graphs+txt(614,255,'Task &amp; Skill Breadth →','end'),'Skill distributions for a generalist, a specialist, and a target frontier');
      el.querySelector('.fig-detail').textContent=detail[selected];
    }
    buttons.forEach((b,i)=>b.addEventListener('click',()=>draw(i)));draw(0);
  }
  function timeline(){
    const el=root(3);
    const lanes=[
      ['Agentic RUA',[[0,70,'Observe'],[70,1500,'Think & Tool Call'],[1500,2000,'Act']]],
      ['VLA',[[0,70,'Observe'],[70,210,'Infer'],[210,860,'Action Chunk'],[860,930,'Observe'],[930,1070,'Infer'],[1070,1720,'Action Chunk'],[1720,1790,'Observe'],[1790,1930,'Infer'],[1930,2000,'Act']]],
      ['Explicit WAM',[[0,70,'Observe'],[70,1050,'Generate Future Video'],[1050,1370,'Decode'],[1370,2000,'Act']]],
      ['Streaming WAM',[[0,70,'Observe'],[70,350,'Latent'],[350,870,'Action Chunk'],[870,940,'Observe'],[940,1230,'Latent'],[1230,1750,'Action Chunk'],[1750,1820,'Observe'],[1820,2000,'Latent']]]
    ];
    el.innerHTML='<div class="plot-scroll"></div><label class="fig-slider"><span class="readout-label">Physical clock</span><input type="range" min="0" max="2000" step="10" value="500" aria-label="Physical time in milliseconds"><output class="time-readout"></output></label><div class="clock-reads" aria-live="polite"></div><p class="fig-note">Observation Staleness · The scene changes while inference is running. Action Commitment · While a chunk executes, its planned trajectory occupies the correction window.</p>';
    const input=el.querySelector('input'), x=t=>158+t*.253;
    function draw(){
      const t=Number(input.value);
      let chart='';
      for(const tick of [0,500,1000,1500,2000]){
        chart+=path(`M${x(tick)} 35V239`,line,'stroke-dasharray="2 4"')+txt(x(tick),22,tick+' ms','middle');
      }
      const reads=[];
      lanes.forEach(([name,blocks],row)=>{
        const y=51+row*48;
        chart+=txt(3,y+18,name);
        blocks.forEach(([a,b,label])=>{
          const active=t>=a&&(t<b || t===b&&b===2000);
          if(active)reads.push(`<div><span>${name}</span><strong>${label}</strong></div>`);
          const fill=label==='Observe'?'#aba99e':label.startsWith('Act')?'#484849':'#303032';
          chart+=`<rect x="${x(a)}" y="${y}" width="${x(b)-x(a)-1}" height="27" fill="${active?'#545250':fill}" stroke="${active?colors[row]:line}" stroke-width="${active?1.6:.7}"/>`;
          if(x(b)-x(a)>label.length*6.5+7)chart+=txt((x(b)+x(a))/2,y+18,label,'middle','style="font-size:10px;fill:#dad8ce"');
        });
      });
      chart+=path(`M${x(t)} 33V239`,ink,'stroke-width="1"')+dot(x(t),34,3);
      el.querySelector('.plot-scroll').innerHTML=svg('703 250',chart,'Observation, inference, and execution windows for four computational paths over two seconds');
      el.querySelector('output').value=t+' ms';el.querySelector('.clock-reads').innerHTML=reads.join('');
    }
    input.addEventListener('input',draw);draw();
  }
  function landscape(){
    const el=root(4), source=[...document.querySelectorAll('#chapter-5 table:last-of-type')].at(-1);
    const rows=[...source.tBodies[0].rows];
    el.innerHTML='<div class="fig-controls">'+picker('Paradigm A',2)+picker('Paradigm B',5)+'</div><div class="diagram-pair"><div class="plot"></div><div class="matrix-notes" aria-live="polite"></div></div>';
    const selects=[...el.querySelectorAll('select')];
    function draw(){
      let chart=triangleBase();
      const notes=selects.map((sel,slot)=>{
        const n=Number(sel.value), p=paradigms[n], cells=rows[n].cells, shape=radar(p.gpr);
        chart+=`<path d="${poly(shape)}" fill="${colors[slot]}" fill-opacity=".08" stroke="${colors[slot]}" stroke-width="2.1" ${slot?'stroke-dasharray="6 4"':''}/>`;
        chart+=shape.map(v=>slot?`<rect x="${v[0]-2.5}" y="${v[1]-2.5}" width="5" height="5" fill="${colors[slot]}"/>`:dot(...v,3,colors[slot])).join('');
        return `<div class="matrix-entry"><div class="legend"><i class="sample sample-${slot}"></i>${slot?'B':'A'} · ${p.name}</div><div class="models">${cells[1].innerHTML}</div><p><b>Strength</b> ${cells[2].textContent}</p><p><b>Bottleneck</b> ${cells[3].textContent}</p></div>`;
      });
      el.querySelector('.plot').innerHTML=svg('420 337',chart,'Qualitative GPR profiles of the two selected paradigms');
      el.querySelector('.matrix-notes').innerHTML=notes.join('');
    }
    selects.forEach(s=>s.addEventListener('change',draw));draw();
  }
  function loop(){
    const el=root(5),labels=['Large-scale Pretraining','Generalist Foundation','Online Specialist RL & Harness Evolution','Distillation & Skill Composition'];
    const details=['Combine cross-embodiment robot data, human video, and multimodal knowledge to build skill breadth.','Train a foundation policy that can reuse shared priors across tasks.','Use real contact feedback and online reinforcement learning to refine an individual skill and its tools.','Distill specialist proficiency into the general system through skill libraries and composition.'];
    const locations=[[28,32],[322,32],[322,163],[28,163]];
    const routes=['M242 65H318','M433 98V158','M321 195H247','M137 162V102'];
    const names=[['Large-scale','Pretraining'],['Generalist','Foundation'],['Online Specialist RL','& Harness Evolution'],['Distillation','& Skill Composition']];
    const arrow='<defs><marker id="loop-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8" fill="#b4b3a9"/></marker></defs>';
    const drawing=arrow+routes.map(d=>path(d,soft,'class="flow" stroke-dasharray="4 5" marker-end="url(#loop-arrow)"')).join('')+locations.map(([x,y],i)=>
      `<g class="loop-node" tabindex="0" role="button" aria-label="${labels[i]}" aria-pressed="false" data-node="${i}"><rect x="${x}" y="${y}" width="214" height="66" rx="2"/>${txt(x+107,y+29,names[i][0],'middle')}${txt(x+107,y+47,names[i][1],'middle')}</g>`).join('');
    el.innerHTML='<div class="loop-plot">'+svg('562 255',drawing,'Four-stage generalist–specialist learning loop. Select a node to explore its role.').replace('role="img"','role="group"')+'</div><p class="fig-detail" aria-live="polite"></p>';
    const nodes=[...el.querySelectorAll('[data-node]')];
    function activate(i){nodes.forEach((n,j)=>n.setAttribute('aria-pressed',String(j===i)));el.querySelector('.fig-detail').textContent=details[i];}
    nodes.forEach((n,i)=>{n.addEventListener('click',()=>activate(i));n.addEventListener('focus',()=>activate(i));n.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();activate(i);}});});activate(0);
  }
  function episode(){
    const el=root(6);
    const stages=[
      {name:'Free-space Reach',route:'Lightweight VLA',start:0},
      {name:'Occluded Grasp',route:'WAM future prediction',start:.32},
      {name:'Slip Disturbance',route:'Immediate System 0 intervention',start:.60},
      {name:'Failure Recovery',route:'RUA harness replanning',start:.72}
    ];
    const risk=t=>.13+.035*Math.sin(42*t)+.36*Math.exp(-Math.pow((t-.47)/.11,2))+
      .70*Math.exp(-Math.pow((t-.628)/.023,2))+.32*Math.exp(-Math.pow((t-.77)/.12,2));
    const x=t=>23+614*t,y=t=>146-117*risk(t);
    const wave=pointsToPath(range(251,i=>[x(i/250),y(i/250)]));
    el.innerHTML='<div class="plot"></div><label class="fig-slider"><button class="fig-btn" type="button">Play episode</button><input type="range" min="0" max="1000" value="0" aria-label="Grasp and assembly episode progress"><output class="time-readout"></output></label><div class="phase-controls"></div><p class="fig-detail" aria-live="polite"></p>';
    const controls=el.querySelector('.phase-controls');
    controls.innerHTML=stages.map((s,i)=>`<button type="button" data-stage="${i}">${s.name}</button>`).join('');
    const input=el.querySelector('input'),play=el.querySelector('.fig-btn'),phaseButtons=[...controls.children];
    el.querySelector('.plot').innerHTML=svg('665 225',spectrum('risk')+txt(23,17,'Physical Risk &amp; State Uncertainty')+
      [52,99,146].map(h=>path('M23 '+h+'H637',line,'stroke-dasharray="2 5"')).join('')+
      `<path d="${wave} L637 146 H23Z" fill="url(#risk)" fill-opacity=".07"/>`+path(wave,'url(#risk)','stroke-width="2.6"')+
      stages.map((s,i)=>`<rect x="${x(s.start)}" y="166" width="${x(stages[i+1]?.start??1)-x(s.start)-1}" height="13" fill="${colors[i]}" opacity=".6"/>`).join('')+
      '<line class="cursor" y1="29" y2="185" stroke="#d5d4c8"/><circle class="sample-point" r="4" fill="#e4e2d8"/>'+
      txt(23,207,'t = 0')+txt(637,207,'T','end'),'State uncertainty and the corresponding computation route across an episode');
    let raf=0,startTime=0,previous=-1;
    function draw(){
      const t=Number(input.value)/1000, i=stages.findLastIndex(s=>t>=s.start), s=stages[i];
      const c=el.querySelector('.cursor'),d=el.querySelector('.sample-point');
      c.setAttribute('x1',x(t));c.setAttribute('x2',x(t));d.setAttribute('cx',x(t));d.setAttribute('cy',y(t));
      el.querySelector('output').value=Math.round(t*100)+'%';
      if(i!==previous){phaseButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));el.querySelector('.fig-detail').textContent=s.name+' → '+s.route;previous=i;}
    }
    function stop(){cancelAnimationFrame(raf);raf=0;play.textContent='Play episode';}
    function tick(now){input.value=Math.min(1000,(now-startTime)/8);draw();if(+input.value<1000)raf=requestAnimationFrame(tick);else stop();}
    play.addEventListener('click',()=>{if(raf){stop();return;}if(+input.value===1000)input.value=0;startTime=performance.now()-8*input.value;play.textContent='Pause';raf=requestAnimationFrame(tick);});
    phaseButtons.forEach((b,i)=>b.addEventListener('click',()=>{stop();input.value=1000*stages[i].start;draw();}));
    input.addEventListener('input',()=>{stop();draw();});
    new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)stop();}).observe(el);draw();
  }
  function architecture(){
    const el=root(7), layers=[
      ['System 2','Frontier RUA & Harness','< 1 Hz','Runs on low-frequency events. Interprets the task, orchestrates tools, diagnoses failures, and plans over long horizons.'],
      ['Router','Time-aware Adaptive Router','Event-driven','Activates, switches, or interrupts a computation path using state difficulty, expected tool benefit, and time cost.'],
      ['System 1','VLA / Efficient WAM / Specialist','10–50 Hz','Generates short-horizon actions in a mid-frequency feedback loop, invoking efficient prediction or a specialist when needed.'],
      ['System 0','Tactile & Force Feedback','200 Hz – 1 kHz','Reads tactile and force feedback in a hard real-time loop. Applies local corrections and triggers safety interrupts.']
    ];
    el.innerHTML='<div class="layers">'+layers.map(([tag,name,hz],i)=>`<button type="button" aria-pressed="${i===1}"><span class="stage-label">${tag}</span><strong>${name}</strong><span class="stage-label">${hz.replace('<','&lt;')}</span></button><span class="layer-link" aria-hidden="true">↕</span>`).join('')+'<div class="world">Physical World</div></div><p class="fig-detail" aria-live="polite"></p>';
    const buttons=[...el.querySelectorAll('button')];
    function show(i){buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));el.querySelector('.fig-detail').textContent=layers[i][3];}
    buttons.forEach((b,i)=>['focus','pointerenter','click'].forEach(evt=>b.addEventListener(evt,()=>show(i))));show(1);
  }
  function allocator(){
    const el=root(8),mechanisms=[
      {name:'Fast VLA',q:.65,t:.05},
      {name:'Efficient / Streaming WAM',q:.85,t:.40},
      {name:'Frontier RUA + Harness',q:.98,t:2}
    ];
    const presets=[['Stable scene',.1],['Routine manipulation',1],['Tipping glass / sudden slip',2.2]];
    el.innerHTML='<div class="urgency"><label for="urgency">Environmental urgency λ(s)</label><output for="urgency" id="lambda"></output></div><input id="urgency" type="range" min="0" max="2.5" step=".01" value="1"><div class="limits"><span>0.00 s⁻¹</span><span>2.50 s⁻¹</span></div><div class="preset-row">'+presets.map(([n,v])=>`<button type="button">${n} · λ=${v.toFixed(1)}</button>`).join('')+'</div><div class="scores">'+mechanisms.map(m=>`<div class="score"><div class="score-line"><strong>${m.name}</strong><span class="choice-tag" hidden>Optimal choice</span><output></output></div><div class="track"><div></div></div><div class="score-params">Q = ${m.q.toFixed(2)} &nbsp; / &nbsp; τ = ${m.t*1000} ms</div></div>`).join('')+'</div><p class="sr-only" aria-live="polite"></p><p class="fig-note demo-note">* This demonstration uses exponential time discounting and hypothetical parameters to illustrate how sensitivity to delay affects module selection.</p>';
    const input=el.querySelector('input'), rows=[...el.querySelectorAll('.score')],buttons=[...el.querySelectorAll('button')];
    function compute(){
      const lambda=Number(input.value), scores=mechanisms.map(m=>m.q*Math.exp(-lambda*m.t)),winner=scores.indexOf(Math.max(...scores));
      el.querySelector('#lambda').value=lambda.toFixed(2)+' s⁻¹';input.setAttribute('aria-valuetext',lambda.toFixed(2)+' per second');
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(lambda===presets[i][1])));
      rows.forEach((row,i)=>{
        const best=i===winner;row.classList.toggle('winner',best);row.querySelector('.choice-tag').hidden=!best;
        row.querySelector('output').value=scores[i].toFixed(3);row.querySelector('.track div').style.width=(scores[i]*100)+'%';
      });
      el.querySelector('.sr-only').textContent='Highest-utility mechanism: '+mechanisms[winner].name;
    }
    buttons.forEach((btn,i)=>btn.addEventListener('click',()=>{input.value=presets[i][1];compute();}));input.addEventListener('input',compute);compute();
  }
  frontier();breadth();timeline();landscape();loop();episode();architecture();allocator();
})();
