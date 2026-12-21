/* Collied user manual: 8 languages. Button names in quotes are the names shown in the app (English or Japanese). */
window.MANUAL = { order: ['bn','hi','en','ru','ja','fr','es','zh'], langs: {
en: { name: 'English', title: 'User manual', back: 'Back', lang: 'Language', secs: [
 { id:'start', t:'Getting started', i:[
  'In the Library tab, add your songs. You can also choose a Music folder in Settings > Library.',
  'Tap a song to play it. Tap the mini player at the bottom to open the full player.',
  'In the full player, tap the waveform to jump to any place. The buttons at the bottom are Speed, Lyrics, System and More.' ] },
 { id:'lyrics', t:'Lyrics', i:[
  'Open the full player and tap "Lyrics". Collied looks for lyrics online (with timing when available) and keeps them on your phone.',
  'Wrong or missing lyrics? Tap More > "Search lyrics manually…", search, and pick the right one.',
  'If every line is only a little early or late, use the -0.5 s / +0.5 s buttons on the lyrics page.',
  'To change the words or fix the timing line by line, use the Lyrics editor (next part).' ] },
 { id:'sync', t:'Lyrics editor: match the lyrics to the time', ol:1, i:[
  'Open Settings > Advanced > "Lyrics editor" and choose the song. (Or in the player: More > "Edit lyrics…".)',
  'No lyrics yet? Tap "Paste text", paste the words (one line per row) and tap "Replace all lines". Or tap "Fetch online".',
  'Tap "Sync mode". A bar with a big "Stamp" button appears at the bottom. The line that will get the next time is marked with a green edge.',
  'Press the play button at the top. Listen. The moment a line STARTS, tap "Stamp". Its time is written and the next line is selected. Repeat for every line.',
  'Made a mistake? Tap the back arrow next to "Stamp" to go one line back (the song jumps back a little too), then stamp again. Or tap "Undo".',
  'To fix one time by hand, tap the time chip of the line: use +/-0.1 s, type a time like 1:23.40, or "Set to now".',
  'Everything is a little late or early? Set "Lead" (your reaction time, 0.2 s is a good start) or use "Shift times".',
  'Tap "Save". Open the lyrics page to check: the playing line should light up exactly when it is sung. Your edited lyrics are never replaced by the online search.' ],
  n:'Tip: use "Spread evenly" for a rough first timing, then fix the important lines. "Follow" keeps the playing line in view. The -5s and +5s buttons help you replay a part.' },
 { id:'spatial', t:'Spatial audio', i:[
  'Player > "System" > "Spatial audio". Choose Stereo (sound from the left and right ear) or Spatial (a wider sound around you), then Low, Mid or High.',
  'Best with headphones. It stays the same for every song. It is a wide-stereo effect, not head tracking.',
  'If your phone has its own spatial audio, turn on only one of them.' ] },
 { id:'folder', t:'Music folder and Open with', i:[
  'Settings > Library > "Music folder": choose a folder once. New songs in it (and its sub-folders) are added every time you open Collied.',
  'In a file manager or browser, open an audio file with "Open with" > Collied. It is added to your library and starts to play.',
  'These two work in the installed Android app.' ] },
 { id:'small', t:'Small windows and split screen', i:[
  'In split screen, a small window or landscape, the buttons Speed, Lyrics, System and More move into a column on the right, and the cover moves to the left.',
  'If something looks wrong, tap "Repair display" in Settings > Look.' ] },
 { id:'tips', t:'Handy settings', i:[
  '"Previous restarts the song": on = after 3 seconds, Previous goes to the start of the song first. Off = it always goes to the last song.',
  '"Circle to dim": draw a circle on the cover clockwise to dim the screen (OLED friendly), counter-clockwise to wake it.',
  'Language: Settings > Look > English or Japanese. "Show play counts" hides the small 12x numbers.' ] }
 ] },
bn: { name: 'বাংলা', title: 'ব্যবহার নির্দেশিকা', back: 'ফিরে যাও', lang: 'ভাষা', secs: [
 { id:'start', t:'শুরু করা', i:[
  'Library ট্যাবে গান যোগ করো। চাইলে Settings > Library-তে "Music folder" বেছে নিতে পারো।',
  'গানে ট্যাপ করলে বাজবে। নিচের mini player-এ ট্যাপ করলে পুরো player খুলবে।',
  'পুরো player-এ waveform-এ ট্যাপ করলে যেকোনো জায়গায় চলে যাবে। নিচের বাটনগুলো: Speed, Lyrics, System, More।' ] },
 { id:'lyrics', t:'লিরিক্স', i:[
  'পুরো player খুলে "Lyrics"-এ ট্যাপ করো। Collied অনলাইনে লিরিক্স খোঁজে (সময়সহ থাকলে সেটাই) আর ফোনে রেখে দেয়।',
  'ভুল বা না আসলে: More > "Search lyrics manually…"-এ গিয়ে নিজে খুঁজে সঠিকটা বেছে নাও।',
  'সব লাইন একটু আগে বা পরে হলে লিরিক্স পেজের -0.5 s / +0.5 s বাটন ব্যবহার করো।',
  'শব্দ বদলাতে বা লাইন ধরে সময় ঠিক করতে Lyrics editor ব্যবহার করো (পরের অংশ)।' ] },
 { id:'sync', t:'Lyrics editor: লিরিক্সকে সময়ের সাথে মেলানো', ol:1, i:[
  'Settings > Advanced > "Lyrics editor" খুলে গানটা বাছো। (অথবা player-এ More > "Edit lyrics…")',
  'লিরিক্স না থাকলে "Paste text" চাপো, লেখা পেস্ট করো (প্রতি লাইনে এক লাইন), তারপর "Replace all lines"। অথবা "Fetch online"।',
  '"Sync mode" চালু করো। নিচে বড় "Stamp" বাটনসহ একটা বার আসবে। যে লাইনে পরের সময় বসবে তার পাশে সবুজ দাগ থাকে।',
  'ওপরের play বাটন চাপো। শোনো। কোনো লাইন যে মুহূর্তে শুরু হয়, তখনই "Stamp" চাপো। ওই লাইনের সময় লেখা হয়ে যাবে, পরের লাইন বাছা হবে। প্রতিটি লাইনে এভাবে করো।',
  'ভুল হলে? "Stamp"-এর পাশের পেছনের তীর চাপলে এক লাইন পিছিয়ে যাবে (গানও একটু পিছিয়ে যাবে), আবার Stamp করো। অথবা "Undo" চাপো।',
  'একটা সময় হাতে ঠিক করতে লাইনের সময়ের বাটনে ট্যাপ করো: +/-0.1 s, বা 1:23.40 লিখে দাও, বা "Set to now"।',
  'সব একটু দেরি বা আগে হলে "Lead" ঠিক করো (তোমার প্রতিক্রিয়ার সময়, শুরুতে 0.2 s ভালো) অথবা "Shift times" ব্যবহার করো।',
  '"Save" চাপো। লিরিক্স পেজে গিয়ে দেখো: গাওয়ার ঠিক সময়ে লাইন জ্বলে উঠছে কিনা। তোমার ঠিক করা লিরিক্স অনলাইন সার্চ কখনো বদলায় না।' ],
  n:'টিপ: প্রথমে "Spread evenly" দিয়ে মোটামুটি সময় বসাও, তারপর জরুরি লাইনগুলো ঠিক করো। "Follow" বাজতে থাকা লাইন দেখায়। -5s ও +5s বাটন দিয়ে কোনো অংশ আবার শোনা যায়।' },
 { id:'spatial', t:'Spatial audio', i:[
  'Player > "System" > "Spatial audio"। Stereo (বাঁ-ডান কান থেকে শব্দ) অথবা Spatial (চারপাশে ছড়ানো শব্দ) বাছো, তারপর Low, Mid বা High।',
  'হেডফোনে সবচেয়ে ভালো। সব গানে একই থাকে। এটা wide-stereo ইফেক্ট, মাথার নড়াচড়া ধরে না।',
  'ফোনের নিজের spatial audio থাকলে একটাই চালু রাখো।' ] },
 { id:'folder', t:'Music folder ও Open with', i:[
  'Settings > Library > "Music folder": একবার folder বাছো। এতে (আর sub-folder-এ) নতুন গান এলে Collied খুললেই যোগ হয়ে যাবে।',
  'ফাইল ম্যানেজার বা ব্রাউজারে অডিও ফাইলে "Open with" > Collied দিলে সেটা লাইব্রেরিতে যোগ হয়ে বাজবে।',
  'এই দুটো ইনস্টল করা Android অ্যাপে কাজ করে।' ] },
 { id:'small', t:'ছোট window ও split screen', i:[
  'split screen, ছোট window বা landscape-এ Speed, Lyrics, System, More বাটনগুলো ডানের কলামে চলে যায়, আর কভার বাঁয়ে যায়।',
  'কিছু ঠিকমতো না দেখালে Settings > Look-এ "Repair display" চাপো।' ] },
 { id:'tips', t:'কাজের সেটিংস', i:[
  '"Previous restarts the song": চালু থাকলে ৩ সেকেন্ড পর Previous আগে গানের শুরুতে যায়। বন্ধ থাকলে সবসময় আগের গানে যায়।',
  '"Circle to dim": কভারের ওপর ঘড়ির কাঁটার দিকে বৃত্ত আঁকলে স্ক্রিন ডিম হয় (OLED-এর জন্য ভালো), উল্টো দিকে আঁকলে জেগে ওঠে।',
  'ভাষা: Settings > Look > English বা Japanese। "Show play counts" ছোট 12x সংখ্যা লুকায়।' ] }
 ] },
hi: { name: 'हिन्दी', title: 'उपयोग गाइड', back: 'वापस', lang: 'भाषा', secs: [
 { id:'start', t:'शुरुआत', i:[
  'Library टैब में अपने गाने जोड़ें। आप Settings > Library में "Music folder" भी चुन सकते हैं।',
  'गाने पर टैप करने से वह बजेगा। नीचे के mini player पर टैप करने से पूरा player खुलेगा।',
  'पूरे player में waveform पर टैप करके किसी भी जगह जा सकते हैं। नीचे के बटन: Speed, Lyrics, System, More।' ] },
 { id:'lyrics', t:'लिरिक्स', i:[
  'पूरा player खोलकर "Lyrics" पर टैप करें। Collied ऑनलाइन लिरिक्स ढूँढता है (टाइमिंग के साथ, अगर मिले) और फ़ोन में रख लेता है।',
  'गलत या न मिले तो: More > "Search lyrics manually…" में खुद खोजकर सही वाला चुनें।',
  'अगर सारी लाइनें थोड़ी जल्दी या देर से हैं, तो लिरिक्स पेज के -0.5 s / +0.5 s बटन इस्तेमाल करें।',
  'शब्द बदलने या हर लाइन का समय ठीक करने के लिए Lyrics editor इस्तेमाल करें (अगला भाग)।' ] },
 { id:'sync', t:'Lyrics editor: लिरिक्स को समय से मिलाना', ol:1, i:[
  'Settings > Advanced > "Lyrics editor" खोलें और गाना चुनें। (या player में More > "Edit lyrics…")',
  'लिरिक्स नहीं हैं? "Paste text" दबाएँ, शब्द पेस्ट करें (हर पंक्ति में एक लाइन) और "Replace all lines" दबाएँ। या "Fetch online"।',
  '"Sync mode" चालू करें। नीचे बड़े "Stamp" बटन वाली एक पट्टी आएगी। जिस लाइन को अगला समय मिलेगा उसके किनारे हरी रेखा होती है।',
  'ऊपर का play बटन दबाएँ। सुनें। जिस पल कोई लाइन शुरू हो, उसी पल "Stamp" दबाएँ। उसका समय लिख जाएगा और अगली लाइन चुन ली जाएगी। हर लाइन के लिए दोहराएँ।',
  'गलती हो गई? "Stamp" के पास वाला पीछे का तीर दबाएँ, एक लाइन पीछे जाएगी (गाना भी थोड़ा पीछे जाएगा), फिर दोबारा Stamp करें। या "Undo" दबाएँ।',
  'एक समय हाथ से ठीक करना है तो लाइन के समय वाले बटन पर टैप करें: +/-0.1 s, या 1:23.40 जैसा समय लिखें, या "Set to now"।',
  'सब कुछ थोड़ा देर से या जल्दी है? "Lead" सेट करें (आपका रिएक्शन टाइम, शुरुआत में 0.2 s ठीक है) या "Shift times" इस्तेमाल करें।',
  '"Save" दबाएँ। लिरिक्स पेज पर जाँचें: जब गाया जा रहा हो तभी लाइन चमकनी चाहिए। आपके बदले हुए लिरिक्स को ऑनलाइन खोज कभी नहीं बदलती।' ],
  n:'टिप: पहले "Spread evenly" से मोटा-मोटा समय लगाएँ, फिर ज़रूरी लाइनें ठीक करें। "Follow" बजती हुई लाइन को दिखाता रहता है। -5s और +5s बटन से कोई हिस्सा दोबारा सुन सकते हैं।' },
 { id:'spatial', t:'Spatial audio', i:[
  'Player > "System" > "Spatial audio"। Stereo (बाएँ और दाएँ कान से आवाज़) या Spatial (आपके चारों ओर फैली आवाज़) चुनें, फिर Low, Mid या High।',
  'हेडफ़ोन में सबसे अच्छा है। यह हर गाने में एक जैसा रहता है। यह wide-stereo इफ़ेक्ट है, सिर की हरकत को ट्रैक नहीं करता।',
  'अगर फ़ोन का अपना spatial audio है, तो दोनों में से सिर्फ़ एक चालू रखें।' ] },
 { id:'folder', t:'Music folder और Open with', i:[
  'Settings > Library > "Music folder": एक बार फ़ोल्डर चुनें। उसमें (और सब-फ़ोल्डर में) आए नए गाने हर बार Collied खोलते ही जुड़ जाते हैं।',
  'फ़ाइल मैनेजर या ब्राउज़र में ऑडियो फ़ाइल को "Open with" > Collied से खोलें। वह लाइब्रेरी में जुड़कर बजने लगेगी।',
  'ये दोनों इंस्टॉल किए गए Android ऐप में काम करते हैं।' ] },
 { id:'small', t:'छोटी विंडो और स्प्लिट स्क्रीन', i:[
  'स्प्लिट स्क्रीन, छोटी विंडो या landscape में Speed, Lyrics, System, More बटन दाएँ कॉलम में चले जाते हैं और कवर बाएँ आ जाता है।',
  'कुछ गड़बड़ दिखे तो Settings > Look में "Repair display" दबाएँ।' ] },
 { id:'tips', t:'काम की सेटिंग्स', i:[
  '"Previous restarts the song": चालू हो तो 3 सेकंड बाद Previous पहले गाने की शुरुआत पर जाता है। बंद हो तो हमेशा पिछले गाने पर जाता है।',
  '"Circle to dim": कवर पर घड़ी की दिशा में गोला बनाएँ तो स्क्रीन डिम हो जाती है (OLED के लिए अच्छा), उल्टी दिशा में बनाएँ तो जाग जाती है।',
  'भाषा: Settings > Look > English या Japanese। "Show play counts" छोटे 12x अंकों को छुपाता है।' ] }
 ] },
ru: { name: 'Русский', title: 'Руководство', back: 'Назад', lang: 'Язык', secs: [
 { id:'start', t:'Начало работы', i:[
  'Добавьте песни на вкладке Library. Также можно выбрать папку с музыкой в Settings > Library.',
  'Нажмите на песню, чтобы включить её. Нажмите на мини-плеер внизу, чтобы открыть полный плеер.',
  'В полном плеере нажмите на волну, чтобы перейти в любое место. Кнопки внизу: Speed, Lyrics, System, More.' ] },
 { id:'lyrics', t:'Тексты песен', i:[
  'Откройте полный плеер и нажмите "Lyrics". Collied ищет текст в интернете (с таймингом, если он есть) и сохраняет его на телефоне.',
  'Неверный или отсутствующий текст? More > "Search lyrics manually…": найдите и выберите нужный.',
  'Если все строки немного раньше или позже, используйте кнопки -0.5 s / +0.5 s на странице текста.',
  'Чтобы изменить слова или поправить время каждой строки, используйте Lyrics editor (следующий раздел).' ] },
 { id:'sync', t:'Lyrics editor: привязка текста ко времени', ol:1, i:[
  'Откройте Settings > Advanced > "Lyrics editor" и выберите песню. (Или в плеере: More > "Edit lyrics…".)',
  'Текста ещё нет? Нажмите "Paste text", вставьте слова (одна строка на одну линию) и нажмите "Replace all lines". Или "Fetch online".',
  'Включите "Sync mode". Внизу появится панель с большой кнопкой "Stamp". Строка, которая получит следующее время, отмечена зелёной полоской.',
  'Нажмите кнопку воспроизведения сверху. Слушайте. В момент, когда строка НАЧИНАЕТСЯ, нажмите "Stamp". Время запишется, и выберется следующая строка. Повторите для каждой строки.',
  'Ошиблись? Нажмите стрелку назад рядом со "Stamp", чтобы вернуться на строку назад (песня тоже немного перемотается), и отметьте снова. Или нажмите "Undo".',
  'Чтобы поправить одно время вручную, нажмите на время строки: +/-0.1 s, введите время вроде 1:23.40 или "Set to now".',
  'Всё немного опаздывает или спешит? Задайте "Lead" (ваше время реакции, для начала хорошо 0.2 s) или используйте "Shift times".',
  'Нажмите "Save". Проверьте на странице текста: строка должна загораться ровно тогда, когда её поют. Ваш изменённый текст никогда не заменяется онлайн-поиском.' ],
  n:'Совет: сначала "Spread evenly" для грубой расстановки, потом поправьте важные строки. "Follow" держит текущую строку на виду. Кнопки -5s и +5s помогают переслушать фрагмент.' },
 { id:'spatial', t:'Spatial audio', i:[
  'Плеер > "System" > "Spatial audio". Выберите Stereo (звук из левого и правого уха) или Spatial (более широкий звук вокруг вас), затем Low, Mid или High.',
  'Лучше всего в наушниках. Одинаково для всех песен. Это эффект широкого стерео, без отслеживания головы.',
  'Если в телефоне есть свой spatial audio, включайте только один из них.' ] },
 { id:'folder', t:'Папка с музыкой и Open with', i:[
  'Settings > Library > "Music folder": выберите папку один раз. Новые песни в ней (и в подпапках) добавляются при каждом запуске Collied.',
  'В файловом менеджере или браузере откройте аудиофайл через "Open with" > Collied. Он добавится в библиотеку и начнёт играть.',
  'Обе функции работают в установленном приложении Android.' ] },
 { id:'small', t:'Маленькое окно и разделённый экран', i:[
  'В разделённом экране, маленьком окне или в альбомной ориентации кнопки Speed, Lyrics, System и More переходят в колонку справа, а обложка уходит влево.',
  'Если что-то выглядит неправильно, нажмите "Repair display" в Settings > Look.' ] },
 { id:'tips', t:'Полезные настройки', i:[
  '"Previous restarts the song": включено = через 3 секунды Previous сначала возвращает к началу песни. Выключено = всегда переходит к предыдущей песне.',
  '"Circle to dim": нарисуйте круг по часовой стрелке на обложке, чтобы затемнить экран (удобно для OLED), против часовой, чтобы вернуть.',
  'Язык: Settings > Look > English или Japanese. "Show play counts" скрывает маленькие числа вроде 12x.' ] }
 ] },
ja: { name: '日本語', title: 'ユーザーマニュアル', back: '戻る', lang: '言語', secs: [
 { id:'start', t:'はじめに', i:[
  'ライブラリタブで曲を追加します。設定 > ライブラリで「ミュージックフォルダ」を選ぶこともできます。',
  '曲をタップすると再生されます。下のミニプレーヤーをタップするとフルプレーヤーが開きます。',
  'フルプレーヤーでは波形をタップすると好きな位置に移動できます。下のボタンは「速度」「歌詞」「システム」「その他」です。' ] },
 { id:'lyrics', t:'歌詞', i:[
  'フルプレーヤーを開いて「歌詞」をタップします。Colliedはオンラインで歌詞を探し(あればタイミング付き)、端末に保存します。',
  '歌詞が違う、または出ない場合は、「その他」>「歌詞を手動で検索…」で検索して正しいものを選びます。',
  'すべての行が少し早い・遅いだけなら、歌詞ページの -0.5 s / +0.5 s ボタンを使います。',
  '言葉を直したり、行ごとにタイミングを直したりするには、歌詞エディタを使います(次の項目)。' ] },
 { id:'sync', t:'歌詞エディタ: 歌詞を時間に合わせる', ol:1, i:[
  '設定 > 詳細設定 >「歌詞エディタ」を開いて曲を選びます。(プレーヤーの「その他」>「歌詞を編集…」でも開けます。)',
  '歌詞がまだない場合は「テキストを貼り付け」を押し、歌詞を貼り付けて(1行に1フレーズ)「すべての行を置き換え」を押します。または「オンラインで取得」。',
  '「同期モード」をオンにします。下に大きな「スタンプ」ボタンのバーが出ます。次に時間が入る行には緑の線が付きます。',
  '上の再生ボタンを押して聴きます。行が始まった瞬間に「スタンプ」を押すと、その行の時間が書き込まれ、次の行が選ばれます。これを全行で繰り返します。',
  '間違えたら?「スタンプ」の横の戻る矢印で1行戻り(曲も少し戻ります)、もう一度スタンプします。「元に戻す」でも戻せます。',
  '1つの時間を手で直すには、その行の時間ボタンをタップします。+/-0.1 s、1:23.40 のように入力、または「今の位置に設定」。',
  '全体が少し遅い・早い場合は「先行」(あなたの反応時間、最初は0.2秒が目安)を設定するか、「時間をずらす」を使います。',
  '「保存」を押します。歌詞ページで確認しましょう。歌っている瞬間に行が光れば成功です。編集した歌詞はオンライン検索で上書きされません。' ],
  n:'ヒント: まず「均等に配置」で大まかに時間を入れ、重要な行を直すと楽です。「追従」は再生中の行を表示し続けます。-5s / +5s ボタンで聴き直せます。' },
 { id:'spatial', t:'空間オーディオ', i:[
  'プレーヤー >「システム」>「空間オーディオ」。ステレオ(左右の耳から音)または空間(周りに広がる音)を選び、Low / Mid / High を選びます。',
  'ヘッドホン向けで、すべての曲で同じ設定が使われます。ワイドステレオ効果で、頭の動きには追従しません。',
  '端末に独自の空間オーディオがある場合は、どちらか一方だけをオンにしてください。' ] },
 { id:'folder', t:'ミュージックフォルダと「アプリで開く」', i:[
  '設定 > ライブラリ >「ミュージックフォルダ」: 一度フォルダを選ぶと、その中(サブフォルダ含む)の新しい曲がColliedを開くたびに追加されます。',
  'ファイルマネージャーやブラウザで、音声ファイルを「アプリで開く」> Colliedで開くと、ライブラリに追加されて再生されます。',
  'この2つはインストール済みのAndroidアプリで動作します。' ] },
 { id:'small', t:'小さいウィンドウと分割画面', i:[
  '分割画面・小さいウィンドウ・横向きでは、「速度」「歌詞」「システム」「その他」が右の縦列に移動し、カバーは左に移ります。',
  '表示がおかしいときは、設定 > 外観の「表示を修復」を押します。' ] },
 { id:'tips', t:'便利な設定', i:[
  '「前へで曲を頭から再生」: オンだと、3秒を過ぎた「前へ」はまず曲の最初に戻ります。オフなら常に前の曲へ移動します。',
  '「円で暗くする」: カバーの上で時計回りに円を描くと画面が暗くなり(OLEDに優しい)、反時計回りで戻ります。',
  '言語: 設定 > 外観 > English / 日本語。「再生回数を表示」で小さな「12x」を隠せます。' ] }
 ] },
fr: { name: 'Français', title: "Guide d'utilisation", back: 'Retour', lang: 'Langue', secs: [
 { id:'start', t:'Pour commencer', i:[
  "Ajoutez vos morceaux dans l'onglet Library. Vous pouvez aussi choisir un dossier de musique dans Settings > Library.",
  'Touchez un morceau pour le lire. Touchez le mini-lecteur en bas pour ouvrir le lecteur complet.',
  "Dans le lecteur complet, touchez la forme d'onde pour aller à n'importe quel endroit. Les boutons du bas : Speed, Lyrics, System, More." ] },
 { id:'lyrics', t:'Paroles', i:[
  'Ouvrez le lecteur complet et touchez "Lyrics". Collied cherche les paroles en ligne (avec le minutage si disponible) et les garde sur le téléphone.',
  'Paroles fausses ou absentes ? More > "Search lyrics manually…" : cherchez et choisissez les bonnes.',
  'Si toutes les lignes sont juste un peu en avance ou en retard, utilisez les boutons -0.5 s / +0.5 s de la page des paroles.',
  "Pour changer les mots ou corriger le minutage ligne par ligne, utilisez l'éditeur de paroles (partie suivante)." ] },
 { id:'sync', t:"Éditeur de paroles : caler les paroles sur le temps", ol:1, i:[
  'Ouvrez Settings > Advanced > "Lyrics editor" et choisissez le morceau. (Ou dans le lecteur : More > "Edit lyrics…".)',
  'Pas encore de paroles ? Touchez "Paste text", collez le texte (une ligne par rangée) puis "Replace all lines". Ou "Fetch online".',
  'Activez "Sync mode". Une barre avec un gros bouton "Stamp" apparaît en bas. La ligne qui recevra le prochain temps a un liseré vert.',
  'Appuyez sur lecture en haut. Écoutez. Au moment où une ligne COMMENCE, touchez "Stamp". Son temps est écrit et la ligne suivante est sélectionnée. Répétez pour chaque ligne.',
  'Une erreur ? Touchez la flèche retour à côté de "Stamp" pour revenir d\'une ligne (le morceau recule un peu aussi), puis marquez à nouveau. Ou touchez "Undo".',
  'Pour corriger un temps à la main, touchez le temps de la ligne : +/-0.1 s, saisissez un temps comme 1:23.40, ou "Set to now".',
  'Tout est un peu en retard ou en avance ? Réglez "Lead" (votre temps de réaction, 0.2 s pour commencer) ou utilisez "Shift times".',
  'Touchez "Save". Vérifiez sur la page des paroles : la ligne doit s\'allumer exactement quand elle est chantée. Vos paroles modifiées ne sont jamais remplacées par la recherche en ligne.' ],
  n:'Astuce : utilisez d\'abord "Spread evenly" pour un minutage approximatif, puis corrigez les lignes importantes. "Follow" garde la ligne en cours visible. Les boutons -5s et +5s permettent de réécouter un passage.' },
 { id:'spatial', t:'Spatial audio', i:[
  'Lecteur > "System" > "Spatial audio". Choisissez Stereo (son depuis les oreilles gauche et droite) ou Spatial (un son plus large autour de vous), puis Low, Mid ou High.',
  "Idéal au casque. Identique pour tous les morceaux. C'est un effet stéréo large, sans suivi de la tête.",
  "Si votre téléphone a son propre audio spatial, n'activez qu'un seul des deux." ] },
 { id:'folder', t:'Dossier de musique et Open with', i:[
  'Settings > Library > "Music folder" : choisissez un dossier une fois. Les nouveaux morceaux (et ceux des sous-dossiers) sont ajoutés à chaque ouverture de Collied.',
  "Dans un gestionnaire de fichiers ou un navigateur, ouvrez un fichier audio avec \"Open with\" > Collied. Il est ajouté à la bibliothèque et lu.",
  "Ces deux fonctions marchent dans l'application Android installée." ] },
 { id:'small', t:"Petite fenêtre et écran partagé", i:[
  "En écran partagé, en petite fenêtre ou en paysage, les boutons Speed, Lyrics, System et More passent dans une colonne à droite et la pochette passe à gauche.",
  'Si quelque chose paraît anormal, touchez "Repair display" dans Settings > Look.' ] },
 { id:'tips', t:'Réglages utiles', i:[
  '"Previous restarts the song" : activé = après 3 secondes, Previous revient d\'abord au début du morceau. Désactivé = il va toujours au morceau précédent.',
  '"Circle to dim" : tracez un cercle dans le sens horaire sur la pochette pour assombrir l\'écran (idéal OLED), dans le sens antihoraire pour le réveiller.',
  'Langue : Settings > Look > English ou Japanese. "Show play counts" masque les petits chiffres comme 12x.' ] }
 ] },
es: { name: 'Español', title: 'Manual de uso', back: 'Atrás', lang: 'Idioma', secs: [
 { id:'start', t:'Primeros pasos', i:[
  'Añade tus canciones en la pestaña Library. También puedes elegir una carpeta de música en Settings > Library.',
  'Toca una canción para reproducirla. Toca el mini reproductor de abajo para abrir el reproductor completo.',
  'En el reproductor completo, toca la forma de onda para saltar a cualquier punto. Los botones de abajo son Speed, Lyrics, System y More.' ] },
 { id:'lyrics', t:'Letras', i:[
  'Abre el reproductor completo y toca "Lyrics". Collied busca la letra en línea (con tiempos si hay) y la guarda en tu teléfono.',
  '¿Letra incorrecta o ausente? More > "Search lyrics manually…": busca y elige la correcta.',
  'Si todas las líneas van un poco adelantadas o atrasadas, usa los botones -0.5 s / +0.5 s de la página de letras.',
  'Para cambiar palabras o corregir el tiempo línea por línea, usa el editor de letras (siguiente parte).' ] },
 { id:'sync', t:'Editor de letras: ajustar la letra al tiempo', ol:1, i:[
  'Abre Settings > Advanced > "Lyrics editor" y elige la canción. (O en el reproductor: More > "Edit lyrics…".)',
  '¿Aún no hay letra? Toca "Paste text", pega las palabras (una línea por fila) y toca "Replace all lines". O "Fetch online".',
  'Activa "Sync mode". Abajo aparece una barra con un botón grande "Stamp". La línea que recibirá el siguiente tiempo lleva un borde verde.',
  'Pulsa reproducir arriba. Escucha. En el momento en que una línea EMPIEZA, toca "Stamp". Se escribe su tiempo y se selecciona la siguiente línea. Repite con cada línea.',
  '¿Te equivocaste? Toca la flecha atrás junto a "Stamp" para volver una línea (la canción también retrocede un poco) y marca de nuevo. O toca "Undo".',
  'Para corregir un tiempo a mano, toca el tiempo de la línea: +/-0.1 s, escribe un tiempo como 1:23.40, o "Set to now".',
  '¿Todo va un poco tarde o pronto? Ajusta "Lead" (tu tiempo de reacción, 0.2 s es un buen inicio) o usa "Shift times".',
  'Toca "Save". Comprueba en la página de letras: la línea debe iluminarse justo cuando se canta. Tu letra editada nunca es reemplazada por la búsqueda en línea.' ],
  n:'Consejo: usa primero "Spread evenly" para un tiempo aproximado y luego corrige las líneas importantes. "Follow" mantiene visible la línea actual. Los botones -5s y +5s sirven para repetir un fragmento.' },
 { id:'spatial', t:'Spatial audio', i:[
  'Reproductor > "System" > "Spatial audio". Elige Stereo (sonido por el oído izquierdo y derecho) o Spatial (sonido más amplio a tu alrededor) y luego Low, Mid o High.',
  'Mejor con auriculares. Es igual para todas las canciones. Es un efecto estéreo ancho, sin seguimiento de la cabeza.',
  'Si tu teléfono tiene su propio audio espacial, activa solo uno de los dos.' ] },
 { id:'folder', t:'Carpeta de música y Open with', i:[
  'Settings > Library > "Music folder": elige una carpeta una vez. Las canciones nuevas de ella (y de sus subcarpetas) se añaden cada vez que abres Collied.',
  'En un gestor de archivos o navegador, abre un archivo de audio con "Open with" > Collied. Se añade a tu biblioteca y empieza a sonar.',
  'Ambas funciones van en la app instalada de Android.' ] },
 { id:'small', t:'Ventana pequeña y pantalla dividida', i:[
  'En pantalla dividida, ventana pequeña o modo horizontal, los botones Speed, Lyrics, System y More pasan a una columna a la derecha y la portada a la izquierda.',
  'Si algo se ve mal, toca "Repair display" en Settings > Look.' ] },
 { id:'tips', t:'Ajustes útiles', i:[
  '"Previous restarts the song": activado = tras 3 segundos, Previous vuelve primero al inicio de la canción. Desactivado = siempre va a la canción anterior.',
  '"Circle to dim": dibuja un círculo en sentido horario sobre la portada para atenuar la pantalla (ideal OLED), y en sentido antihorario para despertarla.',
  'Idioma: Settings > Look > English o Japanese. "Show play counts" oculta los números pequeños como 12x.' ] }
 ] },
zh: { name: '繁體中文', title: '使用手冊', back: '返回', lang: '語言', secs: [
 { id:'start', t:'開始使用', i:[
  '在 Library 分頁新增歌曲。也可以在 Settings > Library 選擇「Music folder」音樂資料夾。',
  '點一下歌曲即可播放。點底部的迷你播放器可開啟完整播放器。',
  '在完整播放器中，點波形可跳到任何位置。底部按鈕為 Speed、Lyrics、System、More。' ] },
 { id:'lyrics', t:'歌詞', i:[
  '開啟完整播放器並點「Lyrics」。Collied 會在線上尋找歌詞（若有時間軸就一併取得），並儲存在手機中。',
  '歌詞錯誤或沒有嗎？More >「Search lyrics manually…」，自行搜尋並選擇正確的歌詞。',
  '如果所有行只是稍早或稍晚，請使用歌詞頁面的 -0.5 s / +0.5 s 按鈕。',
  '若要修改文字或逐行修正時間，請使用歌詞編輯器（下一節）。' ] },
 { id:'sync', t:'歌詞編輯器：讓歌詞對上時間', ol:1, i:[
  '開啟 Settings > Advanced >「Lyrics editor」並選擇歌曲。（或在播放器中：More >「Edit lyrics…」。）',
  '還沒有歌詞？點「Paste text」，貼上歌詞（每行一句），再點「Replace all lines」。或點「Fetch online」。',
  '開啟「Sync mode」。底部會出現有大按鈕「Stamp」的列。即將被寫入時間的那一行左側有綠色標記。',
  '按上方的播放鍵並仔細聆聽。在某一行「開始」唱的瞬間點「Stamp」，該行時間就會寫入並自動選到下一行。每一行都這樣做。',
  '點錯了？點「Stamp」旁邊的返回箭頭，退回一行（歌曲也會稍微倒退），再重新標記。或點「Undo」。',
  '想手動修正某一個時間，請點該行的時間按鈕：+/-0.1 s、輸入像 1:23.40 的時間，或「Set to now」。',
  '整體都稍晚或稍早？設定「Lead」（你的反應時間，一開始建議 0.2 秒），或使用「Shift times」。',
  '點「Save」。到歌詞頁面檢查：唱到的那一刻該行應該剛好亮起。你編輯過的歌詞不會被線上搜尋覆蓋。' ],
  n:'提示：先用「Spread evenly」大致排好時間，再修正重要的行。「Follow」會讓播放中的行保持在畫面內。-5s 和 +5s 按鈕可重聽某一段。' },
 { id:'spatial', t:'空間音訊（Spatial audio）', i:[
  '播放器 >「System」>「Spatial audio」。選擇 Stereo（聲音來自左右耳）或 Spatial（環繞你的更寬聲場），再選 Low、Mid 或 High。',
  '最適合耳機。所有歌曲都使用相同設定。這是寬立體聲效果，不會追蹤頭部。',
  '如果手機有自己的空間音訊，請只開啟其中一個。' ] },
 { id:'folder', t:'音樂資料夾與 Open with', i:[
  'Settings > Library >「Music folder」：選一次資料夾，之後每次開啟 Collied 都會新增其中（含子資料夾）的新歌。',
  '在檔案管理員或瀏覽器中，用「Open with」> Collied 開啟音訊檔，它會加入資料庫並開始播放。',
  '這兩項功能在已安裝的 Android 應用程式中可用。' ] },
 { id:'small', t:'小視窗與分割畫面', i:[
  '在分割畫面、小視窗或橫向時，Speed、Lyrics、System、More 按鈕會移到右側直欄，封面移到左邊。',
  '如果畫面看起來不對，請到 Settings > Look 點「Repair display」。' ] },
 { id:'tips', t:'實用設定', i:[
  '「Previous restarts the song」：開啟時，播放超過 3 秒後按上一首會先回到歌曲開頭；關閉則一律回到上一首。',
  '「Circle to dim」：在封面上順時針畫圈可調暗螢幕（對 OLED 友善），逆時針畫圈則喚醒。',
  '語言：Settings > Look > English 或 Japanese。「Show play counts」可隱藏小小的 12x 數字。' ] }
 ] }
} };

