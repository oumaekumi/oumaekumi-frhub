'use strict';
const $=sel=>document.querySelector(sel), $$=sel=>[...document.querySelectorAll(sel)];
const glyphs={
  right:'m9 6 6 6-6 6', back:'m15 6-6 6 6 6', arrow:'M4 12h16m-7-7 7 7-7 7',
  search:'M20.8 20.8 16 16M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
  check:'m5 12 4 4L19 6',close:'M6 6l12 12M6 18 18 6',
  path:'M2 5l6-2 8 2 6-2v16l-6 2-8-2-6 2ZM8 3v16m8-14v16',
  chart:'M4 4v16h17M8 15v-4m5 4V5m5 10V8',
  sound:'M11 4 5 9H2v6h3l6 5V4Zm4 5q3 3 0 6m3-9q6 6 0 12',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
  headphones:'M3 15v-3a9 9 0 0 1 18 0v3M3 13h4v8H5q-2 0-2-2Zm18 0h-4v8h2q2 0 2-2Z',
  mic:'M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6',
  pen:'M14 5l5 5M4 16 17 3q1-1 3 1t1 3L8 20l-5 1Z',
  cards:'m3 16-1-9 9-3m-4 7 12-3 3 11-12 3Z M11 14l5-1m-4 4 3-.6',
  star:'m12 3 2.8 5.8 6.5.9-4.7 4.6 1.1 6.5-5.7-3.1-5.7 3.1 1.1-6.5-4.7-4.6 6.5-.9Z',
  out:'M14 4h6v6m0-6L10 14M9 5H4v15h15v-5',
  target:'M20.5 10A9 9 0 1 1 14 3.2M17 12a5 5 0 1 1-5-5m0 5L22 2m-1 4h-3V3',
  fire:'M11 2c1 6-4 7-3 12-2-1-2-3-2-4C0 18 8 23 12 22s11-5 6-14c0 3-1 4-2 4 1-5-2-8-5-10Z',
  edit:'m4 15 11-11 5 5L9 20l-6 1zM13 6l5 5M14 20h7',
  list:'M9 6h12M9 12h12M9 18h12M3 6h1m-1 6h1m-1 6h1',
  repeat:'M20 10a8.5 8.5 0 1 0 0 5m0-11v6h-6',
  play:'M7 4 20 12 7 20Z',stop:'M5 5h14v14H5Z',down:'m6 9 6 6 6-6',
  zap:'M14 2 4 14h7l-1 8 10-12h-7Z',
  message:'M21 11c0 5-4 9-9 9-2 0-3 0-5-1l-5 2 1.5-5A9.5 9.5 0 1 1 21 11Z M8 11h.1m4 0h.1m4 0h.1'
};
const icon=(i,size=20)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="${['play','stop','fire'].includes(i)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[i]}"/></svg>`;
const spot=(i)=>`<i class="spot" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*50}%" aria-hidden="true"></i>`;
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const link=(url,title,c='')=>`<a class="${c}" href="#${url}">${title}</a>`;
const ext=(url,t,c='text')=>`<a class="${c}" rel="noopener noreferrer" href="${esc(url)}" target="_blank">${t} ${icon('out',15)}</a>`;
const btn=(a,t,c='soft',v='',title='')=>`<button type="button" data-action="${a}" data-v="${esc(v)}" class="${c}" ${title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':''}>${t}</button>`;
const say=(s,c='')=>btn('say',icon('sound',18),'speak '+c,s,'播放 '+s);
const pad=n=>String(n).padStart(2,'0');
const day=(offset=0)=>{const d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')};
const storageKey='frhub-v1';
let state={current:0,goal:20,rate:1,done:[],days:{},saved:[],srs:{},wrong:[],draft:{},scores:{},steps:{},learned:[]};
let canStore=true;
try{Object.assign(state,JSON.parse(localStorage.getItem(storageKey))||{})}catch{canStore=false}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{canStore=false;notify('无法保存记录，请检查浏览器存储权限')}}
let timeout;
function notify(s){const el=$('#toast');el.textContent=s;el.classList.add('show');clearTimeout(timeout);timeout=setTimeout(()=>el.classList.remove('show'),2700)}
const words=lessons.flatMap(l=>l.words.map(([fr,zh],n)=>({fr,zh,l:l.id,id:l.id*6+n})));
const due=()=>words.filter(w=>state.srs[w.id]?.due<=day());
const group=i=>lessons.slice(i*8,i*8+8);
const done=id=>state.done.includes(id);
const streak=()=>{let d=0,i=state.days[day()]?0:1;while(state.days[day(-i++)])d++;return d};
let [page,arg,sub]=[], level=lessons[state.current].level;
const nav=[['home','今日学习'],['catalog','课程地图'],['practice','专项训练'],['exam','等级考试'],['library','资料库']];
const allTabs=['词汇','情景对话','语法','听写','口语与写作','随堂测验'];
const main=$('#main'),dialog=$('#dialog');
function header(){
  const current=({lesson:'catalog',guide:'library',sounds:'practice',cards:'practice',review:'practice'})[page]||page;
  $('#bar').innerHTML=link('home','<img src="assets/brand.svg" width="38" height="35" alt=""><strong>FrHub</strong><b>法语自习室</b>','brand')+
  '<nav>'+nav.map(([h,t])=>link(h,t,h===current?'active':'')).join('')+'</nav><div class="tools">'+
  btn('search',icon('search',22),'round','','搜索课程和词汇 (/)')+'<span class="divider"></span>'+
  btn('stats',icon('fire',19)+'<b>'+streak()+'</b> 天','streak','','连续学习与学习记录')+
  btn('settings',spot(11),'avatar','','学习设置')+'</div>';
}
function levelPicker(route,i=level){
  return '<div class="levels">'+levels.map((s,n)=>link(route+'/'+s,`<strong>${s}</strong><span>${names[n]}</span>`,n===i?'selected':'')).join('')+'</div>';
}
function heading(t,small='',action=''){return `<div class="heading"><div><h1>${t}</h1>${small?'<p>'+small+'</p>':''}</div>${action}</div>`}
const tag=(i,c='')=>`<span class="tag ${c}">${levels[i]} ${names[i]}</span>`;
const label=(i,t,right='')=>`<div class="row title"><h2>${icon(i,23)}${t}</h2>${right}</div>`;
const rowLink=(to,t)=>link(to,t+icon('right',16),'minor');
function lessonList(i,limit=8,first=0){
  return '<div class="lesson-list">'+group(i).slice(first,first+limit).map(l=>{
    const isDone=done(l.id),current=l.id===state.current&&!isDone;
    return link('lesson/'+l.id,`<div class="tile-img">${spot(l.img)}</div><div class="ltext"><small>LEÇON ${pad(l.n)}</small><h3>${l.title}</h3><span lang="fr">${l.fr}</span></div><div class="tail">${isDone?'<em>已完成</em>':current?'<em>'+(state.steps[l.id]!=null?'学习中':'当前课程')+'</em>':''}<span class="time">${icon('clock',15)} ${minutes[l.level]} 分钟</span><i class="go">${icon(isDone?'check':current?'play':'right',current?16:19)}</i></div>`,'lesson-row '+(current?'current':isDone?'complete':''))
  }).join('')+'</div>';
}
function week(){
 const monday=(new Date().getDay()+6)%7;
 return '<div class="week">'+Array.from('一二三四五六日').map((d,i)=>{
  const date=day(i-monday),sec=state.days[date]||0;
  return `<div class="${i===monday?'today':''}" title="${date} · ${Math.floor(sec/60)} 分钟"><small>${d}</small><span class="${sec>=state.goal*60?'met':sec?'started':''}">${sec>=state.goal*60?icon('check',15):date.slice(-2).replace(/^0/,'')}</span></div>`
 }).join('')+'</div>';
}
function daily(){
 const m=Math.floor((state.days[day()]||0)/60);
 return `<section class="panel daily">${label('target','今日目标',btn('settings',icon('edit',16),'round','','调整每日目标'))}
 <div class="today-numbers"><div class="ring" style="--pct:${Math.min(100,m/state.goal*100)}%"><div><strong>${m}<small> / ${state.goal}</small></strong>分钟</div></div>
 <div class="metrics"><span>已学词汇 <b>${state.learned.length} <small>个</small></b></span><span>完成课程 <b>${state.done.length} <small>课</small></b></span><span>待复习 <b>${due().length} <small>个</small></b></span></div></div>${week()}</section>`
}
const drills=[['sounds','语音入门','sound','字母、音标与听辨'],['cards','单词闪卡','cards','翻面回忆，间隔复习'],['listen','听力听写','headphones','逐句慢放，核对原文'],['speak','口语跟读','mic','听后模仿，录音对比'],['review','错题回顾','repeat','重做答错的题目'],['write','写作练习','pen','按场景写作并保存草稿']];
function drillGrid(compact=false){
 return '<div class="drills '+(compact?'compact':'')+'">'+drills.slice(0,compact?4:6).map(([route,t,ic,info],n)=>link(route==='listen'?'lesson/'+state.current+'/3':['speak','write'].includes(route)?'lesson/'+state.current+'/4'+(route==='write'?'/write':''):route,icon(ic,compact?22:27)+'<div><b>'+t+'</b>'+(compact?'':'<p>'+info+'</p>')+'</div>','tone'+n)).join('')+'</div>'
}
function home(){
 const l=lessons[state.current],i=l.level,first=Math.max(0,Math.min(4,l.n-2));
 const fr=l.fr.replace(/ ([?!])/g,'\u00a0$1');
 return `<section class="hero">
 <div class="hero-copy"><div class="eyebrow">${tag(i)}<span>LEÇON ${pad(l.n)}</span></div>
 <div class="phrase ${fr.length>12?'smaller':''}"><h1 lang="fr">${fr}</h1>${say(l.fr)}</div>
 <div class="hero-topic"><b>${l.title}</b><span></span>${icon('clock',16)} ${minutes[i]} 分钟</div>
 <div class="hero-cta">${link('lesson/'+l.id,(done(l.id)?'复习本课':state.steps[l.id]!=null?'继续学习':'开始学习')+icon('arrow',21),'primary')} ${link('sounds',icon('sound',19)+' 语音入门','ghost')}</div></div></section>
 <div class="homegrid"><section class="panel route">
 ${label('path','学习路线',rowLink('catalog/'+levels[i],'全部课程'))}
 ${levelPicker('home',i)}
 ${lessonList(i,4,first)}
 </section><aside>${daily()}<section class="panel quick">${label('zap','专项训练',rowLink('practice','更多'))}${drillGrid(true)}</section>
 ${link('guide',spot(10)+'<b>法语自学指南</b>'+icon('right'),'panel guide-link')}</aside></div>`
}
function catalog(){
 let count=group(level).filter(l=>done(l.id)).length;
 return heading('课程地图','按 CEFR 六级选课，每级 8 节原创微课。',rowLink('guide','教材与路线'))+
 levelPicker('catalog')+`<section class="panel band">${spot([0,7,10,8,9,1][level])}<div><h2>${levels[level]} · ${guide[level][0]}</h2><p>${guide[level][2]}</p></div><div><b>${count} / 8 课</b><progress value="${count}" max="8"></progress></div></section>`+
 lessonList(level)+link('exam/'+levels[level],'进入本级测评 '+icon('arrow'),'primary bottom');
}
function practice(){
 return heading('专项训练','按当前课练听说写，或自选级别和主题。',rowLink('review','我的错题 · '+state.wrong.length))+
 drillGrid()+`<div class="heading"><h2>选择练习课程</h2>${rowLink('cards/saved','收藏词汇 · '+state.saved.length)}</div>`+levelPicker('practice')+
 '<section class="panel">'+group(level).map(l=>`<div class="practice-row"><b>${pad(l.n)}　${l.title}</b><div>${[0,1,2,3,4,5].map((n)=>link('lesson/'+l.id+'/'+n,['词汇','对话','语法','听写','表达','测验'][n],'text')).join('')}</div></div>`).join('')+'</section>';
}

