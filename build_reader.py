"""Build the Hakaya advanced reader. Source index: November 2025 syllabus,
transcribed by hsk-tutor.com at https://github.com/uranbekanarbaev/hsk-3.0-vocabulary-dataset .
Only missing headwords are new cards. Existing headwords stay in their original lessons.
"""
import os, sys, json, re, random, concurrent.futures, urllib.request, time, subprocess, math
from pathlib import Path as P
D=P('out')
D.mkdir(exist_ok=True)
def save(f,x):
    P(f).write_text(json.dumps(x,ensure_ascii=False,separators=(',',':')),encoding='utf8')
def read(f):
    return json.loads(P(f).read_text(encoding='utf8'))
def plan():
    import numpy as np
    from sentence_transformers import SentenceTransformer
    model=SentenceTransformer('BAAI/bge-small-zh-v1.5')
    plan=[]
    for level, rows in read('reader-input.json').items():
        rng=random.Random(level)
        vec=model.encode([x[0] for x in rows],normalize_embeddings=True,batch_size=128)
        # Distribute neighbouring words into short themes. Mix themes for plot and conflict.
        left=np.ones(len(rows),bool); groups=[]
        while left.any():
            anchor=rng.choice(np.flatnonzero(left).tolist())
            scores=vec@vec[anchor]; scores[~left]=-10
            ids=np.argsort(-scores)[:min(6,int(left.sum()))]
            left[ids]=False
            groups.append([rows[i] for i in ids])
        rng.shuffle(groups)
        count=round(len(rows)/24)
        buckets=[[] for _ in range(count)]
        for block in sorted(groups,key=len,reverse=True):
            min(buckets,key=len).extend(block)
        for i,words in enumerate(buckets):
            plan.append(dict(id='reader-'+level[3]+'-'+str(i+1).zfill(3),lvl=level,words=words))
    save('plan.json',plan)
    print('Planned',len(plan),sum(len(x['words']) for x in plan))

def call(prompt,schema,temp=.6,limit=2300):
    body=dict(prompt='<|im_start|>system\n你是专业中文分级读物作家和阿拉伯语译者。直接输出指定的JSON。<|im_end|>\n<|im_start|>user\n'+prompt+' /no_think<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n',json_schema=schema,temperature=temp,top_p=.87,top_k=20,n_predict=limit,repeat_penalty=1.04,stop=['<|im_end|>'])
    req=urllib.request.Request('http://127.0.0.1:8133/completion',json.dumps(body).encode(),{'Content-Type':'application/json'})
    for retry in range(3):
        try:
            data=json.load(urllib.request.urlopen(req,timeout=1200))
            return json.loads(data['content'])
        except Exception as e:
            print('Retry',str(e)[:90],flush=True)
            if retry==2:raise
            time.sleep(2)
def obj(**fields):
    return dict(type='object',properties=fields,required=list(fields),additionalProperties=False)
def arr(schema,n,m=None):
    return dict(type='array',items=schema,minItems=n,maxItems=m or n)
