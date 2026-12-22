from pathlib import Path
import json,markdown,re,html,subprocess
def graph(m):
 raw=m[1].strip()
 if raw.startswith('mindmap'):
  blocks=re.split(r'(?m)^    (?=\S)',raw)[1:]
  result='<div class="map">'+''.join('<div><b>'+html.escape(b.splitlines()[0])+'</b>'+'<br>'.join(html.escape(x.strip()) for x in b.splitlines()[1:])+'</div>' for b in blocks)+'</div>'
 else:
  dot='digraph G {graph [bgcolor="transparent" nodesep=.22]; node [shape=box style="filled,rounded" color="#d5e6dc" fillcolor="#e2efe7" fontname="sans-serif" fontsize=13];edge [fontname="sans-serif" fontsize=11 color="#377363"];'
  for k,v in re.findall(r'([A-Z])\[([^\]]+)\]',raw):dot+=f'{k} [label="{v}"];'
  for a,b,c in re.findall(r'([A-Z]) -->(?:\|([^|]*)\|)? ([A-Z])',re.sub(r'\[[^\]]+\]','',raw)):dot+=f'{a}->{c} [label="{b}"];'
  svg=subprocess.check_output(['dot','-Tsvg'],input=dot+'}',text=True)
  result='<div class="wide">'+svg[svg.index('<svg'):]+'</div>'
 return '\n\n<div>'+result+'<details><summary>图示原文</summary><pre>'+html.escape(raw)+'</pre></details></div>\n\n'
def render(s):
 s=re.sub(r'```mermaid\n(.*?)```',graph,s,flags=re.S)
 s=s.replace('\\(','').replace('\\)','').replace('\\(s','s')
 return markdown.markdown(s,extensions=['tables','fenced_code','sane_lists'])
sections={1: '01 / 先画出记忆的生命周期', 3: '02 / 存储结构与知识组织', 9: '03 / AI Evaluation 实验手册', 15: '04 / 搜索、排序与推荐', 20: '05 / 记忆形成、关联与遗忘', 24: '06 / LLM、Prompt 与 Agent', 28: '07 / 自动学习与优化', 32: '08 / 更广的 AI 知识地图', 37: '09 / 第一讲 · 全景与算法', 66: '10 / 第二讲 · 存储与评估', 69: '11 / Memory 插件实战', 74: '12 / 对照实验与复盘', 77: '13 / 评测集实战', 83: '14 / 学习方法', 84: '15 / Context Engineering · 拆解插件', 89: '16 / 请求组装与插件评测', 94: '17 / 项目记忆与模型工具'}
lessons=[]
for path in sorted(Path('chapters').glob('*.md'),key=lambda p:int(p.stem)):
    title,body=path.read_text().split('\n',1)
    group=sections[max(n for n in sections if n<=int(path.stem))]
    lessons.append(dict(id=path.stem,g=group,t=title.lstrip('# '),p=[body],html=render(body)))
template=Path('reader.template').read_text()
for name in ('search.js','labs.js','evaluation.js','context.js','preference.js','project.js'):
    template=template.replace('/*'+name+'*/',Path(name).read_text())
fixture=json.loads(Path('context-data.json').read_text())
template=template.replace('CONTEXT_DATA',json.dumps(fixture,ensure_ascii=False).replace('<','\\u003c'))
out=template.replace('/*DATA*/',json.dumps(lessons,ensure_ascii=False).replace('<','\\u003c'))
Path('public').mkdir(exist_ok=True)
Path('public/index.html').write_text(out)
for filename in ('Evaluation.csv', 'Retrieval-pairs.csv'):
    (Path('public') / filename).write_bytes(Path(filename).read_bytes())