function wordButton(id){return btn('star',icon('star'),state.saved.includes(id)?'round starred':'round',id,state.saved.includes(id)?'移出收藏':'收藏词汇')}
const taskText=(i)=>['说清人物和地点，检查冠词与动词。','核对时态和性数配合，加入时间或顺序词。','先交代背景，再写细节、理由和结果。','明确立场，用例子支持，并回应相反观点。','区分事实和观点，重组信息，检查段落衔接。','检查语域、语气、指代及论证中的隐含前提。'][i];
function outputs(l){
 const text=state.draft[l.id]||'';
 return `<div class="split"><div><h3>跟读与录音</h3><p class="muted">听一句，跟读，再录下自己的表达。</p>${l.talk.map(([fr])=>`<div class="line">${say(fr)}<span lang="fr">${fr}</span></div>`).join('')}
 <div class="buttons">${btn('record',icon('mic')+'开始录音','soft')}<div id="playback"></div></div><p class="note">录音仅在本页回放，离开后清除。需要麦克风权限，最长 2 分钟。</p></div>
 <div id="writing"><h3>写作任务</h3><p>${l.task}</p><textarea id="draft" lang="fr" placeholder="Écrivez ici…" maxlength="15000">${esc(text)}</textarea>${accents()}<div class="row note"><span id="wc">${wordcount(text)} 词</span>草稿保存在本机</div>
 <p class="callout">自查　${taskText(l.level)}</p></div></div>`
}
const wordcount=s=>s.trim()?s.trim().split(/\s+/).length:0;
const accents=()=>'<div class="accents">'+Array.from('àâçéèêëîïôœùûü').map(c=>btn('accent',c,'',c)).join('')+'</div>';
function lesson(){
 const l=lessons[+arg];if(!l)return catalog();
 const n=Math.max(0,Math.min(5,Number(sub??state.steps[l.id]??0)||0));
 state.current=l.id;state.steps[l.id]=n;level=l.level;save();
 const url='lesson/'+l.id+'/';
 let body='';
 if(n===0) body=`<div class="row"><h3>核心词汇 · 6</h3>${rowLink('cards/lesson/'+l.id,'闪卡练习')}</div><div class="vocab">${l.words.map(([fr,zh],i)=>`<div class="word">${say(fr)}<div><strong lang="fr">${fr}</strong><p>${zh}</p></div>${wordButton(l.id*6+i)}</div>`).join('')}</div><p class="note">点击小喇叭听发音。收藏的词可以在「专项训练」里单独复习。</p>`;
 if(n===1) body=`<div class="row"><h3>情景对话</h3><div class="buttons">${btn('toggleZh','隐藏中文','soft')}${btn('sequence',icon('play',14)+'连播','soft',l.id)}</div></div>
 ${l.talk.map(([fr,zh],i)=>`<div class="dialogue ${i%2?'b':''}"><b>${i%2?'B':'A'}</b><div><strong lang="fr">${fr}</strong><p class="translation">${zh}</p></div>${say(fr)}</div>`).join('')}`;
 if(n===2) body=`<h2>${l.form}</h2><p class="callout">${l.tip}</p><div class="line">${say(l.talk[1][0])}<div>${l.talk[1][0]}<p class="muted">${l.talk[1][1]}</p></div></div><hr><h3>选一选</h3><div id="mini"></div>`;
 if(n===3) body=`<div class="row"><h3>逐句听写</h3>${btn('toggleZh','显示中文提示','soft')}</div>${l.talk.map(([fr,zh],i)=>`<div class="dict"><div class="buttons"><b>${pad(i+1)}</b>${say(fr)} ${btn('slow','慢放','text',fr)}</div><span class="translation muted" hidden>${zh}</span><input type="text" lang="fr" autocapitalize="off" placeholder="听完后写下法语…" autocomplete="off" spellcheck="false">${btn('dict','核对','soft',i)}<div class="result" role="status"></div></div>`).join('')}<p class="note">忽略大小写和句末标点，保留重音符号。可按回车核对。</p>`;
 if(n===4)body=outputs(l);
 if(n===5)body='<div id="quiz"></div>';
 return `${link('catalog/'+levels[level],icon('back',16)+' 返回 '+levels[level]+' 课程','minor')}
 <section class="lesson-heading">${spot(l.img)}<div><small>LEÇON ${pad(l.n)}　·　${levels[level]}</small><h1>${l.title}</h1><span lang="fr">${l.fr}</span></div>${btn('rate',state.rate+'× 语速','soft')}</section>
 <div class="tabs">${allTabs.map((t,i)=>link(url+i,t,n===i?'selected':'')).join('')}</div>
 <section class="panel unit">${body}</section>
 <div class="row unit-footer">${n?link(url+(n-1),icon('back',17)+' '+allTabs[n-1],'minor'):'<span></span>'}
 ${n<5?link(url+(n+1),'下一步 · '+allTabs[n+1]+icon('arrow'),'primary'):''}</div>`
}
function markWord(id){
 if(!state.learned.includes(id))state.learned.push(id);
 if(!state.srs[id])state.srs[id]={stage:0,due:day(1)};
}
function complete(l){
 if(!done(l.id))state.done.push(l.id);
 l.words.forEach((_,i)=>markWord(l.id*6+i));
 state.steps[l.id]=0;
 const next=lessons.slice(l.id+1).find(x=>!done(x.id))||lessons.find(x=>!done(x.id));
 state.current=next?.id??l.id;save();return next;
}
function soundsPage(){
 const a=Number(arg)||0;
 const group=a===0?alphabet.map((s,i)=>[s,letters[i],'字母名称']):sounds[a-1].slice(1).map(x=>x.split('|'));
 return heading('语音入门',a?'点音标卡听例词，注意目标音在单词中的位置。':'录音以 la lettre（字母）开头，注意听后面的字母名。',btn('ear',icon('headphones')+'听音辨词','primary'))+
 '<div class="tabs">'+['字母表',...sounds.map(g=>g[0])].map((s,i)=>link('sounds/'+i,s,a===i?'selected':'')).join('')+'</div>'+
 `<div class="phones ${a?'':'abc'}">${group.map(([s,f,tip])=>btn('say',`<strong>${a?'/'+s+'/':s+' '+s.toLowerCase()}</strong><b>${a?f:'/'+f+'/'}</b>${a?'<p>'+tip+'</p>':''}${icon('sound',17)}`,'panel phone',a?f:s)).join('')}</div>
 <section class="panel tips"><h3>给中文母语者的提示</h3><p>先分清字母名和词里的读音。同一个字母组合可能表示一个音，如 <b>ou</b> 在 tout 中读 /u/。练习 tu 和 tout 时，保持圆唇，只改变舌位。</p>
 <div class="buttons">${['tu','tout','bon','sans','pain','les amis'].map(s=>btn('say',s+icon('sound',15),'soft',s)).join('')}</div></section>`;
}
const shuffle=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let deck=[],pos=0;
function cards(){
 let i=levels.indexOf(arg);
 if(i===-1)i=level;
 const modes=[['cards/'+levels[i],'分级词卡'],['cards/due','待复习 '+due().length],['cards/saved','收藏 '+state.saved.length]];
 if(arg==='lesson')modes.unshift(['cards/lesson/'+sub,'本课词卡']);
 const data=arg==='due'?due():arg==='saved'?words.filter(w=>state.saved.includes(w.id)):arg==='lesson'?words.filter(w=>w.l===+sub):words.filter(w=>lessons[w.l].level===i);
 deck=shuffle(data);pos=0;
 return heading('单词闪卡','先回忆中文释义，再翻面确认。记住后间隔 1、3、7、14、30 天复习。',arg==='lesson'?rowLink('lesson/'+sub+'/0','返回本课'):rowLink('practice','专项训练'))+
 '<div class="tabs">'+modes.map(([h,s])=>link(h,s,h.split('/')[1]===(arg||levels[i])?'selected':'')).join('')+'</div>'+
 (levels.includes(arg)||!arg?levelPicker('cards',i):'')+'<section id="card" class="panel unit narrow"></section>';
}
function showCard(){
 const w=deck[pos];
 if(!w){$('#card').innerHTML=`<div class="center">${spot(10)}<h2>${pos?'本轮已完成':arg==='due'?'今天没有到期的词卡':'还没有收藏词汇'}</h2><p>在课程中点击星标收藏，或选一个级别开始练习。</p>${pos?btn('newDeck','再练一轮','soft'):link('cards/'+levels[level],'练习 '+levels[level]+' 词卡','soft')} ${rowLink('catalog','选择课程')}</div>`;return}
 $('#card').innerHTML=`<div class="row"><span>${levels[lessons[w.l].level]}　·　${pos+1} / ${deck.length}</span>${wordButton(w.id)}</div>
 <div class="center"><div class="card-word"><h1 lang="fr">${w.fr}</h1>${say(w.fr)}</div>
 <div id="answer">${btn('flip','显示释义','primary')}</div></div>`
}
function flip(){
 const w=deck[pos];
 $('#answer').innerHTML=`<h2>${w.zh}</h2>${rowLink('lesson/'+w.l+'/0','查看原课')}<div class="buttons">${btn('remember','再练一次','soft','no')}${btn('remember','记住了','primary','yes')}</div>`
}
function remember(yes){
 const w=deck[pos++];
 markWord(w.id);
 const item=state.srs[w.id];
 if(yes){item.due=day([1,3,7,14,30][item.stage]);item.stage=Math.min(4,item.stage+1)}
 else{item.stage=0;item.due=day();deck.push(w)}
 save();showCard();
}