def string(n):return dict(type='string',minLength=1,maxLength=n)
def ar(t):return bool(re.search('[ء-ي]',t)) and not re.search('[㐀-鿿]',t)
def clean(t):return re.sub(r'[\[\]|<>]','',t.strip()).replace('\n',' ')
places='海边灯塔 山谷火车站 城市天台 森林木屋 沙漠驿站 江上渡船 雪山小镇 湖边书店 夜市老街 乡村小学 博物馆 河畔剧院 天文台 码头 老城区屋顶 竹林茶馆'.split()
styles='温暖的误会 轻喜剧 探索未知 悬念推理 成长故事 现实寓言 意外的合作 友情考验 家庭往事 故乡记忆 都市观察 失物寻主 科幻短篇 两代人之间的分歧 奇妙巧合 职业选择 童年秘密 一次失败的计划 换位思考 陌生人的善意'.split()
def write_story(pair):
    n,unit=pair
    key=unit['id']; words=[x[0] for x in unit['words']]
    place=places[(n*7+n//16)%len(places)]
    style=styles[(n*11+n//20)%len(styles)]
    print(key,place,style,'start',flush=True)
    intro=f"为{unit['lvl']}学习者写原创中文短篇小说，题材：{style}，关键场景：{place}。主人公有名字和明确目的。用行动、细节、自然对话推进因果，结局有具体的变化。避免套话、说教、罗列词汇、暴力细节。"
    paragraphs=[]
    pending=list(words)
    for k in range(4):
        segment=words[6*k:6*k+6] if k<3 else words[18:]
        todo=[w for w in segment if w in pending]
        if not todo and k<3:continue
        stage=['开头，交代人物和难题','发展，出现新线索','转折，需要做决定','收尾，解决难题，呼应开头'][k]
        prompt=intro+'\n前文：'+''.join(paragraphs)+f'\n只写第{k+1}部分（{stage}），写两段约160字。以下每个词必须一字不改地用到：'+'、'.join(todo)+'。不要加标题或解释。'
        part=call(prompt,arr(string(170),2),limit=850)
        paragraphs.extend(clean(t) for t in part)
        pending=[w for w in words if not any(w in p for p in paragraphs)]
    for _ in range(2):
        if not pending:break
        prompt='给下面的中文小说补一段情节，作为结尾前的插叙，使用全部词语：'+'、'.join(pending)+'。每个词必须原样出现，不要解释。\n'+''.join(paragraphs)
        more=call(prompt,arr(string(190),1,2),limit=700)
        paragraphs[-1:-1]=[clean(t) for t in more]
        pending=[w for w in words if not any(w in p for p in paragraphs)]
    story='\n'.join(paragraphs)
    # Generate questions grounded in explicit events, not multiple generic distractors.
    for attempt in range(3):
        meta=call(story+'\n根据本文拟一个独特简短的中文标题，提供标题的阿拉伯语翻译和一句阿拉伯语悬念简介。编三道简体中文阅读理解题，关于人物、原因、转折。每题有一个正确答案和三个不重复且明确错误的选项。',
            obj(title=string(18),arabicTitle=string(60),arabicSummary=string(145),quiz=arr(obj(q=string(53),answer=string(35),wrong=arr(string(35),3)),3)),limit=1400)
        quiz=[dict(q=clean(q['q']),o=list(map(clean,[q['answer']]+q['wrong'])),a=0) for q in meta['quiz']]
        if all(len(set(q['o']))==4 for q in quiz) and ar(meta['arabicTitle']) and ar(meta['arabicSummary']):break
    cards=[]
    for pos in range(0,len(words),6):
        block=words[pos:pos+6]
        schema=obj(**{w:obj(meaning=string(45),phrase=string(16),arabicPhrase=string(70)) for w in block})
        for attempt in range(2):
            items=call('为中文学习者制作词卡。每个词给出简洁准确的阿拉伯语释义meaning，含原词的自然中文短语phrase和短语阿拉伯语翻译arabicPhrase。所有阿拉伯语字段只写阿拉伯语。词语：'+'、'.join(block)+'\n语境：'+story,schema,.25,1400)
            if all(ar(v['meaning']) and ar(v['arabicPhrase']) and w in v['phrase'] for w,v in items.items()):break
        for w in block:
            it=items[w]
            cards.append([clean(it['meaning']),clean(it['phrase']),clean(it['arabicPhrase'])])
    unit.update(title=clean(meta['title']),ar=clean(meta['arabicTitle']),sum=clean(meta['arabicSummary']),quiz=quiz,paras=paragraphs,cards=cards,place=places.index(place),num=n)
    save(D/(key+'.json'),unit)
    print(key,unit['title'],unit['ar'],'missing',pending,flush=True)
def write_batch():
    plan=read('plan.json')
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        list(pool.map(write_story,[(i,v) for i,v in enumerate(plan) if i%16==int(os.environ['PART'])]))
if __name__=='__main__':
    {'plan':plan,'write':write_batch}[sys.argv[1]]()
