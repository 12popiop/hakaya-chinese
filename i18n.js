/* لغة الواجهة (عربي / English) ولوحة الشكل والحجم.
   النصوص تُكتب بالعربية في باقي الملفات، وهنا مقابلها الإنجليزي.
   معاني الكلمات وملخصات القصص تبقى بالعربية لأنها مادة التعلّم.
   لإضافة نص جديد: أضف سطراً في EN، أو نمطاً في PAT إن كان فيه رقم أو اسم متغيّر. */
window.hkLook = api => {
const {S, save, $, toast} = api;

const EN = {
// الرأس والتذييل
'الرئيسية': 'Home', 'القصص': 'Stories', 'دفتري': 'My notebook', 'تدريب': 'Practice', 'المزيد': 'More', 'القائمة': 'Menu',
'قصص الطلاب': 'Student stories', 'المواهب': 'Talent', 'مقالات': 'Articles', 'فيديوهات': 'Videos', 'ادعمنا': 'Support us', 'المشرف': 'Admin',
'حكايا': 'Hikaya', 'حكايا 中文': 'Hikaya 中文', 'إغلاق': 'Close', 'بحث': 'Search', 'استمع': 'Listen', 'استمع للمثال': 'Listen to the example', 'جارٍ التحميل…': 'Loading…',
'قصص خيالية، كلمات حقيقية. محتوى أصلي: الجمل والقصص مكتوبة خصيصاً للموقع.': 'Fantastical stories, real words. Every sentence and story was written for this site.',
'تقدّمك وكلماتك الخاصة محفوظة في هذا المتصفح فقط. القصص المرسلة والتعليقات تُحفظ في الموقع ويراها المشرف.': 'Your progress, your own words and your notes are saved in this browser only. Stories you send and comments are saved on the site, where the admin can see them.',
'تقدّمك وكلماتك الخاصة وتلوينك وملاحظاتك محفوظة في هذا المتصفح فقط. القصص المرسلة والتعليقات تُحفظ في الموقع ويراها المشرف.': 'Your progress, own words, highlights and notes are saved in this browser only. Stories you send and comments are saved on the site, where the admin can see them.',
'تواصل معي على تيليجرام': 'Message me on Telegram', 'احجز مع معلّم على Preply': 'Book a tutor on Preply', 'خصم 70٪ على أول درس عبر رابط الإحالة': '70% off your first lesson with this referral link',
'قصة قصيرة جديدة، كلمة اليوم مع نطقها، وتحدٍّ أسبوعي لكل مستوى.': 'A new short story, a word of the day with audio, and a weekly challenge for each level.',
'قناة تليجرام': 'Telegram channel', 'قصة جديدة وتحدٍّ يومي للكلمات.': 'A new story and a daily word challenge.', 'انضم إلى القناة': 'Join the channel', 'رابط القناة قريباً': 'Channel link coming soon',
'قناتنا على تليجرام': 'Our Telegram channel', 'قصة قصيرة جديدة، كلمة اليوم مع نطقها، وتحدٍّ أسبوعي لكل مستوى. ويمكنك حجز جلسة مع مختص من هناك.': 'A new short story, a word of the day with its pronunciation, and a weekly challenge for each level. You can also book a session with a specialist there.',
// الرئيسية
'تعلّم الإنجليزية من قصص لا تُنسى': 'Learn English from stories you won’t forget',
'كل قصة خيالية قصيرة تحمل من 30 إلى 48 كلمة جديدة من مستواك: كلمات وphrasal verbs وcollocations. استمع وكل كلمة تُضاء لحظة نطقها، المس أي كلمة لترى معناها ونطقها، وما لا تعرفه يذهب إلى دفترك للمراجعة.': 'Each short fantasy story carries 30 to 48 new words at your level: words, phrasal verbs and collocations. Listen while each word lights up, tap a word for its meaning and sound, and send the ones you don’t know to your notebook.',
'ابدأ القصة الأولى': 'Start the first story', 'تدرّب الآن': 'Practise now', 'في دفتري': 'In my notebook', 'كلمة أعرفها': 'Words I know', 'نقطة XP': 'XP points', 'أيام متتالية': 'Day streak',
'من A1 إلى C2: عشرة آلاف كلمة في مئات القصص': 'From A1 to C2: ten thousand words in hundreds of stories',
'مبتدئ': 'Beginner', 'أساسي': 'Elementary', 'متوسط': 'Intermediate', 'فوق المتوسط': 'Upper intermediate', 'متقدّم': 'Advanced', 'إتقان': 'Mastery', 'أعرفها': 'I know it',
'كيف تتعلّم هنا': 'How you learn here', 'اقرأ واستمع': 'Read and listen', 'صوت بريطاني أو أمريكي، وكل كلمة تُضاء لحظة نطقها. تحكّم في السرعة.': 'British or American voice, with each word lit as it is spoken. You set the speed.',
'المس الكلمة': 'Tap a word', 'المعنى بالعربية، النطق IPA، مثال واقعي، وcollocations مقسّمة حسب النمط.': 'Arabic meaning, IPA, a realistic example, and collocations grouped by pattern.',
'افرز: أعرفها / لا أعرفها': 'Sort: I know it / I don’t', 'مع سؤال تحقق مفاجئ أحياناً حتى لا تخدع نفسك.': 'With a surprise check question now and then, so you can’t fool yourself.',
'راجع في دفترك': 'Review in your notebook', 'مراجعة متباعدة: تعود الكلمة قبل أن تنساها، بتسعة أنواع من التمارين.': 'Spaced review: a word comes back before you forget it, in nine kinds of exercise.',
'أكثر من قصص': 'More than stories', 'اكتب قصتك': 'Write your story', 'يقرؤها المشرف أولاً، ثم تظهر لكل الطلاب.': 'The admin reads it first, then every student can.', 'ركن المواهب': 'Talent corner', 'تحدٍّ كتابي جديد كل أسبوع، ومكان لأجمل القصص.': 'A new writing challenge every week, and a home for the best stories.',
'الاستعداد لـ IELTS': 'Prepare for IELTS', 'مقالات لكل مهارة، وصور تصفها، ومصادر رسمية مجانية.': 'An article for each skill, pictures to describe, and free official resources.', 'تعلّم كيف تتعلّم': 'Learn how to learn', 'مقالات قصيرة عن التركيز والحفظ، مع مؤقّت للدراسة.': 'Short articles on focus and memory, with a study timer.', 'فيديوهات تساعدك': 'Videos that help', 'مختارات من يوتيوب للاستماع والنطق وIELTS.': 'YouTube picks for listening, pronunciation and IELTS.',
'· قرأتها': '· Read', 'الكل': 'All', 'رسم توضيحي للقصة': 'Story illustration', 'كتاب مفتوح تتطاير منه النجوم والكلمات تحت القمر': 'An open book with stars and words flying out under the moon',
// القصة
'▶ استمع للقصة': '▶ Play the story', '❚❚ إيقاف': '❚❚ Stop', 'اللهجة': 'Accent', 'بريطانية': 'British', 'أمريكية': 'American', 'السرعة': 'Speed',
'كلمة جديدة': 'New word', 'المس أي كلمة: الملوّنة تفتح بطاقتها، والعادية تُنطق': 'Tap any word: underlined ones open a card, plain ones are spoken', 'اختبر فهمك': 'Check your understanding', 'القصة التالية:': 'Next story:',
'بقي': 'There are', 'كلمة لم تفرزها. افرزها بسرعة: ما لا تعرفه يذهب لدفترك.': 'words left to sort. The ones you don’t know go to your notebook.', 'ابدأ الفرز': 'Start sorting', 'فرزت كل كلمات هذه القصة. المس أي كلمة لتغيير حالتها.': 'You’ve sorted every word in this story. Tap a word to change its status.',
'انتهى الفرز': 'Sorting done', 'راجعها الآن': 'Review them now', 'سؤال تحقّق: ما معنى': 'Quick check: what does this mean?', '▶ استمع': '▶ Listen', 'لا أعرفها': 'I don’t know it', 'في الدفتر': 'In notebook', 'تعلّمتها': 'Learned', 'كلمتي': 'My word',
'المتصفح لا يدعم النطق الصوتي': 'This browser can’t speak text aloud',
// بطاقة الكلمة
'قابل للفصل: يمكن وضع المفعول في الوسط (مثل:': 'Separable: the object can go in the middle (for example:', 'غير قابل للفصل: يبقى الفعل والأداة معاً.': 'Inseparable: the verb and particle stay together.', 'ردود وتعابير مرتبطة': 'Related replies and phrases', 'عائلة الكلمة:': 'Word family:',
'أزلها من الدفتر': 'Remove from notebook', 'أضفها لدفتري': 'Add to my notebook', 'احذف كلمتي': 'Delete my word', 'من قصة:': 'From the story:', 'أُضيفت إلى دفترك': 'Added to your notebook', 'رائع! سُجّلت كمعروفة': 'Great! Marked as known', 'أُزيلت من الدفتر': 'Removed from your notebook', 'حُذفت الكلمة': 'Word deleted', 'صحيح، تعرفها فعلاً': 'Correct, you really know it',
// الدفتر
'الكلمات التي لا تعرفها تُراجَع على فترات متباعدة: بعد يوم، ثم 3 أيام، ثم أسبوع، ثم 16 يوماً، ثم 35 يوماً. بعد خمس إجابات صحيحة متتالية تنتقل إلى «تعلّمتها».': 'Words you don’t know come back at growing gaps: after a day, 3 days, a week, 16 days, then 35 days. After five correct answers in a row, a word moves to “Learned”.',
'تدرّب على دفترك': 'Practise your notebook', '+ أضف كلمة من عندك': '+ Add your own word', 'الكلمة بالإنجليزية': 'English word', 'المعنى بالعربية': 'Arabic meaning', 'النوع': 'Type', 'اسم': 'noun', 'فعل': 'verb', 'صفة': 'adjective', 'ظرف': 'adverb', 'عبارة': 'phrase',
'جملة فيها الكلمة (اختياري)': 'A sentence with the word (optional)', 'أضفها إلى دفتري وتدريبي': 'Add to my notebook and practice', 'لا شيء هنا بعد': 'Nothing here yet', 'افتح قصة وافرز كلماتها، أو المس أي كلمة ملوّنة وأضفها لدفترك.': 'Open a story and sort its words, or tap any underlined word and add it.', 'إلى القصص': 'Go to stories',
'الـ phrasal verb من كلمتين على الأقل، مثل: give up': 'A phrasal verb has at least two words, like: give up', 'اكتب الكلمة بحروف إنجليزية فقط، دون أرقام أو رموز.': 'Use English letters only, with no numbers or symbols.', 'هذه الكلمة عندك من قبل': 'You already have this word', 'الكلمة موجودة في الموقع، فأضفناها إلى دفترك': 'This word is already on the site, so we added it to your notebook', 'أُضيفت، وستظهر في تدريبك': 'Added. It will appear in your practice',
// التدريب
'اختر المعنى': 'Choose the meaning', 'من العربية إلى الإنجليزية': 'Arabic to English', 'استمع واختر': 'Listen and choose', 'اكتب ما تسمعه': 'Type what you hear', 'أكمل الجملة': 'Complete the sentence', 'أكمل الـ phrasal verb': 'Complete the phrasal verb', 'رتّب الجملة': 'Put the sentence in order',
'تدريب على كلمات دفترك': 'Practice with your notebook words', 'تدريب عام على كلمات القصص': 'General practice with story words', 'أحسنت!': 'Well done!', 'جولة أخرى': 'Another round', 'السؤال': 'Question', '▶ استمع مرة أخرى': '▶ Listen again', 'تحقّق': 'Check', 'أي كلمة تكمل هذه الـ collocation؟': 'Which word completes this collocation?', 'تراجع': 'Undo', 'رتّب كلمات الجملة. الكلمة المستهدفة:': 'Put the words in order. Target word:', 'صحيح!': 'Correct!', 'الإجابة:': 'Answer:', 'التالي': 'Next',
// Phrasal verbs و Collocations
'▶ المثال': '▶ Example', 'قابل للفصل': 'Separable', 'غير قابل للفصل': 'Inseparable', 'الكلمات التي تأتي معاً بشكل طبيعي. تعلّمها كقطع جاهزة:': 'Words that naturally go together. Learn them as ready-made chunks:', 'وليس': 'not',
// قصص الطلاب
'قصص كتبها زوّار الموقع بأنفسهم. اكتب قصتك بالكلمات التي تعلّمتها، ويقرؤها المشرف قبل أن يراها أحد.': 'Stories written by visitors to this site. Write yours with the words you’ve learned. The admin reads it before anyone else sees it.',
'تكتب القصة وترسلها.': 'You write the story and send it.', 'يقرؤها المشرف: يوافق، أو يعيدها مع ملاحظة.': 'The admin reads it, then approves it or returns it with a note.', 'بعد الموافقة تظهر للجميع باسمك المستعار. ويحقّ للمشرف إزالتها لاحقاً.': 'Once approved, everyone can read it under your pen name. The admin may remove it later.',
'عنوان القصة بالإنجليزية': 'Story title in English', 'العنوان بالعربية': 'Title in Arabic', 'المستوى': 'Level', 'اسمك المستعار (اختياري)': 'Pen name (optional)', 'نص القصة بالإنجليزية': 'Story text in English', 'كلمات القصة ومعانيها (اختياري)، كلمة في كل سطر': 'Story words and meanings (optional), one per line', 'القصة من كتابتي، ولا تحوي معلومات شخصية عني أو عن غيري.': 'I wrote this story, and it has no personal information about me or anyone else.', 'أرسلها إلى المشرف': 'Send to the admin',
'نص القصة يجب أن يكون بالإنجليزية.': 'The story must be in English.', 'القصة قصيرة جداً. اكتب 40 كلمة على الأقل.': 'The story is too short. Write at least 40 words.', 'حسابك لا يستطيع الإرسال من هنا مباشرة. انسخ القصة من الصندوق أدناه وأرسلها إلى المشرف.': 'Your account can’t send from here. Copy the story from the box below and send it to the admin.', 'لديك خمس قصص تنتظر المراجعة. انتظر الرد عليها أولاً.': 'You have five stories waiting for review. Please wait for a reply first.', 'لم تُرسل القصة. مسودتك محفوظة، حاول مرة أخرى.': 'The story wasn’t sent. Your draft is saved, so please try again.', 'وصلت قصتك إلى المشرف. ستجد حالتها أدناه.': 'Your story has reached the admin. You can follow it below.',
'كن أول كاتب هنا': 'Be the first writer here', 'لم تُنشر أي قصة بعد.': 'No stories published yet.', 'قصصي المرسلة': 'Stories I sent', 'منشورة': 'Published', 'أعيدت إليك': 'Returned to you', 'تنتظر المراجعة': 'Waiting for review', 'احذف': 'Delete', 'حُذفت': 'Deleted', 'نسخة للإرسال': 'Copy to send', 'انسخها وأرسلها إلى المشرف، وهو يلصقها في لوحته.': 'Copy this and send it to the admin, who can paste it into the admin panel.', 'انسخ': 'Copy', 'نُسخت': 'Copied', 'حدّد النص وانسخه يدوياً': 'Select the text and copy it yourself',
'جارٍ تحميل القصة…': 'Loading the story…', 'القصة غير متاحة': 'Story not available', 'ربما أزالها المشرف.': 'The admin may have removed it.', 'المس أي كلمة لسماعها.': 'Tap any word to hear it.', 'كلمات اختارها الكاتب': 'Words chosen by the writer', 'أضفها لدفتري ': 'Add to my notebook', 'موهبة مميّزة': 'Featured', 'كاتب من طلابنا': 'One of our students', 'تعذّرت إضافة هذه الكلمة': 'This word couldn’t be added',
// التعليقات
'التعليقات': 'Comments', 'ما رأيك في القصة؟ جرّب أن تكتب بالإنجليزية': 'What did you think of the story? Try writing in English', 'أرسل التعليق': 'Post comment', 'يظهر للجميع مع اسم حسابك، ويستطيع المشرف حذفه.': 'Everyone sees it with your account name. The admin can delete it.', 'يمكنك قراءة التعليقات. حسابك لا يملك صلاحية الكتابة حالياً.': 'You can read comments. Your account can’t post at the moment.', 'لا تعليقات بعد.': 'No comments yet.', 'حُذف التعليق': 'Comment deleted', 'أُضيف تعليقك': 'Comment posted', 'وصلت إلى الحد الأقصى من التعليقات': 'You’ve reached the comment limit', 'اضغط للتأكيد': 'Tap to confirm',
'حسابك لا يملك صلاحية الكتابة هنا': 'Your account can’t write here', 'امتلأت مساحة الحفظ، أخبر المشرف': 'Storage is full. Please tell the admin', 'تعذّر الحفظ، حاول مرة أخرى': 'Couldn’t save. Please try again',
// المشرف
'لوحة المشرف': 'Admin panel', 'استيراد قصة وصلتك': 'Import a story you received', 'ألصق النسخة التي أرسلها الطالب': 'Paste the copy the student sent', 'أضفها للمراجعة': 'Add for review', 'أضف فيديو من يوتيوب': 'Add a YouTube video', 'الرابط': 'Link', 'العنوان': 'Title', 'القناة': 'Channel', 'القسم': 'Section', 'أضف الفيديو': 'Add video', 'هذه الصفحة للمشرف فقط.': 'This page is for the admin only.', 'ملاحظة للكاتب (اختيارية)': 'Note to the writer (optional)', 'وافق وانشر': 'Approve and publish', 'أعدها للكاتب': 'Return to writer', 'لا قصص جديدة.': 'No new stories.', 'أزل التمييز': 'Remove feature', 'ميّزها كموهبة': 'Feature it', 'أزلها': 'Remove', 'لا شيء بعد.': 'Nothing yet.', 'فيديوهات أضفتها': 'Videos you added', 'النص غير مكتمل. اطلب من الطالب نسخه مرة أخرى.': 'The text is incomplete. Ask the student to copy it again.', 'أُضيفت إلى قائمة المراجعة': 'Added to the review list', 'ضع رابطاً من youtube.com أو youtu.be يبدأ بـ https://': 'Use a youtube.com or youtu.be link that starts with https://', 'أُضيف الفيديو': 'Video added', 'حُذف الفيديو': 'Video deleted', 'نُشرت القصة': 'Story published', 'أُعيدت إلى الكاتب': 'Returned to the writer', 'أُزيل التمييز': 'Feature removed', 'ظهرت في ركن المواهب': 'Now in the talent corner', 'أُزيلت القصة': 'Story removed',
// المواهب
'الموهبة التي لا يراها أحد تذبل. هنا نقرأ ما تكتبه، ونقول لك كيف يصير أفضل، ونضع الجيّد منه أمام الناس.': 'Talent that nobody sees fades. Here we read what you write, tell you how to improve it, and put the best of it in front of people.', 'تحدّي هذا الأسبوع': 'This week’s challenge', 'اكتب بين 60 و200 كلمة، واستعمل:': 'Write 60 to 200 words, and use:', '،': ',', 'اكتب مشاركتك': 'Write your entry', 'مواهب مميّزة': 'Featured talent', 'لم تُختر قصص مميّزة بعد. قد تكون قصتك الأولى.': 'No featured stories yet. Yours could be the first.', 'من فكرة إلى قارئ': 'From idea to reader',
'اكتب.': 'Write.', 'قصة قصيرة بكلمات تعلّمتها هنا.': 'A short story with words you learned here.', 'استقبل الملاحظات.': 'Get feedback.', 'المشرف يوافق أو يعيد القصة مع ما يحسّنها.': 'The admin approves the story or returns it with ways to improve it.', 'انشر.': 'Publish.', 'يقرؤها الطلاب ويعلّقون عليها.': 'Students read it and comment.', 'تميّز.': 'Stand out.', 'يختار المشرف أجمل القصص لتظهر في هذه الصفحة.': 'The admin picks the best stories for this page.',
'موهبتك تنفع غيرك': 'Your talent helps others', 'المجتمع يتحسّن قليلاً كلما علّم شخص شخصاً. اختر واحدة هذا الأسبوع:': 'Society gets a little better each time one person teaches another. Pick one this week:', 'اقرأ لطفل': 'Read to a child', 'اختر قصة A1 واقرأها لأخ صغير أو ابن جار، ومثّل الشخصيات.': 'Choose an A1 story, read it to a younger sibling or a neighbour’s child, and act out the characters.', 'علّم زميلاً': 'Teach a classmate', 'اشرح خمس كلمات لزميل يجد الإنجليزية صعبة. الشرح يثبّتها عندك أيضاً.': 'Explain five words to a classmate who finds English hard. Explaining helps you remember them too.', 'شجّع كاتباً': 'Encourage a writer', 'اكتب تعليقاً لطيفاً ومحدّداً: ما الجملة التي أعجبتك ولماذا؟': 'Leave a kind, specific comment: which sentence did you like, and why?', 'اكتب عن مكانك': 'Write about your place', 'قصة من مدينتك بالإنجليزية تعرّف العالم بشيء لا يعرفه.': 'A story from your city in English shows the world something new.',
'باب لا يُفتح إلا بالصدق': '', 'يوم ذهبت الساعات في إجازة': '', 'رسالة من نفسك في المستقبل': '', 'أصغر بطل في المدينة': '', 'سوق تُباع فيه الذكريات': '', 'المعلّم الذي يخاف من الكتب': '', 'شجرة تثمر أسئلة': '', 'الجار الذي يجمع المعروف': '',
// المقالات
'مقالات قصيرة عن التركيز والحفظ، وفي آخر كل مقالة شيء تجرّبه فوراً.': 'Short articles on focus and memory. Each ends with something to try right away.', 'جلسة تركيز': 'Focus session', 'ابدأ': 'Start', 'أعد الضبط': 'Reset', 'أوقف مؤقتاً': 'Pause', 'أكمل': 'Resume', 'انتهت الجلسة. قُم وتحرّك خمس دقائق.': 'Session over. Get up and move for five minutes.', 'جرّبها الآن': 'Try it now', 'كل المقالات': 'All articles',
// الفيديوهات
'مختارات من يوتيوب، وتُفتح هناك. شاهد فيديو واحداً وطبّق ما فيه، خير من عشرة بلا تطبيق.': 'Picks from YouTube, which open there. One video you put into practice beats ten you don’t.', 'كيف تتعلّم وتتذكّر': 'How to learn and remember', 'استماع ومفردات': 'Listening and vocabulary', 'نطق ومحادثة': 'Pronunciation and speaking', 'شرح بالعربية': 'Explained in Arabic', 'لا فيديوهات في هذا القسم بعد.': 'No videos in this section yet.', '6 Minute English (قائمة كاملة)': '6 Minute English (full playlist)', 'قناة IELTS Liz': 'IELTS Liz channel', 'قناة ZAmericanEnglish': 'ZAmericanEnglish channel',
// الدعم
'الموقع مجاني، وبدعمك يتحسّن': 'The site is free, and your support improves it', 'كل القصص والتدريبات مفتوحة للجميع. التبرّع اختياري تماماً، ولا يغيّر شيئاً مما يراه الطالب.': 'Every story and exercise is open to everyone. Donating is completely optional and changes nothing a student sees.', 'تبرّع للموقع': 'Donate', 'رابط التبرّع قريباً': 'Donation link coming soon', 'أين نريد أن يذهب الدعم؟': 'Where we want your support to go', 'تسجيلات صوتية احترافية': 'Professional recordings', 'أصوات بشرية أو عالية الجودة لكل كلمة وقصة، بدل صوت المتصفح.': 'Human or high-quality voices for every word and story, instead of the browser’s voice.', 'مراجعة لغوية': 'Language review', 'مدرّس متخصّص يراجع القصص والتعريفات والترجمة.': 'A qualified teacher to check the stories, definitions and translations.', 'حسابات واستضافة': 'Accounts and hosting', 'حفظ تقدّم الطالب على كل أجهزته.': 'Student progress saved across all their devices.', 'ادعمنا بلا مال': 'Help without money', 'اكتب قصة': 'Write a story', 'علّق على قصة أعجبتك': 'Comment on a story you liked', 'شجّع موهبة': 'Encourage a talent',
// الشكل والحجم
'الشكل والحجم': 'Look and size', 'اللغة': 'Language', 'الشكل': 'Look', 'حجم الموقع': 'Site size', 'نص القصة': 'Story text', 'خط القصة': 'Story font', 'المسافة بين السطور': 'Line spacing', 'تلقائي': 'Auto', 'فاتح': 'Light', 'داكن': 'Dark', 'ورقي': 'Paper', 'ليلي أزرق': 'Night blue', 'وردي': 'Rose', 'كتاب': 'Book', 'بسيط': 'Simple', 'واضح': 'Clear', 'ضيّقة': 'Tight', 'عادية': 'Normal', 'واسعة': 'Wide', 'أعد الإعدادات الأصلية': 'Reset to default', 'أصغر': 'Smaller', 'أكبر': 'Larger', 'صغير': 'Small', 'عادي': 'Normal', 'كبير': 'Large', 'أكبر حجم': 'Largest',
// التلوين والكتابة
'لوّن واكتب': 'Colour and write', 'أدوات الكتابة على القصة': 'Story writing tools', 'قراءة': 'Read', 'تلوين': 'Colour', 'قلم': 'Pen', 'ملاحظة': 'Note', 'ممحاة': 'Eraser', 'أغلق الأدوات': 'Close tools',
'اقرأ والمس الكلمات كالمعتاد.': 'Read and tap words as usual.', 'المس كلمة، أو اسحب على عدة كلمات لتلوينها.': 'Tap a word, or drag across several, to colour them.', 'اكتب أو ارسم بإصبعك أو بالفأرة. لتحريك الصفحة اختر «قراءة».': 'Write or draw with a finger or mouse. To scroll, choose “Read”.', 'المس الكلمة التي تريد الكتابة عندها.': 'Tap the word you want to write a note on.', 'المس تلويناً أو خطاً لمسحه.': 'Tap a colour or a line to erase it.',
'امسح كل التلوين': 'Clear all colour', 'امسح كل الرسم': 'Clear all drawing', 'ملاحظاتي': 'My notes', 'ملاحظتك عند': 'Your note on', 'اكتب ملاحظتك هنا': 'Write your note here', 'احفظ': 'Save', 'حُفظت الملاحظة': 'Note saved', 'حُذفت الملاحظة': 'Note deleted', 'مساحة المتصفح ممتلئة، لم يُحفظ آخر تغيير': 'Browser storage is full, so the last change wasn’t saved', 'لا شيء للتراجع عنه': 'Nothing to undo',
'أصفر': 'Yellow', 'أخضر': 'Green', 'أزرق': 'Blue', 'برتقالي': 'Orange', 'أحمر': 'Red', 'بنفسجي': 'Purple'
};
const PAT = [
[/^([\d.]+×) · مقترحة$/, '$1 · suggested'],
[/^الجاهز الآن (\d+) قصة فيها (\d+) كلمة وعبارة\. .*$/, 'Ready now: $1 stories with $2 words and phrases. HSK 1 to HSK 6 are complete, and HSK 7–9 is in progress. The whole new HSK syllabus has 11,000 words, and levels 7, 8 and 9 share one test.'],
[/^القصص: (\d+) · (\d+) كلمة · المستوى مكتمل$/, 'Stories: $1 · $2 words · level complete'],
[/^اعرض كل القصص \((\d+)\)$/, 'Show all stories ($1)'],
[/^القصص: (\d+) · (\d+) من ([\d,]+) كلمة جاهزة$/, 'Stories: $1 · $2 of $3 words ready'],
[/^المخطط لهذا المستوى: ([\d,]+) كلمة وعبارة\.$/, 'Planned for this level: $1 words and phrases.'],
[/^(.+) · (\d+) كلمة$/, '$1 · $2 words'],
[/^كلمات القصة \((\d+)\)$/, 'Story words ($1)'],
[/^أُضيفت (\d+) كلمة إلى دفترك من هذه القصة\.$/, 'Words from this story in your notebook: $1.'],
[/^(\d+)\. ما معنى «(.+)»؟$/, '$1. What does “$2” mean?'],
[/^نتيجتك: (\d+) من (\d+) · \+(\d+) XP$/, 'Your score: $1 of $2 · +$3 XP'],
[/^راجع الآن \((\d+) مستحقة\)$/, 'Review now ($1 due)'],
[/^(في الدفتر|تعلّمتها|أعرفها|كلماتي) \((\d+)\)$/, (m, a, n) => ({'في الدفتر': 'In notebook', 'تعلّمتها': 'Learned', 'أعرفها': 'Known', 'كلماتي': 'My words'}[a]) + ` (${n})`],
[/^(.+) · مستحقة الآن$/, '$1 · due now'],
[/^(.+) · بعد (\d+) يوم$/, '$1 · due in $2 d'],
[/^مرحلة المراجعة (\d) من 5$/, 'Review stage $1 of 5'],
[/^مراجعة دفترك: (\d+) كلمة مستحقة$/, 'Notebook review: $1 due'],
[/^(\d+) من (\d+) إجابة صحيحة$/, '$1 of $2 correct'],
[/^\+(\d+) XP · سلسلة (\d+) (يوم|أيام)$/, '+$1 XP · $2-day streak'],
[/^من (\d+)$/, 'of $1'],
[/^تلميح: (.+)$/, 'Hint: $1'],
[/^المعنى(?: المطلوب)?: (.+)$/, 'Meaning: $1'],
[/^(= .+) · أُضيفت لدفترك$/, '$1 · added to your notebook'],
[/^ليست كذلك: (.+) · أُضيفت لدفترك$/, 'Not quite: $1 · added to your notebook'],
[/^(\d+) phrasal verb من القصص، مجمّعة حسب الأداة \(particle\)\. «قابل للفصل» يعني أن المفعول يمكن أن يأتي في الوسط:$/, '$1 phrasal verbs from the stories, grouped by particle. “Separable” means the object can go in the middle:'],
[/^(\d+) حرف صيني\. المطلوب .*$/, '$1 Chinese characters. Between 40 and 6,000. Your draft is saved in this browser.'],
[/^(\d+) تركيب$/, '$1 phrases'],
[/^بقلم: (.+)$/, (m, p) => 'By ' + tr(p)],
[/^(.+) · بقلم (.+?)( · .+)?$/, (m, a, p, d) => `${a} · by ${tr(p)}${d || ''}`],
[/^(.+) · ملاحظة المشرف: (.+)$/, '$1 · admin’s note: $2'],
[/^تنتظر موافقتك \((\d+)\)$/, 'Waiting for your approval ($1)'],
[/^القصص المنشورة \((\d+)\)$/, 'Published stories ($1)'],
[/^(\d+) دقيقة$/, '$1 min'],
[/^جارٍ تحميل (.+)…$/, (m, a) => `Loading: ${tr(a)}…`],
[/^(.+): متاحة عند فتح الموقع من رابطه على claude\.ai بعد تسجيل الدخول\.$/, (m, a) => `${tr(a)}: available when you open the site from its claude.ai link and sign in.`],
[/^تعذّر الوصول إلى (.+) الآن\. سنحاول تلقائياً\.$/, (m, a) => `Can’t reach this right now: ${tr(a)}. We’ll keep trying.`]
];
EN['القصص المميّزة'] = 'Featured stories'; EN['خطتي'] = 'My plan'; EN['مهام كل يوم حسب مستواك ووقتك، مع لوحة لتقدّمك.'] = 'Daily tasks for your level and time, with a view of your progress.'; EN['حلّل كتابتي'] = 'Writing feedback'; EN['اكتب فقرة، واعرف أخطاءك وكيف تصحّحها.'] = 'Write a paragraph, see your mistakes and how to fix them.';
EN['تقدّمك وكلماتك الخاصة وتلوينك وملاحظاتك وخطتك وكتاباتك محفوظة في هذا المتصفح فقط. القصص المرسلة والتعليقات تُحفظ في الموقع ويراها المشرف.'] = 'Your progress, own words, highlights, notes, plan and texts are saved in this browser only. Stories you send and comments are saved on the site, where the admin can see them.'; EN['كلماتي'] = 'My words'; EN['قارئ'] = 'Reader';

Object.assign(EN, {"تقدّمك وكلماتك الخاصة وتلوينك وملاحظاتك وخطتك محفوظة في هذا المتصفح. لا تُنسخ إلى الإنترنت إلا إذا سجّلت الدخول وحفظت نسخة بنفسك.": "Your progress, your own words, your colours, notes and plan are saved in this browser. They are copied online only if you sign in and save a copy yourself.", "أبلغ عن خطأ": "Report a problem", "نسخة من تقدّمك": "Copy of your progress", "أبلغ عن خطأ في هذه القصة": "Report a problem in this story", "اعرض المزيد": "Show more", "كل القصص والتدريبات مفتوحة للجميع. أنفع دعم الآن أن تخبرنا بالأخطاء وتشارك الموقع.": "Every story and exercise is open to everyone. The most useful support now is telling us about mistakes and sharing the site.", "أبلغ عن خطأ أو اقترح تحسيناً": "Report a problem or suggest an improvement", "أصوات بشرية للقصص والكلمات، بدل الأصوات المولّدة آلياً.": "Human voices for stories and words, instead of computer-generated ones.", "اقرأ قصة وأخبر صديقاً عنها": "Read a story and tell a friend about it", "تابع تقدّمك بخطة": "Follow your progress with a plan"});

// الصوت
Object.assign(EN, { "تعذّر تشغيل الصوت في هذا المتصفح. جرّب Chrome أو Edge.": "Audio couldn’t play in this browser. Try Chrome or Edge.",
"الجملة السابقة": "Previous sentence",
"الجملة التالية": "Next sentence",
"استمع للقصة": "Play the story",
"إيقاف مؤقت": "Pause",
"أكمل الاستماع": "Resume",
"موضع القراءة": "Position in the story",
"كرّر الجملة": "Repeat sentence",
"كرّر الفقرة": "Repeat paragraph",
"الصوت": "Voice",
"الصوت: Claude": "Voice: Claude",
"الصوت: أمريكي": "Voice: American",
"الصوت: بريطاني": "Voice: British",
"المتحدث": "Speaker",
"امرأة": "Female",
"رجل": "Male",
"المصدر": "Source",
"الأفضل تلقائياً": "Best available",
"صوت Claude": "Claude voice",
"صوت الجهاز": "Device voice",
"نبرة Claude": "Claude tone",
"نبرة 1": "Tone 1",
"نبرة 2": "Tone 2",
"نبرة 3": "Tone 3",
"نبرة 4": "Tone 4",
"تسمع تسجيلاً جاهزاً بالنطق الصيني المعياري، وتوقيت الكلمات داخل الجملة تقريبي.": "You are hearing a ready recording in standard Mandarin. Word timing inside a sentence is approximate.",
"تسمع الآن صوت Claude. لهجته ثابتة ولا تتبع اختيار اللهجة، وتوقيت الكلمات تقريبي.": "You are hearing a Claude voice. Its accent is fixed and does not follow the accent setting, and word timing is approximate.",
"لا يوجد صوت إنجليزي في هذا الجهاز.": "This device has no English voice.",
"لا يوجد صوت أمريكي في هذا الجهاز، فتسمع أقرب صوت إنجليزي.": "This device has no American voice, so you hear the closest English one.",
"لا يوجد صوت بريطاني في هذا الجهاز، فتسمع أقرب صوت إنجليزي.": "This device has no British voice, so you hear the closest English one.",
"لا يوجد صوت نسائي بهذه اللهجة في جهازك، فتسمع الصوت المتاح.": "Your device has no female voice in this accent, so you hear the one available.",
"لا يوجد صوت رجالي بهذه اللهجة في جهازك، فتسمع الصوت المتاح.": "Your device has no male voice in this accent, so you hear the one available.",
"تسمع صوتاً طبيعياً من جهازك.": "You are hearing a natural voice from your device.",
"تسمع الصوت العادي في جهازك.": "You are hearing your device’s standard voice.",
"الأصوات مولّدة آلياً وليست تسجيلاً لشخص حقيقي.": "Voices are computer-generated, not recordings of a real person.",
"المس أي كلمة لسماعها. أثناء القراءة: المس أي جملة لتُعاد": "Tap any word to hear it. While playing, tap any sentence to play it again",
"نطق الكلمة": "Word pronunciation",
"كرّرها 3 مرات": "Repeat 3 times",
"شغّل الجملة": "Play the sentence",
"افتح البطاقة": "Open the card",
"هذه الكلمة ليست من كلمات الموقع بعد، فلا يوجد لها رمز نطق.": "This word isn’t in the site’s word bank yet, so it has no phonetic transcription.",
"أضف إلى دفترك:": "Add to your notebook:",
"معناها بالعربية": "Meaning in Arabic",
"أضفها": "Add",
"النطق البريطاني مختلف عن الأمريكي هنا. استمع لكليهما.": "British and American pronunciation differ here. Listen to both.",
"أوقفتَ القراءة بصوت Claude لهذه الصفحة. يمكنك اختيار صوت الجهاز.": "You turned off Claude’s voice for this page. You can choose the device voice.",
"الصوت مشغول الآن. جرّب بعد قليل.": "Audio is busy. Try again shortly.",
"صوت Claude غير متاح الآن، فأكملنا بصوت الجهاز.": "Claude’s voice isn’t available right now, so we continued with the device voice."
});

// نسخة الصينية
Object.assign(EN, {
'مهارات': 'Skills', 'المهارات الأربع': 'The four skills', 'كلمات القياس': 'Measure words', 'التراكيب': 'Phrases', 'تراكيب شائعة': 'Common phrases', 'التعابير الاصطلاحية': 'Idioms', 'تعبير اصطلاحي': 'idiom', 'النغمات': 'Tones', 'تدريب النغمات': 'Tone training', 'اكتب الحروف': 'Write characters', 'كتابة الحروف': 'Write characters',
'حكايا الصينية': 'Hikaya Chinese', 'ما قبل المتوسط': 'Pre-intermediate',
'تعلّم الصينية من قصص لا تُنسى': 'Learn Chinese from stories you won’t forget',
'كل قصة خيالية قصيرة تحمل من 11 إلى 48 كلمة وعبارة من مستواك. استمع وكل كلمة تُضاء لحظة نطقها، وأظهر pinyin فوق الحروف أو أخفه، والمس أي كلمة لترى معناها. وما لا تعرفه يذهب إلى دفترك للمراجعة.': 'Each short fantasy story carries 11 to 48 words and phrases at your level. Listen while each word lights up, show or hide pinyin above the characters, and tap any word for its meaning. The ones you don’t know go to your notebook.',
'من HSK 1 إلى HSK 7–9': 'From HSK 1 to HSK 7–9',
'صوت صيني وكل كلمة تُضاء لحظة نطقها، مع pinyin فوق الحروف. تحكّم في السرعة.': 'A Chinese voice with each word lit as it is spoken, and pinyin above the characters. You set the speed.',
'المعنى بالعربية، ونغمة كل حرف، ومثال مترجم، وكلمة القياس، وتراكيب شائعة.': 'Arabic meaning, the tone of each character, a translated example, the measure word and common phrases.',
'مصادر ومقالات للاستماع والقراءة والكتابة والتحدث.': 'Resources and articles for listening, reading, writing and speaking.', 'اسمع الحرف وميّز نغمته من أربع نغمات.': 'Hear a character and pick its tone out of four.', 'تتبّع الحرف بإصبعك داخل المربّع، ثم اكتبه من ذاكرتك.': 'Trace a character with your finger, then write it from memory.', 'متى تقول 个 ومتى تقول 只 أو 张.': 'When to say 个, and when to say 只 or 张.', 'تعابير 成语 من القصص، ومعناها الحرفي.': '成语 from the stories and what they literally mean.',
'مختارات من يوتيوب للاستماع والنطق وHSK.': 'YouTube picks for listening, pronunciation and HSK.',
'كتاب مفتوح تتطاير منه الحروف الصينية تحت القمر والفوانيس': 'An open book with Chinese characters flying out under the moon and lanterns',
'ببطء': 'Slowly', 'كلمة القياس:': 'Measure word:', 'تدرّب على كتابتها': 'Practise writing it', 'إظهار pinyin': 'Show pinyin', 'pinyin: الكل': 'pinyin: all', 'pinyin: الجديدة فقط': 'pinyin: new words', 'بلا pinyin': 'no pinyin',
'الكلمة بالصينية': 'Chinese word', 'اكتب الكلمة بالحروف الصينية فقط، من حرف إلى 12 حرفاً.': 'Use Chinese characters only, from 1 to 12.',
'من العربية إلى الصينية': 'Arabic to Chinese', 'اختر النغمة الصحيحة': 'Choose the right tones', 'أكمل التركيب': 'Complete the phrase', 'اختر كلمة القياس': 'Choose the measure word', 'اكتبها بالحروف الصينية أو بـ pinyin دون نغمات.': 'Type it in characters, or in pinyin without tones.', 'أي كلمة تكمل هذا التركيب؟': 'Which word completes this phrase?', 'رتّب كلمات الجملة:': 'Put the words in order:',
'في الصينية لا تقول «ثلاثة كتب» مباشرة، بل تضع كلمة قياس بين الرقم والاسم:': 'In Chinese you can’t say “three books” directly. A measure word goes between the number and the noun:', '. احفظ الاسم مع كلمة قياسه من أول مرة، وإن نسيت فقل': '. Learn each noun with its measure word, and if you forget, say',
'تعابير': 'These', 'من القصص، ومعظمها أربعة حروف. لها معنى ثابت، فاحفظها قطعة واحدة.': 'come from the stories. Most have four characters and a fixed meaning, so learn each one as a single piece.', '«يتصل»، ولا تترجمها حرفياً.': 'means “make a call”; don’t translate it piece by piece.',
'فعل + مفعول': 'verb + object', 'صفة + اسم': 'adjective + noun', 'اسم + اسم': 'noun + noun', 'ظرف + فعل أو صفة': 'adverb + verb or adjective', 'كلمة قياس + اسم': 'measure word + noun', 'حرف جر': 'preposition', 'ضمير': 'pronoun', 'أداة ربط': 'conjunction', 'رقم أو كمية': 'number or amount', 'كلمة قياس': 'measure word', 'أداة': 'particle', 'كلمة': 'word', 'خط اليد': 'Handwritten',
'عنوان القصة بالصينية': 'Story title in Chinese', 'نص القصة بالصينية': 'Story text in Chinese', 'نص القصة يجب أن يكون بالصينية.': 'The story must be in Chinese.', 'القصة قصيرة جداً. اكتب 40 حرفاً صينياً على الأقل.': 'The story is too short. Write at least 40 Chinese characters.', 'ما رأيك في القصة؟ جرّب أن تكتب بالصينية': 'What did you think of the story? Try writing in Chinese', 'اكتب بين 50 و300 حرف صيني، واستعمل:': 'Write 50 to 300 Chinese characters, and use:', 'اختر قصة HSK1 واقرأها لأخ صغير أو ابن جار، ومثّل الشخصيات.': 'Choose an HSK 1 story, read it to a younger sibling or a neighbour’s child, and act out the characters.', 'اشرح خمس كلمات لزميل يجد الصينية صعبة. الشرح يثبّتها عندك أيضاً.': 'Explain five words to a classmate who finds Chinese hard. Explaining helps you remember them too.', 'قصة من مدينتك بالصينية تعرّف العالم بشيء لا يعرفه.': 'A story from your city in Chinese shows the world something new.', 'الجار الذي يحب مساعدة الناس': '',
'الصين': 'Mainland China', 'تايوان': 'Taiwan', 'الصوت: الصين': 'Voice: Mainland', 'الصوت: تايوان': 'Voice: Taiwan', 'لا يوجد صوت بهذه اللهجة في جهازك، فتسمع أقرب صوت صيني.': 'Your device has no voice in this accent, so you hear the closest Chinese one.', 'لا يوجد صوت صيني في هذا الجهاز. أضف اللغة الصينية من إعدادات الجهاز، أو افتح الموقع في Edge.': 'This device has no Chinese voice. Add Chinese in the device settings, or open the site in Edge.', 'هذه الكلمة ليست من كلمات الموقع بعد. النطق مولّد آلياً.': 'This word isn’t in the site’s word bank yet. Its pinyin is generated automatically.',
'نطق ونغمات': 'Pronunciation and tones', 'دورات HSK': 'HSK courses'
});

// محتوى لا تُترجم كلماته حتى لو طابقت نصاً من الواجهة
const SKIP = 'script,style,.ar-m,.it small,.opts,.note,.cm p,.rv,#story,[data-raw],textarea';
const MAYBE = '.nr small,p.small,.sc p,.sum';
const has = Object.prototype.hasOwnProperty;
function tr(s) {
  const k = s.replace(/\s+/g, ' ').trim();
  if (has.call(EN, k)) return EN[k];
  for (const [re, to] of PAT) if (re.test(k)) return k.replace(re, to);
  return s;
}
const orig = new WeakMap(), AT = ['aria-label', 'placeholder', 'title'];
const AR = /[؀-ۿ]/;
function node(n) {
  const v = n.nodeValue; if (!AR.test(v)) return;
  const p = n.parentElement; if (!p || p.closest(SKIP)) return;
  const k = v.replace(/\s+/g, ' ').trim();
  if (!k.includes(' ') && p.closest(MAYBE)) return;
  const t = k === 'أعرفها' && p.closest('.num') ? 'known' : tr(v); if (t === v) return;
  const out = (/^\s/.test(v) ? ' ' : '') + t + (/\s$/.test(v) ? ' ' : '');
  orig.set(n, [v, out]); n.nodeValue = out;
}
function attrs(el) {
  AT.forEach(a => { const v = el.getAttribute(a); if (!v || !AR.test(v)) return; const t = tr(v); if (t !== v) { const o = orig.get(el) || {}; o[a] = [v, t]; orig.set(el, o); el.setAttribute(a, t); } });
}
function walk(root, fn, fa) {
  if (root.nodeType === 3) { fn(root); return; }
  if (root.nodeType !== 1) return;
  fa(root); root.querySelectorAll('[aria-label],[placeholder],[title]').forEach(fa);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
  l.forEach(fn);
}
const en = () => S.ui.lang === 'en';
new MutationObserver(ms => {
  if (!en()) return;
  ms.forEach(m => { if (m.type === 'characterData') node(m.target); else if (m.type === 'attributes') attrs(m.target); else m.addedNodes.forEach(n => walk(n, node, attrs)); });
}).observe(document.body, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: AT});
function translateAll() {
  if (en()) walk(document.body, node, attrs);
  else walk(document.body, n => { const o = orig.get(n); if (o && n.nodeValue === o[1]) n.nodeValue = o[0]; }, el => { const o = orig.get(el); if (o) AT.forEach(a => { if (o[a] && el.getAttribute(a) === o[a][1]) el.setAttribute(a, o[a][0]); }); });
}

