"""Verify the new text, vocabulary and audio together before publishing."""
from finish_reader import P,read,save,only,ar,digest,json,re,shutil
from pypinyin import lazy_pinyin,Style
def dump(data):return json.dumps(data,ensure_ascii=False,separators=(',',':'))
expected={w for group in read('reader-input.json').values() for w,*_ in group}
old=set(read('existing.json'))
assert not old & expected
taken=old|expected
units=[read(p) for p in sorted(P('translated').glob('reader-*.json'))]
assert len(units)==233,len(units)
candidates={}
for u in units:
    options=[]
    for (word,_,_),(meaning,phrase,arabic) in zip(u['words'],u['cards']):
        if word in phrase and len(phrase)>len(word) and phrase in ''.join(u['paras']):options.append((phrase,arabic))
    options+=u['bonus']
    candidates[u['id']]=[(p,a) for p,a in options if ar(a) and re.fullmatch('[㐀-鿿]{3,9}',p) and any(p in t for t in u['paras'])]
    u['extras']=[]
need=751
for _ in range(40):
    for u in units:
        if u['lvl']!='HSK7-9' or not need:continue
        for phrase,meaning in candidates[u['id']]:
            if phrase not in taken:
                u['extras'].append((phrase,meaning));taken.add(phrase);need-=1;break
print('Supplemental phrases',751-need)
index=P('audio/index.js')
prefix,base=index.read_text(encoding='utf8').split(' = ',1)
voices=json.loads(base.strip().rstrip(';'))
timing={v:read('audio/'+v+'/stories.json') for v in ['CN-f','CN-m']}
index_ar=read('data/parallel-ar.json')
vocab=set();titles=set();lessons=[];issues=[]
pos={'名':'noun','动':'verb','形':'adjective','副':'adverb','量':'measure word','代':'pronoun','连':'conjunction','介':'preposition','助':'particle','数':'number'}
def warn(u,kind,val):issues.append([u['id'],kind,val])
for u in units:
    key=u['id'];paras=u['paras'];tr=u['translation']
    assert re.fullmatch('reader-[67]-[0-9]{3}',key)
    assert len(paras)==len(tr) and len(u['words'])==len(u['cards'])
    assert key not in index_ar
    if u['title'] in titles:warn(u,'title',u['title'])
    titles.add(u['title'])
    for i,t in enumerate(tr):
        if not ar(t) or re.search(r'(.{10,})\1\1',t):warn(u,'paragraph',i)
    for i,q in enumerate(u['quiz']):
        if len(set(q['o']))!=4:warn(u,'quiz',i)
    index_ar[key]=tr
    if not ar(u['ar']) or not ar(u['sum']):warn(u,'heading',u['ar'])
    words=[]
    for (w,py,part),(gloss,phrase,pa) in zip(u['words'],u['cards']):
        assert w not in vocab;vocab.add(w)
        if not ar(gloss):warn(u,'gloss',w)
        hits=[i for i,p in enumerate(paras) if w in p]
        assert hits,(key,w)
        idx=min(hits,key=lambda i:len(paras[i]))
        joins=[]
        if w in phrase and len(phrase)>len(w) and ar(pa):joins.append(['عبارة',phrase,pa])
        if not joins:joins.append(['في سياق القصة',paras[idx],tr[idx]])
        words.append(dict(w=w,ipa=py,p=pos.get(part[:1],'phrase' if len(w)>=3 else 'word'),ar=gloss,
                          ex=paras[idx],exAr=tr[idx],c=joins))
    for ph,gloss in u['extras']:
        idx=next(i for i,p in enumerate(paras) if ph in p)
        words.append(dict(w=ph,p='phrase',ipa=' '.join(lazy_pinyin(ph,style=Style.TONE)),ar=gloss,ex=paras[idx],exAr=tr[idx],c=[['في سياق القصة',paras[idx],tr[idx]]],note='تركيب إضافي من القصة'))
    pat=re.compile('|'.join(sorted([r[0] for r in u['words']],key=len,reverse=True)))
    text=pat.sub(lambda m:'['+m[0]+']','\n\n'.join(paras))
    assert text.replace('[','').replace(']','')=='\n\n'.join(paras)
    lesson={k:u[k] for k in ('id','lvl','title','ar','sum','quiz','num','place','mainCount')}
    lesson.update(cover=key,text=text,items=words)
    lessons.append(lesson)
    for v in timing:
        f=P('recordings')/v/(key+'.mp3');dst=P('audio')/v/f.name
        info=read(f.with_suffix('.json'))
        assert len(info['c'])==len(only(text)) and digest(text)==info['h'] and info['d']>3 and len(info['c'])>20
        assert info['c']==sorted(info['c']) and info['d']>info['c'][-1]
        assert abs(f.stat().st_size/4000-info['d'])<2 and not dst.exists()
        shutil.copy(f,dst);timing[v][key]=info
        voices['voices'][v]['stories'].append(key)
assert vocab==expected
for v,rows in timing.items():save('audio/'+v+'/stories.json',rows)
for i in range(0,len(lessons),16):
    name='data/more-'+str(30+i//16)+'.js'
    assert not P(name).exists()
    P(name).write_text('window.STORIES.push(...'+dump(lessons[i:i+16])+');\n',encoding='utf8')
index.write_text(prefix+' = '+dump(voices)+';\n',encoding='utf8')
save('data/parallel-ar.json',index_ar)
save('reader-checks.json',issues)
print('New stories',len(lessons),'new words',len(vocab),'issues',len(issues),issues[:12])
print('Total audio MB',sum(f.stat().st_size for f in P('audio').rglob('*.mp3'))/1e6)
