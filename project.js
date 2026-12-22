function mountProject(){
  const root = document.querySelector('article #project-lab')
  if (!root) return
  root.className='lab context'
  add(root,'strong','同一台助手 · 起草内部 MR')
  function choose(label,options){
    const row=add(root,'label',label)
    const select=add(row,'select','')
    for(const [value,title] of options) add(select,'option',title).value=value
    return select
  }
  const user=choose('当前用户',[['lin','林'],['qiao','乔'],['unknown','身份未确认']])
  const project=choose('项目',[['atlas','Atlas'],['orion','Orion'],['unknown','项目未确定']])
  const override=choose('本轮要求',[['','沿用默认'],['en','这次用英文'],['zh','这次用中文']])
  const row=add(root,'label','')
  const reason=add(row,'input','')
  reason.type='checkbox'
  row.append('同时需要历史理由')
  const result=add(root,'div','')
  result.className='context-output'
  result.setAttribute('aria-live','polite')
  function draw(){
    const known=user.value!=='unknown' && project.value!=='unknown'
    const match=user.value==='lin' && project.value==='atlas'
    const language=override.value || (match?'zh':'en')
    result.replaceChildren()
    add(result,'strong','本轮正文用'+(language==='zh'?'中文':'英文'))
    add(result,'div',override.value?'采用本轮要求，跳过语言偏好读取，不更新长期值。':match?'采用林在 Atlas 的内部 MR 偏好。':known?'没有匹配的个人偏好，使用应用默认值。':'身份或项目不明确，不读取个人偏好，使用应用默认值。')
    add(result,'div',reason.checked?(known?'历史检索 1 次 · 只查当前已授权项目的决策依据，结果仍需核验。':'先确认身份与项目，暂不查询历史。'):'历史检索 0 次 · 当前只需决定语言。')
    add(result,'small','演示按应用默认值兜底。切回原条件后可复查长期偏好是否改变。')
  }
  root.oninput=draw
  add(root,'button','恢复初始条件').onclick=()=>{
    user.selectedIndex=project.selectedIndex=override.selectedIndex=0
    reason.checked=false
    draw()
  }
  draw()
}
