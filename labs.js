function selectionLab(root) {
  root.className='lab'
  root.innerHTML=`
    <div class="row"><label for="scene">任务</label>
      <select id="scene"><option value="repeat">重复 · 写一份交付清单</option><option value="exception">例外 · 解释语言变化</option></select>
    </div>
    <p id="goal"></p>
    <div id="candidates"></div>
    <div class="row"><label for="lambda">MMR 相关性权重 λ</label><output for="lambda"></output></div>
    <input id="lambda" type="range" min="0" max="1" step="0.01" value="0.70">
    <div class="row"><small>重多样性</small><small>重相关性</small></div>
    <div id="results" aria-live="polite"></div>`
  const update=()=>{
    const ex=$('#scene').value==='exception', w=Number($('#lambda').value)
    const b=.95*w-.98*(1-w), c=.80*w-.20*(1-w)
    const pick=b>=c?'B':'C', needed=ex?'B':'C'
    $('#goal').textContent=ex?'要解释 Atlas 周二和周五的 MR 语言为什么不同。':'要同时说明提交前的检查和 MR 的写作语言。'
    const candidates=$('#candidates')
    candidates.replaceChildren()
    const facts=ex?['周一默认 MR 用英文','周三起 Atlas MR 改中文','提交前运行 lint']:
                   ['提交前运行 lint','提交前先执行 lint 检查','Atlas 的 MR 用中文']
    facts.forEach((t,i)=>{
      const el=add(candidates,'div','')
      add(el,'strong','ABC'[i]+'　'+t)
      add(el,'small',['相关 0.99 · 已选','相关 0.95 · 与 A 相似 0.98','相关 0.80 · 与 A 相似 0.20'][i])
    })
    $('output').textContent=w.toFixed(2)
    const res=$('#results')
    res.replaceChildren()
    add(res,'p','第二席得分　B '+b.toFixed(3)+'　 /　C '+c.toFixed(3))
    for(const [name,id] of [['Top-2','B'],['MMR',pick],['先保留必要证据',needed]]){
      const row=add(res,'div','')
      row.className='row'
      add(row,'span',name+'　A + '+id)
      const flag=add(row,'b',id===needed?'证据齐全':'漏掉 '+needed)
      flag.className=id===needed?'hit':'miss'
    }
    add(res,'p',ex?'B 是覆盖默认值的例外，少了它就解释不了变化。':'B 只是改写了 A，第二席留给 C 才能覆盖两个要求。')
    add(res,'small','第三行使用人工给定的必要项，作为参照。这里只检查证据覆盖，未调用模型。')
  }
  $('#scene').onchange=$('#lambda').oninput=update
  update()
}

const methods={literal:'整句',overlap:'重合',bm25:'BM25'}
function searchLab(root){
  const run=createIndex(L.filter(l=>Number(l.id)<69))
  root.className='lab'
  root.innerHTML=`
    <label for="example">试试自己的查询</label><input id="example" value="周五问周二的规则">
    <div id="ranks" aria-live="polite"></div>
    <details><summary>展开 12 道题的名次</summary><div class="wide"><table id="scores"></table></div>数字为目标页名次，— 表示未返回。</details>`
  const field=$('#example')
  function compare(){
    const box=$('#ranks')
    box.replaceChildren()
    for (const [method,label] of Object.entries(methods)){
      const line=add(box,'div',''),q=field.value.trim()
      add(line,'b',label)
      const ids=q ? run(q,method).slice(0,3) : []
      if (!ids.length) add(line,'span','—')
      ids.forEach(id=>{
        const a=add(line,'a',id)
        a.href='#'+id
        a.title=L.find(l=>l.id===id).t
      })
    }
  }
  field.oninput=compare
  compare()
  const table=$('#scores')
  const head=table.insertRow()
  for(const h of ['查询','目标',...Object.values(methods)]) add(head,'th',h)
  const hits=[0,0,0]
  for(const [q,id] of tasks){
    const tr=table.insertRow()
    add(tr.insertCell(),'button',q).onclick=()=>{
      field.value=q
      compare()
      field.focus({preventScroll:true})
      field.scrollIntoView({block:'center'})
    }
    tr.insertCell().textContent=id
    Object.keys(methods).forEach((m,i)=>{
      const rank=run(q,m).indexOf(id)+1
      const cell=tr.insertCell()
      cell.textContent=rank || '—'
      if(rank && rank<=3) { hits[i]++; cell.className='hit' }
    })
  }
  const total=table.insertRow()
  total.insertCell().textContent='命中前三'
  total.insertCell().textContent='共 '+tasks.length+' 题'
  hits.forEach(n=>total.insertCell().textContent=n)
}
function journal(root){
  const button=add(root,'button','＋ 追加一张实验卡到笔记')
  button.onclick=()=>{
    const n=$('#notes')
    n.value+=(n.value?'\n\n':'')+'【'+new Date().toLocaleDateString()+' · 任务别名】\n'+
      '真实回放 / 近似重建 / 模拟：\n验收条件与不能发生的错误：\n宿主、模型、版本和快照：\n预测与可推翻条件：\n唯一改动：\nA 原方案 / 产物、手改、耗时：\nB 新方案 / 产物、手改、耗时：\n证据最后出现的位置与未知项：\n反例或回归：\n下次在什么条件下选哪种方案：\n下一道保留题：'
    n.dispatchEvent(new Event('input'))
    n.focus()
    n.setSelectionRange(n.value.lastIndexOf('任务别名'),n.value.lastIndexOf('任务别名')+4)
    n.scrollIntoView({block:'center'})
  }
}
function mountLabs(){
  for (const [id,render] of [['trace-lab',traceLab],['selection-lab',selectionLab],['search-lab',searchLab],['journal',journal],
    ['judgment-lab',judgmentLab],['mapping-lab',mappingLab],['regrade-lab',regradeLab],['review-card',reviewCard]]){
    const el=document.getElementById(id)
    if(el) render(el)
  }
}

function traceLab(root) {
  root.className='lab'
  root.innerHTML=`
    <label for="event">R1 读到 e2，生成草稿前发生了什么？</label>
    <select id="event">
      <option value="compact">压缩后丢失偏好块</option>
      <option value="switch">项目从 Atlas 切到 Orion</option>
      <option value="revoke">用户撤销 e2</option>
      <option value="steady">没有变化</option>
    </select>
    <div id="trace-result" aria-live="polite"></div>`
  const update=()=>{
    const event=$('#event').value
    const project=event==='switch'?'Orion':'Atlas'
    const retained=event==='compact'?null:'e2'
    const versionChanged=event==='revoke'
    const reasons={compact:'缺少关键字段',switch:'项目改变',revoke:'版本失效',steady:'范围和版本未变'}
    const needRead=!retained || project!=='Atlas' || versionChanged
    const current=project==='Atlas' && !versionChanged?'e2':'e1'
    const labels={e1:'e1 · 英文',e2:'e2 · 中文'}
    const out=$('#trace-result')
    out.replaceChildren()
    add(out,'p','R2　'+project+'　/　'+reasons[event]+'　/　应有 '+labels[current])
    for (const [name,read] of [['只在 R1 给一次',false],['每轮都查',true],['检测变化后再查',needRead]]){
      const value=read?current:retained
      const line=add(out,'div','')
      add(line,'strong',name)
      const match=value===current
      add(line,'b',match?'证据正确':value?'旧值仍在':'证据丢失').className=match?'hit':'miss'
      add(line,'small','R2 的偏好块　'+(labels[value]||'空')+'　·　额外查询 '+Number(read)+' 次')
    }
  }
  $('#event').onchange=update
  update()
}
