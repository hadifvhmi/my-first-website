document.querySelectorAll('.eq-work').forEach(root=>{
 const track=root.querySelector('.eq-track')
 const cards=Array.from(track.children)
 const controls=root.querySelector('.eq-controls')
 const buttons=controls.querySelectorAll('button')
 const bar=controls.querySelector('.eq-meter div')
 const label=controls.querySelector('.eq-readout')
 let i=0,drag=null
 const num=x=>String(x).padStart(2,'0')
 function paint(dx=0){
  track.style.transform='translate3d(calc('+(-i*100)+'% + '+dx+'px),0,0)'
 }
 function show(index){
  i=(index+cards.length)%cards.length
  paint()
  cards.forEach((card,n)=>{
   if(n!==i&&card.contains(document.activeElement))root.focus({preventScroll:true})
   card.setAttribute('aria-hidden',String(n!==i))
   card.querySelector('a').tabIndex=n===i?0:-1
  })
  label.textContent=num(i+1)+' / '+num(cards.length)
  label.setAttribute('aria-label',label.textContent+' '+cards[i].querySelector('h2,h3').textContent)
  bar.style.width=(100/cards.length)+'%'
  bar.style.transform='translateX('+(i*100)+'%)'
 }
 buttons[0].onclick=()=>show(i-1)
 buttons[1].onclick=()=>show(i+1)
 root.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   e.preventDefault()
   show(({ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:cards.length-1})[e.key])
  }
 })
 track.addEventListener('pointerdown',e=>{
  if(drag||!e.isPrimary||e.button!==0||e.target.closest('a,button'))return
  drag={x:e.clientX,y:e.clientY,id:e.pointerId}
  track.setPointerCapture(e.pointerId)
  track.classList.add('eq-drag')
 })
 track.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return
  const dx=e.clientX-drag.x
  if(Math.abs(dx)<Math.abs(e.clientY-drag.y))return
  paint((i===0&&dx>0||i===cards.length-1&&dx<0)?dx*.13:dx)
 })
 function end(e){
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag=null
  track.classList.remove('eq-drag')
  const swipe=e.type==='pointerup'&&Math.abs(dx)>Math.min(65,track.clientWidth*.14)&&Math.abs(dx)>Math.abs(dy)
  show(swipe?Math.max(0,Math.min(cards.length-1,i-Math.sign(dx))):i)
 }
 for(const event of ['pointerup','pointercancel','lostpointercapture'])track.addEventListener(event,end)
 root.classList.add('eq-ready')
 controls.hidden=false
 show(0)
})