/* ---------- الشكل والحجم ---------- */
const DEF = {lang: 'ar', look: 'auto', z: 1, ts: 1, font: 'book', lead: 1.9};
S.ui = Object.assign({}, DEF, S.ui);
const OPT = {
  lang: [['ar', 'العربية'], ['en', 'English']],
  look: [['auto', 'تلقائي'], ['light', 'فاتح'], ['dark', 'داكن'], ['paper', 'ورقي'], ['night', 'ليلي أزرق'], ['rose', 'وردي']],
  z: [[0.9, 'صغير'], [1, 'عادي'], [1.15, 'كبير'], [1.3, 'أكبر حجم']],
  font: [['book', 'كتاب'], ['plain', 'بسيط'], ['clear', 'خط اليد']],
  lead: [[1.6, 'ضيّقة'], [1.9, 'عادية'], [2.4, 'واسعة']]
};
const FONT = {book: "'Literata','Noto Serif SC','Songti SC',SimSun,serif", plain: "'Noto Sans SC',system-ui,'PingFang SC','Microsoft YaHei',sans-serif", clear: "'LXGW WenKai TC',KaiTi,STKaiti,serif"};
Object.keys(OPT).forEach(k => { if (!OPT[k].some(o => o[0] === S.ui[k])) S.ui[k] = DEF[k]; });
if (!(S.ui.ts >= 0.8 && S.ui.ts <= 2)) S.ui.ts = 1;
const group = (k, t) => `<fieldset><legend>${t}</legend><div class="chips">${OPT[k].map(([v, n]) => `<button type="button" data-ui="${k}" data-v="${v}"${k === 'look' ? ` class="sw sw-${v}"` : ''}>${n}</button>`).join('')}</div></fieldset>`;
$('#lookIn').innerHTML = `${group('lang', 'اللغة')}${group('look', 'الشكل')}${group('z', 'حجم الموقع')}
  <fieldset><legend>نص القصة</legend><div class="stepper"><button type="button" data-ts="-1" aria-label="أصغر" class="en">A−</button><output id="tsOut"></output><button type="button" data-ts="1" aria-label="أكبر" class="en">A+</button></div></fieldset>
  ${group('font', 'خط القصة')}${group('lead', 'المسافة بين السطور')}<button type="button" class="btn" data-uireset>أعد الإعدادات الأصلية</button>`;
