function mountContext(){
  const root = document.querySelector('article :is(#gate-lab,#fields-lab,#window-lab,#paired-lab)')
  if(!root) return
  root.className='lab context'
  const line=(tag,t)=>add(root,tag,t)
  const report=()=>{const box=line('div','');box.setAttribute('aria-live','polite');box.className='context-output';return box}
  function selectList(label,values){
    const row=line('label',label)
    const s=add(row,'select','')
    values.forEach((t,i)=>add(s,'option',t).value=i)
    return s
  }
  function slider(label,min,max,value,step){
    const row=line('label',label+' ')
    const number=add(row,'b',value)
    const range=add(row,'input','')
    Object.assign(range,{type:'range',min,max,step,value})
    range.oninput=()=>number.textContent=range.value
    return range
  }
  if(root.id==='gate-lab'){
    line('strong','试试长度能不能识别意图')
    const prompts=['沿用上次的格式','好','继续','请把下面这个句子里面出现的所有小写英文字母改成大写','测'.repeat(19),'测'.repeat(20),'测'.repeat(21)]
    const pick=selectList('模拟用户输入',prompts.map((p,i)=>i<4?p:'重复「测」'+p.length+' 次'))
    const threshold=slider('提醒门槛',0,40,20,1)
    const box=report()
    const draw=()=>{
      const n=Array.from(prompts[pick.selectedIndex]).length
      box.replaceChildren()
      add(box,'b',n+' 个码点 · '+(n<+threshold.value?'不输出提醒':'输出提醒'))
      add(box,'div',['短句明确指向过去。若是新会话，可能需要检索。','可能只是确认。先看前一轮停在哪里。','压缩后继续，关键条件可能已经丢失。','当前输入可能足够完成任务。'][pick.selectedIndex]||'这是比较符的边界测试，无法判断用户目的。')
      add(box,'small','工具是否可用、模型是否发起搜索，仍需分别核对。')
    }
    root.oninput=draw
    draw()
  }
  if(root.id==='fields-lab'){
    const data=CONTEXT_DATA
    const task=selectList('这次要写什么？',['v3 外部公告','v4 内部预览，须核对新版','v3 内部预览，要附来源'])
    const actions=line('div','')
    const list=line('div','')
    function check(parent,t){
      const row=add(parent,'label','')
      const input=add(row,'input','')
      input.type='checkbox'
      input.checked=true
      row.append(t)
      return input
    }
    const items=data.fields.map(([name,k])=>check(list,name+' · '+k))
    const pretty=check(root,'两格缩进')
    const box=report()
    const bar=add(box,'progress','')
    bar.max=500
    bar.setAttribute('aria-label','当前文本相对于完整版本的长度')
    const label=add(box,'strong','')
    const verdict=add(box,'div','')
    const details=line('details','')
    add(details,'summary','查看本次计数的完整文本')
    const preview=add(details,'pre','')
    function draw(){
      let mask=0,obj={fact:data.fact}
      items.forEach((input,i)=>{
        if(input.checked){
          mask|=1<<i
          const [,key,value]=data.fields[i]
          obj[key]=value
        }
      })
      const size=data.sizes[mask][Number(pretty.checked)]
      bar.value=size
      label.textContent=size+' tokens · 节省 '+(500-size)+' · 其中核心句 '+data.factSize
      preview.textContent=JSON.stringify(obj,null,pretty.checked?2:0)
      const msg=[]
      if(!obj.applies)msg.push('缺少明确的对象和生效范围。不要把默认偏好套到所有稿件。')
      if(task.value==='1'){
        if(!obj.caution)msg.push('未显示 v4 争议提示，容易误用旧值。')
        if(!obj.source)msg.push('缺少定位旧版依据的来源。')
      }
      if(task.value==='2'&&!obj.source)msg.push('无法给出要求的来源编号和版本。')
      verdict.className=msg.length?'miss':'hit'
      verdict.textContent=msg.join(' ')||['适用条件明确写着外部稿沿用英文。','现有资料提示应查 v4。即使展开旧摘录，也还需要新版指南。','可按内部稿规则写中文，并引用 e2 第 3 版。'][task.selectedIndex]
    }
    for(const [title,mask,indent] of [['完整返回',63,true],['只有结论',0,true],['保留判断条件',7,false]]){
      add(actions,'button',title).onclick=()=>{
        items.forEach((item,i)=>item.checked=!!(mask&(1<<i)))
        pretty.checked=indent
        draw()
      }
    }
    root.oninput=draw
    draw()
  }
  if(root.id==='window-lab'){
    line('strong','共享窗口 16,384 · 回答预留 2,000')
    const used=slider('已有输入',6000,14000,10000,100)
    const extra=slider('工具新增',0,8000,4000,100)
    const box=report()
    const draw=()=>{
      const left=16384-2000-used.value-extra.value
      box.replaceChildren()
      add(box,'strong',left>=0?'还可容纳 '+left+' tokens':'需要腾出 '+(-left)+' tokens').className=left>=0?'hit':'miss'
      add(box,'div',left>=0?'总量允许完整放入。继续确认单个工具上限、自动压缩阈值和例外的位置。':'若预留不变，必须缩短输入、拆分请求或拒绝本次调用。具体受影响的消息取决于宿主。')
    }
    root.oninput=draw
    draw()
  }
  if(root.id==='paired-lab'){
    line('strong','配对练习 · 比较 B 相对 A 的变化')
    const a=[1,1,1,1,0,0,0,0]
    const sets=[[1,0,1,1,1,1,0,0],[1,1,1,1,1,0,0,0]]
    const pick=selectList('选择 B 的结果',['第一轮','第二轮 · 通过数不变'])
    const grid=line('div','')
    grid.className='pair-grid'
    const btn=line('button','核对答案')
    const box=report()
    let shown=false
    function draw(){
      const b=sets[pick.selectedIndex]
      grid.replaceChildren()
      const plus=[],minus=[]
      for(const row of [['题号',1,2,3,4,5,6,7,8],['A',...a],['B',...b]]){
        row.forEach((v,i)=>{
          const cell=add(grid,'span',v)
          if(row[0]!=='B'||!i||v===a[i-1])return
          if(v) plus.push(i)
          else minus.push(i)
          if(shown)cell.className=v?'hit':'miss'
        })
      }
      const total=arr=>arr.reduce((sum,x)=>sum+x,0)
      btn.textContent=shown?'隐藏答案':'核对答案'
      box.hidden=!shown
      box.textContent='A 通过 '+total(a)+'/8，B 通过 '+total(b)+'/8。改善题号 '+(plus.join('、')||'无')+'，回归题号 '+(minus.join('、')||'无')+'。净提升 '+(total(b)-total(a))*100/a.length+' 个百分点。'+(minus.length?'如果第 2 题是外部公告，先调查误用范围的后果。':'平均提升与第一轮相同，这次保住了全部原先通过的题。')
    }
    btn.onclick=()=>{shown=!shown;draw()}
    pick.onchange=()=>{shown=false;draw()}
    draw()
  }
}
