const el=id=>document.getElementById(id)
const jobs=[
['Commercial','Tebrau Trade Centre','Johor Bahru','2025','Office shell, terracotta sun screens and entrance landscaping.','Concrete office facade with terracotta fins'],
['Residential','Pulai Courtyard Homes','Skudai','2024','Terrace house construction, tiled roofs and front yards.','Terraced homes with pitched tile roofs'],
['Industrial','Senai Logistics Hub','Senai','2025','Steel warehouse envelope, loading bays and concrete apron.','Warehouse loading bays'],
['Commercial','Taman Molek Coffee House','Johor Bahru','2026','Retail fit-out, glazed frontage and timber screens.','Timber cafe facade']]
let current=0
function slide(step){
 current=(current+step+jobs.length)%jobs.length
 el('photo').src=current+'.webp'
 el('photo').alt=jobs[current][5]
 el('count').textContent='0'+(current+1)+' / 04'
 el('caption').textContent=jobs[current][1]
}
el('prev').onclick=()=>slide(-1)
el('next').onclick=()=>slide(1)
function add(parent,tag,text){
 const node=document.createElement(tag)
 node.textContent=text
 parent.append(node)
 return node
}
function openDialog(title,text){
 el('heading').textContent=title
 el('message').textContent=text
 el('actions').textContent=''
 el('modal').setAttribute('aria-labelledby','heading')
 el('modal').showModal()
}
el('close').onclick=()=>el('modal').close()
function render(category){
 for(const filter of el('filters').children)filter.setAttribute('aria-pressed',String(category===filter.textContent))
 el('grid').textContent=''
 jobs.forEach(([type,title,town,year,detail,alt],i)=>{
 if(category!=='All'&&type!==category)return
 const card=add(el('grid'),'button','')
 const image=add(card,'img','')
 image.loading='lazy'
 image.decoding='async'
 image.src=i+'.webp'
 image.alt=alt
 add(card,'small',type+' / '+town+' / '+year)
 add(card,'b',title+' ↗')
 card.onclick=()=>{
 openDialog(title,type+' · '+town+' · '+year+'\n\n'+detail+'\n\nIllustrative project only.')
 const link=add(el('actions'),'a','Plan a similar project ↓')
 link.className='btn'
 link.href='#quote'
 link.onclick=e=>{e.preventDefault();el('type').value=type;el('modal').close();el('quote').scrollIntoView()}
 }
 })
}
for(const name of ['All','Commercial','Industrial','Residential'])add(el('filters'),'button',name).onclick=()=>render(name)
render('All')
el('scope').oninput=()=>el('scope').setCustomValidity('')
el('brief').onsubmit=event=>{
 event.preventDefault()
 const scope=el('scope').value.trim()
 if(!scope){el('scope').setCustomValidity('Please describe the work.');el('scope').reportValidity();return}
 const text=['[Concept demo] Request for quotation','Type: '+el('type').value,'Location: '+el('town').value.trim(),'Work: '+scope].join('\n')
 openDialog('Review your brief',text+'\n\nWhatsApp will open with this draft. Choose a recipient yourself. Nothing has been sent.')
 const copy=add(el('actions'),'button','Copy brief')
 copy.className='btn'
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(text);copy.textContent='Copied'}catch{const field=add(el('actions'),'textarea',text);field.readOnly=true;field.select();copy.textContent='Copy selected text manually';copy.disabled=true}}
 const wa=add(el('actions'),'a','Open WhatsApp ↗')
 wa.className='link'
 wa.href='https://wa.me/?text='+encodeURIComponent(text)
 wa.target='_blank'
 wa.rel='noopener noreferrer'
}
