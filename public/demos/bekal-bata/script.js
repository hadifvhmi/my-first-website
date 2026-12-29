'use strict'
const products=[
 ['Common Red','Clay','Rough red','215 × 102 × 65',500],
 ['Perforated Clay','Clay','Terracotta','215 × 102 × 65',600],
 ['Sandstone Buff','Facing','Smooth gold','215 × 102 × 65',480],
 ['Charcoal','Facing','Textured black','215 × 102 × 65',480],
 ['Merlot Wirecut','Facing','Ribbed burgundy','215 × 102 × 65',480],
 ['Grey Cement','Cement','Natural grey','210 × 100 × 65',500]
].map(([name,type,finish,size,pack],id)=>({id,name,type,finish,size,pack,code:'BB-0'+(id+1),src:id+'.webp'}))
const $=id=>document.getElementById(id)
const cart=new Map()
let category='All',timer
function node(parent,tag,text='',cls=''){
 const n=document.createElement(tag)
 n.textContent=text
 if(cls)n.className=cls
 parent.append(n)
 return n
}
function button(parent,label,action,cls=''){
 const b=node(parent,'button',label,cls)
 b.type='button'
 b.onclick=action
 return b
}
function matches(p){
 const text=[p.name,p.type,p.finish,p.size,p.code].join(' ').toLowerCase()
 return (category==='All'||category===p.type)&&$('search').value.trim().toLowerCase().split(/\s+/).every(s=>text.includes(s))
}
function invalidate(){
 $('review').hidden=true
 $('wa').removeAttribute('href')
 $('draft').value=''
}
function amountInput(parent,p,unit,n){
 const input=node(parent,'input')
 input.type='number'
 input.min=1
 input.max=999999
 input.required=true
 input.value=n
 input.setAttribute('aria-label',p.name+' quantity in '+unit)
 return input
}
function total(p,unit,n){return n*(unit==='pallets'?p.pack:1)}
function add(p,unit,n){
 const key=p.code+unit
 const count=n+(cart.get(key)?.n||0)
 if(!Number.isInteger(n)||n<1||count>999999)return false
 cart.set(key,{p,unit,n:count})
 $('count').textContent=cart.size
 invalidate()
 return true
}
function render(){
 for(const f of $('filters').children)f.setAttribute('aria-pressed',String(f.textContent===category))
 const grid=$('grid')
 grid.textContent=''
 const found=products.filter(matches)
 if(!found.length){
 const empty=node(grid,'div')
 node(empty,'p','No bricks match your search.')
 button(empty,'Reset filters',()=>{category='All';$('search').value='';render()},'under')
 }
 for(const p of found){
 const card=node(grid,'article')
 const visual=node(card,'div','','visual')
 const image=node(visual,'img')
 image.loading='lazy'
 image.decoding='async'
 image.src=p.src
 image.alt=p.finish+' brick'
 node(visual,'div',p.code,'code')
 const info=node(card,'div','','info')
 node(info,'h3',p.name)
 node(info,'p',p.finish+' · '+p.type+' brick')
 node(info,'p',p.size+' mm · '+p.pack+' per pallet')
 const row=node(info,'div','','row')
 const qty=amountInput(row,p,'pieces',1)
 const unit=node(row,'select')
 unit.setAttribute('aria-label',p.name+' selling unit')
 node(unit,'option','Pieces').value='pieces'
 node(unit,'option','Pallets ('+p.pack+')').value='pallets'
 unit.onchange=()=>{qty.setAttribute('aria-label',p.name+' quantity in '+unit.value);qty.setCustomValidity('')}
 qty.oninput=()=>qty.setCustomValidity('')
 const b=button(info,'Add to quote',()=>{
 qty.setCustomValidity('')
 if(!qty.reportValidity())return
 if(!add(p,unit.value,Number(qty.value))){
 qty.setCustomValidity('Maximum combined quantity is 999999. Edit the quote list first.')
 qty.reportValidity();return
 }
 clearTimeout(timer)
 $('toast').textContent=p.name+' added · '+total(p,unit.value,Number(qty.value)).toLocaleString('en-MY')+' bricks'
 timer=setTimeout(()=>$('toast').textContent='',2300)
 },'cta')
 node(b,'i','+')
 }
}
function describe({p,unit,n}){
 return p.code+' '+p.name+' ('+p.size+' mm) — '+n+' '+(n===1?unit.slice(0,-1):unit)+(unit==='pallets'?' × '+p.pack+' = '+total(p,unit,n)+' bricks':'')
}
function sum(){return Array.from(cart.values()).reduce((v,item)=>v+total(item.p,item.unit,item.n),0)}
function update(){
 $('count').textContent=cart.size
 $('total').textContent=cart.size?'Total bricks: '+sum().toLocaleString('en-MY'):'Your list is empty. Add bricks from the catalogue.'
 $('request').hidden=!cart.size
 invalidate()
}
function lines(){
 $('lines').textContent=''
 for(const [key,item] of cart){
 const {p,unit,n}=item
 const line=node($('lines'),'div','','line')
 const top=node(line,'div','','row')
 node(top,'strong',p.name)
 button(top,'Remove',()=>{cart.delete(key);lines()},'under')
 const note=node(line,'p',describe(item))
 const row=node(line,'div','','row')
 node(row,'b',unit==='pallets'?'Pallets':'Pieces')
 const input=amountInput(row,p,unit,n)
 input.setAttribute('form','request')
 input.oninput=()=>{
 invalidate()
 if(input.validity.valid){item.n=Number(input.value);note.textContent=describe(item);update()}
 else $('total').textContent='Enter a whole quantity from 1 to 999999.'
 }
 }
 update()
}
$('open').onclick=()=>{lines();$('cart').showModal()}
$('close').onclick=()=>$('cart').close()
$('browse').onclick=()=>{$('cart').close();location.hash='catalogue';$('catalogue').scrollIntoView()}
$('request').oninput=invalidate
$('area').onchange=()=>{
 const other=$('area').value==='Other area'
 $('otherLabel').hidden=!other
 $('other').required=other
 $('other').disabled=!other
 invalidate()
}
function draft(area,notes){
 return ['[Bekal Bata concept demo]','Please quote for delivery to '+area+', Malaysia.',...Array.from(cart.values(),describe),'Total bricks: '+sum(),notes?'Site notes: '+notes:'','Please include unit prices, transport charges and earliest delivery date.'].filter(Boolean).join('\n')
}
$('request').onsubmit=e=>{
 e.preventDefault()
 if(!cart.size||!$('request').reportValidity())return
 const area=$('area').value==='Other area'?$('other').value.trim():$('area').value+', Johor'
 const text=draft(area,$('notes').value.trim())
 $('draft').value=text
 $('wa').href='https://wa.me/?text='+encodeURIComponent(text)
 $('copy').textContent='Copy text'
 $('review').hidden=false
 $('review').scrollIntoView({block:'nearest'})
}
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('draft').value);$('copy').textContent='Copied'}
 catch{$('draft').focus();$('draft').select();$('copy').textContent='Select Copy on your device'}
}
for(const name of ['All','Clay','Facing','Cement'])button($('filters'),name,()=>{category=name;render()})
$('search').oninput=render
$('area').onchange()
render()
