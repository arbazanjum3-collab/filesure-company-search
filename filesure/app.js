const $=selector=>document.querySelector(selector)
const paths={
  moon:'M21 14A9 9 0 1 1 10 3a8 8 0 0 0 11 11Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  bookmark:'M5 21V4q0-2 2-2h10q2 0 2 2v17l-7-5z',
  calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
  arrow:'M3 12h17m-6-6 6 6-6 6',
  check:'m5 12 4 4 10-10',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2.2c-1 .8-2 1-2 2.3M12 17h.01',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',
  pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  status:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0m-13 0 3 3 5-6',
  down:'m6 9 6 6 6-6',next:'m9 6 6 6-6 6',sort:'M8 20V4L4 8m12-4v16l4-4',
  close:'M6 6l12 12M6 18 18 6',copy:'M10 8h9q2 0 2 2v10q0 2-2 2h-9q-2 0-2-2V10q0-2 2-2M15 5V4q0-2-2-2H5Q3 2 3 4v10q0 2 2 2',
  Agro:'M12 21v-9C5 12 3 9 3 5q9 0 9 7m0 4q0-9 9-9 0 9-9 9M5 21h14',
  Chemicals:'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
  Electricals:'M14 2 4 14h7l-1 8 10-12h-7z',
  Healthcare:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  Logistics:'M2 17V6h13v11H8m7-8h4l3 4v4h-2M8 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0m12 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  Trading:'M3 19 10 12l4 4 7-10m-6 0h6v6',
  Software:'m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  Packaging:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M8 5l9 5',
  Infra:'M2 21h20M5 21V3h10v18m0-13h5v13M8 7h.5m3 0h.5M8 11h.5m3 0h.5M8 15h.5m3 0h.5',
  Foods:'M4 3v6q0 4 6 2V3M7 3v18M19 21V3q-5 2-5 11h5',
  Steels:'M3 21V4h4l1 9 6-4v4l7-4v12zM7 17h1m4 0h1m4 0h1',
  Textiles:'M8 3q4 6 8 0l6 4-3 5-2-1v10H7V11l-2 1-3-5z'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const query=$('#q'),state=$('#state'),statusFilter=$('#status'),sort=$('#sort'),dialog=$('dialog')
const records=typeof companies==='undefined'?[]:companies
const index=buildIndex(records)
let pageSize=5
const filters=[state,statusFilter]
for(const c of records){
  c.type=c.company_number.slice(12,15)==='PTC'?'Private limited':'Public limited'
}
const accepts=(c,except)=>filters.every(f=>f===except||!f.value||c[f.id]===f.value)
let page=1, matches=[], timer, toastTimer
const date=s=>new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(s))
const palettes=[['#ede8fc','#7855b6'],['#e4f4ee','#298566'],['#e4efff','#4377be'],['#fff0de','#ae641b'],['#f9e6f2','#aa508c']]
function tile(c){
  const type=c.name.split(' ')[1]
  const [bg,fg]=palettes[Number(c.company_number.slice(-4))%palettes.length]
  return '<span class="tile" style="--bg:'+bg+';--fg:'+fg+'">'+icon(paths[type]?type:'Infra')+'</span>'
}
function badge(s){
  return '<span class="badge s'+['Active','Strike Off','Amalgamated','Under Liquidation'].indexOf(s)+'">'+esc(s)+'</span>'
}
for(const filter of filters){
  for(const value of [...new Set(records.map(c=>c[filter.id]))].sort()) filter.add(new Option(value,value))
}
function row({c,old,possible,score},i){
  const note=old?'Formerly '+esc(c.old_name):possible?'Possible number match':score>=12?'Close name match':''
  return `<article class="grid">
    <div class="identity">${tile(c)}<div><button class="name" data-detail="${i}" aria-label="${esc(c.name)}, ${c.company_number}">${esc(c.name)}</button>
    ${note?'<div class="note '+(possible?'uncertain':'')+'">'+note+'</div>':''}</div></div>
    <div class="num">${c.company_number}<button class="copy" title="Copy company number" aria-label="Copy ${c.company_number}" data-copy="${c.company_number}">${icon('copy')}</button></div>
    <span class="location">${esc(c.state)}</span><span class="date">${date(c.incorporated)}</span>${badge(c.status)}${icon('next')}</article>`
}
const motion=matchMedia('(prefers-reduced-motion: no-preference)')
let lastList=''
function reveal(element,offset){
  if(!motion.matches || !element.animate)return
  element.getAnimations().filter(a=>a.id==='update').forEach(a=>a.cancel())
  element.animate([{opacity:.62,transform:'translateY('+offset+'px)'},{opacity:1,transform:'none'}],
    {id:'update',duration:190,easing:'cubic-bezier(.2,.7,.3,1)'})
}
function render(typing=false,submitted=false){
  clearTimeout(timer)
  const value=query.value.trim(), filtered=filters.some(f=>f.value)
  $('#clear').hidden=!query.value
  let title='',message='',action='',label='',art='no-results'
  if(!records.length){title='Company data unavailable';message='Check that companies.js is in the same folder as this page.';action='retry';label='Retry'}
  else if(submitted&&!value){
    title='What company are you looking for?'
    message='Enter a current name, former name or company number (CIN). Even part of a name works.'
    art='empty-search';action='edit';label='Start typing'
  }
  else if(value.length>256){
    title='Your search is too long'
    message='Use 256 characters or fewer. Try just the distinctive part of the company name or its CIN.'
    art='long-search';action='edit';label='Edit search'
  }
  else if(value&&!normalizeName(value)){title='Enter a name or company number';message='Use letters or numbers in your search.'}
  const pool=title?[]:matchCompanies(index,value)
  for(const picker of pickers)picker.sync(action==='edit'&&!value?index:pool)
  matches=pool.filter(({c})=>accepts(c))
  const order=sort.selectedIndex
  matches.sort((a,b)=>{
    const x=a.c,y=b.c
    const compare=order<2?x.name.localeCompare(y.name)*(order?-1:1):x.incorporated.localeCompare(y.incorporated)*(order===2?-1:1)
    return (order===0?a.score-b.score:0)||compare||x.company_number.localeCompare(y.company_number)
  })
  const count=matches.length, start=(page-1)*pageSize, end=Math.min(count,start+pageSize)
  const previous=$('#total').textContent
  $('#total').textContent=count
  $('#total').toggleAttribute('data-single',count===1)
  if(previous && previous!==String(count) && !typing)reveal($('#total'),3)
  $('#total').hidden=action==='edit'
  $('#heading').textContent=action==='edit'?'Company search':value?'Search results':filtered?'Companies':'All companies'
  $('#applied').hidden=!filtered
  $('.clearAll').hidden=!filtered
  $('#applied').innerHTML=filters.filter(f=>f.value).map(f=>'<button data-action="'+f.id+'">'+esc(f.value)+icon('close')+'</button>').join('')
  let content
  if(!count){
    if(!title && pool.length){
      title='No companies match these filters'
      message=pool.length+' '+(pool.length===1?'company matches':'companies match')+' outside your filters.'
      action='filters';label=pool.length===1?'Show company':'Show all '+pool.length
    }
    content=`<div class="empty" role="status"><img src="${art}.svg" alt=""><h2>${title||'No results found'}</h2><p>${message||'Try a shorter name, a former name or check the CIN for typos.'}</p><button class="primary" data-action="${action||'clear'}">${label||'Clear search'}</button></div>`
  }else content=matches.slice(start,end).map((item,i)=>row(item,start+i)).join('')
  if(content!==lastList){
    $('#list').innerHTML=content
    if(!typing && lastList)reveal($('#list'),4)
    lastList=content
  }
  $('.footer').hidden=!count
  updatePages(start,end,count)
  previewCompany()
}
function refresh(){page=1;render()}
query.oninput=()=>{clearTimeout(timer);$('#clear').hidden=!query.value;timer=setTimeout(()=>{page=1;render(true)},130)}
const anchor=$('.search-anchor'),dock=$('.search-dock')
const wideDock=matchMedia('(min-width:761px)')
const dockActions=$('.dock-actions'),dockFilters=$('.dock-filters')
const headerActions=$('header .actions'),resultFilters=$('.tools .filters')
const actionButtons=[$('#theme'),$('#tips')]
const filterControls=filters.map(f=>f.closest('.picker'))
function placeDockControls(enabled){
  if(enabled===dock.classList.contains('with-controls'))return
  const focused=document.activeElement
  dock.classList.toggle('with-controls',enabled)
  placeholder()
  if(enabled){
    dockActions.append(...actionButtons)
    dockFilters.append(...filterControls)
  }else{
    headerActions.prepend(...actionButtons)
    resultFilters.prepend(...filterControls)
  }
  if(focused!==document.activeElement && focused?.isConnected)focused.focus({preventScroll:true})
}
function pinSearch(){
  const pinned=anchor.offsetHeight>0 && anchor.getBoundingClientRect().top<=8
  dock.classList.toggle('pinned',pinned)
  placeDockControls(pinned&&wideDock.matches)
}
new ResizeObserver(()=>{
  if(!dock.offsetHeight)return
  anchor.style.height=dock.offsetHeight+'px'
  document.documentElement.style.setProperty('--dock-space',(dock.offsetHeight+16)+'px')
  pinSearch()
}).observe(dock)
window.addEventListener('scroll',pinSearch,{passive:true})
window.addEventListener('resize',pinSearch)
window.addEventListener('pageshow',pinSearch)
$('form').onsubmit=e=>{
  e.preventDefault()
  page=1
  render(false,true)
  query.blur()
  $('.directory').scrollIntoView({block:'start',behavior:motion.matches?'smooth':'instant'})
}
function reset(){query.value='';refresh();query.focus()}
$('#clear').onclick=reset