let quiz;
function question(id){
 const [n,k]=id.split(':').map(Number),l=lessons[n];
 if(k===6)return {id,kind:'语法与理解',prompt:l.q[0],options:shuffle(l.q.slice(1)),answer:l.q[1],why:l.tip};
 if(k===7){
  const [fr,zh]=l.talk[1];
  return {id,kind:'听句选义',prompt:'这句话表达了什么意思？',audio:fr,options:shuffle([zh,...shuffle(group(l.level).filter(a=>a.id!==n)).slice(0,2).map(a=>a.talk[1][1])]),answer:zh,why:fr};
 }
 const [fr,zh]=l.words[k],hear=k%3===1,reverse=k%3===2,j=+!reverse;
 return {id,kind:hear?'听词辨义':reverse?'汉译法':'法译汉',prompt:hear?'选择听到的词义':reverse?zh:fr,audio:hear?fr:'',options:shuffle([l.words[k][j],...shuffle(l.words.filter((_,i)=>i!==k)).slice(0,2).map(w=>w[j])]),answer:l.words[k][j],why:fr+' · '+zh};
}
function startQuiz(mode,ids){
 quiz={mode,items:ids.map(q=>typeof q==='string'?question(q):q),idx:0,results:[]};
 paintQ();
}
function paintQ(){
 const {mode,items,idx}=quiz, q=items[idx],el=$(mode==='mini'?'#mini':'#quiz');
 if(!q){finishQuiz(el);return}
 el.innerHTML=`<div class="row note"><b>${q.kind}</b><span>${idx+1} / ${items.length}</span></div><progress max="${items.length}" value="${idx}"></progress><h2 class="prompt">${q.prompt} ${q.audio?say(q.audio):''}</h2>
 ${q.options.map((t,i)=>btn('choose','<b>'+String.fromCharCode(65+i)+'</b><span>'+t+'</span>','choice',i)).join('')}<div class="result" role="status"></div>`
}
function choose(i){
 const {mode,items,idx,results}=quiz,q=items[idx];
 if(results.length>idx)return;
 const win=q.options[i]===q.answer;
 results.push(win);
 const el=$(mode==='mini'?'#mini':'#quiz');
 el.querySelectorAll('.choice').forEach((e,j)=>{e.disabled=true;if(q.options[j]===q.answer)e.classList.add('good');else if(j===i)e.classList.add('bad')});
 if(q.id){
  if(!win&&!state.wrong.includes(q.id))state.wrong.push(q.id);
  if(win)state.wrong=state.wrong.filter(x=>x!==q.id);
  save();
 }
 el.querySelector('.result').innerHTML=`<p class="callout ${win?'':'incorrect'}"><b>${win?'回答正确':'正确答案为 '+q.answer}</b><br>${q.why}</p>${mode==='mini'?'':btn('next',idx===items.length-1?'查看结果':'下一题 '+icon('arrow',18),'primary')}`;
}
function finishQuiz(el){
 const {mode,items,results}=quiz;
 const score=results.filter(Boolean).length;
 if(!items.length){el.innerHTML='<div class="center">'+spot(10)+'<h2>暂时没有错题</h2><p>答错的课内题与分级题会出现在这里。</p>'+link('exam','前往测评','soft')+'</div>';return}
 let tail='',message='';
 if(mode==='lesson'){
  const l=lessons[+arg];
  if(score>=4){
   const next=complete(l);message='本课已完成，词汇已加入复习计划。';
   tail=next&&next.level===l.level?link('lesson/'+next.id+'/0','下一课 · '+next.title,'primary'):link('exam/'+levels[level],'进入本级测评','primary');
  }else message='答对 4 题即可完成本课。建议先回看下方错题。';
 }else if(mode==='exam'){
  state.scores[level]=[score,items.length];save();
  message='这是本站短测的原始分，不能换算成 DELF 或 DALF 成绩。';tail=rowLink('exam/'+levels[level],'查看官方样题');
 }else if(mode==='ear'){tail=btn('close','结束听辨','primary')}
 else tail=rowLink('practice','返回专项训练');
 el.innerHTML=`<div class="center"><small>本轮答对</small><h1>${score} / ${items.length}</h1><p>${message}</p><div class="buttons">${btn('retry','再练一次','soft')}${tail}</div></div>`+
 items.map((q,i)=>results[i]?'':`<div class="callout incorrect">${q.audio?say(q.audio):q.prompt}　<b>${q.answer}</b><p>${q.why}</p></div>`).join('');
}
function ear(){
 const i=+arg||0, list=i?sounds[i-1].slice(1).map(s=>s.split('|')):alphabet.map((s,i)=>[s,s,letters[i]]);
 popup('听音辨词','<div id="quiz"></div>');
 startQuiz('ear',shuffle(list).slice(0,6).map(pair=>({kind:'听音练习',prompt:i?'选择例词对应的音或现象':'选择听到的字母',audio:pair[1],answer:pair[0],options:shuffle([pair[0],...shuffle(list.filter(p=>p!==pair)).slice(0,2).map(p=>p[0])]),why:pair[1]+' · '+pair[2]})));
}
function exam(){
 const i=level, c2=i===5, degree=(i<4?'DELF ':'DALF ')+levels[i],score=state.scores[i];
 if(sub==='test')return heading(degree+' · 站内短测','12 题，含词汇、听力和语法。',rowLink('exam/'+levels[i],'退出短测'))+'<section class="panel unit narrow" id="quiz"></section>';
 return heading('等级考试','成人版 DELF A1–B2 与 DALF C1–C2。六张文凭相互独立，可直接选择目标级别。',ext(neea,'中国大陆报名'))+
 levelPicker('exam')+`<div class="examgrid"><section class="panel unit"><small>FRANCE ÉDUCATION INTERNATIONAL</small><h2>${degree} · 官方样题</h2><p>${guide[i][4]}</p><p>下载考生卷和听力文件，按卷面时间作答。再看答案、听力原文和评分表，请老师或语伴评价口语与写作。</p>${ext(samples[i],'打开 '+degree+' 样题','primary')}
 <p class="note">若遇访问验证，请用常规浏览器进入 ${ext('https://www.france-education-international.fr/hub/diplomes-tests','官方考试目录')}，选择 ${degree}，查找 Exemples de sujets。</p>
 <hr><h3>模拟成绩核对</h3><p class="muted">总分至少 50 分，${c2?'两个综合项目各至少 10 分，每项满分 50':'四个单项各至少 5 分，每项满分 25'}。输入按官方标准评出的分数。</p>
 <div class="scores">${(c2?['听说综合','读写综合']:['听力','阅读','写作','口语']).map(k=>`<label>${k}<input type="number" min="0" max="${c2?50:25}" step="any" placeholder=" / ${c2?50:25}"></label>`).join('')}</div><p id="scoreResult" role="status"></p>${ext(scoring,'查看评分规则')}
 </section><aside><section class="panel unit"><h2>本站分级短测</h2><p>从本级课程抽取 12 题，即时解析并收集错题。只检查课内知识，不用于定级。</p>${score?'<p>上次答对 '+score.join(' / ')+'</p>':''}${link('exam/'+levels[i]+'/test','开始短测 '+icon('arrow'),'primary')}</section>
 <section class="panel unit"><h3>本级备考建议</h3><p>${guide[i][3]}</p>${rowLink('catalog/'+levels[i],'练习本级课程')}</section></aside></div>`
}
function libraryPage(){
 const filters=['全部','教材','听读','考级'],i=+arg||0;
 return heading('资料库','按用途查找出版社、分级听读和考试机构的原始资料。',rowLink('guide','查看调研方案'))+
 '<div class="tabs">'+filters.map((t,n)=>link('library/'+n,t,n===i?'selected':'')).join('')+'</div><div class="library">'+
 library.filter(r=>!i||r[0]===filters[i]).map(([type,l,t,d,url])=>ext(url,`<small>${l}　·　${type}</small><h3>${t}</h3><p>${d}</p>`,'panel resource')).join('')+'</div>';
}
function guidePage(){
 return heading('中文母语者的法语学习方案','从第一句问候到独立辩论',rowLink('library','资料库'))+`<article class="panel unit guide">
 <h2>有没有类似《标准日本语》配 JLPT 的路线？</h2>
 <p>可以组合出一条连续路线。用 ${ext(framework,'CEFR')} 描述目标，用学生用书和同版练习册系统推进，用 ${ext(examIntro,'DELF 与 DALF')} 检验听说读写。日语 N5 至 N1 和法语六级没有按序换算关系。</p>
 <p>中文起步建议选外研社《你好！法语》。${ext(library[2][4],'前 3 册')}分别覆盖 A1、A2、B1。${ext(fourth,'第 4 册第二版')}仍在 B1，完成后再接 B2 原版教材。已有其他教材可沿用，按下方任务找缺口。没有必要同时购买几套入门书。</p>
 <p>想按级别设里程碑，可以选终身有效的 DELF 或 DALF。若学校或其他机构指定 ${ext('https://www.france-education-international.fr/test/tcf-tout-public','TCF')} 或 ${ext('https://www.lefrancaisdesaffaires.fr/partenaire/certifier/certifications/test-evaluation-francais/','TEF')}，请对照所需版本和科目。这两种测试的成绩证明有效期为两年。</p>
 <h2>六个阶段怎么衔接</h2>${guide.map(([b,url,goal,task],i)=>`<section><h3>${tag(i)}${ext(url,b)}</h3><p>${goal}</p><p>${task}</p><div class="buttons">${rowLink('catalog/'+levels[i],'课程')}${rowLink('exam/'+levels[i],'考试与样题')}</div></section>`).join('')}
 <h2>第一周，从每天 20 分钟开始</h2><p>周一、周二先练 tu 和 tout、bon 和 pain，再把姓名和城市带进 A1 前两课。周三、周四跟读点餐和问路对话，遮住中文，换一个地点再说一遍。周五听写一句并重做错题。周末用一段没听过的短片检验理解，录一段自我介绍，给语伴写三句话。</p>
 <p>以 5 分钟回忆、10 分钟听读、5 分钟口头或书面输出为起点。时间可在头像中调整。越到高阶越需要整段时间处理长材料。本站 48 节是原创练习，需搭配主教材、真实语料和外部反馈。课数与学习用时不能证明已达到相应级别。</p>
 <h2>什么时候进阶</h2><p>拿一套没做过的官方样题，限时独立完成。记录最弱项目，针对它练习，再换一套验证。每级文凭独立且长期有效，无须逐级报名。报名以 ${ext(neea,'中国教育考试网')} 当期公告为准。</p>
 <p class="note">配音由 ${ext('https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR/siwis/medium','Piper · SIWIS')} 合成。语调和个别音可能有偏差，请结合真人材料。本站只链接教材与官方样题，未收录书页、原版音轨或官方试卷。</p></article>`;
}

