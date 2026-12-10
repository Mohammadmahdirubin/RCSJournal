// Configure an RCS-specific GoatCounter endpoint before enabling live analytics.
const RLS_GOATCOUNTER_ENDPOINT='';
const RLS_GOATCOUNTER_SCRIPT='https://gc.zgo.at/count.js';

/* Central article-list renderer: keeps FA/EN/RU lists synchronized with assets/articles-data.js. */
window.renderRLSArticleList = function(targetId, language) {
  var target = document.getElementById(targetId);
  var all = window.RLS_ARTICLES;
  if (!target || !Array.isArray(all)) return;
  var lang = (language === 'en' || language === 'ru') ? language : 'fa';
  var labels = {
    fa: {received:'تاریخ دریافت', accepted:'تاریخ پذیرش', online:'انتشار آنلاین', issue:'شماره', pages:'صفحات', abstract:'چکیده', keywords:'کلیدواژه‌ها', view:'مشاهده مقاله', pdf:'دانلود PDF', doi:'DOI'},
    en: {received:'Received', accepted:'Accepted', online:'Online publication', issue:'Issue', pages:'Pages', abstract:'Abstract', keywords:'Keywords', view:'View article', pdf:'Download PDF', doi:'DOI'},
    ru: {received:'Поступление', accepted:'Принятие', online:'Онлайн-публикация', issue:'Выпуск', pages:'Страницы', abstract:'Аннотация', keywords:'Ключевые слова', view:'Открыть статью', pdf:'Скачать PDF', doi:'DOI'}
  }[lang];
  var prefix = lang === 'fa' ? '' : '../';
  var published = all.filter(function(a){ return a && a.status === 'published'; })
    .sort(function(a,b){ return Number(a.number||0)-Number(b.number||0); });
  var fragment = document.createDocumentFragment();
  function addText(parent, tag, text, className) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = text || '';
    parent.appendChild(node);
    return node;
  }
  published.forEach(function(a) {
    var card = document.createElement('article');
    card.className = 'article-record';
    var numberLabel = (lang === 'fa' ? 'مقاله ' : lang === 'en' ? 'Article ' : 'Статья ') + a.number;
    var number = addText(card, 'div', '', 'article-number');
    var numberStrong = document.createElement('strong');
    numberStrong.textContent = numberLabel;
    number.appendChild(numberStrong);
    addText(card, 'div', (a.type && a.type[lang]) || '', 'article-type');
    addText(card, 'h2', (a.title && a.title[lang]) || '');
    if (a.author) {
      var authorLine = document.createElement('p');
      authorLine.className = 'authors';
      var authorStrong = document.createElement('strong');
      authorStrong.textContent = a.author.replace(/;\s*/g, ', ');
      authorLine.appendChild(authorStrong);
      var affiliation = a.affiliation && a.affiliation[lang];
      if (affiliation) authorLine.appendChild(document.createTextNode(' · ' + affiliation));
      card.appendChild(authorLine);
    }
    var meta = document.createElement('div');
    meta.className = 'meta-grid';
    [
      [labels.received, a.received || '—'],
      [labels.accepted, a.accepted || '—'],
      [labels.online, a.online || '—'],
      [labels.issue, (a.volume || a.issueNumber) ? (lang === 'fa' ? 'دوره ' + (a.volume||'1') + '، شماره ' + (a.issueNumber||'1') : lang === 'en' ? 'Volume ' + (a.volume||'1') + ', Issue ' + (a.issueNumber||'1') : 'Том ' + (a.volume||'1') + ', выпуск ' + (a.issueNumber||'1')) : '—'],
      [labels.pages, (a.firstPage && a.lastPage) ? a.firstPage + '–' + a.lastPage : '—']
    ].forEach(function(pair) {
      var item = document.createElement('div');
      item.className = 'meta-item';
      addText(item, 'span', pair[0]);
      addText(item, 'strong', pair[1]);
      meta.appendChild(item);
    });
    card.appendChild(meta);
    var abstractText = a.abstract && a.abstract[lang];
    if (abstractText) {
      addText(card, 'h3', labels.abstract);
      addText(card, 'p', abstractText, 'article-abstract');
    }
    var keywordText = a.keywords && a.keywords[lang];
    if (keywordText) {
      var kw = document.createElement('p');
      var kwStrong = document.createElement('strong');
      kwStrong.textContent = labels.keywords + ': ';
      kw.appendChild(kwStrong);
      kw.appendChild(document.createTextNode(keywordText));
      card.appendChild(kw);
    }
    var actions = document.createElement('div');
    actions.className = 'article-actions';
    var doi = document.createElement('span');
    doi.className = 'status';
    doi.textContent = labels.doi + ': ' + (a.doi || (lang === 'fa' ? 'تعیین نشده' : lang === 'en' ? 'Not assigned' : 'Не присвоен'));
    actions.appendChild(doi);
    var page = document.createElement('a');
    page.className = 'button secondary';
    page.href = a.href || ('article-' + a.id + '.html'); // Keep readers in the current language directory (FA/EN/RU).
    page.textContent = labels.view;
    actions.appendChild(page);
    var pdfPath = a.pdf || '';
    if (pdfPath && pdfPath.indexOf('/') < 0) pdfPath = 'articles/1/' + pdfPath;
    if (pdfPath) {
      var pdf = document.createElement('a');
      pdf.className = 'button primary';
      pdf.href = prefix + pdfPath;
      pdf.target = '_blank';
      pdf.rel = 'noopener';
      pdf.textContent = labels.pdf;
      actions.appendChild(pdf);
    }
    card.appendChild(actions);
    fragment.appendChild(card);
  });
  if (!published.length) {
    var emptyNotice = document.createElement('div');
    emptyNotice.className = 'notice';
    emptyNotice.textContent = lang === 'fa'
      ? 'هنوز مقاله‌ای منتشر نشده است. پس از انتشار، اطلاعات مقالات در این بخش نمایش داده می‌شود.'
      : lang === 'ru'
        ? 'Статьи пока не опубликованы. После публикации сведения появятся в этом разделе.'
        : 'No articles have been published yet. Article records will appear here after publication.';
    fragment.appendChild(emptyNotice);
  }
  target.replaceChildren(fragment);
};