const mobile=matchMedia('(max-width:760px)')
function placeholder(){query.placeholder=mobile.matches?'Name or CIN':dock.classList.contains('with-controls')?'Name, former name or CIN':'Search by name, former name or company number (CIN)'}
mobile.onchange=placeholder
placeholder()
function modal(html){$('#body').innerHTML=html;dialog.showModal()}
$('#dismiss').onclick=()=>dialog.close()
dialog.onclick=e=>{
  const box=dialog.getBoundingClientRect()
  if(e.target===dialog && (e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)) dialog.close()
}
$('#tips').onclick=()=>modal(`<h2 id="title">Search tips</h2>
<p><b>Try part of a name</b><br>Search “Aarohan” or “Aarohan Agro”. Common abbreviations like Pvt and Ltd work too.</p>
<p><b>Use a former name</b><br>Try “Everline Foods”. Look for “Formerly” under the current name.</p>
<p><b>Check the company number</b><br>Paste a full CIN or its last six digits. Verify any possible matches against your original number.</p>
<p><b>Narrow the list</b><br>Choose a state or status, then select a company to see the full record.</p>`)
async function copyNumber(id,button){
  try{await navigator.clipboard.writeText(id)}
  catch{
    const field=document.createElement('textarea')
    field.value=id;document.body.append(field);field.select()
    const ok=document.execCommand('copy');field.remove()
    if(!ok){modal('<h2 id="title">Copy company number</h2><input readonly value="'+id+'">');dialog.querySelector('input').select();return}
  }
  button.innerHTML=icon('check')
  button.classList.add('copied')
  clearTimeout(button.resetIcon)
  button.resetIcon=setTimeout(()=>{
    button.classList.remove('copied')
    button.innerHTML=icon('copy')
  },1600)
  clearTimeout(toastTimer);$('#toast').textContent='Company number copied'
  toastTimer=setTimeout(()=>$('#toast').textContent='',2000)
}
$('.directory').onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  const {action,copy,detail}=button.dataset
  if(button.dataset.page){page=Number(button.dataset.page);render();$('.directory').scrollIntoView();$('.name').focus({preventScroll:true});return}
  if(!action&&!copy&&detail===undefined)return
  if(copy)return copyNumber(copy,button)
  if(detail!==undefined)return details(matches[detail].c)
  if(action==='edit'){
    query.focus()
    query.select()
    return
  }
  if(action==='clear')return reset()
  if(action==='retry')return location.reload()
  for(const f of filters)if(action==='filters'||action===f.id)f.value=''
  refresh()
}
// The select stores the value. The visible combobox keeps focus while browsing.
function createPicker(select){
  const name=select.getAttribute('aria-label')
  const options=Array.from(select.options)
  const trigger=document.createElement('button')
  const menu=document.createElement('div')
  select.hidden=true
  trigger.className='trigger'
  trigger.setAttribute('role','combobox')
  trigger.setAttribute('aria-expanded','false')
  menu.hidden=true
  menu.className='options'
  menu.id=select.id+'-options'
  menu.setAttribute('role','listbox')
  menu.setAttribute('aria-label',name)
  trigger.setAttribute('aria-controls',menu.id)
  select.after(trigger)
  document.body.append(menu)
  const items=options.map((option,i)=>{
    const item=document.createElement('div')
    item.id=menu.id+'-'+i
    item.setAttribute('role','option')
    item.setAttribute('aria-label',option.text)
    const prefix=select===statusFilter && i ? badge(option.text) :
      icon(({sort:'sort',state:'pin',status:'status',})[select.id])+esc(option.text)
    const count=select===sort?'':'<span class="option-count"></span>'
    item.innerHTML=prefix+count+icon('check')
    item.onclick=()=>choose(i)
    menu.append(item)
    return item
  })
  let active=0,letters='',timeout
  function sync(pool){
    const current=options[select.selectedIndex].text
    trigger.textContent=current
    trigger.setAttribute('aria-label',name+', '+current)
    trigger.title=name+' · '+current
    trigger.classList.toggle('chosen',select.selectedIndex!==0)
    items.forEach((item,i)=>item.setAttribute('aria-selected',String(i===select.selectedIndex)))
    if(select===sort)return
    const counts=new Map()
    let total=0
    for(const {c} of pool){
      if(!accepts(c,select))continue
      total++
      counts.set(c[select.id],(counts.get(c[select.id])||0)+1)
    }
    items.forEach((item,i)=>{
      const count=i?(counts.get(options[i].value)||0):total
      item.querySelector('.option-count').textContent=count
    })
  }
  function point(i){
    active=Math.max(0,Math.min(items.length-1,i))
    items.forEach((item,j)=>item.classList.toggle('pointed',active===j))
    trigger.setAttribute('aria-activedescendant',items[active].id)
    const item=items[active]
    if(item.offsetTop<menu.scrollTop)menu.scrollTop=item.offsetTop-6
    if(item.offsetTop+item.offsetHeight>menu.scrollTop+menu.clientHeight)
      menu.scrollTop=item.offsetTop+item.offsetHeight-menu.clientHeight+6
  }
  function position(){
    if(menu.hidden)return
    const rect=trigger.getBoundingClientRect()
    if(rect.bottom<0||rect.top>innerHeight)return close()
    const below=innerHeight-rect.bottom-18,above=rect.top-18
    const up=below<Math.min(menu.scrollHeight,260)&&above>below
    menu.style.maxHeight=Math.min(360,up?above:below)+'px'
    menu.style.left=Math.max(10,Math.min(rect.left,document.documentElement.clientWidth-menu.offsetWidth-10))+'px'
    menu.style.top=(up?rect.top-menu.offsetHeight-7:rect.bottom+7)+'px'
  }
  function open(){
    for(const picker of pickers)picker.close()
    trigger.focus({preventScroll:true})
    trigger.setAttribute('aria-expanded','true')
    menu.hidden=false
    position()
    point(select.selectedIndex)
  }
  function close(){
    menu.hidden=true
    letters=''
    trigger.setAttribute('aria-expanded','false')
    trigger.removeAttribute('aria-activedescendant')
  }
  function choose(i){
    select.selectedIndex=i
    close()
    refresh()
    trigger.focus({preventScroll:true})
  }
  trigger.onclick=()=>menu.hidden?open():close()
  trigger.onkeydown=e=>{
    if(e.key==='Tab'||e.key==='Escape'){close();return}
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(['Enter',' '].includes(e.key)){
      e.preventDefault()
      return menu.hidden?open():choose(active)
    }
    if(!['Home','End','ArrowDown','ArrowUp'].includes(e.key)&&!/^[a-z]$/i.test(e.key))return
    e.preventDefault()
    if(menu.hidden)open()
    if(e.key==='Home')return point(0)
    if(e.key==='End')return point(items.length-1)
    if(e.key==='ArrowDown'||e.key==='ArrowUp')return point(active+(e.key==='ArrowDown'?1:-1))
    letters+=e.key.toLowerCase()
    clearTimeout(timeout)
    timeout=setTimeout(()=>letters='',650)
    const i=options.findIndex(o=>o.text.toLowerCase().startsWith(letters))
    if(i>=0)point(i)
  }
  document.addEventListener('pointerdown',e=>{
    if(!menu.hidden && !menu.contains(e.target) && e.target!==trigger)close()
  })
  window.addEventListener('resize',position)
  window.addEventListener('scroll',position,{passive:true})
  return {sync,close}
}
const pickers=[...filters,sort].map(createPicker)
initPreview()
render()
routeProfile()

// Stagger only the initial records, never a live search.
if(motion.matches){
  const rows=Array.from(document.querySelectorAll('article'))
  rows.forEach((row,i)=>row.style.animation='arrive .8s '+(480+Math.min(i,6)*85)+'ms var(--ease) backwards')
  const finish=()=>{
    document.body.classList.add('settled')
    rows.forEach(row=>row.style.removeProperty('animation'))
  }
  document.addEventListener('pointerdown',finish,{once:true})
  document.addEventListener('keydown',finish,{once:true})
  setTimeout(finish,1850)
}

if(location.protocol==='https:' && 'serviceWorker' in navigator) navigator.serviceWorker.register('./offline.js').catch(()=>{})
