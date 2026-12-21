// Usage: node replay.cjs path/to/public/index.html
const fs = require('node:fs')
const vm = require('node:vm')
const html = fs.readFileSync(process.argv[2] || 'public/index.html', 'utf8')
const lessons = JSON.parse(html.split('const L=')[1].split(', $=s=>')[0])
const {tasks, createIndex} = vm.runInNewContext(fs.readFileSync(__dirname+'/search.js','utf8')+'\n;({tasks,createIndex})')
const search = createIndex(lessons.filter(l=>Number(l.id)<69))
const rows = tasks.map(([query,id])=>{
  const row={query,id}
  for (const m of ['literal','overlap','bm25']) row[m]=search(query,m).indexOf(id)+1 || '—'
  return row
})
console.table(rows)
for (const m of ['literal','overlap','bm25']) console.log(m, rows.filter(r=>r[m]<=3).length+'/'+rows.length)
