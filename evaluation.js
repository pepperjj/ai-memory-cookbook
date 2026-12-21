// The examples operate on invented records. The last lab reruns the reader's search index.
function evaluateSources(results, truth){
  const returned=[...new Set(results)]
  const hits=returned.filter(id=>truth.includes(id)).length
  return {returned, hits, precision:returned.length?hits/returned.length:null, recall:truth.length?hits/truth.length:null}
}
function percent(value){
  return value===null?'未定义':Number((100*value).toFixed(1))+'%'
}
function judgmentLab(root){
  const records=[
    ['S4','把草稿自动保存间隔改成 2 秒，这是我的个人设置。',false,'个人改写后的值不能证明默认值。'],
    ['S3','网络重试间隔 RETRY_MS 默认 800 毫秒。',false,'数字相同，动作不同。'],
    ['S2','导出草稿可选择浅色主题。草稿写入由 DRAFT_FLUSH_MS 控制，默认值为 800 毫秒。',true,'第二句直接说明了默认值。'],
    ['S5','设置页可以关闭草稿自动保存，也可以修改间隔。',false,'说明可以修改，没给出默认值。'],
    ['S1','草稿自动保存间隔默认 800 毫秒。',true,'即使没有参数名，也能回答这个问题。']
  ]
  root.className='lab eval'
  add(root,'strong','这段原文能证明草稿自动保存的默认间隔吗？')
  const controls=records.map(([id,quote],i)=>{
    const line=add(root,'div','')
    line.className='sample'
    const label=add(line,'label',String.fromCharCode(65+i)+'　'+quote)
    const select=add(line,'select','')
    label.htmlFor=select.id='vote-'+i
    for(const [value,text] of [['','请选择'],['yes','相关'],['no','无关'],['pending','待审']]){
      select.add(new Option(text,value))
    }
    return select
  })
  const check=add(root,'button',''),reset=add(root,'button','重做')
  const out=add(root,'div','')
  out.setAttribute('aria-live','polite')
  function update(){
    const n=controls.filter(s=>s.value).length
    check.disabled=n!==records.length
    check.textContent=check.disabled?'已标 '+n+' / 5':'对照原文与评分'
    out.replaceChildren()
  }
  controls.forEach(s=>s.onchange=update)
  reset.onclick=()=>{controls.forEach(s=>s.value='');update()}
  update()
  check.onclick=()=>{
    update()
    const picked=records.filter((r,i)=>controls[i].value==='yes').map(r=>r[0]).sort()
    const uncertain=controls.filter(s=>s.value==='pending').length
    add(out,'p','你标为相关的来源为 '+(picked.join('、')||'空集')+'，另有 '+uncertain+' 条待审。')
    records.forEach(([id,,yes,why],i)=>{
      const line=add(out,'div',''), vote=controls[i].value
      const match=vote===(yes?'yes':'no')
      add(line,'b',String.fromCharCode(65+i)+' · '+id+'　'+(match?'一致':vote==='pending'?'待审':'有分歧')).className=match?'hit':'miss'
      add(line,'span','　'+why)
    })
    const reviewed=records.filter(r=>r[2]).map(r=>r[0])
    for(const [title,truth] of [['历史正例当全集',['S1']],['复核全部五份',reviewed]]){
      const block=add(out,'div','')
      block.className='sample'
      add(block,'strong',title+'　'+truth.slice().sort().join('、'))
      for(const ids of [['S1'],['S1','S2']]){
        const r=evaluateSources(ids,truth)
        add(block,'div','返回 '+ids.join('、')+'　P '+percent(r.precision)+'　R '+percent(r.recall))
      }
    }
    add(out,'small','上面两轮分别使用历史正例与练习参考标注。你的待审项不会被当成负例。')
  }
}
function mappingLab(root){
  const fragments=[
    ['B2','S2','导出可选浅色主题',false],
    ['B1','S1','自动保存默认 800 毫秒',true],
    ['B3','S2','草稿默认写入间隔 800 毫秒',true],
    ['B4','S3','网络重试默认 800 毫秒',false]
  ]
  const truth=['S1','S2']
  root.className='lab eval'
  root.innerHTML=`<label for="cut">按片段排名截断</label>
    <select id="cut"><option value="1">前 1 条</option><option value="2" selected>前 2 条</option><option value="3">前 3 条</option><option value="4">前 4 条</option></select>
    <div id="mapped" aria-live="polite"></div>`
  const update=()=>{
    const out=$('#mapped')
    out.replaceChildren()
    const rows=fragments.slice(0,Number($('#cut').value))
    for(const [id,source,title,correct] of rows){
      const line=add(out,'div','')
      line.className='sample'
      add(line,'b',id+' → '+source+'　')
      add(line,'span',title)
      add(line,'small',correct?'带回了证据':truth.includes(source)?'来源相关，片段无关':'来源和片段都无关').className=correct?'hit':'miss'
    }
    const found=evaluateSources(rows.map(r=>r[1]),truth)
    const proof=evaluateSources(rows.filter(r=>r[3]).map(r=>r[1]),truth)
    add(out,'p','来源去重后　'+found.returned.join(' → '))
    for(const [label,value,hits,den] of [
      ['来源 Precision',found.precision,found.hits,found.returned.length],
      ['来源 Recall',found.recall,found.hits,truth.length],
      ['证据覆盖率',proof.recall,proof.hits,truth.length]]){
      const line=add(out,'div','')
      line.className='row'
      add(line,'span',label)
      add(line,'b',hits+' / '+den+'　'+percent(value))
    }
    add(out,'small',['只拿到主题颜色，没有默认值。','已找到两个来源。多取一条，观察哪个分数会上升。','B3 没增加来源数，却补回了 S2 的有效证据。','加入无关来源后，Precision 下降。'][rows.length-1])
  }
  $('#cut').onchange=update
  update()
}
function regradeLab(root){
  const query='如何判断记忆真的有帮助'
  const run=createIndex(L.filter(l=>Number(l.id)<69))
  const ranked=[['词项重合','overlap'],['BM25','bm25']].map(([name,method])=>[name,run(query,method).slice(0,3)])
  root.className='lab eval'
  add(root,'strong','查询　'+query)
  const target=add(root,'select','')
  target.id='need'
  target.setAttribute('aria-label','切换验收目标')
  target.add(new Option('找回指定页 · 只认 013','known'))
  target.add(new Option('解释混杂因素 · 013 或 052','topic'))
  const out=add(root,'div','')
  out.setAttribute('aria-live','polite')
  function update(){
    out.replaceChildren()
    const accepted=target.value==='known'?['013']:['013','052']
    for(const [name,ids] of ranked){
      const box=add(out,'div','')
      box.className='sample'
      const hit=ids.some(id=>accepted.includes(id))
      add(box,'b',name+'　Hit@3 = '+Number(hit)).className=hit?'hit':'miss'
      for(const id of ids){
        const link=add(box,'a',id+'　'+L[byID.get(id)].t.replace(/^\d+\. /,'')+(accepted.includes(id)?' ✓':''))
        link.href='#'+id
      }
    }
    add(out,'small','✓ 表示符合当前验收目标。切换时没有重排结果。')
  }
  target.onchange=update
  update()
}
function reviewCard(root){
  add(root,'button','＋ 把诊断提纲追加到笔记').onclick=()=>{
    const n=$('#notes')
    n.value+=(n.value?'\n\n':'')+'【'+new Date().toLocaleDateString()+' · 评测复盘】\n'+[
      '我遇到的失败与预期','最早能观察到偏差的步骤','源码或记录支持了什么，哪里仍未知','我的假设与另一种解释',
      '能推翻我的最小反例','哪些材料从未有机会被标注','跨版本用什么做比较单位','A 与 B 唯一改变了什么',
      '实际得分、人工反馈和退步题','在什么条件下采用或放弃','留给下次的新题'
    ].join('：\n')+'：'
    n.dispatchEvent(new Event('input'))
    n.focus()
    n.setSelectionRange(n.value.length,n.value.length)
    n.scrollIntoView({block:'center'})
  }
}
