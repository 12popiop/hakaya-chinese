"""Assemble and check Hakaya advanced lessons from the draft artifacts."""
import os,sys,re,json,urllib.request,concurrent.futures,subprocess,shutil
from pathlib import Path as P
from build_reader import read,save,call,obj,string,clean,arr
def ar(t):return bool(re.search('[ء-ي]',t)) and not re.search('[㐀-鿿A-Za-z<>]',t)
def only(t):return ''.join(re.findall('[㐀-鿿A-Za-z0-9]',t))
def digest(t):
    h=2166136261
    for ch in only(t):h=((h^ord(ch))*16777619)&0xffffffff
    return format(h,'x')
def batch():
    part=int(os.environ['PART'])
    jobs=[read(p) for p in sorted(P('drafts').glob('reader-*.json'))]
    assert len([u for u in jobs if u['num']%16==part])==len(range(part,233,16)),len(jobs)
    return [u for u in jobs if u['num']%16==part]
def edit(u):
    paras=list(dict.fromkeys(p.strip() for p in u['paras'] if only(p)))
    story=''.join(paras)
    # A short contextual reading supplement for words the initial story missed.
    missing=[w for w,*_ in u['words'] if not any(w in p for p in paras)]
    u['mainCount']=len(paras)
    for start in range(0,len(missing),4):
        block=missing[start:start+4]
        prompt='读完以下故事，为每个指定词各写一个完整自然的中文例句。围绕故事人物或环境，句子之间尽量连贯。每句必须逐字包含对应的词。不要解释。故事：'+story+'\n词语：'+'、'.join(block)
        examples=call(prompt,obj(**{w:string(64) for w in block}),.45,900)
        for w in block:
            ex=clean(examples[w])
            if w not in ex:
                frag=call('请写一句含有「'+w+'」的自然中文例句，按词语前后切成两部分，before是该词前面的字，after是后面的字。只输出两部分，中间会自动加上「'+w+'」。背景：'+story[:150],obj(before=string(25),after=string(30)),.3,350)
                ex=clean(frag['before']).removesuffix(w)+w+clean(frag['after']).removeprefix(w)
            paras.append(ex if ex[-1] in '。！？！”' else ex+'。')
    u['paras']=paras
    for j,(w,py,pos) in enumerate(u['words']):
        card=u['cards'][j]
        if w not in card[1] or len(card[1])<=len(w) or not ar(card[0]) or not ar(card[2]):
            it=call('为词语「'+w+'」提供简短中文搭配phrase（含原词）、该词阿拉伯语释义meaning和搭配阿拉伯语翻译translation。例：'+next(p for p in paras if w in p),obj(phrase=string(15),meaning=string(40),translation=string(65)),.3,420)
            u['cards'][j]=[clean(it[k]) for k in ('meaning','phrase','translation')]
    for i,q in enumerate(u['quiz']):
        if len(set(q['o']))<4 or not all(only(t) for t in q['o']):
            r=call('根据文章编一道有唯一答案的中文选择题，再写三个不同的错误选项。'+story,obj(q=string(60),answer=string(40),wrong=arr(string(40),3)),.45,650)
            u['quiz'][i]=dict(q=clean(r['q']),o=list(map(clean,[r['answer']]+r['wrong'])),a=0)
    save('edited/'+u['id']+'.json',u)
    print(u['id'],u['title'],len(paras),len(missing),flush=True)
def translate(t):
    prompt='<｜hy_begin▁of▁sentence｜><｜hy_User｜>将以下文本翻译为阿拉伯语，注意只需要输出翻译后的结果，不要额外解释：\n\n'+t+'<｜hy_Assistant｜>'
    for temp in [.25,.6,.4]:
        data=dict(prompt=prompt,n_predict=min(1050,65+len(t)*4),temperature=temp,top_k=20,top_p=.6,repeat_penalty=1.05,stop=['<｜hy_'])
        req=urllib.request.Request('http://127.0.0.1:8133/completion',json.dumps(data).encode(),{'Content-Type':'application/json'})
        a=json.load(urllib.request.urlopen(req,timeout=850))['content'].strip()
        if ar(a) and len(a)<65+6*len(t) and not re.search(r'(.{10,})\1\1',a):break
    return a
