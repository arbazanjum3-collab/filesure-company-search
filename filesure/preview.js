let shown,hoverTimer,pendingRow
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.getItem('savedCINs')||'[]'))}catch{}
function saveButton(c){
  const yes=saved.has(c.company_number)
  const label=yes?'Remove bookmark':'Save company'
  return '<button data-save="'+c.company_number+'" title="'+label+'" aria-label="'+label+'" aria-pressed="'+yes+'">'+icon('bookmark')+'</button>'
}
function updatePages(start,end,count){
  const last=Math.ceil(count/pageSize)
  const link=(n,text,label)=>'<button data-page="'+n+'" aria-label="'+label+'" '+(n===page?'aria-current="page"':n<1||n>last?'disabled':'')+'>'+text+'</button>'
  let links='',prev=0
  for(let n=1;n<=last;n++){
    if(n>1&&n<last&&Math.abs(n-page)>1&&!(page===1&&n===3)&&!(page===last&&n===last-2))continue
    if(n-prev>1)links+='…'
    links+=link(n,n,'Page '+n)
    prev=n
  }
  $('#pages').innerHTML='<span>'+ (start+1)+'–'+end+' of '+count+'</span><div class="pager">'+link(page-1,icon('next'),'Previous')+links+link(page+1,icon('next'),'Next')+'</div>'
}
function previewCompany(c){
  clearTimeout(hoverTimer)
  const panel=$('#preview')
  pendingRow=null
  shown=c
  panel.hidden=!matches.length
  $('.directory').classList.toggle('emptyList',!matches.length)
  for(const b of document.querySelectorAll('.name'))b.closest('article').classList.toggle('selected',matches[b.dataset.detail]?.c===c)
  const closeButton='<button aria-label="Hide preview" title="Hide preview" id="hidePreview">'+icon('close')+'</button>'
  function hidePreview(){panel.hidden=true;$('.directory').classList.add('collapsed');$('#showPreview').hidden=false}
  if(!c){
    panel.innerHTML=`<div class="previewTop">${closeButton}</div>
      <div class="waiting"><img src="inspect.svg" alt="">
      <h2>Company preview</h2><p>Hover over a company in the list to preview its details.</p></div>`
    $('#hidePreview').onclick=hidePreview
    return
  }
  panel.innerHTML=`<div class="previewTop">${tile(c)}${saveButton(c)}
    ${closeButton}</div>
    <h2>${esc(c.name)}</h2>${badge(c.status)}
    <div class="tabs"><button>Overview</button><button>Name history</button></div>
    <div class="facts"></div>
    <button class="primary" id="full">View full company profile ${icon('arrow')}</button>`
  const tabs=panel.querySelectorAll('.tabs button')
  const data=[
    [['Infra','CIN',c.company_number+'<button class="copy" data-copy="'+c.company_number+'" aria-label="Copy CIN">'+icon('copy')+'</button>'],
     ['pin','State',esc(c.state)],['calendar','Incorporated',date(c.incorporated)],['Infra','Company type',c.type],
     ['status','Status',esc(c.status)]],
    [['Infra','Current name',esc(c.name)],['Infra','Former name',esc(c.old_name||'None recorded')]]
  ]
  function select(i){
    tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
    $('.facts').innerHTML=data[i].map(([k,title,value])=>'<div>'+icon(k)+'<span>'+title+'</span><strong>'+value+'</strong></div>').join('')
  }
  tabs.forEach((b,i)=>b.onclick=()=>select(i))
  select(0)
  $('#full').onclick=()=>details(c)
  $('#hidePreview').onclick=hidePreview
  reveal($('.facts'),3)
}
function initPreview(){
  const toggle=$('#theme')
  toggle.innerHTML=icon('moon')+icon('sun')
  let themeTimer
  function theme(){
    const dark=document.documentElement.dataset.theme==='dark'
    const label=dark?'Use light mode':'Use dark mode'
    $('#theme').title=label
    $('#theme').setAttribute('aria-label',label)
  }
  theme()
  $('#theme').onclick=()=>{
    const root=document.documentElement
    clearTimeout(themeTimer)
    root.classList.add('changing-theme')
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
    themeTimer=setTimeout(()=>root.classList.remove('changing-theme'),1500)
    try{localStorage.setItem('filesureTheme',root.dataset.theme)}catch{}
    theme()
  }
  $('#saved').onclick=()=>{
    const list=records.filter(c=>saved.has(c.company_number))
    modal('<h2 id="title">Saved companies</h2>'+(list.length?list.map(c=>'<button class="savedItem" data-open="'+c.company_number+'">'+esc(c.name)+'<br>'+c.company_number+'</button>').join(''):'<p>Use the bookmark on a company to save it on this device.</p>'))
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if(!b)return
    const {save,open}=b.dataset
    if(open){dialog.close();details(records.find(c=>c.company_number===open))}
    if(!save)return
    if(saved.has(save))saved.delete(save)
    else saved.add(save)
    try{localStorage.setItem('savedCINs',JSON.stringify([...saved]))}catch{}
    for(const button of document.querySelectorAll('[data-save]')){
      if(button.dataset.save!==save)continue
      const label=saved.has(save)?'Remove bookmark':'Save company'
      button.setAttribute('aria-pressed',saved.has(save))
      button.title=label
      button.setAttribute('aria-label',label)
    }
  })
  $('.clearAll').insertAdjacentHTML('afterend','<button id="showPreview" hidden>Preview</button>')
  $('#showPreview').onclick=()=>{$('.directory').classList.remove('collapsed');$('#showPreview').hidden=true;previewCompany(shown)}
  $('#list').onpointermove=e=>{
    const row=e.target.closest('article')
    if(!row||e.pointerType==='touch'||$('#preview').hidden||!$('#preview').offsetWidth)return
    if(row===pendingRow)return
    pendingRow=row
    clearTimeout(hoverTimer)
    const c=matches[row.querySelector('.name').dataset.detail].c
    if(shown!==c)hoverTimer=setTimeout(()=>previewCompany(c),130)
  }
  $('#list').onpointerleave=()=>{pendingRow=null;clearTimeout(hoverTimer)}
  $('#list').onfocusin=e=>{
    const row=e.target.closest('article')
    if(row&&$('#preview').offsetWidth)previewCompany(matches[row.querySelector('.name').dataset.detail].c)
  }
  $('#size').onchange=e=>{pageSize=Number(e.target.value);refresh()}
  for(const b of document.querySelectorAll('.popular button'))b.onclick=()=>{
    query.value=b.textContent
    for(const f of filters)f.value=''
    refresh()
    query.focus()
  }
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!dialog.open){
      e.preventDefault()
      pickers.forEach(p=>p.close())
      if(!document.querySelector("#profile").hidden){returnTarget=query;resultsY=0;backToSearch();return}
      query.focus()
      query.select()
    }
  })
}

