/* يحوّل الصيغة المختصرة (سطر لكل كلمة) إلى بطاقات. يُحمَّل قبل ملفات القصص.
   الكلمة | النوع | pinyin | العربية | المثال | ترجمة المثال | تراكيب | كلمة القياس | ملاحظة
   النوع: v فعل، n اسم، a صفة، d ظرف، p حرف جر، o ضمير، c أداة ربط، m رقم، q كلمة قياس، r أداة، h عبارة، i تعبير اصطلاحي (成语)
   التراكيب: رمز:عبارة=معناها، ويفصل بينها ;  — vo فعل+مفعول، an صفة+اسم، nn اسم+اسم، av ظرف/مكمّل، ph عبارة */
window.hkRows = t => {
  const POS = {v: 'verb', n: 'noun', a: 'adjective', d: 'adverb', p: 'preposition', o: 'pronoun', c: 'conjunction', m: 'number', q: 'measure word', r: 'particle', h: 'phrase', i: 'idiom'};
  const PAT = {vo: 'فعل + مفعول', an: 'صفة + اسم', nn: 'اسم + اسم', av: 'ظرف + فعل أو صفة', ph: 'عبارة'};
  return t.trim().split('\n').map(line => {
    const [w, k, ipa, ar, ex, exAr, c, mw, note] = line.split('|').map(x => x.trim());
    const e = {w, p: POS[k], ipa, ar, ex, exAr, c: (c || '').split(';').filter(Boolean).map(x => { const i = x.indexOf(':'), j = x.indexOf('='); return [PAT[x.slice(0, i).trim()], x.slice(i + 1, j).trim(), x.slice(j + 1).trim()]; })};
    if (mw) { e.mw = mw; e.c.unshift(['كلمة قياس + اسم', '一' + mw + w, ar.split('،')[0] + ' (مع كلمة القياس)']); }
    if (note) e.note = note;
    return e;
  });
};
/* كلمات القياس: النطق، ومع ماذا تُستعمل */
window.MEASURES = {
  个: ['gè', 'الأكثر استعمالاً: للأشخاص ومعظم الأشياء', 'The most common: people and most things'],
  只: ['zhī', 'للحيوانات والطيور، ولواحد من زوج', 'Animals and birds, or one of a pair'],
  条: ['tiáo', 'للأشياء الطويلة المرنة: طريق، نهر، سمكة، تنين', 'Long, flexible things: roads, rivers, fish, dragons'],
  张: ['zhāng', 'للأشياء المسطّحة: ورقة، تذكرة، طاولة', 'Flat things: paper, tickets, tables'],
  本: ['běn', 'للكتب والدفاتر', 'Books and notebooks'],
  杯: ['bēi', 'كوب من مشروب', 'A cup or glass of a drink'],
  件: ['jiàn', 'للملابس والأمور', 'Clothes and matters'],
  家: ['jiā', 'للمحلات والشركات والبنوك', 'Shops, companies, banks'],
  辆: ['liàng', 'للسيارات والدراجات', 'Cars and bicycles'],
  位: ['wèi', 'للأشخاص باحترام', 'People, politely'],
  把: ['bǎ', 'لما له مقبض أو يُمسك باليد: مفتاح، كرسي', 'Things with a handle: keys, chairs'],
  块: ['kuài', 'للقطع، وللنقود: يوان', 'Pieces, and yuan in speech'],
  朵: ['duǒ', 'للزهور والغيوم', 'Flowers and clouds'],
  棵: ['kē', 'للأشجار والنباتات', 'Trees and plants'],
  座: ['zuò', 'للجبال والمباني والمدن والجسور', 'Mountains, buildings, cities, bridges'],
  双: ['shuāng', 'للأزواج: حذاء، عيدان أكل', 'Pairs: shoes, chopsticks'],
  碗: ['wǎn', 'وعاء من الطعام أو الحساء', 'A bowl of food or soup'],
  间: ['jiān', 'للغرف', 'Rooms'],
  顶: ['dǐng', 'للقبعات', 'Hats'],
  份: ['fèn', 'للوثائق والحصص والأعمال', 'Documents, portions, jobs'],
  幅: ['fú', 'للّوحات', 'Paintings'],
  首: ['shǒu', 'للأغاني والقصائد', 'Songs and poems'],
  名: ['míng', 'للأشخاص حسب المهنة', 'People by occupation'],
  场: ['chǎng', 'للأحداث والمطر والعروض', 'Events, rainfall, shows'],
  颗: ['kē', 'للأشياء الصغيرة المستديرة: حلوى، نجمة', 'Small round things: sweets, stars'],
  片: ['piàn', 'للشرائح والمساحات', 'Slices and stretches of land'],
  种: ['zhǒng', 'نوع من شيء', 'A kind of something'],
  支: ['zhī', 'للأقلام والآلات الرفيعة', 'Pens and thin objects'],
  部: ['bù', 'للأفلام والأعمال الأدبية والهواتف', 'Films, literary works, phones'],
  笔: ['bǐ', 'لمبلغ أو صفقة', 'Sums of money and deals'],
  段: ['duàn', 'لمقطع أو مدّة', 'A section or stretch of time']
};