const initRLS=()=>{
  const path=location.pathname;
  const inEn=path.includes('/en/');
  const inRu=path.includes('/ru/');
  const lang=inEn?'en':inRu?'ru':'fa';
  const root=inEn||inRu?'../':'';
  const file=(path.split('/').pop()||'index.html').toLowerCase();
  const asset=name=>root+encodeURI(name);
  const header=document.querySelector('.site-header');
  const nav=document.querySelector('.main-nav');
  const mobile=window.matchMedia('(max-width: 700px)').matches;
  if(mobile)document.documentElement.classList.add('rls-mobile-mode');
  else document.documentElement.classList.remove('rls-mobile-mode');

  const labels={
    fa:{home:'صفحه اصلی',about:'درباره نشریه',board:'هیئت تحریریه',policies:'سیاست‌ها',review:'داوری',ethics:'اخلاق نشر',plagiarism:'سرقت علمی',conflict:'تعارض منافع',copyright:'حقوق نشر',ai:'هوش مصنوعی',data:'داده و بازتولیدپذیری',complaints:'شکایت و اعتراض',preservation:'حفظ و آرشیو دیجیتال',repository:'سیاست مخازن و خودآرشیوی',identifiers:'شناسه‌های پایدار مقالات',fees:'هزینه‌های انتشار',corrections:'اصلاح و ابطال',publication:'انتشارات',articles:'مقالات منتشرشده',issues:'شماره‌ها',archive:'آرشیو شماره‌ها',authors:'نویسندگان',guidelines:'راهنمای نویسندگان',authorInfo:'اطلاعات نویسندگان',indexing:'نمایه‌ها',metrics:'اطلاعات و آمار',contact:'تماس با نشریه',privacy:'حریم خصوصی',openAccess:'دسترسی آزاد',submit:'ارسال مقاله'},
    en:{home:'Home',about:'About',board:'Editorial Board',policies:'Policies',review:'Peer Review',ethics:'Publication Ethics',plagiarism:'Plagiarism',conflict:'Conflict of Interest',copyright:'Copyright',ai:'AI Use',data:'Data & Reproducibility',complaints:'Complaints & Appeals',preservation:'Digital Preservation',repository:'Repository & Self-Archiving',identifiers:'Persistent Article Identifiers',fees:'Publication Fees',corrections:'Corrections & Retractions',publication:'Publications',articles:'Published Articles',issues:'Issues',archive:'Issue Archive',authors:'Authors',guidelines:'Author Guidelines',authorInfo:'Author Information',indexing:'Indexing',metrics:'Journal Information & Metrics',contact:'Contact',privacy:'Privacy',openAccess:'Open Access',submit:'Submit a Manuscript'},
    ru:{home:'Главная',about:'О журнале',board:'Редколлегия',policies:'Политики',review:'Рецензирование',ethics:'Этика публикации',plagiarism:'Плагиат',conflict:'Конфликт интересов',copyright:'Авторские права',ai:'Использование ИИ',data:'Данные и воспроизводимость',complaints:'Жалобы и апелляции',preservation:'Цифровое сохранение',repository:'Репозиторий и самоархивирование',identifiers:'Постоянные идентификаторы',fees:'Публикационные сборы',corrections:'Исправления и ретракции',publication:'Публикации',articles:'Опубликованные статьи',issues:'Выпуски',archive:'Архив выпусков',authors:'Авторам',guidelines:'Руководство для авторов',authorInfo:'Информация об авторах',indexing:'Индексация',metrics:'Информация и статистика',contact:'Контакты',privacy:'Конфиденциальность',openAccess:'Открытый доступ',submit:'Отправить рукопись'}
  }[lang];

  const p=name=>name;
  const active=name=>file===name?' class="active"':'';
  const link=(name,label)=>`<a href="${p(name)}"${active(name)}>${label}</a>`;
  const group=(label,items)=>{
    const open=mobile && items.some(([name])=>file===name)?' open':'';
    return `<details class="nav-group"${open}><summary>${label}</summary><div class="nav-submenu">${items.map(([name,text])=>link(name,text)).join('')}</div></details>`;
  };
  if(nav){
    nav.innerHTML=[
      link('index.html',labels.home),link('about.html',labels.about),link('editorial-board.html',labels.board),
      group(labels.policies,[['editorial-policy.html',labels.policies],['peer-review.html',labels.review],['publication-ethics.html',labels.ethics],['plagiarism.html',labels.plagiarism],['conflict-of-interest.html',labels.conflict],['copyright.html',labels.copyright],['ai-policy.html',labels.ai],['data-policy.html',labels.data],['complaints.html',labels.complaints],['preservation.html',labels.preservation],['repository-policy.html',labels.repository],['persistent-identifiers.html',labels.identifiers],['publication-fees.html',labels.fees],['corrections-retractions.html',labels.corrections]]),
      group(labels.publication,[['articles.html',labels.articles],['issues.html',labels.issues],['archive.html',labels.archive]]),
      group(labels.authors,[['author-guidelines.html',labels.guidelines],['authors.html',labels.authorInfo]]),
      group(labels.metrics,[['indexing.html',labels.indexing],['journal-metrics.html',labels.metrics]]),
      link('contact.html',labels.contact),link('privacy.html',labels.privacy),link('open-access.html',labels.openAccess),link('submit.html',labels.submit)
    ].join('');
    const closeNavGroups=()=>{
      nav.querySelectorAll('details.nav-group[open]').forEach(d=>d.removeAttribute('open'));
      document.body.classList.remove('nav-open');
      document.documentElement.classList.remove('nav-open');
      nav.style.removeProperty('display');
    };
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',e=>{
      closeNavGroups();
    },true));
    nav.querySelectorAll('details').forEach(d=>d.addEventListener('toggle',()=>{
      if(d.open)nav.querySelectorAll('details').forEach(other=>{if(other!==d)other.removeAttribute('open');});
    }));
    window.addEventListener('pageshow',()=>{ if(!mobile) closeNavGroups(); });
    window.addEventListener('pagehide',closeNavGroups);
  }

  // Place the complete navigation bar above the journal banner/header on every language page.
  if(header && nav && !nav.closest('.site-nav-top')){
    const topbar=document.createElement('div');
    topbar.className='site-nav-top';
    topbar.setAttribute('role','navigation');
    const menuButton=header.querySelector('.menu-btn');
    if(menuButton)topbar.appendChild(menuButton);
    topbar.appendChild(nav);
    header.parentNode.insertBefore(topbar,header);
    if(!document.getElementById('rcs-nav-above-header-style')){
      const topStyle=document.createElement('style');
      topStyle.id='rcs-nav-above-header-style';
      topStyle.textContent=`
        .site-nav-top{position:relative;z-index:10050!important;isolation:isolate;overflow:visible!important;background:#ffffff;border-bottom:1px solid #d4e0ef;width:100%;padding:0 20px;display:flex;align-items:center;justify-content:center;gap:12px;box-sizing:border-box}.site-nav-top .main-nav{position:relative;z-index:10051!important;overflow:visible!important}.site-nav-top .main-nav details,.site-nav-top .main-nav .nav-group{position:relative!important;overflow:visible!important}.site-nav-top .main-nav .nav-submenu{position:absolute!important;top:calc(100% + 1px)!important;z-index:10060!important;display:none!important;background:#ffffff!important;visibility:visible!important;opacity:1!important}.site-nav-top .main-nav .nav-group[open]>.nav-submenu{display:block!important}
        .site-nav-top .menu-btn{display:none}
        .site-nav-top .main-nav{display:flex;flex-wrap:wrap;justify-content:center;gap:clamp(7px,1.1vw,15px);font-size:12px}
        .site-nav-top .main-nav>a,.site-nav-top .main-nav summary{padding:10px 0;white-space:nowrap}
        .site-nav-top .main-nav .nav-submit{padding:7px 12px}
        .site-header{position:relative;top:auto}
        @media(max-width:900px){
          .site-nav-top{justify-content:space-between;min-height:48px;padding:0 16px}
          .site-nav-top .menu-btn{display:inline-flex;align-items:center;justify-content:center;border:0;background:transparent;color:#123c7a;font-size:25px;padding:5px;cursor:pointer}
          .site-nav-top .main-nav{display:none!important}
          html.nav-open .site-nav-top .main-nav,body.nav-open .site-nav-top .main-nav{display:flex!important;position:absolute!important;top:100%!important;left:0!important;right:0!important;width:100%!important;max-width:100%!important;max-height:calc(100dvh - 48px)!important;overflow-y:auto!important;flex-direction:column!important;align-items:stretch!important;gap:0!important;padding:10px 18px!important;background:#ffffff!important;z-index:11001!important;box-sizing:border-box!important}
          .site-nav-top .main-nav>a{display:flex!important;width:100%!important;padding:10px 0!important;white-space:normal!important}
          .site-nav-top .main-nav details{width:100%}
          .site-nav-top .main-nav summary{padding:10px 0}
        }
      `;
      document.head.appendChild(topStyle);
    }
  }

  const langUrls=lang==='fa'?{fa:'index.html',en:'en/index.html',ru:'ru/index.html'}:lang==='en'?{fa:'../index.html',en:'index.html',ru:'../ru/index.html'}:{fa:'../index.html',en:'../en/index.html',ru:'index.html'};
  if(header){
    header.querySelectorAll('.rls-site-banner').forEach(el=>el.remove());
    const inner=header.querySelector('.header-inner');
    if(inner){
      inner.querySelectorAll('.brand').forEach(el=>el.remove());
      inner.querySelectorAll('.main-nav .language-switcher').forEach(el=>el.remove());
      let switcher=inner.querySelector('.header-language-switcher');
      if(!switcher){
        switcher=document.createElement('select');
        switcher.className='language-switcher header-language-switcher';
        inner.appendChild(switcher);
      }
      switcher.setAttribute('aria-label',lang==='fa'?'انتخاب زبان':lang==='en'?'Language':'Язык');
      switcher.innerHTML=`<option value="${langUrls.fa}">فارسی</option><option value="${langUrls.en}">English</option><option value="${langUrls.ru}">Русский</option>`;
      switcher.value=langUrls[lang];
      switcher.onchange=()=>{location.href=switcher.value;};
    }
    // Start the banner request as early as possible without changing its visual output.
    let bannerPreload=document.head.querySelector('link[data-rls-banner-preload]');
    if(!bannerPreload){
      bannerPreload=document.createElement('link');
      bannerPreload.rel='preload';
      bannerPreload.as='image';
      bannerPreload.href=asset('Header1.jpg');
      bannerPreload.setAttribute('data-rls-banner-preload','1');
      document.head.appendChild(bannerPreload);
    }
    const banner=document.createElement('div');
    banner.className='rls-site-banner';
    const bannerLink=document.createElement('a');
    bannerLink.href=langUrls[lang];
    bannerLink.setAttribute('aria-label',lang==='ru'?'Исследования России и Кавказа':lang==='en'?'Russian and Caucasus Studies':'مطالعات روسیه و قفقاز');
    const image=document.createElement('img');
    image.src=asset('Header1.jpg');
    image.alt=lang==='ru'?'Исследования России и Кавказа':'Russian and Caucasus Studies Journal';
    image.loading='eager';
    image.fetchPriority='high';
    image.decoding='async';
    bannerLink.appendChild(image);
    banner.appendChild(bannerLink);
    header.insertBefore(banner,header.firstChild);
  }

  // Keep the current appearance, but let below-the-fold images load on demand.
  // Explicit loading choices already present in the HTML are preserved.
  document.querySelectorAll('img:not(.rls-site-banner img)').forEach(img=>{
    if(!img.getAttribute('loading')) img.setAttribute('loading','lazy');
    if(!img.getAttribute('decoding')) img.setAttribute('decoding','async');
  });

  const title=lang==='fa'?'مطالعات روسیه و قفقاز':lang==='en'?'Russian and Caucasus Studies':'Исследования России и Кавказа';
  const pageNames={'index.html':title,'about.html':labels.about,'editorial-board.html':labels.board,'editorial-board-fa.html':'هیئت تحریریه نشریه','editorial-policy.html':labels.policies,'peer-review.html':labels.review,'publication-ethics.html':labels.ethics,'plagiarism.html':labels.plagiarism,'conflict-of-interest.html':labels.conflict,'copyright.html':labels.copyright,'ai-policy.html':labels.ai,'data-policy.html':labels.data,'complaints.html':labels.complaints,'preservation.html':labels.preservation,'repository-policy.html':labels.repository,'persistent-identifiers.html':labels.identifiers,'publication-fees.html':labels.fees,'corrections-retractions.html':labels.corrections,'author-guidelines.html':labels.guidelines,'authors.html':labels.authorInfo,'indexing.html':labels.indexing,'articles.html':labels.articles,'issues.html':labels.issues,'archive.html':labels.archive,'journal-metrics.html':labels.metrics,'submit.html':labels.submit,'submission-success.html':lang==='fa'?'ارسال با موفقیت انجام شد':lang==='en'?'Submission received':'Отправка получена','contact.html':labels.contact,'privacy.html':labels.privacy,'open-access.html':labels.openAccess,'article-sample.html':lang==='fa'?'نمونه مقاله':lang==='en'?'Article Sample':'Образец статьи'};
  if(pageNames[file])document.title=`${pageNames[file]} | ${title}`;

  document.querySelectorAll('.dark-section').forEach(el=>el.remove());
  document.querySelectorAll('body>footer').forEach((item,index)=>{if(index>0)item.remove();});
  let footer=document.querySelector('body>footer');
  if(!footer){ footer=document.createElement('footer'); document.body.appendChild(footer); }
  const ministryLabel=lang==='fa'?'وزارت فرهنگ و ارشاد اسلامی':lang==='en'?'Ministry of Culture and Islamic Guidance':'Министерство культуры и исламской ориентации';
  const mediaLabel=lang==='fa'?'سامانه جامع رسانه‌های کشور':lang==='en'?'National Comprehensive Media System':'Национальная комплексная медиасистема';
  const footerJournalName=lang==='ru'?'Исследования России и Кавказа (RCS)':lang==='en'?'Russian and Caucasus Studies (RCS)':'مطالعات روسیه و قفقاز (RCS)';
  if(footer){
    footer.innerHTML=`<div class="container rls-footer-inner">
      <div class="rls-footer-main">
        <div class="rls-footer-col"><strong>${footerJournalName}</strong><p>${lang==='ru'?'Научный журнал, выходящий два раза в год':lang==='en'?'Biannual journal':'نشریه علمی دو فصلنامه'}</p></div>
        <div class="rls-footer-col"><p>${lang==='ru'?'Лицензия Министерства № 98367':lang==='en'?'Ministry License No. 98367':'شماره مجوز وزارت فرهنگ و ارشاد اسلامی: 98367'}</p><p>${lang==='ru'?'Дата выдачи лицензии: 2025/10/27':lang==='en'?'License Date: 2025/10/27':'تاریخ مجوز: 1404/08/05'}</p></div>
        <div class="rls-footer-col"><p>${lang==='ru'?'ISSN: в процессе получения':lang==='en'?'ISSN: Pending':'ISSN: در دست اقدام'}</p><p class="rls-email-line">Email: <a href="mailto:mm.rubin@ut.ac.ir">mm.rubin@ut.ac.ir</a></p><p>© 2026 RCS</p></div>
        <div class="rls-footer-col rls-footer-cc"><a class="rls-cc-badge" href="${root}copyright.html" title="Creative Commons Attribution 4.0 International"><img src="https://licensebuttons.net/l/by/4.0/88x31.png" alt="CC BY 4.0" width="88" height="31" loading="lazy" decoding="async"></a><p><a href="${root}copyright.html">${lang==='ru'?'Лицензия CC BY 4.0':lang==='en'?'CC BY 4.0 License':'مجوز CC BY 4.0'}</a></p></div>
      </div>
      <div class="rls-footer-official-logos">
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box" href="https://www.e-rasaneh.ir/Certificate/98367" target="_blank" rel="noopener noreferrer" title="${ministryLabel}"><img src="${asset('وزارت فرهنگ و ارشاد اسلامی.webp')}" alt="${ministryLabel}" loading="lazy"></a><span>${ministryLabel}</span></div>
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box" href="https://www.e-rasaneh.ir/Certificate/98367" target="_blank" rel="noopener noreferrer"><img src="${asset('سامانه جامع مطبوعات کشور.jpg')}" alt="${mediaLabel}" loading="lazy"></a><span>${mediaLabel}</span></div>
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box" href="https://www.magiran.com/" target="_blank" rel="noopener noreferrer" title="Magiran"><img src="${asset('magiran.png')}" alt="Magiran" loading="lazy"></a><span>Magiran</span></div>
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box" href="https://civilica.com/" target="_blank" rel="noopener noreferrer" title="Civilica"><img src="${asset('sivilica.png')}" alt="Civilica" loading="lazy"></a><span>Civilica</span></div>
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box" href="https://www.researchbib.com/" target="_blank" rel="noopener noreferrer" title="ResearchBib"><img src="${asset('researchbib.svg')}" alt="ResearchBib" loading="lazy"></a><span>ResearchBib</span></div>
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box" href="https://scholar.google.com/" target="_blank" rel="noopener noreferrer" title="Google Scholar"><img src="/google%20scholar.jpg" alt="Google Scholar" loading="lazy"></a><span>Google Scholar</span></div>
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box rls-open-access-logo" href="https://sparcopen.org/open-access/" target="_blank" rel="noopener noreferrer" title="Open Access"><img src="${asset('open.png')}" alt="Open Access" loading="lazy"></a><span>Open Access</span></div>
        <div class="rls-footer-official-logo"><div class="rls-footer-logo-box"><img src="${asset('academia.jpg')}" alt="Academia" loading="lazy"></div><span>Academia</span></div>
        <div class="rls-footer-official-logo"><div class="rls-footer-logo-box"><img src="${asset('علوم انسانی.jpg')}" alt="علوم انسانی" loading="lazy"></div><span>${lang==='fa'?'پژوهشگاه علوم انسانی و مطالعات فرهنگی':lang==='en'?'Institute for Humanities and Cultural Studies':'Институт гуманитарных и культурных исследований'}</span></div>
      </div>
    </div>`;
  }

  const menu=document.querySelector('.menu-btn');
  if(menu && nav){
    menu.setAttribute('aria-expanded','false');
    menu.setAttribute('aria-controls','rcs-main-navigation');
    menu.setAttribute('aria-label',lang==='fa'?'باز کردن منو':lang==='en'?'Open menu':'Открыть меню');
    nav.id='rcs-main-navigation';
    menu.onclick=function(e){
      e.preventDefault(); e.stopPropagation();
      const opening=!document.documentElement.classList.contains('nav-open');
      document.documentElement.classList.toggle('nav-open',opening);
      document.body.classList.toggle('nav-open',opening);
      menu.setAttribute('aria-expanded',opening?'true':'false');
      menu.setAttribute('aria-label',opening?(lang==='fa'?'بستن منو':lang==='en'?'Close menu':'Закрыть меню'):(lang==='fa'?'باز کردن منو':lang==='en'?'Open menu':'Открыть меню'));
    };
    document.addEventListener('click',e=>{if(document.documentElement.classList.contains('nav-open')&&!header.contains(e.target)){document.documentElement.classList.remove('nav-open');document.body.classList.remove('nav-open');menu.setAttribute('aria-expanded','false');}});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){document.documentElement.classList.remove('nav-open');document.body.classList.remove('nav-open');menu.setAttribute('aria-expanded','false');}});
  }

    const dropdownFixStyle=document.createElement('style');
    dropdownFixStyle.textContent = `
/* RCS dropdown visibility fix: keep submenu content visible on desktop and mobile. */
@media(min-width:701px){
  .site-header .menu-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;position:relative!important;z-index:10002!important;border:1px solid var(--line)!important;border-radius:8px!important;padding:7px 12px!important;background:#fff!important;font-size:24px!important;order:3!important}
  .site-header .main-nav{display:none!important}
  html.nav-open .site-header .main-nav,body.nav-open .site-header .main-nav{display:flex!important;position:absolute!important;top:100%!important;inset-inline-end:24px!important;inset-inline-start:auto!important;width:min(420px,calc(100vw - 48px))!important;max-height:calc(100vh - 110px)!important;overflow-y:auto!important;flex-direction:column!important;align-items:stretch!important;gap:0!important;padding:12px 18px!important;background:#ffffff!important;border:1px solid var(--line)!important;border-top:3px solid var(--accent3)!important;box-shadow:0 12px 28px rgba(20,36,58,.15)!important;z-index:10001!important;box-sizing:border-box!important}
  html.nav-open .site-header .main-nav>a,body.nav-open .site-header .main-nav>a{display:flex!important;width:100%!important;padding:10px 4px!important;white-space:normal!important;text-align:start!important}
  html.nav-open .site-header .main-nav .nav-group,body.nav-open .site-header .main-nav .nav-group{width:100%!important}
  html.nav-open .site-header .main-nav .nav-group>summary,body.nav-open .site-header .main-nav .nav-group>summary{display:flex!important;justify-content:space-between!important;padding:10px 4px!important}
  html.nav-open .site-header .main-nav .nav-submenu,body.nav-open .site-header .main-nav .nav-submenu{position:static!important;width:100%!important;min-width:0!important;border:0!important;border-inline-start:3px solid var(--accent3)!important;box-shadow:none!important;margin:0 0 6px!important;padding:3px 12px!important}
}
/* Keep the entire navigation collapsed behind the menu button at every viewport width. */
.site-header .menu-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;position:relative!important;z-index:10002!important;border:1px solid var(--line)!important;border-radius:8px!important;padding:7px 12px!important;background:#fff!important;font-size:24px!important;order:3!important;cursor:pointer!important}
.site-header .main-nav{display:none!important}
html.nav-open .site-header .main-nav,body.nav-open .site-header .main-nav{display:flex!important;position:absolute!important;top:100%!important;inset-inline:0!important;width:100%!important;max-width:100%!important;max-height:calc(100vh - 100px)!important;overflow-y:auto!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:0!important;padding:12px 18px!important;background:#ffffff!important;border:1px solid var(--line)!important;border-top:3px solid var(--accent3)!important;box-shadow:0 12px 28px rgba(20,36,58,.15)!important;z-index:10001!important;box-sizing:border-box!important}
html.nav-open .site-header .main-nav>a,body.nav-open .site-header .main-nav>a{display:flex!important;width:100%!important;padding:10px 4px!important;white-space:normal!important;text-align:start!important}
html.nav-open .site-header .main-nav .nav-group,body.nav-open .site-header .main-nav .nav-group{width:100%!important}
html.nav-open .site-header .main-nav .nav-group>summary,body.nav-open .site-header .main-nav .nav-group>summary{display:flex!important;justify-content:space-between!important;padding:10px 4px!important}
html.nav-open .site-header .main-nav .nav-submenu,body.nav-open .site-header .main-nav .nav-submenu{position:static!important;width:100%!important;min-width:0!important;border:0!important;border-inline-start:3px solid var(--accent3)!important;box-shadow:none!important;margin:0 0 6px!important;padding:3px 12px!important}
.site-header .header-inner{justify-content:flex-start!important}
.site-header .header-language-switcher{margin-inline-start:auto!important}
.site-header .menu-btn{display:inline-flex!important}
.site-header .main-nav details.nav-group[open] > .nav-submenu{display:block!important;visibility:visible!important;opacity:1!important;height:auto!important;max-height:none!important;overflow:visible!important}
.site-header .main-nav details.nav-group[open] > .nav-submenu a{display:block!important;visibility:visible!important;opacity:1!important;color:var(--ink)!important}
@media(min-width:901px){.site-header,.site-header .header-inner,.site-header .main-nav{overflow:visible!important}.site-header .main-nav details.nav-group[open] > .nav-submenu{position:absolute!important;z-index:9999!important}}
@media(max-width:900px){.site-header .main-nav details.nav-group[open] > .nav-submenu{position:static!important;width:100%!important;min-width:0!important}}
`;
    document.head.appendChild(dropdownFixStyle);
  if(!document.getElementById('rls-runtime-style')){
    const style=document.createElement('style');
    style.id='rls-runtime-style';
    style.textContent=`
:root{--paper:#ffffff!important}
html,body{background:#ffffff!important}
.site-header{background:#ffffff!important;box-shadow:none!important}
.rls-site-banner{background:#ffffff!important}
.rls-site-banner a{display:block;text-decoration:none}
.rls-site-banner img{display:block}
.site-header .header-inner{position:relative;display:flex;align-items:center;gap:12px}
.site-header .main-nav{order:1;flex:1 1 auto;display:flex!important;align-items:center;justify-content:flex-end;gap:10px;font-size:12.5px;font-weight:700;min-width:0}
.site-header .header-language-switcher{order:2;flex:0 0 86px;width:86px;max-width:86px;height:36px;margin:0}
.site-header .menu-btn{order:3}
.main-nav>a,.nav-group>summary{padding:14px 0}
.nav-group{position:relative;display:block}
.nav-group>summary{list-style:none;cursor:pointer;color:var(--ink);white-space:nowrap}
.nav-group>summary::-webkit-details-marker{display:none}
.nav-group>summary:after{content:'⌄';font-size:10px;margin-inline-start:4px;color:var(--accent3)}
.nav-group:not([open])>.nav-submenu{display:none!important}.nav-submenu{position:absolute;top:100%;min-width:210px;background:#ffffff;border:1px solid var(--line);border-top:3px solid var(--accent3);box-shadow:0 12px 28px rgba(91,23,35,.12);padding:8px;z-index:200}
[dir="rtl"] .nav-submenu{right:0}[dir="ltr"] .nav-submenu{left:0}
.nav-submenu a{display:block!important;padding:9px 10px!important;white-space:normal!important}
.nav-submenu a.active{color:var(--accent)}.nav-submenu a.active:after{display:none!important}
footer .rls-footer-inner,footer .rls-footer-inner *{direction:ltr!important;text-align:left!important;box-sizing:border-box}
footer .rls-footer-inner{width:100%;max-width:1120px;margin:0 auto;padding:24px 20px 20px}
footer .rls-footer-main{display:grid;grid-template-columns:1.1fr 1.1fr 1.2fr auto;gap:24px;align-items:start}footer .rls-footer-cc{display:flex;flex-direction:column;align-items:flex-end;justify-content:flex-start;text-align:right!important}footer .rls-footer-cc *{text-align:right!important}footer .rls-cc-badge{display:inline-block;line-height:0;margin-bottom:6px}footer .rls-cc-badge img{display:block;border:0;height:31px;width:auto}
footer .rls-footer-col{min-width:0}
footer .rls-footer-col strong{display:block;margin-bottom:8px}
footer .rls-footer-col p{margin:5px 0;line-height:1.65}
footer .rls-email-line,footer .rls-email-line a{white-space:nowrap}
footer .rls-footer-official-logos{display:flex;flex-direction:row;flex-wrap:nowrap;justify-content:center;align-items:flex-start;gap:20px;margin-top:22px;padding-top:18px;border-top:1px solid rgba(255,255,255,.28)}
footer .rls-footer-official-logo{display:flex;flex-direction:column;align-items:center;gap:8px;min-width:0;flex:0 0 auto}
footer .rls-footer-logo-box{width:106px;height:74px;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:8px;padding:6px;border:1px solid rgba(255,255,255,.55);box-shadow:0 4px 12px rgba(0,0,0,.12);text-decoration:none}
footer .rls-footer-logo-box img{display:block;width:auto;height:auto;max-width:94px;max-height:62px;object-fit:contain}
footer .rls-footer-official-logo span{font-size:11px;font-weight:700;line-height:1.5;text-align:center;color:inherit;max-width:190px}
@media(min-width:901px){.rls-site-banner img{max-height:90px!important;width:100%!important;object-fit:contain!important}.header-inner{min-height:56px!important}.main-nav>a,.nav-group>summary{padding-top:14px!important;padding-bottom:14px!important}.main-nav a.active:after{bottom:9px!important}.site-header .menu-btn{display:none!important}.site-header .main-nav{display:flex!important}.site-header .main-nav{gap:10px!important;font-size:12.5px!important}}
@media(max-width:900px){.site-header .header-inner{min-height:62px}.site-header .main-nav{display:none!important}.site-header .header-language-switcher{order:2}.site-header .menu-btn{order:3}.nav-group{width:100%!important;display:block!important}.nav-group>summary{display:flex!important;align-items:center!important;justify-content:flex-start!important;width:100%!important;padding:10px 4px!important;font-size:14px!important;white-space:normal!important;text-align:start!important;box-sizing:border-box!important}.nav-submenu{position:static!important;min-width:0!important;border:0!important;border-inline-start:3px solid var(--accent3)!important;box-shadow:none!important;margin:0 0 6px!important;padding:3px 12px!important;width:100%!important;box-sizing:border-box!important}.nav-submenu a{display:block!important;width:100%!important;padding:8px 4px!important;text-align:start!important;box-sizing:border-box!important}.nav-open .main-nav{display:flex!important;position:absolute;top:62px;left:0;right:0;width:100%;max-width:none;background:#ffffff;flex-direction:column;align-items:stretch;justify-content:flex-start;gap:0;padding:10px 24px;box-shadow:0 12px 25px rgba(91,23,35,.1);max-height:calc(100vh - 62px);overflow-y:auto}.nav-open .main-nav>a{display:flex!important;align-items:center!important;justify-content:flex-start!important;width:100%!important;text-align:start!important;padding:10px 4px!important;box-sizing:border-box!important}.nav-open .main-nav>a.nav-submit,.nav-open .main-nav a.nav-submit{justify-content:center!important;text-align:center!important;margin:10px 0 4px!important}[dir="rtl"] .nav-open .main-nav>a,[dir="rtl"] .nav-group>summary,[dir="rtl"] .nav-submenu a{text-align:right!important;justify-content:flex-start!important}[dir="ltr"] .nav-open .main-nav>a,[dir="ltr"] .nav-group>summary,[dir="ltr"] .nav-submenu a{text-align:left!important;justify-content:flex-start!important}}
@media(min-width:901px){.site-header .menu-btn{display:none!important}.site-header .main-nav{display:flex!important}}
@media(max-width:760px){footer .rls-footer-main{grid-template-columns:1fr 1fr}footer .rls-footer-cc{align-items:flex-start}footer .rls-footer-cc *{text-align:left!important}footer .rls-footer-official-logos{gap:12px;flex-wrap:wrap}}
@media(max-width:560px){.site-header .header-inner{min-height:56px}.site-header .header-language-switcher{flex-basis:76px;width:76px;max-width:76px;height:34px;font-size:11px}.nav-open .main-nav{top:56px;max-height:calc(100vh - 56px);padding:10px 18px}footer .rls-footer-inner{padding:20px 14px 18px}footer .rls-footer-main{grid-template-columns:1fr;gap:12px}footer .rls-email-line,footer .rls-email-line a{white-space:normal}footer .rls-footer-official-logos{gap:10px;margin-top:16px;padding-top:14px;flex-wrap:wrap}footer .rls-footer-official-logo{min-width:0}footer .rls-footer-logo-box{width:92px;height:66px}footer .rls-footer-logo-box img{max-width:82px;max-height:54px}}
@media(orientation:landscape) and (max-width:900px){.site-header .header-inner{min-height:52px}.site-header .rls-site-banner img{height:78px!important;max-height:78px!important}.nav-open .main-nav{top:52px!important;max-height:calc(100vh - 52px)!important}}
/* Mobile hamburger fix: override html.rls-mobile-mode .main-nav display:none!important */
@media(max-width:900px){
html.rls-mobile-mode.nav-open .site-header .main-nav,
html.rls-mobile-mode body.nav-open .site-header .main-nav{
display:flex!important;position:absolute!important;top:62px!important;left:0!important;right:0!important;width:100%!important;max-width:none!important;max-height:calc(100vh - 62px)!important;overflow-y:auto!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;background:#ffffff!important;z-index:9999!important
}
html.rls-mobile-mode.nav-open .site-header .main-nav,
html.rls-mobile-mode.nav-open .site-header .main-nav>a{display:flex!important}
}
@media(max-width:560px){html.rls-mobile-mode.nav-open .site-header .main-nav{top:56px!important;max-height:calc(100vh - 56px)!important}}
#rls-back-to-top{position:fixed;right:22px;bottom:22px;width:42px;height:42px;border:1px solid rgba(139,38,53,.22);border-radius:50%;background:var(--accent,#8b2635);color:#fff;font-size:22px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;opacity:0;visibility:hidden;transform:translateY(8px);transition:opacity .2s ease,visibility .2s ease,transform .2s ease,background .2s ease;z-index:9998;box-shadow:0 8px 20px rgba(36,27,29,.18)}
#rls-back-to-top.is-visible{opacity:1;visibility:visible;transform:translateY(0)}
#rls-back-to-top:hover{background:var(--accent2,#5b1723)}
#rls-back-to-top:focus-visible{outline:3px solid rgba(139,38,53,.28);outline-offset:3px}
@media(max-width:560px){#rls-back-to-top{right:14px;bottom:14px;width:40px;height:40px;font-size:21px}}
`;
    document.head.appendChild(style);
  }

  if(inRu){
    const oldNames=['Исследования русского языка','Russian Language & Linguistics Studies','Russian Language and Linguistics Studies','Russian Language Linguistics Studies','RLLS'];
    const correctName='Исследования России и Кавказа';
    document.title=document.title.replace(/Исследования русского языка|Russian Language & Linguistics Studies|Russian Language and Linguistics Studies|Russian Language Linguistics Studies|RLLS/g,correctName);
    document.querySelectorAll('meta[content],meta[property],meta[name]').forEach(el=>{
      if(el.content)el.content=el.content.replace(/Исследования русского языка|Russian Language & Linguistics Studies|Russian Language and Linguistics Studies|Russian Language Linguistics Studies|RLLS/g,correctName);
    });
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(node=>{
      if(node.parentElement && ['SCRIPT','STYLE'].includes(node.parentElement.tagName))return;
      let text=node.nodeValue;
      oldNames.forEach(name=>{text=text.split(name).join(correctName);});
      node.nodeValue=text;
    });
    document.querySelectorAll('[alt],[aria-label],[title]').forEach(el=>{
      ['alt','aria-label','title'].forEach(attr=>{
        const value=el.getAttribute(attr);
        if(value){let v=value;oldNames.forEach(name=>{v=v.split(name).join(correctName);});el.setAttribute(attr,v);}
      });
    });
  }
  if(!document.getElementById('rls-back-to-top')){
    const topButton=document.createElement('button');
    topButton.id='rls-back-to-top';
    topButton.type='button';
    topButton.setAttribute('aria-label',lang==='fa'?'بازگشت به بالای صفحه':lang==='en'?'Back to top':'Наверх');
    topButton.innerHTML='↑';
    topButton.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
    document.body.appendChild(topButton);
    const updateTopButton=()=>topButton.classList.toggle('is-visible',window.scrollY>450);
    window.addEventListener('scroll',updateTopButton,{passive:true});
    updateTopButton();
  }

  // Final responsive navigation override: do not depend on user-agent detection.
  if(!document.getElementById('rcs-mobile-navigation-fix')){
    const mobileFix=document.createElement('style');
    mobileFix.id='rcs-mobile-navigation-fix';
    mobileFix.textContent=`
      @media(max-width:700px){
        .site-header .header-inner .menu-btn{display:inline-flex!important;align-items:center!important;justify-content:center!important;position:relative!important;z-index:10002!important;flex:0 0 auto!important}
        .site-header .header-inner .main-nav{display:none!important}
        html.nav-open .site-header .header-inner .main-nav,
        body.nav-open .site-header .header-inner .main-nav{
          display:flex!important;visibility:visible!important;opacity:1!important;
          position:absolute!important;top:100%!important;left:0!important;right:0!important;
          width:100%!important;max-width:100%!important;max-height:calc(100dvh - 56px)!important;
          overflow-y:auto!important;flex-direction:column!important;align-items:stretch!important;
          justify-content:flex-start!important;gap:0!important;padding:10px 18px!important;
          background:#ffffff!important;z-index:10001!important;box-sizing:border-box!important
        }
        html.nav-open .site-header .main-nav>a,
        body.nav-open .site-header .main-nav>a{display:flex!important;width:100%!important}
      }
    `;
    document.head.appendChild(mobileFix);
  }

};

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initRLS);
else initRLS();
