from finish_reader import *
import finish_reader as fr
from concurrent.futures import ThreadPoolExecutor
def dump(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'))
def files():return [P(f'data/more-{i}.js') for i in range(30,45)]
def rows(p):return json.loads(p.read_text(encoding='utf8').strip()[23:-2])
def load():return [s for f in files() for s in rows(f)]
def group(d):return [read(p) for p in sorted(P(d).glob('reader-*.json'))]
def valid(x):return ar(x) and not re.search(r'[%$\\{}]|(.{7,})\1\1',x)
def han(t):return len(re.findall('[㐀-鿿]',t))
def good(t):return han(t)>=8 and not re.search(r'[a-zA-Z%$\\{}\[\]<>_/]|(.{3,})\1\1',t) and t.count('、')<5
def trim(t):
    t=re.sub(r'\$\d+|\[|\]','',t).strip()
    t=re.sub(r'^(?:fmt:23%s|%20|%/think知|%|/think|{"content": "|[".,，\s])+','',t)
    for a,b in [(' woman','女子'),(' arrival ','抵达'),(' pocket','袋'),(' week ','周'),(' elusive ','难以捕捉'),(' grandfather ','祖父'),(' story','故事'),('/no',''),('S600','豪华轿车')]:t=t.replace(a,b)
    t=re.sub(r'\(([㐀-鿿]{1,6})\)',r'\1',t)
    t=re.sub(r'[^。？！!?]*$','',t) if not t.endswith(('”','’','」')) else t
    return t if good(t) else ''
names={'025':('嘉年华上的失物','مفقودات الكرنفال'),'041':('被雨打湿的车票','تذكرة بلّلها المطر'),'093':('泛黄的航海日志','دفتر الملاحة العتيق'),'094':('玻璃门后的来电','مكالمة خلف الباب الزجاجي'),'099':('铜器上的纹路','نقوش القطعة البرونزية'),'118':('水渠通向谁的田','إلى حقل من تصل القناة؟'),'161':('皱巴巴的扑克牌','ورقة اللعب المجعّدة'),'170':('塔顶的守望者','حارس قمة المنارة')}
def ask(prompt,n,temp=.55):
    body=dict(prompt='<|im_start|>system\n你是一位优秀的中文小说家。只写简体中文，不写标题、说明、拼音、外文或列表。<|im_end|>\n<|im_start|>user\n'+prompt+' /no_think<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n',temperature=temp,top_p=.88,top_k=20,n_predict=n,repeat_penalty=1.06,stop=['<|im_end|>'])
    req=urllib.request.Request('http://127.0.0.1:8133/completion',dump(body).encode(),{'Content-Type':'application/json'})
    return json.load(urllib.request.urlopen(req,timeout=1000))['content'].strip()
def revise(s):
    key=s['id']
    if key.startswith('reader-7-') and key[-3:] in names:s['title'],s['ar']=names[key[-3:]]
    old=s['text'].replace('[','').replace(']','').split('\n\n')
    body=list(dict.fromkeys(x for x in map(trim,old[:s['mainCount']]) if han(x)>=25))
    words=[x['w'] for x in s['items']]
    rewrite=len(body)<3 or han(''.join(body))<260
    if rewrite:
        for _ in range(8):
            raw=ask('以《'+s['title']+'》为题写一篇适合高级汉语学习者的完整故事，分五段，每段约九十字。情节具体，开头有悬念，结尾有明确结果，自然使用以下词语中的一部分，不要强行堆砌：'+'、'.join(words[:20]),1100)
            body=[x for x in map(trim,raw.splitlines()) if han(x)>=20]
            if len(body)<3:body=re.findall('.{35,}?[。！？]',''.join(body))
            if len(body)>=3 and han(''.join(body))>=230:break
        assert len(body)>=3 and han(''.join(body))>=200,key
    story=''.join(body)
    if rewrite or any(not han(q['q']) or len(set(q['o']))<4 for q in s['quiz']):
        for _ in range(8):
            try:
                quiz=call('根据故事出三道不同的中文阅读理解选择题，每题一个正确答案和三个不同的错误答案。'+story,obj(quiz=arr(obj(q=string(55),answer=string(40),wrong=arr(string(40),3)),3)),.48,1100)['quiz']
                qs=[dict(q=clean(q['q']),o=list(map(clean,[q['answer']]+q['wrong'])),a=0) for q in quiz]
                if len(set(q['q'] for q in qs))==3 and all(len(set(q['o']))==4 and all(han(x) and not re.search('[a-zA-Z%{}]',x) for x in [q['q']]+q['o']) for q in qs):break
            except Exception:continue
        else:raise ValueError('quiz '+key)
        s['quiz']=qs
    paras=body[:]
    for x in old[s['mainCount']:]:
        y=trim(x)
        if y and any(w in y and not any(w in p for p in paras) for w in words):paras.append(y)
    manual={'暨':'学校将于周五举行毕业典礼暨校友联欢会。','淳朴':'这里的村民热情淳朴，见我迷路，便放下手里的活儿给我带路。','生态':'为了保护湿地的生态平衡，村民们决定把停车场迁到更远的地方。','摩擦':'新来的队员和教练起初有些摩擦，后来逐渐学会了互相倾听。','是非':'面对相互矛盾的说法，她决定先查清事实，再判断是非。'}
    for w in words:
        if w in manual:
            paras.append(manual[w])
            continue
        if any(w in p for p in paras):continue
        for k in range(5):
            sentence=trim(ask('请用“'+w+'”写一句通顺自然的中文例句，约三十字，必须原样包含“'+w+'”，只输出完整的一句话。可以参考这个情境：'+story[:100],110,.45+.08*k))
            if w in sentence and len(sentence)<100:break
        else:
            for _ in range(5):
                z=call('用“'+w+'”造句，只返回这个词之前和之后的内容，组成自然完整的句子。',obj(before=string(25),after=string(32)),.4,220)
                sentence=trim(clean(z['before']).removesuffix(w)+w+clean(z['after']).removeprefix(w).rstrip('。')+'。')
                if w in sentence:break
        if w not in sentence:
            for _ in range(8):
                sentence=trim(ask('用词语「'+w+'」写一个日常生活中的例句，不要解释，只写一句包含原词的中文句子。',130,.78))
                if w in sentence:break
        if w not in sentence:
            item=next(i for i in s['items'] if i['w']==w)
            phrase=item['c'][0][1]
            if w in phrase and re.fullmatch('[㐀-鿿]{2,12}',phrase):sentence='老师在黑板上写下“'+phrase+'”，请我们用这个短语造句。'
        assert w in sentence,(key,w)
        paras.append(sentence)
    s.update(mainCount=len(body),paras=paras,rewrite=rewrite)
    save('edited/'+key+'.json',s)
    print(key,'rewritten' if rewrite else 'cleaned',len(body),len(paras),flush=True)
def arabic(p):
    if p in memory and valid(memory[p]):return memory[p]
    for i in range(3):
        x=fr.translate(p)
        x=re.sub('[a-zA-Z]+','',x).strip()
        if valid(x):return x
    for i in range(4):
        if re.search('[ء-ي]',x) and len(x)>12:
            x=re.sub(r'[㐀-鿿%$\\{}]|(.{7,})\1\1+',r'\1',x)
            if valid(x):return x
        x=fr.translate('“'+p+'”')
        if valid(x):return x
    raise ValueError(p)
def translate_unit(s):
    tr=[arabic(p) for p in s['paras']]
    if s.pop('rewrite'):s['sum']=tr[0][:115].rsplit(' ',1)[0]+'…' if len(tr[0])>125 else tr[0]
    s['translation']=tr
    for item in s['items']:
        w=item['w']
        if w=='一一':item['ar']='واحدًا تلو الآخر'
        if w=='摩擦':item['ar']='احتكاك أو خلاف'
        if w=='淳朴':item['ar']='بسيط وصادق'
        if w=='暨':item['c']=[['عبارة','毕业典礼暨校友联欢会','حفل التخرج ولقاء الخريجين']]
        if not valid(item['ar']):item['ar']=arabic(w)
        i=min((i for i,p in enumerate(s['paras']) if w in p),key=lambda i:len(s['paras'][i]))
        item.update(ex=s['paras'][i],exAr=tr[i])
        if item.get('note') or not all(w in c[1] and valid(c[2]) and not re.search('[a-zA-Z%{}]',c[1]) for c in item['c']) or item['c'][0][0]=='في سياق القصة':item['c']=[['في سياق القصة',item['ex'],item['exAr']]]
        if item.get('note'):item['note']='تركيب إضافي من الدرس'
    save('fixed/'+s['id']+'.json',s)
    print(s['id'],flush=True)
def publish():
    fixed={s['id']:s for s in group('fixed')}
    assert len(fixed)==233
    translations=read('data/parallel-ar.json')
    times={v:read('audio/'+v+'/stories.json') for v in ('CN-m','CN-f')}
    titles=set()
    for f in files():
        output=[]
        for old in rows(f):
            k=old['id'];s=fixed[k]
            assert s['title'] not in titles,s['title']
            titles.add(s['title'])
            ps=s.pop('paras');tr=s.pop('translation')
            assert all(map(good,ps)) and all(map(valid,tr)) and len(ps)==len(tr)
            translations[k]=tr
            pattern=re.compile('|'.join(sorted([e['w'] for e in s['items'] if not e.get('note')],key=len,reverse=True)))
            s['text']=pattern.sub(lambda m:'['+m[0]+']','\n\n'.join(ps))
            assert [w['w'] for w in old['items']]==[w['w'] for w in s['items']]
            for v in times:
                mp=P('recordings')/v/(k+'.mp3')
                meta=read(mp.with_suffix('.json'))
                assert meta['h']==digest(s['text']) and len(meta['c'])==len(only(s['text'])) and meta['c']==sorted(meta['c']) and abs(mp.stat().st_size/4000-meta['d'])<2
                times[v][k]=meta
                shutil.copy(mp,P('audio')/v/mp.name)
            output.append(s)
        f.write_text('window.STORIES.push(...'+dump(output)+');\n',encoding='utf8')
    for v,data in times.items():save('audio/'+v+'/stories.json',data)
    save('data/parallel-ar.json',translations)
    save('reader-checks.json',[])
    for fn in ['audio.js','index.html']:
        p=P(fn);p.write_text(p.read_text(encoding='utf8').replace('reader1','reader2').replace('أمثلة إضافية من عالم القصة','أمثلة إضافية للمفردات').replace('Additional examples from the story','Additional vocabulary examples'),encoding='utf8')
if __name__=='__main__':
    op=sys.argv[1]
    if op=='edit':
        with ThreadPoolExecutor(4) as pool:list(pool.map(revise,[s for s in load() if s['num']%20==int(os.environ['PART'])]))
    if op=='translate':
        translations=read('data/parallel-ar.json')
        memory={p:t for s in load() for p,t in zip(s['text'].replace('[','').replace(']','').split('\n\n'),translations[s['id']])}
        with ThreadPoolExecutor(4) as pool:list(pool.map(translate_unit,group('edited')))
    if op=='record':
        fr.batch=lambda:group('fixed')
        fr.record()
    if op=='publish':publish()