let player,seq=0,watch,recorder,recordUrl,recordToken=0;
function quiet(){
 seq++;clearInterval(watch);if(player){player.pause();player.onloadedmetadata=player.onerror=player.onended=null}
 $$('.playing').forEach(x=>x.classList.remove('playing'));window.speechSynthesis?.cancel();
 const b=$('[data-action=sequence]');if(b)b.innerHTML=icon('play',14)+'连播';
}
function speak(text,element,rate=state.rate,after){
 const same=element?.classList.contains('playing')&&element.dataset.action!=='sequence';
 quiet();if(same)return;
 const token=seq,clip=tracks[text];
 element?.classList.add('playing');
 if(after)element.innerHTML=icon('stop',14)+'停止';
 const finish=()=>{if(token!==seq)return;quiet();after?.()};
 const fallback=()=>{
  if(token!==seq)return;
  if(!window.speechSynthesis){notify('音频加载失败，请检查网络后再试');quiet();return}
  const u=new SpeechSynthesisUtterance(text);u.lang='fr-FR';u.rate=rate;u.onend=finish;
  u.onerror=()=>{if(token===seq){quiet();notify('播放失败，请重试或安装法语语音')}};
  speechSynthesis.speak(u);
 };
 if(!clip){fallback();return}
 const [file,start,end]=clip;
 player=new Audio('assets/'+file+'.mp3');
 const audio=player;
 audio.playbackRate=rate;
 audio.onloadedmetadata=()=>{if(token===seq)audio.currentTime=start};
 audio.onerror=fallback;audio.onended=finish;
 audio.play().then(()=>{
  if(token!==seq)return;
  watch=setInterval(()=>{if(audio.currentTime>=end)finish()},24);
 }).catch(e=>{if(!audio.error&&e.name!=='AbortError')fallback()});
}
function endRecord(){
 recordToken++;
 if(recorder){if(recorder.state==='recording')recorder.stop();recorder.stream.getTracks().forEach(t=>t.stop());recorder=null}
 if(recordUrl){URL.revokeObjectURL(recordUrl);recordUrl=null}
}
async function record(b){
 if(recorder?.state==='recording'){recorder.stop();return}
 quiet();endRecord();const token=recordToken;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){notify('当前浏览器不支持录音，请使用支持录音的 HTTPS 页面');return}
 const box=$('#playback');box.innerHTML='';
 let stream;
 try{
  b.disabled=true;
  stream=await navigator.mediaDevices.getUserMedia({audio:true});
  if(token!==recordToken){stream.getTracks().forEach(t=>t.stop());return}
  const parts=[],rec=new MediaRecorder(stream);recorder=rec;
  rec.ondataavailable=e=>parts.push(e.data);
  rec.onstop=()=>{
   stream.getTracks().forEach(t=>t.stop());if(token!==recordToken)return;
   recordUrl=URL.createObjectURL(new Blob(parts,{type:rec.mimeType}));
   box.innerHTML='<audio controls src="'+recordUrl+'"></audio>';b.innerHTML=icon('mic')+'重新录音';
  };
  rec.start();b.innerHTML=icon('stop',16)+'停止录音';
  setTimeout(()=>{if(rec.state==='recording')rec.stop()},120000);
 }catch{stream?.getTracks().forEach(t=>t.stop());notify('无法录音，请检查浏览器麦克风权限。')}finally{b.disabled=false}
}
function popup(t,content){
 dialog.innerHTML=`<div class="row title"><h2>${t}</h2>${btn('close',icon('close'),'round','','关闭')}</div>${content}`;
 dialog.showModal();
}
function settings(){
 popup('学习设置',`<label>每日目标<select id="goal">${[10,15,20,30,45,60,90].map(n=>`<option ${n===state.goal?'selected':''} value="${n}">${n} 分钟</option>`).join('')}</select></label>
 <label>示范语速<select id="rate">${[.65,.8,1,1.15].map(n=>`<option ${n===state.rate?'selected':''} value="${n}">${n}×</option>`).join('')}</select></label>
 <p class="note">${canStore?'学习记录只保存在本浏览器。备份含写作草稿，请妥善保管。':'当前环境无法保存学习记录，请导出备份。'}</p>
 <div class="buttons">${btn('export','导出记录','text')}${btn('import','导入备份','text')}<input type="file" accept=".json" id="backup" hidden></div>
 <hr><div class="row">${rowLink('guide','学习方案与来源')}${btn('save','保存设置','primary')}</div>`)
}
function stats(){
 const total=Object.values(state.days).reduce((a,b)=>a+b,0);
 popup('学习记录',`<p>连续学习 ${streak()} 天，累计 ${Math.floor(total/60)} 分钟。</p>${week()}<hr>${levels.map((s,i)=>`<div class="row bar-stat"><b>${s}</b><progress value="${group(i).filter(l=>done(l.id)).length}" max="8"></progress><span>${group(i).filter(l=>done(l.id)).length} / 8</span></div>`).join('')}
 <p class="note">统计课程、发音、词卡和答题页的活跃时间。离开页面或闲置两分钟后暂停。</p><div class="row">${rowLink('cards/due','待复习 '+due().length)}${rowLink('review','错题 '+state.wrong.length)}</div>`);
}
const fold=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('’',"'").trim();
function search(q=''){
 const term=fold(q), found=lessons.filter(l=>fold([levels[l.level],l.title,l.fr,l.form,l.tip,...l.talk.flat()].join(' ')).includes(term));
 const list=term?words.filter(w=>fold(w.zh+w.fr).includes(term)):[];
 $('#found').innerHTML=found.slice(0,12).map(l=>rowLink('lesson/'+l.id+'/0',levels[l.level]+' · '+pad(l.n)+'　'+l.title+'　'+l.fr)).join('')+
 list.slice(0,20).map(w=>rowLink('lesson/'+w.l+'/0',w.fr+'　'+w.zh)).join('')||'<p>没有匹配项，请尝试其他关键词。</p>';
}
function render(){
 quiet();endRecord();if(dialog.open)dialog.close();
 [page,arg,sub]=location.hash.slice(1).split('/');
 const views={home,catalog,practice,lesson,cards,sounds:soundsPage,library:libraryPage,guide:guidePage,exam,review:()=>heading('错题回顾','重新答对后自动移出。',rowLink('practice','返回训练'))+'<section id="quiz" class="panel unit narrow"></section>'};
 if(!Object.hasOwn(views,page))page='home';
 const index=levels.indexOf(arg);
 level=index>=0?index:lessons[state.current].level;
 if(page==='home'&&index>=0&&lessons[state.current].level!==level){state.current=(group(level).find(l=>!done(l.id))||group(level)[0]).id;save()}
 if(page==='lesson'&&(!/^\d+$/.test(arg)||!lessons[+arg]))page='catalog';
 if(page==='sounds'&&(!/^\d+$/.test(arg)||+arg>sounds.length))arg='0';
 main.innerHTML=views[page]();header();
 if(page==='cards')showCard();
 if(page==='review')startQuiz('review',state.wrong);
 if(page==='lesson'){
  const n=state.steps[+arg];
  if(n===2)startQuiz('mini',[arg+':6']);
  if(n===5)startQuiz('lesson',shuffle([0,1,2,6,7]).map(k=>arg+':'+k));
 }
 if(page==='exam'&&sub==='test'){
  const ids=shuffle(group(level)).map((l,i)=>l.id+':'+[6,1,6,7,6,7,4,6][i]);
  startQuiz('exam',shuffle([...ids,...shuffle(group(level)).slice(0,4).map((l,i)=>l.id+':'+[0,2,3,5][i])]));
 }
 window.scrollTo({top:0,behavior:'instant'});
 main.focus({preventScroll:true});
 if(location.hash.endsWith('/write'))$('#draft')?.focus();
}
const norm=s=>s.trim().toLowerCase().normalize('NFC').replace(/[’']/g,"'").replace(/[,.!?;:«»"]/g,'').replace(/\s+/g,' ');
function checkDict(b,i){
 const el=b.closest('.dict'),input=el.querySelector('input'),[fr,zh]=lessons[+arg].talk[i];
 const same=norm(fr)===norm(input.value);
 el.querySelector('.result').innerHTML=`<p class="callout ${same?'':'incorrect'}">${same?'听写正确':input.value&&fold(norm(fr))===fold(norm(input.value))?'检查重音符号':'对照原句再试一次'}　<b>${fr}</b><br>${zh}</p>`
}
function checkScores(){
 const el=$('#scoreResult'),v=$$('.scores input'),a=v.map(x=>x.valueAsNumber);
 if(v.some(input=>!input.value||!input.validity.valid)){el.textContent='请填完所有项目，分数需在各项范围内。';return}
 const total=+a.reduce((x,y)=>x+y,0).toFixed(2);
 el.textContent='总分 '+total+' / 100　'+(a.some(x=>x<20/a.length)?'有项目低于最低分':total<50?'总分未达 50':'达到模拟合格线');
}
function validBackup(d){
 const int=(x,n)=>Number.isInteger(x)&&x>=0&&x<n, ids=(a,n)=>Array.isArray(a)&&a.every(i=>int(i,n));
 const map=(x,f)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.entries(x).every(([k,v])=>/^\d+$/.test(k)&&f(+k,v));
 return d&&int(d.current,48)&&ids(d.done,48)&&ids(d.saved,288)&&ids(d.learned,288)&&[10,15,20,30,45,60,90].includes(d.goal)&&[.65,.8,1,1.15].includes(d.rate)
 &&Array.isArray(d.wrong)&&d.wrong.every(x=>typeof x==='string'&&/^([0-9]|[1-3]\d|4[0-7]):[0-7]$/.test(x))
 &&map(d.steps,(k,v)=>k<48&&int(v,6))&&map(d.scores,(k,v)=>k<6&&ids(v,13)&&v.length===2)&&map(d.draft,(k,v)=>k<48&&typeof v==='string')
 &&map(d.srs,(k,v)=>k<288&&int(v.stage,5)&&/^\d{4}-\d\d-\d\d$/.test(v.due))
 &&d.days&&typeof d.days==='object'&&Object.entries(d.days).every(([k,v])=>/^\d{4}-\d\d-\d\d$/.test(k)&&int(v,100000));
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');if(a?.hash&&a.origin===location.origin&&a.pathname===location.pathname&&a.hash===location.hash){e.preventDefault();dialog.close();return}
 const b=e.target.closest('button');if(!b)return;
 const v=b.dataset.v,i=+v;
 switch(b.dataset.action){
  case 'say':speak(v,b);break;
  case 'slow':speak(v,b,.7);break;
  case 'record':record(b);break;
  case 'search':popup('搜索课程与词汇','<input type="search" id="search" autocomplete="off" placeholder="输入中文、法语或级别…" autofocus><div id="found"></div>');search();$('#search').focus();break;
  case 'settings':settings();break;
  case 'stats':stats();break;
  case 'close':dialog.close();break;
  case 'save':state.goal=+$('#goal').value;state.rate=+$('#rate').value;save();dialog.close();if(page==='home')render();if($('[data-action=rate]'))$('[data-action=rate]').textContent=state.rate+'× 语速';notify('已保存设置');break;
  case 'export':{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));a.download='frhub-'+day()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);break}
  case 'import':$('#backup').click();break;
  case 'rate':state.rate=({1:.8,.8:.65,.65:1.15,1.15:1})[state.rate];save();b.textContent=state.rate+'× 语速';break;
  case 'star':{const remove=state.saved.includes(i);if(remove)state.saved=state.saved.filter(x=>x!==i);else state.saved.push(i);save();b.outerHTML=wordButton(i);notify(remove?'已移出收藏':'已加入收藏词卡');break}
  case 'toggleZh':{let hide=!$('.translation').hidden;$$('.translation').forEach(p=>p.hidden=hide);b.textContent=hide?'显示中文':'隐藏中文';break}
  case 'sequence':{if(b.classList.contains('playing')){quiet();break}const lines=lessons[i].talk;let k=0;function next(){if(k<lines.length)speak(lines[k++][0],b,state.rate,next)}next();break}
  case 'dict':checkDict(b,i);break;
  case 'accent':{const d=$('#draft');d.setRangeText(v,d.selectionStart,d.selectionEnd,'end');d.focus();d.dispatchEvent(new Event('input',{bubbles:true}));break}
  case 'flip':flip();break;
  case 'newDeck':deck=shuffle([...new Set(deck)]);pos=0;showCard();break;
  case 'remember':remember(v==='yes');break;
  case 'ear':ear();break;
  case 'choose':quiet();choose(i);break;
  case 'next':quiet();quiz.idx++;paintQ();if(!dialog.open&&$('#quiz').getBoundingClientRect().top<70)$('#quiz').scrollIntoView({block:'center'});break;
  case 'retry':if(quiz.mode==='ear')ear();else{quiz.idx=0;quiz.results=[];paintQ()}break;
 }
});
dialog.addEventListener('close',()=>{quiet();if(!dialog.open)dialog.replaceChildren()});
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
document.addEventListener('input',e=>{
 const x=e.target;
 if(x.id==='draft'){state.draft[arg]=x.value;$('#wc').textContent=wordcount(x.value)+' 词';save()}
 if(x.id==='search')search(x.value);
 if(x.closest('.scores'))checkScores();
});
document.addEventListener('change',async e=>{
 if(e.target.id!=='backup'||!e.target.files.length)return;
 try{
  const data=JSON.parse(await e.target.files[0].text());
  if(!validBackup(data))throw Error();
  if(confirm('用这份备份替换当前学习记录和写作草稿？')){state=data;save();location.hash='home';render();notify('已导入记录')}
 }catch{alert('无法导入，请选择 FrHub 导出的有效 JSON 文件。')}
});
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.closest('.dict'))e.target.closest('.dict').querySelector('[data-action=dict]').click();
 if(e.key==='/'&&!dialog.open&&!e.target.matches('input,textarea,select')){e.preventDefault();$('[data-action=search]').click()}
});
let activeAt=Date.now();
['pointerdown','keydown','scroll','focus'].forEach(t=>window.addEventListener(t,()=>activeAt=Date.now(),{passive:true}));
setInterval(()=>{
 if(document.hidden||Date.now()-activeAt>120000||dialog.open&&quiz?.mode!=='ear'||!['lesson','cards','review','sounds'].includes(page)&&!(page==='exam'&&sub==='test'))return;
 const d=day();state.days[d]=(state.days[d]||0)+1;
 if(state.days[d]%5===1)save()
},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){quiet();if(recorder?.state==='recording')recorder.stop();save()}});
window.addEventListener('pagehide',()=>{quiet();endRecord();save()});
window.addEventListener('hashchange',render);
render();
