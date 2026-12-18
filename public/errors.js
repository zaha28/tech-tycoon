/* Tech Tycoon 3D: ошибки, маскот в каске и «чинилка». Работает в браузере и в Node (mascot). */
(function(root){
'use strict';
var DOC=typeof document!=='undefined'?document:null;

/* ---------- словарь интерфейса ---------- */
var U={
ru:{retry:'Повторить попытку',reload:'Перезагрузить',home:'На главную',login:'Войти снова',close:'Закрыть',details:'Технические детали',hide:'Скрыть детали',copy:'Скопировать код ошибки',copied:'Скопировано',code:'Код',fixing:'Неполадка зарегистрирована, ведутся работы',reason:'Причина',logout:'Выйти из аккаунта',errl:'Код ошибки',try:'Рекомендации',more:'Подробнее',restored:'Связь восстановлена',still:'Связи всё ещё нет',auto:'Повтор через',sec:'с',barOff:'Нет интернета. Игра продолжит работать, сохранения отправятся позже.',all:'Справочник кодов ошибок',search:'Поиск по коду или названию',pick:'Нажмите на карточку, чтобы увидеть экран ошибки',none:'Ничего не найдено',hello:'Справочник кодов ошибок игры. Каждой ошибке соответствуют код, описание и рекомендации.',back:'Назад к списку',time:'Время',id:'ID'},
uk:{retry:'Повторити спробу',reload:'Перезавантажити',home:'На головну',login:'Увійти знову',close:'Закрити',details:'Технічні деталі',hide:'Сховати деталі',copy:'Скопіювати код помилки',copied:'Скопійовано',code:'Код',fixing:'Неполадку зареєстровано, тривають роботи',reason:'Причина',logout:'Вийти з акаунта',errl:'Код помилки',try:'Рекомендації',more:'Докладніше',restored:'Зв’язок відновлено',still:'Зв’язку досі немає',auto:'Повтор через',sec:'с',barOff:'Немає інтернету. Гра працюватиме далі, збереження надішлються пізніше.',all:'Довідник кодів помилок',search:'Пошук за кодом або назвою',pick:'Натисніть на картку, щоб побачити екран помилки',none:'Нічого не знайдено',hello:'Довідник кодів помилок гри. Кожній помилці відповідають код, опис і рекомендації.',back:'Назад до списку',time:'Час',id:'ID'},
en:{retry:'Try again',reload:'Reload',home:'Go home',login:'Sign in again',close:'Close',details:'Technical details',hide:'Hide details',copy:'Copy error code',copied:'Copied',code:'Code',fixing:'The issue has been logged and is being fixed',reason:'Reason',logout:'Sign out',errl:'Error code',try:'Recommendations',more:'Details',restored:'Connection restored',still:'Still no connection',auto:'Retrying in',sec:'s',barOff:'No internet. The game keeps working, saves will be sent later.',all:'Error code reference',search:'Search by code or title',pick:'Click a card to see the error screen',none:'Nothing found',hello:'Reference of the game’s error codes. Every error has a code, a description and recommendations.',back:'Back to the list',time:'Time',id:'ID'}};

/* ---------- каталог ошибок ---------- */
function E(c,a,mood,ru,uk,en,x){var o={c:c,a:a,mood:mood||'work',ru:ru,uk:uk,en:en};for(var k in(x||{}))o[k]=x[k];return o}
var CAT=[
E(210,'retry','work',
 {t:'Нет интернета',d:'Устройство не подключено к сети, поэтому игра не может связаться с сервером. Одиночная игра продолжает работать, а сохранения отправятся, когда связь вернётся.',h:['Проверьте Wi-Fi, кабель и режим полёта','Откройте любой другой сайт, чтобы проверить связь','Нажмите «Повторить», когда сеть появится']},
 {t:'Немає інтернету',d:'Пристрій не підключено до мережі, тому гра не може зв’язатися із сервером. Одиночна гра працює далі, а збереження надішлються, коли зв’язок повернеться.',h:['Перевірте Wi-Fi, кабель і режим польоту','Відкрийте будь-який інший сайт, щоб перевірити зв’язок','Натисніть «Повторити», коли мережа з’явиться']},
 {t:'No internet connection',d:'Your device is offline, so the game cannot reach the server. Single-player keeps working and your saves will be sent when the connection returns.',h:['Check Wi-Fi, the cable and airplane mode','Open any other website to test the connection','Press “Try again” when the network is back']}),
E(211,'retry','work',
 {t:'Сервер не отвечает',d:'Сервер слишком долго не отвечает или недоступен. Скорее всего, это временно.',h:['Подождите минуту и повторите','Проверьте, открываются ли другие сайты','Если не проходит долго, напишите нам']},
 {t:'Сервер не відповідає',d:'Сервер надто довго не відповідає або недоступний. Найімовірніше, це тимчасово.',h:['Зачекайте хвилину і повторіть','Перевірте, чи відкриваються інші сайти','Якщо довго не минає, напишіть нам']},
 {t:'The server is not responding',d:'The server takes too long to answer or is unavailable. Most likely this is temporary.',h:['Wait a minute and try again','Check that other websites open','If it does not go away, contact us']}),
E(212,'retry','work',
 {t:'Слишком много запросов',d:'Запросы отправляются слишком часто. Частота временно ограничена, чтобы сервер оставался доступным для всех.',h:['Подождите около минуты','Не нажимайте кнопки слишком быстро']},
 {t:'Забагато запитів',d:'Запити надсилаються надто часто. Частоту тимчасово обмежено, щоб сервер залишався доступним для всіх.',h:['Зачекайте близько хвилини','Не натискайте кнопки надто швидко']},
 {t:'Too many requests',d:'Requests are being sent too often. The rate is temporarily limited so the server stays available for everyone.',h:['Wait about a minute','Do not press buttons too fast']}),
E(213,'reload','work',
 {t:'Сессия истекла',d:'Вас давно не было, поэтому мы вышли из аккаунта для безопасности. Прогресс сохранён.',h:['Войдите в аккаунт снова','Ваши сохранения на месте']},
 {t:'Сесія закінчилася',d:'Вас давно не було, тому ми вийшли з акаунта для безпеки. Прогрес збережено.',h:['Увійдіть в акаунт знову','Ваші збереження на місці']},
 {t:'Session expired',d:'You have been away for a while, so we signed you out for safety. Your progress is saved.',h:['Sign in again','Your saves are safe']},{lbl:'login'}),
E(214,'close','sad',
 {t:'Доступ запрещён',d:'У вас нет прав для этого действия.',h:['Войдите под нужным аккаунтом','Если это ошибка, напишите нам']},
 {t:'Доступ заборонено',d:'У вас немає прав для цієї дії.',h:['Увійдіть під потрібним акаунтом','Якщо це помилка, напишіть нам']},
 {t:'Access denied',d:'You do not have permission to do this.',h:['Sign in with the right account','If this is a mistake, contact us']}),
E(215,'home','work',
 {t:'Страница не найдена',d:'Такой страницы нет: возможно, ссылка устарела или в ней опечатка.',h:['Проверьте адрес','Вернитесь на главную и найдите нужное']},
 {t:'Сторінку не знайдено',d:'Такої сторінки немає: можливо, посилання застаріло або в ньому помилка.',h:['Перевірте адресу','Поверніться на головну і знайдіть потрібне']},
 {t:'Page not found',d:'This page does not exist: the link may be old or have a typo.',h:['Check the address','Go to the home page and find what you need']}),
E(216,'retry','work',
 {t:'Ошибка на сервере',d:'На сервере произошла ошибка. Мы уже работаем над её устранением. Ваш прогресс не потерян.',h:['Повторите через минуту','Ничего не потеряно: прогресс сохранён на устройстве']},
 {t:'Помилка на сервері',d:'На сервері сталася помилка. Ми вже працюємо над її усуненням. Ваш прогрес не втрачено.',h:['Повторіть за хвилину','Нічого не втрачено: прогрес збережено на пристрої']},
 {t:'Server error',d:'An error occurred on the server. We are already working on it. Your progress is not lost.',h:['Try again in a minute','Nothing is lost: your progress is saved on this device']}),
E(217,'retry','work',
 {t:'Технические работы',d:'Сервер временно обновляется. Обычно это занимает несколько минут.',h:['Зайдите чуть позже','Одиночная игра продолжает работать']},
 {t:'Технічні роботи',d:'Сервер тимчасово оновлюється. Зазвичай це займає кілька хвилин.',h:['Зайдіть трохи пізніше','Одиночна гра працює далі']},
 {t:'Maintenance',d:'The server is being updated for a moment. This usually takes a few minutes.',h:['Come back in a little while','Single-player keeps working']}),
E(218,'close','sad',
 {t:'Аккаунт заблокирован',d:'Доступ к аккаунту ограничен из-за нарушения правил игры.',h:['Если вы считаете, что это ошибка, напишите нам']},
 {t:'Акаунт заблоковано',d:'Доступ до акаунта обмежено через порушення правил гри.',h:['Якщо ви вважаєте, що це помилка, напишіть нам']},
 {t:'Account blocked',d:'Access to this account is restricted because of a rule violation.',h:['If you think this is a mistake, contact us']},{dismiss:false}),
E(219,'retry','work',
 {t:'Не удалось сохранить в облако',d:'Ваш прогресс сохранён на этом устройстве, а в облако отправится при следующей попытке.',h:['Проверьте интернет','Продолжайте играть: повторим сами']},
 {t:'Не вдалося зберегти в хмару',d:'Ваш прогрес збережено на цьому пристрої, а в хмару надішлеться наступною спробою.',h:['Перевірте інтернет','Грайте далі: повторимо самі']},
 {t:'Could not save to the cloud',d:'Your progress is saved on this device and will be sent to the cloud on the next try.',h:['Check your internet','Keep playing: we will retry automatically']}),
E(220,'reload','work',
 {t:'Не удалось загрузить 3D-движок',d:'Для игры нужен 3D-движок, но он не загрузился: возможно, он заблокирован или пропала связь.',h:['Отключите блокировщик рекламы для этого сайта','Проверьте интернет','Обновите страницу'],},
 {t:'Не вдалося завантажити 3D-рушій',d:'Для гри потрібен 3D-рушій, але він не завантажився: можливо, його заблоковано або зникла зв’язок.',h:['Вимкніть блокувальник реклами для цього сайту','Перевірте інтернет','Оновіть сторінку']},
 {t:'Could not load the 3D engine',d:'The game needs a 3D engine but it did not load: it may be blocked or the connection dropped.',h:['Turn off the ad blocker for this site','Check your internet','Reload the page']},{dismiss:false}),
E(221,'close','work',
 {t:'Хранилище браузера недоступно',d:'Браузер не даёт сохранять данные на устройстве (приватный режим или нет места). Прогресс может не сохраниться.',h:['Выйдите из приватного режима','Освободите место на устройстве','Разрешите сайту хранить данные']},
 {t:'Сховище браузера недоступне',d:'Браузер не дозволяє зберігати дані на пристрої (приватний режим або немає місця). Прогрес може не зберегтися.',h:['Вийдіть із приватного режиму','Звільніть місце на пристрої','Дозвольте сайту зберігати дані']},
 {t:'Browser storage is unavailable',d:'The browser does not let the site save data on this device (private mode or no space). Progress may not be kept.',h:['Leave private mode','Free up some space','Allow the site to store data']}),
E(222,'reload','work',
 {t:'Ошибка в игре',d:'В игре произошёл непредвиденный сбой. Информация об ошибке сохранена. Обычно помогает перезагрузка.',h:['Перезагрузите игру','Прогресс сохраняется автоматически']},
 {t:'Помилка в грі',d:'У грі сталася непередбачена помилка. Інформацію про помилку збережено. Зазвичай допомагає перезавантаження.',h:['Перезавантажте гру','Прогрес зберігається автоматично']},
 {t:'Game error',d:'An unexpected error occurred in the game. The error details have been recorded. A reload usually helps.',h:['Reload the game','Progress is saved automatically']}),
E(223,'close','work',
 {t:'Нейросеть недоступна',d:'Помощник сейчас не может ответить. Попробуйте ещё раз или выберите другую модель.',h:['Повторите вопрос','Выберите другую модель в чате']},
 {t:'Нейромережа недоступна',d:'Помічник зараз не може відповісти. Спробуйте ще раз або виберіть іншу модель.',h:['Повторіть запитання','Виберіть іншу модель у чаті']},
 {t:'The AI is unavailable',d:'The assistant cannot answer right now. Try again or choose another model.',h:['Ask again','Choose another model in the chat']}),
E(224,'close','work',
 {t:'Лимит нейросети исчерпан',d:'Сегодняшний лимит запросов к нейросети закончился. Он обновляется каждый день.',h:['Попробуйте позже или выберите другую модель','Подсказки по игре есть в разделе «Гайд»']},
 {t:'Ліміт нейромережі вичерпано',d:'Сьогоднішній ліміт запитів до нейромережі закінчився. Він оновлюється щодня.',h:['Спробуйте пізніше або виберіть іншу модель','Підказки по грі є в розділі «Гайд»']},
 {t:'AI limit reached',d:'Today’s limit of AI requests is used up. It resets every day.',h:['Try later or choose another model','Game tips are in the Guide']}),
E(225,'close','sad',
 {t:'Неверный файл',d:'Файл слишком большой или имеет неподходящий формат. Подойдут JPEG, PNG или WebP небольшого размера.',h:['Выберите другую картинку','Уменьшите размер файла']},
 {t:'Невірний файл',d:'Файл завеликий або має непідходящий формат. Підійдуть JPEG, PNG або WebP невеликого розміру.',h:['Виберіть іншу картинку','Зменшіть розмір файлу']},
 {t:'Invalid file',d:'The file is too large or has the wrong format. A small JPEG, PNG or WebP works.',h:['Pick another picture','Make the file smaller']}),
E(226,'close','sad',
 {t:'Фото отклонено проверкой',d:'Изображение не соответствует правилам: запрещены порнография, обнажённое тело, насилие и оскорбительные картинки.',h:['Загрузите другое изображение','Три нарушения отключают загрузку фото']},
 {t:'Фото відхилено перевіркою',d:'Зображення не відповідає правилам: заборонені порнографія, оголене тіло, насильство та образливі картинки.',h:['Завантажте інше зображення','Три порушення вимикають завантаження фото']},
 {t:'Photo rejected by the check',d:'The image does not follow the rules: pornography, nudity, violence and offensive pictures are forbidden.',h:['Upload another image','Three violations turn photo uploads off']}),
E(227,'close','sad',
 {t:'Загрузка фото отключена',d:'Для вашего аккаунта загрузка фото отключена из-за нарушений правил.',h:['Можно пользоваться нарисованным аватаром и баннером','Если это ошибка, напишите нам']},
 {t:'Завантаження фото вимкнено',d:'Для вашого акаунта завантаження фото вимкнено через порушення правил.',h:['Можна користуватися намальованим аватаром і банером','Якщо це помилка, напишіть нам']},
 {t:'Photo uploads are off',d:'Photo uploads are disabled for your account because of rule violations.',h:['You can still use the drawn avatar and banner','If this is a mistake, contact us']}),
E(228,'close','work',
 {t:'Объявление не опубликовано',d:'Объявление не соответствует правилам: нельзя оставлять ссылки, почту, телефоны, ники из мессенджеров, оскорбления и рекламу.',h:['Уберите контакты и ссылки из текста','Для связи используйте профиль игрока','Три нарушения отключают публикацию объявлений']},
 {t:'Оголошення не опубліковано',d:'Оголошення не відповідає правилам: не можна залишати посилання, пошту, телефони, ніки з месенджерів, образи та рекламу.',h:['Приберіть контакти й посилання з тексту','Для зв’язку використовуйте профіль гравця','Три порушення вимикають публікацію оголошень']},
 {t:'Listing not published',d:'The listing does not follow the rules: links, email addresses, phone numbers, messenger handles, insults and advertising are not allowed.',h:['Remove contacts and links from the text','Use the player profile to get in touch','Three violations turn listing posting off']}),
E(229,'close','work',
 {t:'Публикация ограничена',d:'Достигнут лимит активных объявлений (3), либо публикация отключена для вашего аккаунта из-за нарушений правил.',h:['Удалите старое объявление и повторите попытку','Объявления хранятся 14 дней','Если вы считаете, что это ошибка, напишите нам']},
 {t:'Публікацію обмежено',d:'Досягнуто ліміт активних оголошень (3), або публікацію вимкнено для вашого акаунта через порушення правил.',h:['Видаліть старе оголошення й повторіть спробу','Оголошення зберігаються 14 днів','Якщо ви вважаєте, що це помилка, напишіть нам']},
 {t:'Posting is restricted',d:'The limit of active listings (3) is reached, or posting is turned off for your account because of rule violations.',h:['Delete an old listing and try again','Listings are kept for 14 days','If you think this is a mistake, contact us']}),
E(233,'reload','work',
 {t:'Не удаётся запустить 3D',d:'Устройство или браузер не поддерживает WebGL, поэтому 3D-сцена не запускается.',h:['Включите аппаратное ускорение в браузере','Обновите браузер и драйверы видеокарты','Попробуйте другой браузер: Chrome, Edge или Safari']},
 {t:'Не вдається запустити 3D',d:'Пристрій або браузер не підтримує WebGL, тому 3D-сцена не запускається.',h:['Увімкніть апаратне прискорення в браузері','Оновіть браузер і драйвери відеокарти','Спробуйте інший браузер: Chrome, Edge або Safari']},
 {t:'Cannot start 3D',d:'Your device or browser does not support WebGL, so the 3D scene cannot start.',h:['Turn on hardware acceleration in the browser','Update the browser and graphics drivers','Try another browser: Chrome, Edge or Safari']})
];
var NOFIX={213:1,214:1,215:1,218:1,225:1,226:1,227:1,228:1,229:1};
function get(c){c=+c;for(var i=0;i<CAT.length;i++)if(CAT[i].c===c)return CAT[i];return CAT[0]}
function lang(){var l='';try{l=root.localStorage.getItem('tt3d_lang')||''}catch(e){}if(!/^(ru|uk|en)$/.test(l)){var n=(root.navigator&&root.navigator.language||'ru').slice(0,2);l=/^(ru|uk|en)$/.test(n)?n:'ru'}return l}
function T(){return U[lang()]||U.ru}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function rid(){var s='';for(var i=0;i<6;i++)s+='0123456789ABCDEF'.charAt(Math.floor(Math.random()*16));return s}
function reduced(){try{return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){return false}}

/* ---------- маскот: квадратная голова, глаза-палочки, длинные ноги, каска и молоток ---------- */
function mascot(o){o=o||{};var w=o.w||180,anim=o.anim===undefined?!reduced():!!o.anim,hat=o.hat!==false,S='stroke="#1b1f27" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"',S3=S.replace('3.5','3');
var swing=anim?'<animateTransform attributeName="transform" type="rotate" values="-16 190 74;30 190 74;-16 190 74" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="1.8s" repeatCount="indefinite"/>':'';
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 330" width="'+w+'" role="img" aria-label="'+esc(o.label===undefined?'Mascot in a hard hat':o.label)+'" style="display:block;overflow:visible"><g transform="translate(20,26)">'
+'<ellipse cx="95" cy="292" rx="70" ry="6" fill="#000" opacity=".3"/>'
+'<path d="M40 150 L62 150 L61 290 L41 289 Z" fill="#f4f6f8" '+S+'/><path d="M128 150 L150 150 L149 282 L129 281 Z" fill="#f4f6f8" '+S+'/>'
+'<path d="M40.8 208 L61.4 208 L61.3 216 L40.7 216 Z" fill="#8f99a8" stroke="#1b1f27" stroke-width="2"/><path d="M128.8 208 L149.4 208 L149.3 216 L128.7 216 Z" fill="#8f99a8" stroke="#1b1f27" stroke-width="2"/>'
+'<path d="M40 100 L18 116 L24 138" fill="none" '+S+'/><circle cx="24" cy="139" r="4.5" fill="#f4f6f8" '+S3+'/>'
+'<path d="M40 40 L150 41 L149 150 L41 151 Z" fill="#f4f6f8" '+S+'/>'
+'<path d="M66 82 L66.5 102" fill="none" '+S+'/><path d="M124 82 L123.5 102" fill="none" '+S+'/><path d="M68 126 L122 127" fill="none" '+S+'/>'
+(hat?'<path d="M34 46 C34 6 62 -8 95 -8 C128 -8 156 6 156 46 Z" fill="#d9a82c" '+S+'/><rect x="88" y="-8" width="14" height="52" fill="#b98a14"/><rect x="26" y="42" width="138" height="10" rx="5" fill="#d9a82c" '+S+'/>':'')
+'<path d="M150 100 L178 90 L190 74" fill="none" '+S+'/>'
+'<g>'+swing+'<path d="M190 74 L190 32" fill="none" stroke="#6b4a2b" stroke-width="6" stroke-linecap="round"/><rect x="174" y="18" width="32" height="15" rx="2.5" fill="#8f99a8" '+S3+'/></g>'
+'<circle cx="190" cy="74" r="5" fill="#f4f6f8" '+S3+'/>'
+'</g></svg>'}

/* ---------- стили ---------- */
var CSS='.tt-err{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;overflow:auto;background:radial-gradient(ellipse at 50% -10%,#1a2230 0,#0e1116 62%);color:#e6edf3;font:15px/1.55 system-ui,Segoe UI,Arial,sans-serif;padding:34px 16px;box-sizing:border-box}'
+'.tt-err:before{content:"";position:fixed;left:0;right:0;top:0;height:3px;background:#c99a1c;z-index:1}'
+'.tt-card{position:relative;max-width:540px;width:100%;text-align:center;z-index:2}.tt-stage{position:relative;display:flex;flex-direction:column;align-items:center}'
+'.tt-stage svg{margin-bottom:-24px;position:relative;z-index:2}.tt-code{font:700 clamp(64px,16vw,104px)/1 system-ui,Segoe UI,Arial,sans-serif;letter-spacing:.06em;background:linear-gradient(180deg,#e6ebf2 15%,#6b7788);-webkit-background-clip:text;background-clip:text;color:transparent;border-bottom:2px solid #2d3644;padding:0 .2em 6px;position:relative}'
+'.tt-lbl{margin-top:8px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#7f8da3}'
+'.tt-err h1{margin:14px 0 6px;font:600 24px/1.25 system-ui,Segoe UI,Arial,sans-serif;color:#f1f4f8;letter-spacing:0}.tt-d{margin:0 auto 14px;max-width:460px;color:#aab4c3}.tt-note{margin:-4px auto 14px;max-width:460px;color:#d9b24a;font-size:14px}.tt-h{margin:0 auto 14px;padding:0;list-style:none;max-width:420px;text-align:left;color:#8f9bad;font-size:14px}.tt-h li{padding:2px 0 2px 18px;position:relative}.tt-h li:before{content:"";position:absolute;left:3px;top:11px;width:6px;height:2px;background:#c99a1c}'
+'.tt-hd{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#6f7d92;margin:0 0 4px}'
+'.tt-fix{color:#8b97a8;font-size:13px;margin:12px 0 6px}.tt-dots i{display:inline-block;width:4px;height:4px;margin:0 2px;border-radius:50%;background:#8b97a8;animation:ttd 1.2s infinite}.tt-dots i:nth-child(2){animation-delay:.2s}.tt-dots i:nth-child(3){animation-delay:.4s}@keyframes ttd{0%,100%{opacity:.2}50%{opacity:1}}'
+'.tt-pole{height:2px;border-radius:1px;max-width:240px;margin:9px auto 0;background:#262e3b;position:relative;overflow:hidden}.tt-pole:after{content:"";position:absolute;top:0;bottom:0;width:40%;background:linear-gradient(90deg,transparent,#c99a1c,transparent);animation:ttp 1.6s ease-in-out infinite}@keyframes ttp{from{left:-40%}to{left:100%}}'
+'.tt-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin:16px 0 8px}.tt-err .tt-b1,.tt-err .tt-b2{font:600 14px system-ui,Segoe UI,Arial,sans-serif;padding:10px 22px;border-radius:6px;cursor:pointer;text-decoration:none;display:inline-block;line-height:1.2;box-shadow:none}'
+'.tt-err .tt-b1{background:#e6edf3;color:#0e1116;border:1px solid #e6edf3}.tt-err .tt-b1:hover{background:#fff}.tt-err .tt-b1:disabled{opacity:.6;cursor:default}.tt-err .tt-b2{background:transparent;color:#cfd8e3;border:1px solid #3b4658}.tt-err .tt-b2:hover{border-color:#7f8da3}.tt-err button:focus-visible,.tt-err a:focus-visible{outline:2px solid #8fb4ff;outline-offset:2px}'
+'.tt-lnk{background:none;border:0;color:#8fb4ff;cursor:pointer;font:13px system-ui,Segoe UI,Arial,sans-serif;text-decoration:underline;padding:4px 8px}.tt-dt{display:none;margin:8px auto 0;max-width:480px;text-align:left;background:#080a0e;border:1px solid #232b38;border-radius:6px;padding:10px;font:12px/1.5 ui-monospace,Consolas,monospace;color:#9fb0c6;word-break:break-all;white-space:pre-wrap}.tt-dt.on{display:block}'
+'.tt-toasts{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:100001;display:flex;flex-direction:column;gap:8px;max-width:calc(100vw - 24px)}.tt-toast{display:flex;gap:10px;align-items:center;background:#161b22;border:1px solid #2d3644;border-left:3px solid #c99a1c;border-radius:8px;padding:8px 12px 8px 8px;color:#e6edf3;font:13px/1.4 system-ui,Segoe UI,Arial,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45);max-width:360px;animation:ttin .2s ease-out}@keyframes ttin{from{transform:translateY(8px);opacity:0}}.tt-toast b{color:#d9b24a;font-weight:600}.tt-toast .tt-x{background:none;border:0;color:#7f8da3;cursor:pointer;font-size:18px;padding:0 4px}'
+'.tt-bar{position:fixed;top:0;left:0;right:0;z-index:100001;display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;padding:6px 12px;padding-top:calc(6px + env(safe-area-inset-top,0px));background:#171b22;border-bottom:2px solid #c99a1c;color:#d7dde6;font:13px/1.3 system-ui,Segoe UI,Arial,sans-serif;text-align:center}.tt-bar.ok{border-color:#3fb950;color:#b9f0c6}.tt-bar button{background:none;border:0;color:#8fb4ff;text-decoration:underline;cursor:pointer;font:inherit;padding:0 4px}'
+'@media (prefers-reduced-motion:reduce){.tt-dots i,.tt-pole:after,.tt-toast{animation:none}}';
function inject(){if(!DOC||DOC.getElementById('tt-err-css'))return;var s=DOC.createElement('style');s.id='tt-err-css';s.textContent=CSS;DOC.head.appendChild(s)}

/* ---------- полноэкранная страница ошибки ---------- */
var cur=null;
function page(code,o){if(!DOC)return null;o=o||{};inject();var e=get(code),L=lang(),c=e[L]||e.ru,t=T(),id=rid(),now=new Date();
if(cur)cur.close(true);
var dismiss=o.dismissible!==undefined?o.dismissible:e.dismiss!==false,prim=e.a;if(!dismiss&&prim==='close')prim='home';var lbl=prim==='retry'?t.retry:prim==='home'?t.home:prim==='close'?t.close:(e.lbl==='login'?t.login:t.reload);
var info='ERR-'+e.c+' | '+t.id+': '+id+' | '+t.time+': '+now.toISOString().replace('T',' ').slice(0,19)+(o.detail?'\n'+String(o.detail).slice(0,400):'');
var ov=DOC.createElement('div');ov.className='tt-err';ov.setAttribute('role','alertdialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','tt-et');
ov.innerHTML='<div class="tt-card"><div class="tt-stage">'+mascot({w:o.w||150})+'<div class="tt-code" aria-hidden="true">'+e.c+'</div><div class="tt-lbl">'+esc(t.errl)+' '+e.c+'</div></div><h1 id="tt-et">'+esc(c.t)+'</h1><p class="tt-d">'+esc(c.d)+'</p>'+(o.reason?'<p class="tt-note">'+esc(t.reason)+': '+esc(o.reason)+'</p>':'')+'<div class="tt-hd">'+esc(t.try)+'</div><ul class="tt-h">'+c.h.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul>'
+(NOFIX[e.c]?'':'<div class="tt-fix" aria-live="polite"><div><span>'+esc(t.fixing)+'</span> <span class="tt-dots"><i></i><i></i><i></i></span></div><div class="tt-pole"></div></div>')
+'<div class="tt-btns"><button class="tt-b1" id="tt-p">'+esc(lbl)+'</button>'+(dismiss&&prim!=='close'?'<button class="tt-b2" id="tt-c">'+esc(t.close)+'</button>':'')+(o.logout?'<button class="tt-b2" id="tt-lo">'+esc(t.logout)+'</button>':'')+'</div>'
+'<div><button class="tt-lnk" id="tt-d">'+esc(t.details)+'</button> <button class="tt-lnk" id="tt-k">'+esc(t.copy)+'</button></div><div class="tt-dt" id="tt-dt">'+esc(info)+'</div></div>';
DOC.body.appendChild(ov);
var prev=DOC.activeElement,timer=null,left=o.auto|0,pb=ov.querySelector('#tt-p');
function close(quiet){if(timer)clearInterval(timer);DOC.removeEventListener('keydown',key,true);if(ov.parentNode)ov.parentNode.removeChild(ov);cur=null;if(!quiet&&o.onClose)o.onClose();try{prev&&prev.focus&&prev.focus()}catch(x){}}
function key(ev){if(ev.key==='Escape'&&dismiss){ev.stopPropagation();close()}if(ev.key==='Tab'){var f=ov.querySelectorAll('button,a[href]');if(!f.length)return;var a=f[0],b=f[f.length-1];if(ev.shiftKey&&DOC.activeElement===a){ev.preventDefault();b.focus()}else if(!ev.shiftKey&&DOC.activeElement===b){ev.preventDefault();a.focus()}}}
function go(){if(prim==='close'){close();return}if(prim==='home'){root.location.href=o.home||'/';return}if(o.onRetry){o.onRetry(h);return}root.location.reload()}
DOC.addEventListener('keydown',key,true);
pb.onclick=go;var lo=ov.querySelector('#tt-lo');if(lo)lo.onclick=function(){try{root.localStorage.removeItem('tt3d_tok');root.localStorage.removeItem('tt3d_owner')}catch(x){}root.location.reload()};var cb=ov.querySelector('#tt-c');if(cb)cb.onclick=function(){close()};
ov.querySelector('#tt-d').onclick=function(){var d=ov.querySelector('#tt-dt'),on=d.classList.toggle('on');this.textContent=on?t.hide:t.details};
ov.querySelector('#tt-k').onclick=function(){var b=this;try{root.navigator.clipboard.writeText(info).then(function(){b.textContent=t.copied})}catch(x){var ta=DOC.createElement('textarea');ta.value=info;DOC.body.appendChild(ta);ta.select();try{DOC.execCommand('copy');b.textContent=t.copied}catch(y){}DOC.body.removeChild(ta)}};
if(left>0&&(prim==='retry'||prim==='reload')){var base=lbl;timer=setInterval(function(){left--;pb.textContent=base+' ('+left+' '+t.sec+')';if(left<=0){left=o.auto|0;pb.textContent=base;go()}},1000);pb.textContent=base+' ('+left+' '+t.sec+')'}
var h={close:close,el:ov,code:e.c,setBusy:function(b){pb.disabled=!!b}};cur=h;try{pb.focus()}catch(x){}return h}

/* ---------- маленькое уведомление ---------- */
var lastT={};
function toast(code,detail,o){if(!DOC)return null;o=o||{};var now=Date.now();if(lastT[code]&&now-lastT[code]<(o.gap||12000))return null;lastT[code]=now;inject();var e=get(code),c=e[lang()]||e.ru,t=T();
var box=DOC.querySelector('.tt-toasts');if(!box){box=DOC.createElement('div');box.className='tt-toasts';DOC.body.appendChild(box)}
while(box.children.length>=3)box.removeChild(box.firstChild);
var n=DOC.createElement('div');n.className='tt-toast';n.setAttribute('role','status');
n.innerHTML='<div style="flex:none">'+mascot({w:38,anim:false,label:''})+'</div><div style="min-width:0"><b>'+esc(t.code)+' '+e.c+'</b> · '+esc(c.t)+'<br><button class="tt-lnk" style="padding:2px 0">'+esc(t.more)+'</button></div><button class="tt-x" aria-label="'+esc(t.close)+'">×</button>';
box.appendChild(n);function rm(){if(n.parentNode)n.parentNode.removeChild(n)}
n.querySelector('.tt-x').onclick=rm;n.querySelector('.tt-lnk').onclick=function(){rm();page(e.c,{detail:detail,dismissible:true})};setTimeout(rm,o.ms||9000);return n}

/* ---------- полоса «нет интернета» ---------- */
var barEl=null;
function bar(code){if(!DOC)return;inject();var t=T(),e=get(code);if(barEl&&barEl.parentNode)return;barEl=DOC.createElement('div');barEl.className='tt-bar';barEl.setAttribute('role','status');
barEl.innerHTML='<span><b>'+esc(t.code)+' '+e.c+'</b> · '+esc(t.barOff)+'</span><button>'+esc(t.more)+'</button>';
DOC.body.appendChild(barEl);barEl.querySelector('button').onclick=function(){page(e.c,{dismissible:true,onRetry:retryProbe})}}
function barDone(){var t=T();if(cur&&cur.code===210)cur.close(true);if(!barEl||!barEl.parentNode)return;barEl.className='tt-bar ok';barEl.textContent=t.restored;var b=barEl;setTimeout(function(){if(b.parentNode)b.parentNode.removeChild(b)},2600);barEl=null}
function probe(cb){var done=false,ctl=root.AbortController?new root.AbortController():null,tm=setTimeout(function(){if(!done){done=true;if(ctl)ctl.abort();cb(false)}},6000);
try{root.fetch('/api/version',{cache:'no-store',signal:ctl?ctl.signal:undefined}).then(function(){if(!done){done=true;clearTimeout(tm);cb(true)}}).catch(function(){if(!done){done=true;clearTimeout(tm);cb(false)}})}catch(e){cb(false)}}
function retryProbe(h){if(h&&h.setBusy)h.setBusy(true);probe(function(ok){if(h&&h.setBusy)h.setBusy(false);if(ok){barDone();if(h&&h.close&&!(cur&&cur.code!==h.code))h.close(true)}else if(h&&h.el){var f=h.el.querySelector('.tt-fix span');if(f)f.textContent=T().still}})}

/* ---------- хуки для игры ---------- */
var lastR=0;
function runtime(msg,detail){msg=String(msg||'');if(!msg||/^Script error\.?$/i.test(msg)||/ResizeObserver|Non-Error promise rejection|Failed to fetch|NetworkError|Load failed|AbortError/i.test(msg))return;
if(/WebGL/i.test(msg)){page(233,{detail:msg,dismissible:false});return}
var n=Date.now();if(n-lastR<20000)return;lastR=n;toast(222,detail||msg)}
function net(path,err){if(path==='save'){toast(219,String(err||''));return}if(root.navigator&&root.navigator.onLine===false){bar(210);return}toast(211,String(err||path||''))}
function ban(msg){if(cur&&cur.code===218)return;var m=/(?:Причина|Reason):\s*(.*)$/.exec(String(msg||''));page(218,{detail:msg,reason:m?m[1]:'',dismissible:false,logout:true})}
function http(path,st,j){path=String(path||'');st=+st||0;if(j&&j.banned){ban(j.error);return}
if(path==='save'&&st>=500){toast(219,'HTTP '+st);return}
if(st===503)toast(217,'HTTP 503 '+path);else if(st>=500)toast(216,'HTTP '+st+' '+path);else if(st===429&&path!=='ai/ask')toast(212,'HTTP 429 '+path);
else if(st===403&&/^(usr|pic)\//.test(path))toast(214,'HTTP 403 '+path)}
var watching=false;
function watch(){if(watching||!root.addEventListener)return;watching=true;root.addEventListener('offline',function(){bar(210)});root.addEventListener('online',function(){barDone()});
if(root.navigator&&root.navigator.onLine===false)bar(210);root.addEventListener('unhandledrejection',function(ev){var r=ev&&ev.reason;runtime(r&&r.message?r.message:String(r||''))});
try{root.localStorage.setItem('__tt','1');root.localStorage.removeItem('__tt')}catch(x){toast(221,String(x&&x.message||''),{ms:12000})}}

var API={ban:ban,codes:CAT,get:get,mascot:mascot,page:page,toast:toast,bar:bar,barDone:barDone,probe:probe,runtime:runtime,net:net,http:http,watch:watch,lang:lang,text:T,css:CSS,esc:esc};
root.TTErr=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
