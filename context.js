function mountContext(){
  const root = document.querySelector('article :is(#gate-lab,#fields-lab,#window-lab,#paired-lab,#assembly-lab,#factor-lab)')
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
  if(root.id==='assembly-lab'){
    line('strong','组装 Atlas 的下一次模型请求')
    const turn=selectList('观察哪次调用？',['R1 · 用户提交任务','R2 · 查询笔记之后','R3 · 读取变更之后'])
    const policy=selectList('资料交付方式',['完整保留','查询只返回空列表','R3 用摘要替代查询记录'])
    const box=report()
    const details=line('details','')
    add(details,'summary','展开当前请求 JSON')
    const preview=add(details,'pre','')
    const tools=[['lookup_note','查询当前项目的写作约定'],['read_diff','读取当前变更']].map(([name,description])=>({
      type:'function',function:{name,description,parameters:{type:'object',properties:{}}}
    }))
    function draw(){
      const stage=turn.selectedIndex
      const empty=policy.selectedIndex===1
      const shortened=policy.selectedIndex===2 && stage===2
      const messages=[]
      function push(role,content){ messages.push({role,content}) }
      function pair(id,name,content){
        messages.push({role:'assistant',tool_calls:[{id,type:'function',function:{name,arguments:'{}'}}]})
        messages.push({role:'tool',tool_call_id:id,content})
      }
      push('developer','只起草。用户本轮已指定语言就按本轮要求，否则参考项目偏好。')
      push('developer','如果缺少写作约定，可以查项目笔记。')
      push('user','帮我起草 Atlas 的 MR 描述。')
      if(shortened) push('assistant','旧对话摘要：已查询项目笔记。')
      else if(stage>=1) pair('n1','lookup_note',empty?'[]':'e2：Atlas 的 MR 默认中文，允许本次覆盖。')
      if(stage===2) pair('d1','read_diff','修复重复导出。')
      box.replaceChildren()
      add(box,'strong','R'+(stage+1)+' · '+messages.length+' 条消息 · '+tools.length+' 个工具定义')
      messages.forEach((m,i)=>{
        const row=add(box,'div','')
        add(row,'b',m.role+'  ')
        add(row,'span',m.content||m.tool_calls[0].function.name+'()')
        if(stage && i>=messages.length-2) row.className='hit'
      })
      add(box,'small',stage===0?'只看到能力，e2 还没出现。试着切到 R2。':shortened?'最初查到过 e2，但摘要只保留了查询动作，语言依据丢失。':empty?'搜索已执行。空列表没有提供任何语言依据。':stage===1?'e2 已出现，还缺本次变更。':'e2 和变更都在。接下来需要独立验收草稿。')
      preview.textContent=JSON.stringify({messages,tools},null,2)
    }
    root.oninput=draw
    draw()
  }
  if(root.id==='factor-lab'){
    line('strong','四组各 100 题 · 虚构的任务通过数')
    const inputs=['A · 关提醒，隐藏','B · 开提醒，隐藏','C · 关提醒，交付','D · 开提醒，交付'].map((label,i)=>slider(label,0,100,[78,76,80,84][i],1))
    const box=report()
    const signed=n=>n>0?'+'+n:String(n)
    function draw(){
      const [a,b,c,d]=inputs.map(input=>Number(input.value))
      const interaction=d-c-(b-a)
      box.replaceChildren()
      for(const [label,value] of [['D − C  正常时加提醒',d-c],['B − A  隐藏时加提醒',b-a],['D − B  有提醒时交付',d-b],['C − A  无提醒时交付',c-a]]){
        const row=add(box,'div','')
        row.className='row'
        add(row,'span',label)
        add(row,'b',signed(value)+' 个百分点')
      }
      add(box,'strong','交互效应 '+signed(interaction)+' 个百分点')
      add(box,'small',interaction===0?'在这个尺度下，两种交付条件里提醒效果相同。':'试把 D 改到与 C 相同，再看交互效应。也可以调节其他组，找出提醒在两个条件下都降低通过率的例子。')
    }
    root.oninput=draw
    add(root,'button','还原示例').onclick=()=>{
      inputs.forEach((input,i)=>{
        input.value=[78,76,80,84][i]
        input.dispatchEvent(new Event('input',{bubbles:true}))
      })
    }
    draw()
  }
}
