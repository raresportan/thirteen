function test(){
 let must=x=>{if(!x)throw Error('Failed '+s.k+' '+s.mode+' '+new Error().stack)}
 let click=a=>{let b=document.querySelector('[data-act="'+a+'"]');must(b);b.click()}
 click('start')
 for(let k=0;k<12;k++){
  must(s.k===k&&s.mode==='play')
  must($('.board h2').offsetHeight<70&&$('footer').scrollWidth<=$('footer').clientWidth)
  must([...document.querySelectorAll('.card strong')].every(name=>name.scrollWidth<=name.clientWidth))
  let paper=$('.paper')
  let gap=paper.getBoundingClientRect().bottom-paper.lastElementChild.getBoundingClientRect().bottom
  if(gap<6)throw Error('Paper '+k+' gap '+gap)
  click('check');must(s.mode==='play')
  click('hint');must(s.locked.length===1);click('undo');must(!s.locked.length)
  puzzles[k][1].forEach((id,j)=>{
   let i=s.row.indexOf(id)
   if(i!==j){click('card'+i);click('card'+j)}
  })
  s=JSON.parse(JSON.stringify(s));render()
  click('check');must(s.mode==='story')
  if($('.entry').scrollHeight>$('.entry').clientHeight||$('.entry').offsetWidth>$('.entry').offsetHeight)throw Error('Note '+k)
  click('next')
  click('journal')
  if(dialog.offsetWidth>dialog.offsetHeight||dialog.querySelector('.note').getBoundingClientRect().bottom>dialog.querySelector('nav').getBoundingClientRect().top)throw Error('Journal '+k)
  click('close')
 }
 must(s.mode==='choice');click('forward');must(s.end===0);click('journal');click('prev');click('close');click('choose');click('back');must(s.end===1)
 click('restart');click('new');click('start')
 click('hint')
 let saved=JSON.stringify(s);resume=true;render()
 click('replay');must(document.querySelectorAll('.intro p').length===2)
 click('start');must(JSON.stringify(s)===saved)
 resume=true;render();click('restart');click('close');must(JSON.stringify(s)===saved)
 click('restart');click('new');must(!resume&&s.mode==='title'&&!s.locked.length)
 s=fresh();s.mode="play";resume=true;render()
 must($('.intro h1').offsetHeight<220)
 return 'Passed'
}