window.LICENSE_TEXT = "\n                                 Apache License\n                           Version 2.0, January 2004\n                        http://www.apache.org/licenses/\n\n   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION\n\n   1. Definitions.\n\n      \"License\" shall mean the terms and conditions for use, reproduction,\n      and distribution as defined by Sections 1 through 9 of this document.\n\n      \"Licensor\" shall mean the copyright owner or entity authorized by\n      the copyright owner that is granting the License.\n\n      \"Legal Entity\" shall mean the union of the acting entity and all\n      other entities that control, are controlled by, or are under common\n      control with that entity. For the purposes of this definition,\n      \"control\" means (i) the power, direct or indirect, to cause the\n      direction or management of such entity, whether by contract or\n      otherwise, or (ii) ownership of fifty percent (50%) or more of the\n      outstanding shares, or (iii) beneficial ownership of such entity.\n\n      \"You\" (or \"Your\") shall mean an individual or Legal Entity\n      exercising permissions granted by this License.\n\n      \"Source\" form shall mean the preferred form for making modifications,\n      including but not limited to software source code, documentation\n      source, and configuration files.\n\n      \"Object\" form shall mean any form resulting from mechanical\n      transformation or translation of a Source form, including but\n      not limited to compiled object code, generated documentation,\n      and conversions to other media types.\n\n      \"Work\" shall mean the work of authorship, whether in Source or\n      Object form, made available under the License, as indicated by a\n      copyright notice that is included in or attached to the work\n      (an example is provided in the Appendix below).\n\n      \"Derivative Works\" shall mean any work, whether in Source or Object\n      form, that is based on (or derived from) the Work and for which the\n      editorial revisions, annotations, elaborations, or other modifications\n      represent, as a whole, an original work of authorship. For the purposes\n      of this License, Derivative Works shall not include works that remain\n      separable from, or merely link (or bind by name) to the interfaces of,\n      the Work and Derivative Works thereof.\n\n      \"Contribution\" shall mean any work of authorship, including\n      the original version of the Work and any modifications or additions\n      to that Work or Derivative Works thereof, that is intentionally\n      submitted to Licensor for inclusion in the Work by the copyright owner\n      or by an individual or Legal Entity authorized to submit on behalf of\n      the copyright owner. For the purposes of this definition, \"submitted\"\n      means any form of electronic, verbal, or written communication sent\n      to the Licensor or its representatives, including but not limited to\n      communication on electronic mailing lists, source code control systems,\n      and issue tracking systems that are managed by, or on behalf of, the\n      Licensor for the purpose of discussing and improving the Work, but\n      excluding communication that is conspicuously marked or otherwise\n      designated in writing by the copyright owner as \"Not a Contribution.\"\n\n      \"Contributor\" shall mean Licensor and any individual or Legal Entity\n      on behalf of whom a Contribution has been received by Licensor and\n      subsequently incorporated within the Work.\n\n   2. Grant of Copyright License. Subject to the terms and conditions of\n      this License, each Contributor hereby grants to You a perpetual,\n      worldwide, non-exclusive, no-charge, royalty-free, irrevocable\n      copyright license to reproduce, prepare Derivative Works of,\n      publicly display, publicly perform, sublicense, and distribute the\n      Work and such Derivative Works in Source or Object form.\n\n   3. Grant of Patent License. Subject to the terms and conditions of\n      this License, each Contributor hereby grants to You a perpetual,\n      worldwide, non-exclusive, no-charge, royalty-free, irrevocable\n      (except as stated in this section) patent license to make, have made,\n      use, offer to sell, sell, import, and otherwise transfer the Work,\n      where such license applies only to those patent claims licensable\n      by such Contributor that are necessarily infringed by their\n      Contribution(s) alone or by combination of their Contribution(s)\n      with the Work to which such Contribution(s) was submitted. If You\n      institute patent litigation against any entity (including a\n      cross-claim or counterclaim in a lawsuit) alleging that the Work\n      or a Contribution incorporated within the Work constitutes direct\n      or contributory patent infringement, then any patent licenses\n      granted to You under this License for that Work shall terminate\n      as of the date such litigation is filed.\n\n   4. Redistribution. You may reproduce and distribute copies of the\n      Work or Derivative Works thereof in any medium, with or without\n      modifications, and in Source or Object form, provided that You\n      meet the following conditions:\n\n      (a) You must give any other recipients of the Work or\n          Derivative Works a copy of this License; and\n\n      (b) You must cause any modified files to carry prominent notices\n          stating that You changed the files; and\n\n      (c) You must retain, in the Source form of any Derivative Works\n          that You distribute, all copyright, patent, trademark, and\n          attribution notices from the Source form of the Work,\n          excluding those notices that do not pertain to any part of\n          the Derivative Works; and\n\n      (d) If the Work includes a \"NOTICE\" text file as part of its\n          distribution, then any Derivative Works that You distribute must\n          include a readable copy of the attribution notices contained\n          within such NOTICE file, excluding those notices that do not\n          pertain to any part of the Derivative Works, in at least one\n          of the following places: within a NOTICE text file distributed\n          as part of the Derivative Works; within the Source form or\n          documentation, if provided along with the Derivative Works; or,\n          within a display generated by the Derivative Works, if and\n          wherever such third-party notices normally appear. The contents\n          of the NOTICE file are for informational purposes only and\n          do not modify the License. You may add Your own attribution\n          notices within Derivative Works that You distribute, alongside\n          or as an addendum to the NOTICE text from the Work, provided\n          that such additional attribution notices cannot be construed\n          as modifying the License.\n\n      You may add Your own copyright statement to Your modifications and\n      may provide additional or different license terms and conditions\n      for use, reproduction, or distribution of Your modifications, or\n      for any such Derivative Works as a whole, provided Your use,\n      reproduction, and distribution of the Work otherwise complies with\n      the conditions stated in this License.\n\n   5. Submission of Contributions. Unless You explicitly state otherwise,\n      any Contribution intentionally submitted for inclusion in the Work\n      by You to the Licensor shall be under the terms and conditions of\n      this License, without any additional terms or conditions.\n      Notwithstanding the above, nothing herein shall supersede or modify\n      the terms of any separate license agreement you may have executed\n      with Licensor regarding such Contributions.\n\n   6. Trademarks. This License does not grant permission to use the trade\n      names, trademarks, service marks, or product names of the Licensor,\n      except as required for reasonable and customary use in describing the\n      origin of the Work and reproducing the content of the NOTICE file.\n\n   7. Disclaimer of Warranty. Unless required by applicable law or\n      agreed to in writing, Licensor provides the Work (and each\n      Contributor provides its Contributions) on an \"AS IS\" BASIS,\n      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or\n      implied, including, without limitation, any warranties or conditions\n      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A\n      PARTICULAR PURPOSE. You are solely responsible for determining the\n      appropriateness of using or redistributing the Work and assume any\n      risks associated with Your exercise of permissions under this License.\n\n   8. Limitation of Liability. In no event and under no legal theory,\n      whether in tort (including negligence), contract, or otherwise,\n      unless required by applicable law (such as deliberate and grossly\n      negligent acts) or agreed to in writing, shall any Contributor be\n      liable to You for damages, including any direct, indirect, special,\n      incidental, or consequential damages of any character arising as a\n      result of this License or out of the use or inability to use the\n      Work (including but not limited to damages for loss of goodwill,\n      work stoppage, computer failure or malfunction, or any and all\n      other commercial damages or losses), even if such Contributor\n      has been advised of the possibility of such damages.\n\n   9. Accepting Warranty or Additional Liability. While redistributing\n      the Work or Derivative Works thereof, You may choose to offer,\n      and charge a fee for, acceptance of support, warranty, indemnity,\n      or other liability obligations and/or rights consistent with this\n      License. However, in accepting such obligations, You may act only\n      on Your own behalf and on Your sole responsibility, not on behalf\n      of any other Contributor, and only if You agree to indemnify,\n      defend, and hold each Contributor harmless for any liability\n      incurred by, or claims asserted against, such Contributor by reason\n      of your accepting any such warranty or additional liability.\n\n   END OF TERMS AND CONDITIONS\n\n   APPENDIX: How to apply the Apache License to your work.\n\n      To apply the Apache License to your work, attach the following\n      boilerplate notice, with the fields enclosed by brackets \"[]\"\n      replaced with your own identifying information. (Don't include\n      the brackets!)  The text should be enclosed in the appropriate\n      comment syntax for the file format. We also recommend that a\n      file or class name and description of purpose be included on the\n      same \"printed page\" as the copyright notice for easier\n      identification within third-party archives.\n\n   Copyright [yyyy] [name of copyright owner]\n\n   Licensed under the Apache License, Version 2.0 (the \"License\");\n   you may not use this file except in compliance with the License.\n   You may obtain a copy of the License at\n\n       http://www.apache.org/licenses/LICENSE-2.0\n\n   Unless required by applicable law or agreed to in writing, software\n   distributed under the License is distributed on an \"AS IS\" BASIS,\n   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\n   See the License for the specific language governing permissions and\n   limitations under the License.\n";

