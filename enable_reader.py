from pathlib import Path
def change(file,old,new):
    f=Path(file)
    s=f.read_text(encoding='utf8')
    assert s.count(old)==1,old
    f.write_text(s.replace(old,new),encoding='utf8')
h='index.html'
start='<script src="data/more-29.js"></script>'
change(h,start,start+'\n'+''.join(f'<script src="data/more-{i}.js"></script>\n' for i in range(30,45))+'<script src="advanced-scenes.js"></script>')
for src in ['audio/index.js','audio.js','data/parallel-ar.json']:
    change(h,src,src+'?v=reader1')
change('audio.js','/stories.json`','/stories.json?v=reader1`')
marker="const paragraphs = [...story.querySelectorAll(':scope > p')];"
change(h,marker,marker+"""
    const lesson = window.STORIES.find(s=>s.id===id);
    if(lesson?.mainCount && paragraphs[lesson.mainCount]){
      const heading=document.createElement('div');
      heading.className='supplement-title';
      heading.dir='auto';
      heading.textContent=document.documentElement.lang==='en'?'Additional examples from the story':'أمثلة إضافية من عالم القصة';
      paragraphs[lesson.mainCount].before(heading);
    }""")
change(h,'#story:not(.paired)',"""#story>.supplement-title{grid-column:1/-1;font:700 19px/1.6 Tahoma,sans-serif;letter-spacing:normal;margin:1.5em 0 .6em;border-top:1px solid;padding-top:1em}
#story:not(.paired)""")
