const $=q=>document.querySelector(q),dialog=$('dialog')
function resize(){$('#stage').style.transform='translate(-50%,-50%) scale('+Math.min(innerWidth/1440,innerHeight/900)+')'}
onresize=resize;resize()
const fresh=()=>({k:0,mode:'title',mute:false,row:[...puzzles[0][0]],locked:[],undo:[],end:null})
let s=window.saved||fresh(),selected=-1,book=0,ac,beat=0
let resume=s.mode!=='title',replaying=false
function save(){window.webkit?.messageHandlers.save.postMessage(JSON.stringify(s))}
function tone(f,d=.25,v=.045,delay=0){
 if(!ac||s.mute)return
 let o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+delay
 o.frequency.value=f;o.connect(g);g.connect(ac.destination)
 g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+Math.min(.03,d*.2));g.gain.exponentialRampToValueAtTime(.00001,a+d);o.start(a);o.stop(a+d)
}
function wake(){if(!ac)ac=new AudioContext();if(ac.state==='suspended')ac.resume()}
setInterval(()=>{
 if(!ac||document.hidden||s.mute)return
 let note=[220,330,392,370,330,0,294,0,196,294,370,392,440,0,370,0,174.61,261.63,330,294,261.63,0,220,0,164.81,246.94,311.13,330,370,0,0,0][beat%32]
 if(beat%8===0){tone(note/2,4,.055);tone(note*.75,3,.03,.18)}
 if(note){tone(note,2,.028);tone(note*2,1.3,.01,.05)}
 tone(78,.11,.025);tone(112,.07,.017,.19);beat++
},490)
let snow=$('#snow').getContext('2d')
function frame(t){
 snow.clearRect(0,0,1440,900)
 if(resume||s.mode==='title'){requestAnimationFrame(frame);return}
 snow.fillStyle=['end','choice'].includes(s.mode)?'#fffcdfaa':'#ffce754f'
 for(let i=1;i<125;i++){
  let f=i%5+1,x=1440-((i*317+t*f*.014)%1440),y=(i*167+t*f*.024)%900
  snow.beginPath();snow.arc(x+18*Math.sin(t*.001+i),y,f*.49,0,Math.PI*2);snow.fill()
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
const btn=(a,b,p=false)=>'<button data-act="'+a+'" class="'+(p?'prime':'')+'">'+b+'</button>'
const face=i=>'<div class="face" style="background-position:'+i%4*100/3+'% '+Math.floor(i/4)*50+'%"></div>'
const num=i=>String(i+1).padStart(2,'0')
function header(){
 return '<header>◆ &nbsp; The Thirteenth Passenger <div class="track">'+story.map((_,i)=>'<i class="'+(i===s.k?'here':i<s.k?'done':'')+'"></i>').join('')+'</div> &nbsp; '+num(s.k)+' / 12</header>'
}
function render(){
 let [title,goal,id,who,quote,prose,clues]=story[s.k],html='',bg='inside'
 $('#sound').innerText=s.mute?'♫   Sound off':'♫   Sound on'
 selected=-1
 if(s.mode==='title'||resume){
  bg='station'
  const captions=!resume||replaying
  const lines='<p>Eleven years ago, my sister Iris vanished aboard this train.</p><p>Tonight, it came back.</p>'
  const options=resume?'<nav>'+btn('replay','Replay intro')+btn('restart','New game')+'</nav>':''
  html='<section class="intro'+(captions?'':' returning')+'"><h1><span>— The —</span>Thirteenth<br>Passenger</h1>'+(captions?lines:'')+btn('start',resume?'Continue journey':'Press space to board')+options+'</section>'
 }else if(s.mode==='play'){
  html=header()+'<section class="notebook paper '+(clues.length>4?'dense':'')+'"><h3><span>Evidence</span> &nbsp; № '+num(s.k)+'</h3><p>'+goal+'</p>'+clues.map((a,i)=>'<div class="clue"><b>'+num(i)+'</b><span>'+a+'</span></div>').join('')+'</section><section class="board"><small class="rule" style="justify-content:center">Chapter '+num(s.k)+'</small><h2>'+title+'</h2><div class="caps">First &nbsp; ──────────── ◆ ──────────── &nbsp; Last</div><div class="row"></div><div id="message"></div></section><footer>'+btn('journal','Journal')+btn('rules','How to play')+'<span class="spacer"></span>'+btn('undo','Undo')+btn('reset','Reset')+btn('hint','Hint')+btn('check','Check order  →',true)+'</footer>'
 }else if(s.mode==='story'){
  bg='inside tale'
  html=header()+'<section class="witness">'+face(id)+'<p>'+who+'</p></section><section class="notebook entry">'+entry(s.k)+'</section><div class="advance">'+btn('next',s.k===11?'Take the watch  →':'Continue  →',true)+'</div>'
 }else if(s.mode==='choice'){
  bg=''
  html='<section class="final"><small class="rule">The thirteenth passenger</small><h2>One turn of the dial</h2><p>The minute hand trembles. Through the glass you see two bridges, one above the other.</p><p>Wind forward, and twelve people will wake up eleven years from home. Wind back, and you might lose every memory you’ve made since the night Iris left.</p><p>The spoon tips towards the floor.</p>'+btn('forward','Wind forward',true)+btn('back','Wind back')+btn('journal','Journal')+'</section>'
 }else{
  bg='dawn'
  let [heading,...paras]=endings[s.end]
  html='<section class="final"><small class="rule">Epilogue</small><h2>'+heading+'</h2>'+paras.map(p=>'<p>'+p+'</p>').join('')+'<small>◆ &nbsp; The end &nbsp; ◆</small><br>'+btn('journal','Journal')+btn('choose','Revisit choice')+btn('restart','Play again')+'</section>'
 }
 $('#scene').className=bg
 $('#page').innerHTML='<main>'+html+'</main>'
 if(bg!=='station'&&s.mode==='play')cards()

}
function cards(msg='Select two portraits to swap their places.'){
 $('.row').innerHTML=s.row.map((id,i)=>'<button class="card '+(selected===i?'chosen':'')+(s.locked.includes(i)?' fixed':'')+'" data-act="card'+i+'"><em>'+(i+1)+'</em>'+face(id)+'<strong>'+names[id]+'</strong></button>').join('')
 $('#message').textContent=msg
}
function swap(i,j){
 s.undo.push([s.row.slice(),s.locked.slice()]);if(s.undo.length>60)s.undo.shift()
 ;[s.row[i],s.row[j]]=[s.row[j],s.row[i]]
 selected=-1
}
function modal(title,text,buttons=''){
 dialog.className=''
 dialog.innerHTML='<h3>'+title+'</h3>'+text+buttons+btn('close','Close')
 if(!dialog.open)dialog.showModal()
}
function entry(index){
 const [title,,,who,quote,note]=story[index]
 return '<h3><span>'+title+'</span> &nbsp; № '+num(index)+'</h3><p class="source">'+who+'</p><blockquote>“'+quote+'”</blockquote><p class="note">'+note+'</p>'
}
function journal(){
 const last=s.k-(s.mode==='play'?1:0)
 dialog.className='notebook'
 const page=last<0?'<h3><span>Field journal</span></h3><br><p>Find Iris before the last stop. Each solved chapter adds a witness statement to this book.</p>':entry(book)
 dialog.innerHTML=page+'<nav>'+(book?btn('prev','← Earlier'):'')+(book<last?btn('later','Later →'):'')+btn('close','Close')+'</nav>'
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function act(a){
 tone(370,.12,.028)
 if(a==='close'){dialog.close();return}
 if(a==='rules')return modal('Reconstruct the order','<p>Read the evidence. Place everyone from first on the left to last on the right. Click any two portraits to swap them.</p><p>“Before” can be anywhere earlier. “Just after” means immediately after. Consecutive means neighbors in either order. Count positions from 1.</p><p>Check order when ready. Hint fixes one portrait in its correct place. Undo can reverse a hint. Take all the time you need.</p>')
 if(a==='journal'){book=Math.max(0,s.k-(s.mode==='play'?1:0));return journal()}
 if(a==='prev'||a==='later'){book+=a==='prev'?-1:1;return journal()}
 if(a==='replay'){
  replaying=true
  render()
  $('#scene').getAnimations().forEach(animation=>animation.currentTime=0)
  return
 }
 if(a==='restart')return modal('Begin again?','<p>This replaces your saved journey and clears your journal.</p>',btn('new','Start over'))
 if(a==='sound'){s.mute=!s.mute;$('#sound').innerText=s.mute?'♫   Sound off':'♫   Sound on';save();return}
 if(a==='new'){dialog.close();resume=replaying=false;s={...fresh(),mute:s.mute}}
 else if(a==='start'){if(!resume)s.mode='play';resume=replaying=false}
 else if(a==='next'){
  if(s.k===11)s.mode='choice'
  else {s.k++;s.row=puzzles[s.k][0].slice();s.locked=[];s.undo=[];s.mode='play'}
 }else if(a==='choose')s.mode='choice'
 else if(a==='forward'||a==='back'){s.end=+(a==='back');s.mode='end';[220,330,440,554,660].forEach((v,i)=>tone(v,3,.05,.28*i))}
 else if(s.mode==='play'){
  let [initial,answer]=puzzles[s.k],i=s.row.findIndex((v,j)=>v!==answer[j])
  if(a.startsWith('card')){
   let j=+a.slice(4)
   if(s.locked.includes(j))return cards('This portrait is fixed by a hint.')
   if(selected<0||selected===j){selected=selected===j?-1:j;return cards(selected===-1?undefined:'Choose another portrait to swap with '+names[s.row[j]]+'.')}
   swap(selected,j);cards();save();return
  }
  selected=-1
  if(a==='check'){
   if(i!==-1){tone(146,.65);return cards('The accounts disagree. Check the evidence again.')}
   s.mode='story';[294,440,587].forEach((f,i)=>tone(f,1,.05,i*.13))
  }else if(a==='hint'){
   if(i===-1)return cards('Everything fits. Check the order to continue.')
   swap(i,s.row.indexOf(answer[i]));s.locked.push(i);cards(names[answer[i]]+' belongs in position '+(i+1)+'.');save();return
  }else if(a==='undo'){
   if(!s.undo.length)return cards('No moves to undo.')
   ;[s.row,s.locked]=s.undo.pop()
  }else if(a==='reset'){s.row=initial.slice();s.undo=[];s.locked=[]}
  else return
 }
 render();save()
}
document.addEventListener('click',e=>{
 if(e.target.closest('.intro')){wake();act(e.target.closest('button')?.dataset.act||'start');return}
 let button=e.target.closest('button')
 if(button){wake();act(button.id||button.dataset.act)}
})
onkeydown=e=>{
 if(dialog.open||e.repeat)return
 if(resume||s.mode==='title'){
  if(e.target.closest('.intro nav button')&&['Space','Enter'].includes(e.code))return
  if(['Space','Enter','Escape'].includes(e.code)){e.preventDefault();wake();act('start')}
  return
 }
 if(e.key==='Escape'&&s.mode==='play'){selected=-1;cards()}
 if(e.key==='m')act('sound')
 if(s.mode==='play'){
  if(e.key==='z')act('undo')
  if(e.key==='h')act('hint')
  if(+e.key>0&&+e.key<=s.row.length)act('card'+(e.key-1))
 }
}
render()
