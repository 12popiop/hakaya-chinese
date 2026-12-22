/* قسم المهارات الأربع. كل نص زوج [عربي، إنجليزي].
   القطع: [ع،e] فقرة، {h} عنوان، {l} قائمة، {fig} رسم، {zh} نص صيني وترجمته، {t} جدول، {w} كلمات، {n} ملاحظة، {do,a,b} خطوة عملية */
window.SKILLS = {
kinds: {
  L: {n: ['الاستماع', 'Listening'], z: '听', c: '#1b6f9e', d: ['ميّز النغمات، ثم الجمل، ثم الكلام السريع.', 'First tones, then sentences, then fast speech.']},
  R: {n: ['القراءة', 'Reading'], z: '读', c: '#12775d', d: ['افهم بناء الحروف واقرأ نصوصاً على مستواك.', 'See how characters are built and read at your level.']},
  W: {n: ['الكتابة', 'Writing'], z: '写', c: '#9a5b00', d: ['ترتيب الخطوط، والكتابة بلوحة المفاتيح، وأول نص لك.', 'Stroke order, typing, and your first text.']},
  S: {n: ['التحدث', 'Speaking'], z: '说', c: '#80358f', d: ['انطق النغمات متصلة وتكلّم من أول أسبوع.', 'Say tones in connected speech and talk from week one.']},
  H: {n: ['HSK والخطة', 'HSK and planning'], z: '考', c: '#5b4640', d: ['المستويات، وكيف توزّع وقتك.', 'The levels, and how to split your time.']}
},
arts: [
{id: 'tones', k: 'L', min: 4, t: ['النغمات الأربع: ابدأ من هنا', 'The four tones: start here'], s: ['المقطع نفسه بأربع نغمات يعطي أربع كلمات.', 'One syllable with four tones makes four words.'], b: [
  ['النغمة في الصينية جزء من الكلمة، مثل الحرف تماماً. إن غيّرتها صارت كلمة أخرى. لذلك تعلّمها مع كل كلمة من اليوم الأول.', 'In Chinese, tone is part of the word, just like a letter. Change it and you get another word. So learn it with every word from day one.'],
  {fig: 'tones'},
  {t: [[['النغمة', 'Tone'], ['كيف تنطقها', 'How to say it'], ['مثال', 'Example']],
    [['الأولى', 'First'], ['عالية ومستوية، كأنك تمدّ نغمة واحدة', 'High and level, like holding one note'], ['妈 mā', '妈 mā']],
    [['الثانية', 'Second'], ['ترتفع، كأنك تسأل: نعم؟', 'Rising, like asking “yes?”'], ['麻 má', '麻 má']],
    [['الثالثة', 'Third'], ['منخفضة، وقد ترتفع قليلاً في آخر الكلام', 'Low, sometimes rising at the end of a phrase'], ['马 mǎ', '马 mǎ']],
    [['الرابعة', 'Fourth'], ['تهبط بقوة، كأنك تأمر: قف!', 'Falling sharply, like an order: “Stop!”'], ['骂 mà', '骂 mà']]]},
  {w: [['妈', 'أم (mā)'], ['麻', 'قنّب، خدر (má)'], ['马', 'حصان (mǎ)'], ['骂', 'يشتم (mà)']]},
  {h: ['النغمة الخفيفة', 'The neutral tone']},
  ['بعض المقاطع تُنطق قصيرة بلا نغمة، مثل المقطع الثاني في 妈妈 (māma) و谢谢 (xièxie).', 'Some syllables are short and toneless, like the second one in 妈妈 (māma) and 谢谢 (xièxie).'],
  {do: ['اسمع عشرة حروف واختر نغمة كل منها. كرّر التمرين كل يوم حتى تصل إلى ثمانٍ من عشر.', 'Hear ten characters and pick the tone of each. Repeat daily until you reach eight out of ten.'], a: '#tones', b: ['تدريب النغمات', 'Tone training']}]},
{id: 'listen-twice', k: 'L', min: 3, t: ['استمع للنص ثلاث مرات', 'Listen to a text three times'], s: ['كل مرة لها هدف مختلف.', 'Each pass has its own goal.'], b: [
  ['الاستماع الطويل وأنت مشغول بشيء آخر لا يكفي. اختر مقطعاً قصيراً تفهم معظمه، واستمع إليه ثلاث مرات.', 'Long background listening isn’t enough. Choose a short clip you mostly understand and listen three times.'],
  {l: [['دون نص: ما الموضوع؟ من يتكلم؟', 'No text: what is it about, and who is speaking?'], ['مع النص: ضع علامة على كل كلمة تعرفها مكتوبة ولم تتعرّف عليها مسموعة. هذه أهم كلماتك.', 'With the text: mark every word you know in writing but missed by ear. These matter most.'], ['دون نص مرة أخرى: ستسمع ما فاتك.', 'No text again: you will hear what you missed.']]},
  {h: ['السرعة والـ pinyin', 'Speed and pinyin']},
  ['في مشغّل القصص هنا ابدأ بسرعة بطيئة ثم ارفعها. وأخفِ pinyin في المرة الثالثة حتى لا تقرأه عينك بدل الحروف.', 'In the story player here, start slow and speed up. Hide pinyin on the third pass so your eyes don’t read it instead of the characters.'],
  {do: ['اختر قصة قرأتها من قبل واستمع إليها دون النظر إلى الشاشة.', 'Pick a story you have already read and listen without looking at the screen.'], a: '#stories', b: ['القصص', 'Stories']}]},
{id: 'characters', k: 'R', min: 4, t: ['كيف يُبنى الحرف الصيني؟', 'How is a character built?'], s: ['جزء يلمّح إلى المعنى وجزء يلمّح إلى الصوت.', 'One part hints at meaning, another at sound.'], b: [
  ['معظم الحروف مركّبة من جزأين أو أكثر. حين تعرف الأجزاء الشائعة يصير الحرف الجديد تركيباً من أشياء تعرفها.', 'Most characters combine two or more parts. Once you know the common parts, a new character is made of things you already know.'],
  {fig: 'parts'},
  {h: ['أجزاء تتكرر كثيراً', 'Parts you will see often']},
  {t: [[['الجزء', 'Part'], ['يلمّح إلى', 'Hints at'], ['أمثلة', 'Examples']],
    [['氵', '氵'], ['الماء', 'water'], ['河 湖 海 汤', '河 湖 海 汤']],
    [['讠', '讠'], ['الكلام', 'speech'], ['说 话 请 谢', '说 话 请 谢']],
    [['饣', '饣'], ['الطعام', 'food'], ['饭 饿 饺 馆', '饭 饿 饺 馆']],
    [['木', '木'], ['الشجر والخشب', 'trees and wood'], ['树 桌 椅 林', '树 桌 椅 林']],
    [['扌', '扌'], ['اليد', 'hand'], ['打 拍 找 把', '打 拍 找 把']],
    [['忄', '忄'], ['الشعور', 'feeling'], ['忙 怕 快 慢', '忙 怕 快 慢']]]},
  {n: ['التلميح يساعد ولا يكفي. كثير من الحروف تغيّر نطقها مع الزمن، فتأكد من النطق دائماً.', 'A hint helps but isn’t enough. Many characters have changed their sound over time, so always check.']},
  {do: ['اكتب حرفاً من هذه الحروف وانتبه إلى أجزائه.', 'Write one of these characters and notice its parts.'], a: '#hanzi', b: ['اكتب الحروف', 'Write characters']}]},
{id: 'no-spaces', k: 'R', min: 3, t: ['القراءة بلا مسافات', 'Reading without spaces'], s: ['أين تنتهي الكلمة إن لم تكن بين الكلمات مسافات؟', 'Where does a word end when there are no spaces?'], b: [
  ['الصينية لا تضع مسافة بين الكلمات. القارئ المتمرّس يرى الكلمة قطعة واحدة لأنه يعرفها. وهذه ثلاث علامات تساعدك.', 'Chinese puts no spaces between words. Skilled readers see each word as a unit because they know it. Three signs can help you.'],
  {l: [['كثير من الكلمات الحديثة من حرفين، فجرّب أن تقسّم النص أزواجاً.', 'Many modern words have two characters, so try reading in pairs.'], ['ابحث عن الكلمات الصغيرة الكثيرة: 的 了 是 在 不 很. ما بينها كلمات المعنى.', 'Find the small frequent words: 的 了 是 在 不 很. The content words sit between them.'], ['كلمة القياس بعد الرقم تعني أن اسماً قادم: 一本书.', 'A measure word after a number means a noun is coming: 一本书.']]},
  {zh: '我昨天在商店买了一本很有意思的书。', ar: 'اشتريت أمس من المتجر كتاباً ممتعاً جداً.', en: 'Yesterday I bought a very interesting book in the shop.', cut: '我 / 昨天 / 在 / 商店 / 买了 / 一本 / 很有意思 / 的 / 书'},
  {h: ['اختر نصاً سهلاً', 'Choose an easy text']},
  ['إن كنت تتوقف عند كل سطر فالنص أصعب من مستواك. انزل مستوى واقرأ أكثر. القراءة السهلة الكثيرة تبني السرعة.', 'If you stop on every line, the text is too hard. Drop a level and read more. Plenty of easy reading builds speed.'],
  {do: ['اقرأ قصة HSK 1 دون pinyin.', 'Read an HSK 1 story with pinyin hidden.'], a: '#story-cat-tea', b: ['القطة التي تشرب الشاي', 'The tea-drinking cat']}]},
{id: 'strokes', k: 'W', min: 4, t: ['ترتيب خطوط الحرف', 'Stroke order'], s: ['ست قواعد تكفيك لمعظم الحروف.', 'Six rules cover most characters.'], b: [
  ['الترتيب الثابت يجعل يدك تحفظ الحرف، ويجعل خطك أوضح، ويساعد لوحة الكتابة اليدوية في الهاتف على فهمك.', 'A fixed order lets your hand remember the character, makes your writing clearer, and helps handwriting keyboards recognise it.'],
  {fig: 'strokes'},
  {l: [['من الأعلى إلى الأسفل: 三', 'Top before bottom: 三'], ['من اليسار إلى اليمين: 你', 'Left before right: 你'], ['الأفقي قبل العمودي: 十', 'Horizontal before vertical: 十'], ['الإطار قبل ما بداخله: 月', 'Frame before contents: 月'], ['أغلق الإطار في النهاية: 国', 'Close the frame last: 国'], ['الوسط قبل الجانبين: 小', 'Middle before the sides: 小']]},
  {h: ['هل أحتاج إلى الكتابة باليد؟', 'Do I need handwriting?']},
  ['يعتمد على هدفك. للمحادثة والعمل تكفي الكتابة بلوحة المفاتيح في الغالب. لكن كتابة أول مئة أو مئتي حرف باليد تعلّمك كيف تُبنى الحروف، فيسهل ما بعدها.', 'It depends on your goal. Typing is usually enough for conversation and work. But writing your first one or two hundred characters by hand shows you how they are built, and later ones come easier.'],
  {do: ['شاهد ترتيب الخطوط، ثم تتبّعه، ثم اكتبه من ذاكرتك.', 'Watch the strokes, trace them, then write from memory.'], a: '#hanzi', b: ['اكتب الحروف', 'Write characters']}]},
{id: 'first-text', k: 'W', min: 4, t: ['أول نص تكتبه بالصينية', 'Your first text in Chinese'], s: ['فعّل لوحة pinyin واكتب خمس جمل.', 'Turn on a pinyin keyboard and write five sentences.'], b: [
  ['أضف «الصينية المبسّطة – pinyin» من إعدادات لوحة المفاتيح. تكتب nihao فتظهر لك 你好 وتختارها. لا تحتاج إلى كتابة النغمات.', 'Add “Chinese (Simplified) – Pinyin” in your keyboard settings. Type nihao and choose 你好. You don’t type the tones.'],
  {h: ['ترتيب الجملة', 'Word order']},
  ['الترتيب المعتاد: الفاعل، ثم الزمن، ثم المكان، ثم الفعل، ثم المفعول. الزمان والمكان قبل الفعل، على خلاف العربية غالباً.', 'The usual order is subject, time, place, verb, object. Time and place come before the verb.'],
  {t: [[['الفاعل', 'Subject'], ['الزمن', 'Time'], ['المكان', 'Place'], ['الفعل والمفعول', 'Verb + object']], [['我', '我'], ['今天', '今天'], ['在家', '在家'], ['看书', '看书']], [['妈妈', '妈妈'], ['晚上', '晚上'], ['在学校', '在学校'], ['学习汉语', '学习汉语']]]},
  {h: ['نموذج بخمس جمل', 'A five-sentence model']},
  {zh: '我叫小月。我今年二十岁。我家有四个人。我喜欢喝茶。我每天晚上看书。', ar: 'اسمي شياويوي. عمري عشرون سنة. في عائلتي أربعة أشخاص. أحب شرب الشاي. أقرأ كل مساء.', en: 'My name is Xiaoyue. I am twenty. There are four people in my family. I like drinking tea. I read every evening.'},
  window.HK && !HK.claude ? {do: ['اكتب خمس جمل عن نفسك، ثم قارنها بالنموذج أعلاه وتدرّب على كتابة حروفها.', 'Write five sentences about yourself, compare them with the model above, then practise writing the characters.'], a: '#hanzi', b: ['اكتب الحروف', 'Write characters']} : {do: ['اكتب خمس جمل عن نفسك، ثم اطلب تحليلها.', 'Write five sentences about yourself, then ask for feedback.'], a: '#writing', b: ['حلّل كتابتي', 'Writing feedback']}]},
{id: 'tone-change', k: 'S', min: 4, t: ['نغمات تتغيّر في الكلام', 'Tones that change in speech'], s: ['ثلاث حالات فقط، وتسمعها كل يوم.', 'Just three cases, and you hear them daily.'], b: [
  ['حين تتصل الكلمات تتغيّر بعض النغمات. يبقى pinyin المكتوب على حاله في معظم الكتب، لكن النطق يتغيّر.', 'Some tones change when words join up. Written pinyin usually stays the same in textbooks, but the sound changes.'],
  {t: [[['الحالة', 'Case'], ['ما يحدث', 'What happens'], ['مثال', 'Example']],
    [['ثالثة قبل ثالثة', 'Third before third'], ['تصير الأولى ثانية', 'The first becomes second tone'], ['你好: ní hǎo', '你好: ní hǎo']],
    [['不 قبل الرابعة', '不 before fourth'], ['تصير bú', 'Becomes bú'], ['不是: bú shì', '不是: bú shì']],
    [['一 قبل الرابعة', '一 before fourth'], ['تصير yí', 'Becomes yí'], ['一块: yí kuài', '一块: yí kuài']],
    [['一 قبل غيرها', '一 before other tones'], ['تصير yì', 'Becomes yì'], ['一天: yì tiān', '一天: yì tiān']]]},
  {w: [['你好', 'مرحباً'], ['不是', 'ليس'], ['一块', 'قطعة، يوان واحد'], ['一天', 'يوم واحد']]},
  {n: ['一 رقماً مستقلاً أو ترتيباً تبقى yī، مثل 第一.', 'As a plain number or ordinal, 一 stays yī, as in 第一.']},
  {do: ['استمع لقصة وكرّر كل جملة فيها 不 أو 一.', 'Listen to a story and repeat every sentence with 不 or 一.'], a: '#story-moon-friend', b: ['صديقي الذي يسكن القمر', 'My friend on the moon']}]},
{id: 'shadowing', k: 'S', min: 3, t: ['قلّد المتكلم خطوة بخطوة', 'Shadow a speaker step by step'], s: ['تمرين كلام لا يحتاج إلى شريك.', 'Speaking practice without a partner.'], b: [
  ['التقليد المتزامن (shadowing) أن تردّد الكلام بعد المتكلم مباشرة. يدرّب لسانك على النغمات داخل الجملة، وليس في الكلمة وحدها.', 'Shadowing means repeating right after the speaker. It trains tones inside whole sentences, not just single words.'],
  {l: [['اختر ثلاث جمل من قصة، وافهم معناها أولاً.', 'Pick three sentences from a story and understand them first.'], ['استمع لكل جملة ثلاث مرات دون كلام.', 'Listen to each one three times without speaking.'], ['ردّد مع الصوت بسرعة بطيئة، وبالغ في النغمات.', 'Repeat with the audio at a slow speed and exaggerate the tones.'], ['سجّل صوتك بمسجّل الهاتف وقارنه بالأصل.', 'Record yourself with your phone and compare.']]},
  {h: ['جمل تبدأ بها محادثة', 'Sentences to start a conversation']},
  {zh: '你好！我在学习汉语。你可以说慢一点儿吗？', ar: 'مرحباً! أنا أدرس الصينية. هل يمكنك أن تتكلم ببطء قليلاً؟', en: 'Hello! I’m learning Chinese. Could you speak a little more slowly?'},
  {zh: '对不起，我没听懂。请再说一次。', ar: 'عذراً، لم أفهم ما سمعت. أعد من فضلك.', en: 'Sorry, I didn’t catch that. Please say it again.'},
  {zh: '这个用中文怎么说？', ar: 'كيف يُقال هذا بالصينية؟', en: 'How do you say this in Chinese?'},
  {do: ['انتقل إلى الصور وصف واحدة بصوت مسموع.', 'Go to the pictures and describe one aloud.'], a: '#skills-pictures', b: ['صف الصورة', 'Describe a picture']}]},
{id: 'hsk', k: 'H', min: 4, t: ['مستويات HSK الجديدة', 'The new HSK levels'], s: ['تسعة مستويات، وكم كلمة في كل منها.', 'Nine levels and how many words each one needs.'], b: [
  ['HSK هو الاختبار الرسمي للصينية لغير الناطقين بها. في النسخة الجديدة تسعة مستويات، والمستويات 7 و8 و9 لها اختبار واحد تتحدد فيه درجتك بحسب نتيجتك.', 'HSK is the official Chinese test for non-native speakers. The new version has nine levels; 7, 8 and 9 share one test and your score decides which you get.'],
  {fig: 'levels'},
  ['الأعداد تراكمية: كلمات HSK 3 تشمل كلمات المستويين قبله. وهي من منهج نُشر في نوفمبر 2025، كما نقلته مواقع تعليمية.', 'The numbers are cumulative: HSK 3 includes the two levels before it. They come from the syllabus published in November 2025, as reported by learning sites.'],
  {h: ['قبل أن تسجّل', 'Before you register']},
  {l: [['تأكد من نسخة الاختبار وأقسامه في الموقع الرسمي، فقد تختلف بحسب التاريخ والمركز.', 'Check the test version and its sections on the official site; they can vary by date and centre.'], ['اختر كتاباً صدر للنسخة نفسها.', 'Use a textbook written for the same version.'], ['حلّ اختباراً تجريبياً كاملاً بالوقت الحقيقي مرة واحدة على الأقل.', 'Do at least one full mock test with real timing.']]},
  {do: ['افتح الموقع الرسمي للاختبار.', 'Open the official test site.'], a: 'https://www.chinesetest.cn/', b: ['chinesetest.cn', 'chinesetest.cn']}]},
{id: 'week', k: 'H', min: 3, t: ['أسبوع يجمع المهارات الأربع', 'A week that covers all four skills'], s: ['نصف ساعة في اليوم.', 'Half an hour a day.'], b: [
  ['حين تدرّب مهارة واحدة فقط تسبق البقية ثم تتوقف. هذه خطة بسيطة توزّع الوقت، وعدّلها كما يناسبك.', 'If you train only one skill it runs ahead and then stalls. Here is a simple plan to share the time; adjust it to suit you.'],
  {fig: 'week'},
  {l: [['كل يوم: خمس دقائق لمراجعة دفترك.', 'Every day: five minutes reviewing your notebook.'], ['الكلمات الجديدة: من 5 إلى 10 في اليوم تكفي.', 'New words: 5 to 10 a day is enough.'], ['الكلام: تكلّم من الأسبوع الأول ولو مع نفسك.', 'Speaking: start in week one, even if only to yourself.']]},
  {do: ['حدّد هدفك وعدد الكلمات في اليوم.', 'Set your goal and daily word count.'], a: '#plan', b: ['خطتي', 'My plan']}]}
],
/* صور للوصف: c المشهد، u مفردات، q أسئلة، z وصف نموذجي */
pics: [
  {c: 'roof', l: 'HSK1', u: ['猫', '月亮', '晚上', '家'], q: '猫在哪儿？', z: '现在是晚上。月亮很漂亮。猫在外面，它在看月亮。', ar: 'الوقت ليل. القمر جميل. القطة في الخارج تنظر إلى القمر.', en: 'It is night. The moon is beautiful. The cat is outside, looking at the moon.'},
  {c: 'snowman', l: 'HSK2', u: ['冬天', '雪人', '帽子', '冷'], q: '天气怎么样？', z: '冬天到了，外面很冷，还在下雪。孩子旁边有一个雪人，可是它看起来不太高兴。', ar: 'جاء الشتاء والجو بارد في الخارج والثلج يتساقط. بجانب الطفل رجل ثلج، لكنه لا يبدو سعيداً.', en: 'Winter is here and it is cold outside and snowing. Beside the child is a snowman, but it doesn’t look very happy.'},
  {c: 'weatherhotel', l: 'HSK3', u: ['宾馆', '太阳', '云', '刮风'], q: '宾馆外面的天气怎么样？', z: '山旁边有一家特别的宾馆。左边有太阳，上面有一朵云，右边在刮风。', ar: 'بجانب الجبل فندق مميز. على اليسار شمس، وفوقه غيمة، وعلى اليمين ريح.', en: 'There is a special hotel by the mountains. The sun is on the left, a cloud is above it, and wind is blowing on the right.'},
  {c: 'dragon', l: 'HSK4', u: ['龙', '厨师', '火', '做饭'], q: '这条龙在做什么？', z: '图片里有一条戴着白帽子的龙，它好像是一位厨师。它正在用自己的火做饭。虽然它是龙，但是看起来一点儿也不可怕。', ar: 'في الصورة تنين يلبس قبعة بيضاء، ويبدو أنه طباخ. إنه يطبخ بناره. مع أنه تنين فهو لا يبدو مخيفاً إطلاقاً.', en: 'There is a dragon in a white hat, probably a chef. It is cooking with its own fire. Although it is a dragon, it doesn’t look scary at all.'}
],
/* المصادر: f مجاني، p مدفوع جزئياً أو كلياً */
links: [
  {k: 'L', l: [
    {t: 'Mandarin Bean', u: 'https://mandarinbean.com/', f: 1, v: 'HSK 1–6', d: ['نصوص قصيرة مسموعة ومقسّمة حسب المستوى.', 'Short graded texts with audio.']},
    {t: 'TeaTime Chinese 茶歇中文', u: 'https://teatimechinese.com/', f: 1, v: 'HSK 4+', d: ['بودكاست بالصينية للمستوى المتوسط، ومعه النص.', 'An intermediate podcast in Chinese with transcripts.']},
    {t: 'Mandarin Corner', u: 'https://mandarincorner.org/', f: 1, v: 'HSK 2+', d: ['حوارات ومقابلات من الحياة اليومية.', 'Everyday conversations and interviews.']},
    {t: 'Pinyin Chart (StudyCLI)', u: 'https://studycli.org/pinyin-chart/', f: 1, v: 'HSK 1', d: ['جدول كل المقاطع بأصواتها ونغماتها.', 'Every syllable with audio in each tone.']}]},
  {k: 'R', l: [
    {t: 'Du Chinese', u: 'https://duchinese.net/', v: 'HSK 1–6', d: ['قصص متدرّجة تلمس فيها الكلمة لترى معناها. جزء منها مجاني.', 'Graded stories with tap-to-translate. Part of it is free.']},
    {t: 'The Chairman’s Bao', u: 'https://www.thechairmansbao.com/', v: 'HSK 1–6', d: ['أخبار مبسّطة حسب المستوى. جزء منها مجاني.', 'Simplified news by level. Part of it is free.']},
    {t: 'Mandarin Companion', u: 'https://mandarincompanion.com/', v: 'HSK 1–3', d: ['روايات قصيرة بعدد محدود من الحروف.', 'Short novels written with a limited set of characters.']},
    {t: 'MDBG Dictionary', u: 'https://www.mdbg.net/chinese/dictionary', f: 1, v: '', d: ['قاموس صيني–إنجليزي، وفيه أجزاء الحرف.', 'A Chinese–English dictionary with character parts.']},
    {t: 'Pleco', u: 'https://www.pleco.com/', v: '', d: ['تطبيق قاموس للهاتف. الأساس مجاني والإضافات مدفوعة.', 'A phone dictionary. The core is free; add-ons are paid.']}]},
  {k: 'W', l: [
    {t: 'Arch Chinese', u: 'https://www.archchinese.com/', v: '', d: ['ترتيب الخطوط وأوراق تدريب للطباعة.', 'Stroke order and printable worksheets.']},
    {t: 'An2 Worksheets', u: 'https://www.an2.net/en', f: 1, v: '', d: ['أوراق كتابة تصنعها بكلماتك.', 'Writing sheets made from your own words.']},
    {t: 'Skritter', u: 'https://skritter.com/', v: '', d: ['تدريب على الكتابة اليدوية مع مراجعة متباعدة. باشتراك.', 'Handwriting practice with spaced review. Subscription.']},
    {t: 'Chinese Grammar Wiki', u: 'https://resources.allsetlearning.com/chinese/grammar/Main_Page', f: 1, v: '', d: ['قواعد قصيرة بأمثلة، مرتّبة من السهل إلى الصعب.', 'Short grammar points with examples, from easy to hard.']}]},
  {k: 'S', l: [
    {t: 'Pronunciation Wiki', u: 'https://resources.allsetlearning.com/chinese/pronunciation/Main_Page', f: 1, v: 'HSK 1', d: ['شرح الأصوات الصعبة مثل zh وq وx.', 'Explains hard sounds such as zh, q and x.']},
    {t: 'HelloTalk', u: 'https://www.hellotalk.com/', v: '', d: ['تبادل لغوي مع متحدثين أصليين. لا تشارك بياناتك الخاصة.', 'Language exchange with native speakers. Keep personal details private.']},
    {t: 'italki', u: 'https://www.italki.com/', v: '', d: ['دروس فردية مع معلمين، مدفوعة بالساعة.', 'One-to-one lessons with teachers, paid by the hour.']},
    {t: 'Hacking Chinese', u: 'https://www.hackingchinese.com/', f: 1, v: '', d: ['مقالات عن طرق التعلّم والنطق.', 'Articles on learning methods and pronunciation.']}]},
  {k: 'H', l: [
    {t: '汉语考试服务网 (HSK)', u: 'https://www.chinesetest.cn/', f: 1, v: '', d: ['الموقع الرسمي: المواعيد والتسجيل والنتائج.', 'The official site: dates, registration and results.']},
    {t: 'Learn Chinese: HSK (Coursera)', u: 'https://www.coursera.org/specializations/hsk-learn-chinese', v: 'HSK 1–3', d: ['دورات من جامعة بكين.', 'Courses from Peking University.']},
    {t: 'HSK Levels (StudyCLI)', u: 'https://studycli.org/hsk/hsk-levels/', f: 1, v: '', d: ['شرح المستويات وأعداد الكلمات.', 'Explains the levels and word counts.']}]}
]};
