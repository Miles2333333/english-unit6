const $=s=>document.querySelector(s), main=$('main'), modal=$('dialog')
const paths={
book:'M12 6Q8 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q16 3 12 6V21',
test:'M9 5H5V22H19V5H15 M9 3H15V7H9Z M8 14L11 17L16 11',
review:'M3 11A9 9 0 1 1 5 18 M3 4V11H9 M12 7V12L15 14',
list:'M4 4H20V21H4Z M8 4V21 M12 9H16 M12 13H16',
gear:'M10 2H14L15 5L18 6L20 5L22 9L20 11V13L22 15L20 19L17 18L15 19L14 22H10L9 19L6 18L4 19L2 15L4 13V11L2 9L4 5L7 6L9 5Z M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
sound:'M11 4L5 9H2V15H5L11 20Z M15 8Q19 12 15 16 M18 4Q26 12 18 20',
star:'M12 2L15.2 8.4L22 9.5L17 14.4L18.3 21.5L12 18.2L5.7 21.5L7 14.4L2 9.5L8.8 8.4Z',
chat:'M5 18H3V4H21V18H11L5 22Z M8 9H16 M8 13H13',
link:'M10 13Q7 10 11 6L13 4A5 5 0 0 1 20 11L18 13 M14 11Q17 14 13 18L11 20A5 5 0 0 1 4 13L6 11',
order:'M3 6H5M3 12H5M3 18H5M10 6H21M10 12H21M10 18H21',
eye:'M2 12Q12 -3 22 12Q12 27 2 12 M15 12A3 3 0 1 1 9 12A3 3 0 1 1 15 12',
left:'M15 6L9 12L15 18',right:'M9 6L15 12L9 18',close:'M5 5L19 19M5 19L19 5',flag:'M5 22V4Q9 1 14 4L21 4L18 9L21 14Q17 16 12 14Q8 12 5 14'}
function icon(k,n=20){return `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`}
const btn=(a,t,c='',label='')=>`<button class="${c}" data-a="${a}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${t}</button>`
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const today=(d=0)=>{let x=new Date();x.setDate(x.getDate()+d);return x.toLocaleDateString('sv-SE')}
const key='wordscape6v1',groups=['全部词条','梦想职业','规划行动','成长与收获'],labels=['单词学习','单元检测','记忆复习','单词本'],intervals=[10,1440,2880,5760,10080,21600,43200]
let s={r:{},stars:[],days:[],pos:0,order:words.map(w=>w.id),rate:.9},page=0,shown=true,filter=0,query='',quiz=null,tid
try{Object.assign(s,JSON.parse(localStorage.getItem(key)))}catch{}
shown=!s.hide
function toast(msg){clearTimeout(tid);$('#toast').textContent=msg;tid=setTimeout(()=>$('#toast').textContent='',2100)}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{toast('浏览器无法保存进度，请开启本地存储')}}
const record=w=>s.r[w.id],due=()=>words.filter(w=>record(w)?.due<=Date.now()),learned=()=>words.filter(record),wrong=()=>words.filter(w=>record(w)?.wrong),current=()=>words[s.order[s.pos]]
function grade(w,g,test=false){
 const now=Date.now(),r=record(w)||{stage:0,due:0},ready=r.due<=now
 if(g===0){r.stage=0;r.due=now+600000}
 else if(g===1){r.stage=0;r.due=now+3600000}
 else if(ready){r.stage=Math.min(6,r.stage+1);r.due=now+intervals[r.stage]*60000}
 if(test)r.wrong=g===0
 s.r[w.id]=r;if(!s.days.includes(today()))s.days.push(today());save()
}
function pic(w,large=false){
 let id=w.id,n=id<9?3:4,i=id<9?id:(id-9)%16,file=id<9?0:1+Math.floor((id-9)/16)
 return `<div class="pic" role="img" aria-label="情境插图"><i style="background-image:url(art${file}.webp);background-size:${n*100}%;background-position:${i%n*100/(n-1)}% ${Math.floor(i/n)*100/(n-1)}%"></i>${large?`<span class="row">${icon('flag',16)}${groups[w.group]}</span>`:''}</div>`
}
function speak(t){
 if(!window.speechSynthesis)return toast('请用支持英语朗读的浏览器打开')
 speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t.replace(/[\[\]]/g,'').replace('sth','something').replace('…','something').replace('(play)',''));u.lang='en-GB';u.rate=s.rate;u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))toast('未能播放，请检查设备英语语音包')};speechSynthesis.speak(u)
}
const mark=t=>t.replace('[','<mark>').replace(']','</mark>'),star=w=>btn('star:'+w.id,icon('star',25),s.stars.includes(w.id)?'star yellow':'star',s.stars.includes(w.id)?'取消收藏':'收藏单词')
const progress=(i,n)=>`<div class="progress"><div class="track"><div style="width:${100*i/n}%"></div></div><span><b>${i}</b> / ${n}</span></div>`
const title=t=>`<h1 class="row"><span class="unit">Unit 6</span>${t}</h1>`
function face(g){return `<svg width="27" height="27" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="14" cy="14" r="11.5"/><path d="M10 11v1M18 11v1M10 18Q14 ${[13,18,23][g]} 18 18"/></svg>`}
function study(){
 let w=current()
 return `<div class="between"><div>${title('Plan for Yourself')}<p class="sub">人教版 · 八年级上册　｜　第六单元</p></div><div class="row">${btn('order',icon('order')+'<span class="desktop">'+(s.mode||'顺序学习')+'</span>','thin','学习顺序') }${btn('hide',icon('eye')+'<span class="desktop">'+(s.hide?'显示中文':'隐藏中文')+'</span>','thin','切换中文显示')}</div></div>
 ${progress(s.pos+1,s.order.length)}
 <article class="card">${pic(w,true)}<div class="info"><div class="between"><div class="row"><h2 class="word ${w.word.length>11?'long':''}">${w.word}</h2>${btn('voice:'+w.id,icon('sound',24),'speak','朗读单词')}</div>${star(w)}</div>
 <div class="ipa">/${w.ipa}/</div>
 <div class="meaning row"><span class="tag">${w.pos}</span>${shown?w.zh:btn('reveal','查看释义','thin')}</div>
 <div class="context between"><span class="row">${icon('chat',19)}语境例句</span>${btn('sentence',icon('sound'),'','朗读例句')}</div>
 <p class="example">${mark(w.en)}</p>${shown?`<p class="cn">${w.cn}</p><div class="pair row">${icon('link',18)}${w.pair}</div>`:''}</div></article>
 <div class="controls">${['不认识','有点模糊','认识'].map((t,i)=>btn('grade:'+i,face(i)+t,'grade g'+i)).join('')}</div>
 <div class="foot row">${btn('prev',icon('left',16)+'上一个')}<span class="desktop"><kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>　标记熟悉度</span><span>课本 P${w.page}</span>${btn('next','下一个'+icon('right',16))}</div>`
}
function render(){
 let count=0,d=s.days.includes(today())?0:-1;while(s.days.includes(today(d--)))count++
 $('nav').innerHTML=labels.map((l,i)=>btn('page:'+i,icon(['book','test','review','list'][i])+l+(i===2&&due().length?' ('+due().length+')':''),page===i?'active':'')).join('')
 $('#tools').innerHTML=`<span class="row"><svg width="21" height="24" viewBox="0 0 24 26"><path fill="#ff8937" d="M12 1Q12 8 6 10L5 6C-5 21 11 30 19 22Q26 14 17 7L16 12Q17 5 12 1"/><path fill="#ffdc68" d="M12 13Q12 16 9 18C6 24 17 25 16 19Z"/></svg>连续 ${count} 天</span>${btn('settings',icon('gear',22),'','学习设置')}`
 main.innerHTML=page===0?study():page===3?book():quiz?question():page===2?review():setup()
}
function popup(t,body){modal.innerHTML=`<div class="stack"><div class="between"><h2>${t}</h2>${btn('close',icon('close'),'','关闭')}</div>${body}</div>`;modal.showModal()}
function move(n){s.pos=(s.pos+n+s.order.length)%s.order.length;shown=!s.hide;save();render();if(s.auto)speak(current().word)}
function row(w){return `<div class="item between">${btn('open:'+w.id,pic(w)+`<div><b>${w.word}</b><br><small>${w.zh}</small></div>`)}<div class="row"><small class="desktop">${record(w)?when(record(w).due):'未学习'}</small>${btn('voice:'+w.id,icon('sound'),'blue','朗读单词')}${star(w)}</div></div>`}
const pools=()=>[words,words.filter(w=>s.stars.includes(w.id)),wrong(),learned(),...groups.slice(1).map((_,i)=>words.filter(w=>w.group===i+1))]
const names=['全部','收藏','错词','已学',...groups.slice(1)]
function listing(){return pools()[filter].filter(w=>(w.word+w.zh).toLowerCase().includes(query.trim().toLowerCase())).map(row).join('')||'<p class="center muted">暂无符合条件的单词</p>'}
function book(){return title('单词本')+`<div class="panel stack"><input type="search" id="search" placeholder="搜索英文或中文" aria-label="搜索单词"><div class="row wrap">${names.map((n,i)=>btn('filter:'+i,n+' '+pools()[i].length,i===filter?'selected':'muted')).join('')}</div><div class="list">${listing()}</div><p class="muted">补充人名（不计入检测）　Jason /ˈdʒeɪsən/ 贾森　Tina /ˈtiːnə/ 蒂娜</p></div>`}
function when(t){let m=Math.ceil((t-Date.now())/60000);return m<=0?'现在复习':m<60?m+' 分钟后':new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}
function review(){
 let arr=learned().sort((a,b)=>record(a).due-record(b).due)
 return title('记忆复习')+`<div class="panel stack"><div class="stats">${[[due().length,'待复习'],[arr.length,'已学习'],[wrong().length,'错词']].map(([v,t])=>`<div><b class="big">${v}</b><br>${t}</div>`).join('')}</div>
 <div class="note">根据艾宾浩斯遗忘曲线的“先密后疏”思路安排复习。选“不认识”或答错后 10 分钟再练，模糊的词 1 小时后再练。记住后依次间隔 1、2、4、7、15、30 天，之后每 30 天复习。提前练习答对不推迟原计划。</div>
 ${due().length?btn('due','开始到期复习','primary'):arr.length?`<p class="center">暂无到期词条，下次复习时间为 ${when(record(arr[0]).due)}。</p>`+btn('early','提前练习已学词','thin'):btn('page:0','学习单词，生成复习计划','primary')}
 ${arr.length?'<h3>复习安排</h3>'+arr.map(w=>`<div class="between">${btn('open:'+w.id,w.word,'blue')}<span>${when(record(w).due)}</span></div>`).join(''):''}</div>`
}

