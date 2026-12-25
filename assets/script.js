// Set the journal-specific browser tab icon across all site pages.
(function(){
  var icon=document.querySelector('link[rel~="icon"]');
  if(!icon){icon=document.createElement('link');icon.rel='icon';icon.type='image/svg+xml';document.head.appendChild(icon);}
  icon.href='/favicon.svg?v=rcs-cream';
})();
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
  const langUrls=inEn?{fa:'../index.html',en:'index.html',ru:'../ru/index.html'}:inRu?{fa:'../index.html',en:'../en/index.html',ru:'index.html'}:{fa:'index.html',en:'en/index.html',ru:'ru/index.html'};
  const file=(path.split('/').pop()||'index.html').toLowerCase();
  const asset=name=>root+encodeURI(name);
  const header=document.querySelector('.site-header');
  const nav=document.querySelector('.main-nav');
  const mobile=window.matchMedia('(max-width: 700px)').matches;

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

  // Keep navigation inside the sticky site header so desktop dropdowns share its stacking context.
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

  // Use one centralized footer on every page and language.
  // Remove all hard-coded/legacy footers (including nested or duplicate ones)
  // before creating the single RCS footer below.
  document.querySelectorAll('footer').forEach(el=>el.remove());
  const footer=document.createElement('footer');
  footer.id='rcs-site-footer';
  document.body.appendChild(footer);

  const ministryLabel=lang==='fa'?'وزارت فرهنگ و ارشاد اسلامی':lang==='en'?'Ministry of Culture and Islamic Guidance':'Министерство культуры и исламской ориентации';
  const mediaLabel=lang==='fa'?'سامانه جامع رسانه‌های کشور':lang==='en'?'National Comprehensive Media System':'Национальная комплексная медиасистема';
  const footerJournalName=lang==='ru'?'Исследования России и Кавказа (RCS)':lang==='en'?'Russian and Caucasus Studies (RCS)':'مطالعات روسیه و قفقاز (RCS)';
  if(footer){
    footer.innerHTML=`<div class="container rls-footer-inner">
      <div class="rls-footer-main">
        <div class="rls-footer-col"><strong>${footerJournalName}</strong><p>${lang==='ru'?'Научный журнал, выходящий два раза в год':lang==='en'?'Biannual scholarly journal':'نشریه علمی ـ پژوهشی دو فصلنامه'}</p></div>
        <div class="rls-footer-col"><p>${lang==='ru'?'Лицензия Министерства культуры и исламской ориентации № 98367':lang==='en'?'Ministry of Culture and Islamic Guidance License No. 98367':'شماره پروانه انتشار وزارت فرهنگ و ارشاد اسلامی: ۹۸۳۶۷'}</p><p>${lang==='ru'?'Дата выдачи лицензии: 27.10.2025':lang==='en'?'License date: 2025/10/27':'تاریخ صدور مجوز: ۱۴۰۴/۰۸/۰۵'}</p></div>
        <div class="rls-footer-col"><p>${lang==='ru'?'ISSN: в процессе получения':lang==='en'?'ISSN: Pending':'ISSN: در دست اقدام'}</p><p class="rls-email-line">Email: <a href="mailto:mm.rubin@ut.ac.ir">mm.rubin@ut.ac.ir</a></p><p>© 2026 RCS</p></div>
        <div class="rls-footer-col rls-footer-cc"><a class="rls-cc-badge" href="${root}copyright.html" title="Creative Commons Attribution 4.0 International"><img src="https://licensebuttons.net/l/by/4.0/88x31.png" alt="CC BY 4.0" width="88" height="31" loading="lazy" decoding="async"></a><p><a href="${root}copyright.html">${lang==='ru'?'Лицензия CC BY 4.0':lang==='en'?'CC BY 4.0 License':'مجوز CC BY 4.0'}</a></p></div>
      </div>
      <div class="rls-footer-official-logos">
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box" href="https://www.e-rasaneh.ir/Certificate/98367" target="_blank" rel="noopener noreferrer" title="${ministryLabel}"><img src="${asset('وزارت فرهنگ و ارشاد اسلامی.webp')}" alt="${ministryLabel}" loading="lazy"></a><span>${ministryLabel}</span></div>
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box" href="https://www.e-rasaneh.ir/Certificate/98367" target="_blank" rel="noopener noreferrer"><img src="${asset('سامانه جامع مطبوعات کشور.jpg')}" alt="${mediaLabel}" loading="lazy"></a><span>${mediaLabel}</span></div>
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box" href="https://www.magiran.com/" target="_blank" rel="noopener noreferrer" title="Magiran"><img src="${asset('magiran.png')}" alt="Magiran" loading="lazy"></a><span>Magiran</span></div>
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box" href="https://civilica.com/" target="_blank" rel="noopener noreferrer" title="Civilica"><img src="${asset('sivilica.png')}" alt="Civilica" loading="lazy"></a><span>Civilica</span></div>
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box" href="https://www.researchbib.com/" target="_blank" rel="noopener noreferrer" title="ResearchBib"><img src="${asset('researchbib.svg')}" alt="ResearchBib" loading="lazy"></a><span>ResearchBib</span></div>
        <div class="rls-footer-official-logo"><a class="rls-footer-logo-box" href="https://scholar.google.com/" target="_blank" rel="noopener noreferrer" title="Google Scholar"><img src="${asset('google scholar.jpg')}" alt="Google Scholar" loading="lazy"></a><span>Google Scholar</span></div>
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


};

if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initRLS);
else initRLS();

/* Editorial-board profile portraits: uncropped, desktop hover zoom and mobile tap toggle. */
(function initProfilePhotoZoom(){
  function setup(){
    document.querySelectorAll('.person-profile img').forEach(function(img){
      /* Portraits are essential visible content: never defer their request or decode. */
      img.loading='eager';
      img.setAttribute('loading','eager');
      img.decoding='sync';
      img.setAttribute('decoding','sync');
      if('fetchPriority' in img) img.fetchPriority='high';
      img.setAttribute('fetchpriority','high');

      /* Keep the portrait visible while the browser loads/decodes it; do not gate visibility on decode(). */
      img.style.setProperty('opacity','1','important');
      if(img.dataset.profileZoomReady) return;
      img.dataset.profileZoomReady='1';
      ['width','100%'],['height','auto'];
      img.style.setProperty('width','100%','important');
      img.style.setProperty('height','auto','important');
      img.style.setProperty('max-width','100%','important');
      img.style.setProperty('max-height','none','important');
      img.style.setProperty('object-fit','contain','important');
      img.style.setProperty('display','block','important');
      img.style.setProperty('transform-origin','center center','important');
      img.style.setProperty('transition','transform .2s ease','important');
      img.style.setProperty('position','relative','important');
      img.style.setProperty('z-index','1','important');
      img.style.setProperty('cursor','zoom-in','important');
      function zoom(on){
        img.style.setProperty('transform',on?'scale(1.5)':'scale(1)','important');
        img.style.setProperty('z-index',on?'30':'1','important');
        img.style.setProperty('cursor',on?'zoom-out':'zoom-in','important');
      }
      img.addEventListener('mouseenter',function(){if(window.matchMedia('(hover:hover) and (pointer:fine)').matches)zoom(true);});
      img.addEventListener('mouseleave',function(){if(!img.classList.contains('is-zoomed'))zoom(false);});
      img.addEventListener('click',function(){
        if(window.matchMedia('(hover: none), (pointer: coarse)').matches){
          var on=img.classList.toggle('is-zoomed');zoom(on);
        }
      });
    });
    document.querySelectorAll('.person-profile, .person-profile>div:has(>img)').forEach(function(el){
      el.style.setProperty('overflow','visible','important');
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();


/* Rebuild every FA / EN / RU editorial profile into one responsive photo-and-details layout. */
(function initUnifiedEditorialProfiles(){
  function build(){
    document.querySelectorAll('article.person-profile').forEach(function(article){
      if(article.dataset.unifiedProfile==='1') return;
      var pageHero=document.querySelector('main .page-hero .container');
      if(!pageHero) return;
      var portrait=article.querySelector('.profile-portrait-unified');
      if(!portrait){
        var externalPortrait=document.querySelector('main .section .container .profile-portrait-unified');
        if(externalPortrait) portrait=externalPortrait;
      }
      if(!portrait) return;

      var heading=document.createElement('div');
      heading.className='profile-heading';
      var eyebrow=pageHero.querySelector('.eyebrow');
      var title=pageHero.querySelector('h1');
      var subtitle=pageHero.querySelector('p');
      [eyebrow,title,subtitle].forEach(function(node){if(node) heading.appendChild(node);});

      var layout=document.createElement('div');
      layout.className='profile-layout';
      var photoColumn=document.createElement('div');
      photoColumn.className='profile-portrait-column';

      /* Reuse the page's existing content wrapper as the layout's main column.
         This preserves profile-data cards and page-specific content styling. */
      var mainColumn=article.querySelector(':scope > .profile-content');
      if(!mainColumn){
        mainColumn=document.createElement('div');
        mainColumn.className='profile-main';
      }else{
        mainColumn.classList.add('profile-main');
      }

      photoColumn.appendChild(portrait);
      mainColumn.insertBefore(heading,mainColumn.firstChild);

      Array.from(article.childNodes).forEach(function(node){
        if(node===portrait || node===mainColumn) return;
        if(node.nodeType===1 && node.classList && node.classList.contains('profile-layout')) return;
        mainColumn.appendChild(node);
      });
      layout.appendChild(photoColumn);
      layout.appendChild(mainColumn);
      article.appendChild(layout);
      article.dataset.unifiedProfile='1';
      /* The original page-level flex rule must not constrain the rebuilt grid.
         Make the article a full-width block and let the nested grid own the columns. */
      article.style.setProperty('display','block','important');
      article.style.setProperty('width','100%','important');
      article.style.setProperty('max-width','1120px','important');
      article.style.setProperty('overflow','visible','important');
      layout.style.setProperty('display','grid','important');
      layout.style.setProperty('width','100%','important');
      layout.style.setProperty('grid-template-columns','minmax(0,250px) minmax(0,1fr)','important');
      layout.style.setProperty('box-sizing','border-box','important');
      mainColumn.style.setProperty('width','auto','important');
      mainColumn.style.setProperty('min-width','0','important');
      mainColumn.style.setProperty('max-width','none','important');
      var heroSection=pageHero.closest('.page-hero');
      if(heroSection) heroSection.style.setProperty('display','none','important');
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',build);
  else build();
})();