function apply() {
  const u = S.ui, r = document.documentElement;
  r.lang = u.lang; r.dir = u.lang === 'en' ? 'ltr' : 'rtl';
  if (u.look === 'auto') r.removeAttribute('data-look'); else r.dataset.look = u.look;
  r.style.setProperty('--z', u.z); r.style.setProperty('--ts', u.ts); r.style.setProperty('--lead', u.lead); r.style.setProperty('--sf', FONT[u.font]);
  document.querySelectorAll('[data-ui]').forEach(b => { const on = String(u[b.dataset.ui]) === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  $('#tsOut').textContent = Math.round(u.ts * 100) + '%';
  $('#langBtn').textContent = u.lang === 'en' ? 'ع' : 'EN';
  $('#langBtn').setAttribute('aria-label', u.lang === 'en' ? 'العربية' : 'English');
}
function setLang(l) { S.ui.lang = l; save(); apply(); translateAll(); api.relang(); }
const repaint = () => setTimeout(() => window.dispatchEvent(new Event('hk:look')), 30);
document.addEventListener('click', ev => {
  const t = ev.target;
  if (!t.closest('#look')) $('#look').open = false;
  if (t.closest('#langBtn')) { setLang(en() ? 'ar' : 'en'); return; }
  const b = t.closest('[data-ui]');
  if (b) { const k = b.dataset.ui, v = OPT[k].find(o => String(o[0]) === b.dataset.v)[0]; if (k === 'lang') setLang(v); else { S.ui[k] = v; save(); apply(); repaint(); } return; }
  const s = t.closest('[data-ts]');
  if (s) { S.ui.ts = Math.min(2, Math.max(0.8, Math.round((S.ui.ts + s.dataset.ts * 0.1) * 10) / 10)); save(); apply(); repaint(); return; }
  if (t.closest('[data-uireset]')) { const l = S.ui.lang; S.ui = Object.assign({}, DEF, {lang: l}); save(); apply(); repaint(); }
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && $('#look').open) { $('#look').open = false; $('#look summary').focus(); } });
apply(); translateAll();
return {en, tr};
};