(function(){ var X = {"en": {"t": "More features", "i": ["Add songs: open Settings > Library > \"Add songs\", or choose a \"Music folder\" for automatic scanning.", "Speed & pitch: in the Speed sheet, use the sliders, the - / + buttons (0.05x steps, press and hold to repeat; the slider moves 0.01x), or the 5 speed chips (0.5x to 3x). Tap the number to reset to 1.00x. Drag any sheet down from the top bar to close it.", "Long tracks (> 12 min): to save phone memory, tracks longer than 12 minutes skip waveform decoding and show a clean single progress bar you can tap or drag to seek.", "Theme & colours: Settings > Look lets you switch between \"OLED Black\", \"Dark\" and \"Light\" modes, pick from 18 accent colours, use \"Dynamic\" (matches the album cover), or pick any colour with \"Custom\".", "Circle to dim: draw a clockwise circle on the cover to dim the screen and hide the status bar; draw counter-clockwise or press Back to wake it.", "Library & Stats: sort Songs, edit Title/Artist/Album, reorder playlists, clear or save Up next as a playlist, and export a Recap PNG card offline from Stats.", "Privacy & problems: Settings > Advanced > \"Online features\" switches off all network lookups. Use \"Allow background use (battery)\" and \"Problem report\" if playback stops in the background."]}, "bn": {"t": "আরও সুবিধা", "i": ["গান যোগ করা: Settings > Library > \"Add songs\" থেকে গান যোগ করো, অথবা অটো স্ক্যানের জন্য \"Music folder\" বেছে নাও।", "Speed ও pitch: Speed শিটে স্লাইডার, - / + বাটন (প্রতি ট্যাপে 0.05x, স্লাইডারে 0.01x, চেপে রাখলে পরপর বদলায়), অথবা ৫টি স্পিড চিপ (0.5x থেকে 3x) ব্যবহার করো। সংখ্যার ওপর ট্যাপ করলে 1.00x-এ রিসেট হয়। যেকোনো শিট ওপর থেকে নিচে টানলে বন্ধ হয়।", "বড় গান (> ১২ মিনিট): ফোনের মেমোরি বাঁচাতে ১২ মিনিটের বড় ফাইলে ওয়েভফর্ম অ্যাম্প্লিটিউড মাপা হয় না—বদলে একটা পরিষ্কার সিঙ্গেল প্রোগ্রেস বার দেখায় (ট্যাপ বা ড্র্যাগ করে সিক করা যায়)।", "থিম ও রঙ: Settings > Look-এ \"OLED Black\", \"Dark\" ও \"Light\" মোড বদলানো যায়, ১৮টি অ্যাকসেন্ট রঙের পাশাপাশি কভার অনুযায়ী \"Dynamic\" বা নিজের পছন্দের \"Custom\" রঙ বেছে নেওয়া যায়।", "Circle to dim: কভারের ওপর ঘড়ির কাঁটার দিকে বৃত্ত আঁকলে স্ক্রিন ডিম হয় ও ওপরের স্ট্যাটাস বার লুকিয়ে যায়; উল্টো দিকে আঁকলে বা Back চাপলে আবার ফিরে আসে।", "Library ও Stats: Songs তালিকায় সর্টিং, Title/Artist/Album এডিট, প্লেলিস্ট রিঅর্ডার, Up next ক্লিয়ার/সেভ এবং Stats থেকে অফলাইনে Recap PNG সেভ করা যায়।", "Privacy ও সমস্যা: Settings > Advanced-এ \"Online features\" বন্ধ করলে ফোন থেকে কোনো ডেটা বাইরে যায় না। ব্যাকগ্রাউন্ডে গান বন্ধ হলে \"Allow background use (battery)\" ও \"Problem report\" ব্যবহার করো।"]}, "hi": {"t": "और सुविधाएँ", "i": ["गाने जोड़ना: Settings > Library > \"Add songs\" से गाने जोड़ें, या ऑटो स्कैन के लिए \"Music folder\" चुनें।", "Speed और pitch: Speed शीट में स्लाइडर, - / + बटन (बटन 0.05x, स्लाइडर 0.01x स्टेप, दबाकर रखें तो बार-बार बदलेगा), या 5 स्पीड बटन (0.5x से 3x) इस्तेमाल करें। नंबर पर टैप करके 1.00x पर रीसेट करें। किसी भी शीट को नीचे खींचकर बंद करें।", "लंबे ट्रैक (> 12 मिनट): फ़ोन की मेमोरी बचाने के लिए 12 मिनट से बड़े ट्रैक की वेवफ़ॉर्म डिकोड नहीं होती और एक साफ़ सिंगल प्रोग्रेस बार दिखता है।", "थीम और रंग: Settings > Look में \"OLED Black\", \"Dark\" और \"Light\" मोड चुनें, 18 रंगों, \"Dynamic\" (कवर के अनुसार) या \"Custom\" कलर पिकर से अपना रंग चुनें।", "Circle to dim: कवर पर घड़ी की दिशा में गोला बनाएँ तो स्क्रीन डिम हो जाती है और ऊपर का स्टेटस बार छिप जाता है; उल्टी दिशा में बनाएँ या Back दबाएँ।", "Library और Stats: Songs सॉर्ट करें, Title/Artist/Album बदलें, प्लेलिस्ट रीऑर्डर करें, Up next साफ़/सेव करें और Stats से ऑफ़लाइन Recap PNG सेव करें।", "Privacy और समस्याएँ: Settings > Advanced में \"Online features\" से सभी ऑनलाइन सेवाएँ बंद होती हैं। बैकग्राउंड समस्या पर \"Allow background use (battery)\" और \"Problem report\" उपयोग करें।"]}, "ru": {"t": "Ещё функции", "i": ["Добавление песен: Settings > Library > \"Add songs\" или выберите \"Music folder\" для автосканирования.", "Скорость и тон: на листе Speed используйте ползунки, кнопки - / + (шаг 0.05x, ползунок 0.01x) или 5 кнопок скорости (0.5x–3x). Нажмите на число, чтобы сбросить до 1.00x. Любой лист закрывается свайпом вниз.", "Длинные треки (> 12 мин): для экономии памяти волны не декодируются, вместо них показывается простая полоса прогресса с перемоткой.", "Тема и цвета: в Settings > Look доступны \"OLED Black\", \"Dark\" и \"Light\", 18 акцентов, \"Dynamic\" по обложке и \"Custom\" для любого цвета.", "Circle to dim: нарисуйте круг по часовой стрелке на обложке, чтобы затемнить экран и скрыть строку состояния; против часовой или Назад — вернуть.", "Библиотека и Stats: сортировка, правка Title/Artist/Album, порядок в плейлистах, очистка/сохранение очереди и экспорт Recap PNG офлайн.", "Приватность и сбои: Settings > Advanced > \"Online features\" отключает сеть. При закрытии в фоне используйте \"Allow background use (battery)\" и \"Problem report\"."]}, "ja": {"t": "その他の機能", "i": ["曲を追加: 設定 > ライブラリ >「曲を追加」から追加するか、自動スキャン用に「ミュージックフォルダ」を選びます。", "速度とピッチ: 「速度」シートでスライダー、- / + ボタン(ボタン0.05x、スライダー0.01x刻み)、5つの速度ボタン(0.5x〜3x)を使います。数値をタップすると1.00xに戻ります。シートは下にスワイプして閉じられます。", "長い曲(12分超): メモリ節約のため波形解析をスキップし、タップやドラッグでシークできるシンプルな1本のバーを表示します。", "テーマとカラー: 設定 > デザインで「OLEDブラック」「ダーク」「ライト」を切り替え、18色のアクセント、カバー連動の「ダイナミック」、または「カスタム」で好きな色を選べます。", "円で暗くする: カバー上で時計回りに円を描くと画面が暗くなり、上のステータスバーも隠れます。反時計回りまたは戻るボタンで戻ります。", "ライブラリと統計: 曲の並べ替え、タイトル・アーティスト・アルバム編集、プレイリストの曲順変更、キューの消去・保存、統計の「リキャップPNG保存」が使えます。", "プライバシーと不具合: 設定 > 詳細設定 >「オンライン機能」で通信をオフにできます。バックグラウンド停止時は「バックグラウンド使用を許可(バッテリー)」と「不具合レポート」を使ってください。"]}, "fr": {"t": "Autres fonctions", "i": ["Ajouter des morceaux : ouvrez Settings > Library > \"Add songs\", ou choisissez un \"Music folder\".", "Vitesse et hauteur : utilisez les curseurs, les boutons - / + (pas de 0.05x, curseur 0.01x) ou les 5 boutons (0.5x à 3x). Touchez la valeur pour revenir à 1.00x. Glissez une feuille vers le bas pour la fermer.", "Pistes longues (> 12 min) : pour préserver la mémoire, le décodage de l'onde est ignoré et remplacé par une barre de progression simple.", "Thème et couleurs : Settings > Look propose \"OLED Black\", \"Dark\" et \"Light\", 18 couleurs, \"Dynamic\" (pochette) et \"Custom\".", "Circle to dim : tracez un cercle horaire sur la pochette pour assombrir l'écran et masquer la barre d'état ; antihoraire ou Retour pour réveiller.", "Bibliothèque et Stats : tri, édition Title/Artist/Album, réorganisation de playlists, file d'attente et export Recap PNG hors ligne.", "Confidentialité et problèmes : Settings > Advanced > \"Online features\" coupe le réseau. Utilisez \"Allow background use (battery)\" et \"Problem report\" si la lecture s'arrête."]}, "es": {"t": "Más funciones", "i": ["Añadir canciones: abre Settings > Library > \"Add songs\", o elige una \"Music folder\" para escaneo automático.", "Velocidad y tono: usa los deslizadores, los botones - / + (pasos de 0.05x, deslizador 0.01x) o los 5 botones (0.5x a 3x). Toca el número para restablecer a 1.00x. Desliza cualquier hoja hacia abajo para cerrarla.", "Pistas largas (> 12 min): para ahorrar memoria, se omite la onda y se muestra una barra de progreso simple.", "Tema y colores: en Settings > Look elige \"OLED Black\", \"Dark\" o \"Light\", 18 colores, \"Dynamic\" (portada) o \"Custom\".", "Circle to dim: dibuja un círculo horario en la portada para atenuar la pantalla y ocultar la barra de estado; antihorario o Atrás para volver.", "Biblioteca y Stats: ordenación, edición Title/Artist/Album, reordenar playlists, cola y exportar Recap PNG sin conexión.", "Privacidad y problemas: Settings > Advanced > \"Online features\" desactiva la red. Usa \"Allow background use (battery)\" y \"Problem report\" si se detiene en segundo plano."]}, "zh": {"t": "更多功能", "i": ["新增歌曲：開啟 Settings > Library >「Add songs」，或選擇「Music folder」自動掃描。", "速度與音高：使用滑桿、- / + 按鈕（按鈕每次 0.05x，滑桿 0.01x）或 5 個速度按鈕（0.5x 到 3x）。點選數值可重設為 1.00x。任何面板皆可向下滑動關閉。", "長音軌（> 12 分鐘）：為節省手機記憶體，將略過波形解析並改為顯示簡潔的單一進度條。", "主題與色彩：在 Settings > Look 切換「OLED Black」「Dark」「Light」，可選 18 種主題色、依封面的「Dynamic」或「Custom」自訂顏色。", "Circle to dim：在封面上順時針畫圈可調暗螢幕並隱藏狀態列；逆時針畫圈或按返回鍵可喚醒。", "媒體庫與統計：支援排序、編輯 Title/Artist/Album、調整播放清單順序、清空/儲存待播清單，以及離線匯出 Recap PNG。", "隱私與問題：Settings > Advanced >「Online features」可關閉網路連線。若背景播放中斷，請使用「Allow background use (battery)」與「Problem report」。"]}}; Object.keys(X).forEach(function(k){ var l = window.MANUAL.langs[k]; if (l) l.secs.push({ id: 'more', t: X[k].t, i: X[k].i }); }); })();