let resultsY=0,returnTarget
function details(c){
  if($('#profile').hidden){
    resultsY=scrollY
    returnTarget=document.activeElement
  }
  location.hash='company/'+c.company_number
}
function backToSearch(){
  location.hash=''
}
function elapsed(s){
  const today=new Date(),[year,month,day]=s.split('-').map(Number)
  const months=(today.getFullYear()-year)*12+today.getMonth()+1-month-Number(today.getDate()<day)
  if(months<0)return 'Date in the future'
  if(!months)return 'Less than a month'
  const unit=(n,k)=>n?n+' '+k+(n===1?'':'s'):''
  return [unit(Math.floor(months/12),'year'),unit(months%12,'month')].filter(Boolean).join(', ')
}
function routeProfile(){
  const panel=$('#profile'),directory=$('main')
  const c=records.find(r=>location.hash==='#company/'+r.company_number)
  if(!c){
    if(panel.hidden)return
    panel.hidden=true
    directory.hidden=false
    document.title='Company Search | FileSure'
    scrollTo(0,resultsY)
    pinSearch()
    returnTarget?.focus({preventScroll:true})
    return
  }
  clearTimeout(hoverTimer)
  directory.hidden=true
  pinSearch()
  panel.hidden=false
  const id=c.company_number
  const peers=records.filter(r=>r.name===c.name&&r!==c)
  const amount=Number(c.paid_up_capital_inr)
  const fields=entries=>'<dl>'+entries.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl>'
  const names=peers.map(r=>`<a href="#company/${r.company_number}"><span>${esc(r.state)} · ${date(r.incorporated)}<br><b>${r.company_number}</b></span>${badge(r.status)}${icon('next')}</a>`).join('')
  document.title=c.name+' | FileSure'
  panel.innerHTML=`<div class="profileWrap">
    <button id="return">${icon('arrow')} Back to results</button>
    <section class="panel profileHead">${tile(c)}
      <div><h1 tabindex="-1">${esc(c.name)}</h1>${badge(c.status)}</div>${saveButton(c)}
    </section>
    <div class="profileGrid">
      <section class="panel"><h2>Registration details</h2>
        <div class="profileCin">Company number (CIN)<br><strong>${id}</strong>
        <button class="copy" aria-label="Copy CIN">${icon('copy')}</button></div>
        ${fields([['Registered name',c.name],['Former name',c.old_name||'Not recorded in this directory'],['State',c.state],['Company type',c.type+' ('+id.slice(12,15)+')'],['Incorporated',date(c.incorporated)],['Time since incorporation',elapsed(c.incorporated)]])}
      </section>
      <div>
        <section class="panel capital"><h2>Paid-up capital</h2><strong>₹${amount.toLocaleString('en-IN')}</strong><span>Indian rupees</span></section>
        <section class="panel"><h2>Inside the CIN</h2>${fields([['Industry code',id.slice(1,6)],['State code',id.slice(6,8)],['Incorporation year',id.slice(8,12)],['Registration number',id.slice(-6)]])}</section>
      </div>
    </div>
    ${peers.length?`<section class="panel peers"><h2>Other companies with this name</h2>${names}</section>`:''}
    <p class="source">Source: companies.csv · Company type and registration codes are derived from the CIN.</p>
  </div>`
  $('#return').onclick=backToSearch
  $('.profileCin button').onclick=e=>copyNumber(id,e.currentTarget)
  scrollTo(0,0)
  $('#profile h1').focus({preventScroll:true})
  reveal($('.profileWrap'),6)
}
window.addEventListener('hashchange',routeProfile)
