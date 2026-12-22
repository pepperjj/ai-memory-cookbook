function mountPreference(){
  const root=document.querySelector('article #preference-cost')
  if(!root) return
  root.className='lab context'
  add(root,'strong','100 道题 · 预加载是否值得？')
  const sliders=[]
  function slider(label, min, max, step, value) {
    const row=add(root,'label',label+' ')
    const amount=add(row,'b',value)
    const input=add(row,'input','')
    Object.assign(input,{type:'range',min,max,step,value})
    input.oninput=()=>{amount.textContent=input.value;draw()}
    sliders.push(input)
  }
  slider('每次带入的偏好 tokens',0,200,5,40)
  slider('每题带入次数',1,10,1,3)
  slider('100 题中实际少查的次数',0,100,1,20)
  slider('每少查一次节省的总输入 tokens',0,2000,50,500)
  const panel=add(root,'div','')
  panel.className='context-output'
  panel.setAttribute('aria-live','polite')
  function draw(){
    const [cost,turns,avoided,gain]=sliders.map(s=>Number(s.value))
    const added=100*cost*turns
    const saved=avoided*gain
    const delta=saved-added
    const fmt=x=>x.toLocaleString('en-US')
    panel.replaceChildren()
    add(panel,'strong',delta===0?'两种方案总输入持平':('预加载后共'+(delta>0?'少用 ':'多用 ')+fmt(Math.abs(delta))+' tokens')).className=delta===0?'':delta>0?'hit':'miss'
    add(panel,'div','固定增加 '+fmt(added)+'，减少检索省下 '+fmt(saved)+'。')
    const threshold=gain?Math.floor(added/gain)+1:Infinity
    add(panel,'div',threshold>100?'按当前假设，即使每题都少查一次，总输入也不会下降。':'至少少查 '+threshold+' 次，总输入才会下降。')
    add(panel,'small','模型设置和其他步骤固定。单看输入长度，尚未计入缓存折扣、写入维护、额外输出和质量变化。')
  }
  add(root,'button','还原示例').onclick=()=>{
    sliders.forEach((s,i)=>{s.value=[40,3,20,500][i];s.previousElementSibling.textContent=s.value})
    draw()
  }
  draw()
}
