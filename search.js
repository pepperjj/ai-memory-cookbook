// Keep the literal search in reading order. Ranking is an optional second view.
function terms(text) {
  return (text.toLowerCase().match(/[a-z0-9]+|[\u4e00-\u9fff]+/g) || [])
    .flatMap(word => /^[a-z0-9]/.test(word) || word.length === 1 ? [word] :
      Array.from({length:word.length-1}, (_, i) => word.slice(i,i+2)))
}
function createIndex(lessons) {
  const df = new Map()
  const docs = lessons.map(({id,g,t,p}) => {
    const text = [g,t,...p].join(' ').toLowerCase()
    const words = terms(text), tf = new Map()
    for (const w of words) tf.set(w, (tf.get(w)||0)+1)
    for (const w of tf.keys()) df.set(w, (df.get(w)||0)+1)
    return {id,text,tf,len:words.length}
  })
  const avg = docs.reduce((sum,d)=>sum+d.len,0)/docs.length
  return function search(query, method='literal') {
    const q = query.trim().toLowerCase()
    if (!q || method==='literal') return docs.filter(d=>d.text.includes(q)).map(d=>d.id)
    const words = [...new Set(terms(q))]
    return docs.map(d=>{
      let score=0
      for (const w of words) {
        const f=d.tf.get(w)
        if (!f) continue
        const n=df.get(w)
        const idf=Math.log(1+(docs.length-n+0.5)/(n+0.5))
        score+=method==='overlap' ? 1 : idf*f*2.2/(f+1.2*(0.25+0.75*d.len/avg))
      }
      return {id:d.id,score}
    }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score || +a.id- +b.id).map(d=>d.id)
  }
}
const tasks = [
  ['MMR','018'], ['NDCG','011'], ['KV Cache','024'], ['OpenViking','006'],
  ['如何判断记忆真的有帮助','013'], ['用 RRF 融合两个检索器','016'],
  ['周五问周二的规则','007'], ['如何校准裁判模型','012'],
  ['撤回后 Wiki 要更新哪些副本','005'], ['向量索引怎么测召回','008'],
  ['换一种说法找同义句','015'], ['去重时避免丢掉重要例外','018']
]
