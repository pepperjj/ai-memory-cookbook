// 在单独目录中安装 js-tiktoken@1.0.21。复现步骤见 README。
const enc = require('js-tiktoken').getEncoding('o200k_base')
const count = s => enc.encode(s).length
const fact = '发布说明默认用中文撰写。保留英文产品名、代码标识符和命令。标题写明用户可见的变化，正文只列出已经验证的行为。不要添加未经证实的承诺。'
const fields = [
  ['适用条件', 'applies', {project:'Atlas', document:'内部预览', from:'2026-12-09', except:'用户本次明确指定的语言优先。外部发布稿沿用英文。'}],
  ['来源摘要', 'source', {ref:'e2', revision:'3', section:'编辑指南 §2', verified:'2026-12-10', method:'与已通过审核的预览稿交叉核对'}],
  ['争议提示', 'caution', {date:'2026-12-12', note:'新版指南可能已改。遇到 v4 发布任务，请核对最新版本再写。'}],
  ['原始材料', 'excerpt', ['编辑指南第 2 节，内部预览的目的在于让本地读者快速判断是否需要试用新功能。','周三编辑会议决定从当天开始调整预览稿的默认语言。旧版本的稿件保留原样，不必回溯修改。','示例标题采用动宾短语。示例正文先介绍读者能看到的变化，随后给出最短的复现步骤。','评审记录提到，界面里的产品名仍按原样显示，避免读者在菜单中找不到对应入口。']],
  ['调用记录', 'trace', {request:'demo-1842001', adapter:'reader-2', index:'2026-12-10-b', shard:'fiction-3', elapsed_ms:23, retries:0, candidate_rank:1, candidate_score:0.94}],
  ['重复说明', 'guide', '请在起草发布说明前阅读项目的写作规则。写作规则附有来源与适用条件，编辑时请阅读来源与适用条件。最后，请在完成草稿后检查是否符合写作规则。']
]
function render(mask,pretty) {
  const obj={fact}
  fields.forEach(([,key,value],i)=>{if(mask & (1<<i))obj[key]=value})
  return JSON.stringify(obj,null,pretty?2:0)
}
const sizes = Array.from({length:64},(_,i)=>[count(render(i,false)),count(render(i,true))])
console.log(JSON.stringify({fact,fields,sizes,factSize:count(fact)},null,2))