def trans():
    import jieba.posseg as seg
    with concurrent.futures.ThreadPoolExecutor(4) as pool:
        for u in batch():
            source=u['paras']+[u['title']]
            phrases=[]
            if u['lvl']=='HSK7-9':
                for para in u['paras']:
                    pairs=list(seg.cut(para))
                    for a,b in zip(pairs,pairs[1:]):
                        if a.flag in ('a','v','d','vn','n') and b.flag in ('n','v','vn','a') and len(a.word)>=2 and len(b.word)>=2:
                            ph=a.word+b.word
                            if re.fullmatch('[㐀-鿿]{4,8}',ph) and ph in para and ph not in phrases:phrases.append(ph)
            source+=phrases[:8]
            for (w,py,pos),(meaning,ph,pa) in zip(u['words'],u['cards']):
                if not ar(meaning):source.append(w)
                if not ar(pa):source.append(ph)
            dic=dict(zip(source,pool.map(translate,source)))
            u['bonus']=[[p,dic[p]] for p in phrases[:8]]
            u['translation']=[dic[t] for t in u['paras']]
            if ar(dic[u['title']]) or not ar(u['ar']):u['ar']=dic[u['title']]
            if not ar(u['sum']):u['sum']=dic[u['paras'][0]]
            for (w,*_),card in zip(u['words'],u['cards']):
                if not ar(card[0]):card[0]=dic[w]
                if not ar(card[2]):card[2]=dic[card[1]]
            save('translated/'+u['id']+'.json',u)
            print(u['id'],u['ar'],flush=True)
def record():
    import torch,numpy as np
    from kokoro import KModel,KPipeline
    torch.set_num_threads(3)
    repo='hexgrad/Kokoro-82M-v1.1-zh'
    pipe=KPipeline(lang_code='z',repo_id=repo,model=KModel(repo_id=repo).eval())
    for u in batch():
        for v,voice in [('CN-f','zf_001'),('CN-m','zm_010')]:
            key=u['id']; out=P('recordings')/v;out.mkdir(exist_ok=True,parents=True)
            pieces=[];timings=[];n=0
            for para in u['paras']:
                for line in re.findall(r'.{1,58}(?:[。！？；][”」]?|$)|.{1,58}',para):
                    chars=only(line)
                    if not chars:continue
                    aa=[r.audio.cpu().numpy().reshape(-1) for r in pipe(line,voice=voice,speed=1)]
                    if not aa:aa=[r.audio.cpu().numpy().reshape(-1) for r in pipe(chars,voice=voice,speed=1)]
                    a=np.concatenate(aa)
                    assert len(a)>0 and np.isfinite(a).all()
                    timings.extend(round((n+i*len(a)/len(chars))/24000,3) for i in range(len(chars)))
                    pieces.extend([a,np.zeros(3400,dtype='float32')]);n+=len(a)+3400
                pieces.append(np.zeros(2800,dtype='float32'));n+=2800
            text=''.join(u['paras']);assert len(timings)==len(only(text))
            subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar','24000','-ac','1','-i','pipe:0','-c:a','libmp3lame','-b:a','32k',str(out/(key+'.mp3'))],input=np.concatenate(pieces).astype('<f4').tobytes(),check=True)
            save(out/(key+'.json'),dict(h=digest(text),d=round(n/24000,3),c=timings))
            print(key,v,round(n/24000,2),flush=True)
if __name__=='__main__':
    op=sys.argv[1]
    if op=='edit':
        with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(edit,batch()))
    elif op=='translate':trans()
    elif op=='record':record()