const modes=['语境选词','拼写填空','看图辨义','混合检测']
let mode=3,range=0,size=10
function setup(){return title('单元检测')+`<div class="panel stack"><h3>选择题型</h3><div class="choices">${modes.map((n,i)=>btn('mode:'+i,n,mode===i?'selected':'')).join('')}</div><h3>检测范围</h3><div class="row wrap">${names.map((n,i)=>btn('range:'+i,n+' '+pools()[i].length,range===i?'selected':'muted')).join('')}</div><h3>题量</h3><div class="row">${[5,10,20,57].map(n=>btn('size:'+n,n===57?'全部':n+' 题',size===n?'selected':'')).join('')}</div><p class="muted">按所选范围随机抽题，每个词出现一次，答错后自动加入错词本。</p>${btn('start','开始检测 · '+Math.min(size,pools()[range].length)+' 题','primary')}</div>`}
function start(arr,m=3){
 if(!arr.length)return toast('所选范围暂无词条')
 quiz={arr:shuffle(arr),i:0,errors:[],mode:m,done:false};prepare();render()
}
function prepare(){let q=quiz,w=q.arr[q.i];if(!w)return
 q.type=q.mode===3?q.i%3:q.mode;q.done=false
 let others=shuffle(words.filter(x=>x!==w&&x.answer!==w.answer)).sort((a,b)=>Number(b.pos===w.pos)-Number(a.pos===w.pos))
 q.options=shuffle([w,...others.slice(0,3)])}
