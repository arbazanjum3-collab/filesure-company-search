function normalizeName(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
    .replace(/\bpvt\b/g,'private').replace(/\bltd\b/g,'limited')
}

// Optimal string alignment distance, including adjacent transpositions.
function distance(a,b,limit) {
  if(Math.abs(a.length-b.length)>limit) return limit+1
  let prev=Array.from({length:b.length+1},(_,i)=>i), older
  for(let i=1;i<=a.length;i++){
    const row=[i]
    for(let j=1;j<=b.length;j++){
      let d=Math.min(prev[j]+1,row[j-1]+1,prev[j-1]+Number(a[i-1]!==b[j-1]))
      if(i>1 && j>1 && a[i-1]===b[j-2] && a[i-2]===b[j-1]) d=Math.min(d,older[j-2]+1)
      row.push(d)
    }
    if(Math.min(...row)>limit) return limit+1
    older=prev
    prev=row
  }
  return prev[b.length]
}

function buildIndex(data){
  return data.map(c=>({c,current:normalizeName(c.name),former:normalizeName(c.old_name)}))
}

function matchCompanies(index,query){
  const q=normalizeName(query)
  const compact=q.replaceAll(' ','').toUpperCase()
  const tokens=q.split(' ')
  const scores=new Map()
  function nameScore(name){
    if(!name) return Infinity
    if(name===q) return 1
    if(name.startsWith(q)) return 4
    if(name.includes(q)) return 6
    if(scores.has(name)) return scores.get(name)
    const words=name.split(' ')
    let score=8
    for(const token of tokens){
      if(words.some(w=>w.startsWith(token))) continue
      const limit=token.length<4?0:token.length<8?1:2
      if(!limit || !words.some(w=>distance(token,w,limit)<=limit)){score=Infinity;break}
      score+=4
    }
    scores.set(name,score)
    return score
  }
  const results=[]
  for(const {c,current,former} of index){
    const id=c.company_number
    let score=Infinity,old=false,possible=false
    if(!q || id===compact) score=0
    else if((/\d/.test(q)||compact.length>=2) && id.includes(compact)) score=5
    if(q && !/\d/.test(q)){
      const a=nameScore(current),b=nameScore(former)+1
      if(Math.min(a,b)<score){score=Math.min(a,b);old=b<a}
    }
    if(!Number.isFinite(score) && /\d/.test(q) && Math.abs(compact.length-id.length)<=1 && distance(compact,id,1)<=1){
      score=40
      possible=true
    }
    if(Number.isFinite(score)) results.push({c,score,old,possible})
  }
  return results.some(x=>x.score===0) ? results.filter(x=>!x.possible) : results
}