function question(){
 let q=quiz,w=q.arr[q.i],n=q.arr.length,heading=title(page===1?'单元检测':'记忆复习')
 if(!w)return heading+`<div class="panel stack center"><h2>本轮完成</h2><b class="big">${n-q.errors.length} / ${n} 答对</b>${q.errors.length?btn('retry','重练错词','primary')+q.errors.map(row).join(''):'全部答对了！'}${btn('end','返回'+labels[page],'thin')}</div>`
 let image=q.type===2
 return heading+progress(q.i+1,n)+`<div class="panel stack"><div class="between"><b>${modes[q.type]}</b>${btn('end','退出本轮','thin')}</div>
 ${image?`<div class="quizpic">${pic(w)}</div><h2 class="center">${w.word}</h2>`:''}
 <div class="example">${q.done||image?mark(w.q.replace(' (play)','')):(q.type===1?w.q:w.q.replace(' (play)','')).replace(/\[.+?\]/,' ______ ')}</div>
 ${q.done?`<div class="${q.ok?'good':'bad'}"><b>${q.ok?'回答正确':'再记一次'}　${w.answer}　${w.zh}</b>${btn('voice:'+w.id,icon('sound')+w.word)}<p>${mark(w.en)}</p>${w.cn}<br>下次复习 · ${when(record(w).due)}</div>${btn('continue',q.i===n-1?'查看结果':'下一题','primary')}`:
 q.type===1?`<p>${w.zh}　<small>根据语境填写正确形式</small></p><input id="spell" placeholder="输入英文单词或短语" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="none">${btn('submit','提交答案','primary')}`:`<div class="choices">${q.options.map(x=>btn('answer:'+x.id,image?x.zh:x.answer)).join('')}</div>`}
 ${q.done?'':btn('skip','暂时想不起来','muted')}</div>`
}
function answer(ok){let q=quiz;if(q.done)return;let w=q.arr[q.i];q.done=true;q.ok=ok;if(!ok)q.errors.push(w);grade(w,ok?2:0,true);render()}
function act(a){
 let [k,arg]=a.split(':'),i=Number(arg)
 if(modal.open&&k!=='settings')modal.close()
 switch(k){
 case 'page':if(i!==page){page=i;quiz=null;query='';scrollTo(0,0)}break
 case 'settings':return popup('学习设置',`<label>朗读速度　<select id="speed">${[.7,.9,1,1.2].map(x=>`<option ${x===s.rate?'selected':''}>${x}</option>`).join('')}</select></label><label><input type="checkbox" id="auto" ${s.auto?'checked':''}> 切换词卡时自动朗读</label><p>本机已学习 ${learned().length} / 57 个词条。</p><p class="muted">进度和收藏仅保存在当前浏览器。清除网站数据会丢失进度。朗读使用设备的英语语音。</p>${btn('close','完成','primary')}`)
 case 'order':return popup('学习顺序',['顺序学习','随机学习','教材顺序'].map((n,j)=>btn('sort:'+j,n,'choice')).join(''))
 case 'sort':s.mode=['顺序学习','随机学习','教材顺序'][i];s.order=words.map(w=>w.id);if(i===1)s.order=shuffle(s.order);if(i===2)[s.order[0],s.order[1]]=[1,0];s.pos=0;return move(0)
 case 'star':s.stars=s.stars.includes(i)?s.stars.filter(x=>x!==i):[...s.stars,i];save();if(page===1&&!quiz)return;break
 case 'hide':s.hide=!s.hide;shown=!s.hide;save();break
 case 'reveal':shown=true;break
 case 'prev':return move(-1)
 case 'next':return move(1)
 case 'grade':grade(current(),i);move(1);if(!s.pos)popup('本轮词卡已结束',`<p>已学习 ${learned().length} / 57 个词条。</p>${btn('page:1','去检测','primary')}${btn('page:2','查看复习计划','thin')}`);else toast(['10 分钟后复习','1 小时后复习','已记入复习计划'][i]);return
 case 'voice':return speak(words[i].word)
 case 'sentence':return speak(current().en)
 case 'open':page=0;quiz=null;s.pos=s.order.indexOf(i);scrollTo(0,0);return move(0)
 case 'filter':filter=i;break
 case 'mode':mode=i;break
 case 'range':range=i;break
 case 'size':size=i;break
 case 'start':return start(shuffle(pools()[range]).slice(0,size),mode)
 case 'due':return start(due())
 case 'early':return start(shuffle(learned()).slice(0,10))
 case 'end':quiz=null;break
 case 'retry':return start(quiz.errors,quiz.mode)
 case 'answer':return answer(i===quiz.arr[quiz.i].id)
 case 'skip':return answer(false)
 case 'submit':{let val=$('#spell').value.trim().toLowerCase().replace(/\s+/g,' ').replace('organised','organized');if(!val)return toast('请先填写答案');return answer(val===quiz.arr[quiz.i].answer.toLowerCase())}
 case 'continue':quiz.i++;prepare();break
 default:return
 }
 render();if($('#search'))$('#search').value=query
}
document.onclick=e=>{let b=e.target.closest('[data-a]');if(b)act(b.dataset.a)}
document.oninput=e=>{if(e.target.id==='search'){query=e.target.value;$('.list').innerHTML=listing()}}
document.onchange=e=>{if(e.target.id==='speed')s.rate=+e.target.value;if(e.target.id==='auto')s.auto=e.target.checked;save()}
document.onkeydown=e=>{if(modal.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==='Enter'&&e.target.id==='spell'&&!e.isComposing)return act('submit');if(page!==0)return;let a={1:'grade:0',2:'grade:1',3:'grade:2',ArrowLeft:'prev',ArrowRight:'next'}[e.key];if(a)act(a)}
setInterval(()=>{if(page===2&&!quiz&&!modal.open)render()},15000)
render()
