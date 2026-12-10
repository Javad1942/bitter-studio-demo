'use strict';

// Original spot illustrations drawn in a common 240 × 150 coordinate system.
function drawIllustration(host, kind) {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 450;
  canvas.setAttribute('aria-hidden', 'true');
  host.replaceChildren(canvas);
  const g = canvas.getContext('2d');
  if (!g) return;
  g.scale(3, 3);
  g.strokeStyle = '#211c34';
  g.lineWidth = 2.6;
  g.lineCap = g.lineJoin = 'round';
  const white = '#fffdf7', blue = '#89d8ff', pink = '#ff95c8', green = '#beef8e', yellow = '#ffdb68', violet = '#b8a1ff';
  function shape(color) { g.fillStyle = color; g.fill(); g.stroke(); }
  function rect(x,y,w,h,r,color) { g.beginPath(); g.roundRect(x,y,w,h,r); shape(color); }
  function circle(x,y,r,color) { g.beginPath(); g.arc(x,y,r,0,Math.PI*2); shape(color); }
  function path(points, color) {
    g.beginPath(); g.moveTo(...points[0]);
    for (const point of points.slice(1)) g.lineTo(...point);
    if (color) { g.closePath(); shape(color); } else g.stroke();
  }
  function tilt(x,y,deg,draw) { g.save(); g.translate(x,y); g.rotate(deg*Math.PI/180); draw(); g.restore(); }
  function spark(x,y,r,color) {
    path([[x,y-r],[x+r*.22,y-r*.22],[x+r,y],[x+r*.22,y+r*.22],[x,y+r],[x-r*.22,y+r*.22],[x-r,y],[x-r*.22,y-r*.22]],color);
  }
  function browser() {
    rect(-57,-38,114,76,8,white); path([[-56,-23],[56,-23]]);
    for (let i=0;i<3;i++) circle(-47+i*8,-30,1.3,'#262238');
    rect(-46,-12,35,38,4,blue); rect(-3,-12,46,12,3,pink);
    path([[-2,10],[35,10]]); path([[-2,18],[23,18]]);
  }
  function photo(color) {
    rect(-34,-35,68,70,7,white); rect(-27,-27,54,50,3,color);
    circle(12,-15,5,yellow); path([[-25,16],[-10,-7],[0,6],[9,-2],[25,17]],violet);
  }
  switch(kind) {
    case 'lock':
      tilt(109,71,-4,browser);
      tilt(153,89,6,()=>{
        g.beginPath();g.arc(0,-7,13,Math.PI,2*Math.PI);g.stroke();
        rect(-20,-7,40,33,5,pink);circle(0,6,3,yellow);path([[0,9],[0,14]]);
      });break;
    case 'calendar':
      tilt(112,73,-5,()=>{
        rect(-49,-36,98,73,7,white);rect(-49,-36,98,18,5,pink);
        for(let col=0;col<4;col++)rect(-37+col*20,-5,12,12,3,[blue,violet,yellow,green][col]);
        path([[-37,21],[7,21]]);path([[-29,-44],[-29,-28]]);path([[30,-44],[30,-28]]);
      });
      tilt(165,94,8,()=>{circle(0,0,16,green);path([[-8,1],[-2,7],[9,-6]])});break;
    case 'film':
      tilt(115,70,-5,()=>{
        rect(-54,-35,108,68,7,white);rect(-48,-28,96,47,3,pink);
        path([[-8,-19],[14,-5],[-8,9]],yellow);path([[-41,26],[35,26]]);
        circle(-4,26,4,blue);
      });break;
    case 'window':
      tilt(111,77,-7,browser);
      tilt(155,96,-9,()=>path([[-9,-13],[14,3],[4,6],[9,17],[2,20],[-3,8],[-10,15]],yellow));
      break;
    case 'devices':
      tilt(103,70,4,browser);
      tilt(163,85,-7,()=>{rect(-18,-35,36,70,7,white);rect(-13,-26,26,44,3,green);circle(0,26,2,pink)});
      break;
    case 'swatches':
      [violet,green,white].forEach((c,i)=>tilt(117+i*9,82,14-i*17,()=>{rect(-28,-44,58,87,7,c);rect(-20,-35,42,39,4,[pink,blue,yellow][i]);path([[-14,15],[14,15]]);circle(-12,29,3,white)}));
      break;
    case 'photos':
      tilt(95,79,-12,()=>photo(pink));tilt(141,70,9,()=>photo(blue));break;
    case 'shop':
      tilt(104,75,-7,()=>{rect(-43,-29,88,65,5,white);rect(-32,1,27,32,2,blue);rect(4,-2,29,18,3,pink);
        for(let i=0;i<5;i++){path([[-48+i*19,-37],[-29+i*19,-37],[-23+i*19,-15],[-44+i*19,-15]],i%2?white:violet)}});
      tilt(161,98,9,()=>{rect(-21,-15,42,36,4,yellow);g.beginPath();g.arc(0,-12,9,Math.PI,2*Math.PI);g.stroke()});break;
    case 'server':
      tilt(117,75,-5,()=>{for(let i=0;i<3;i++){rect(-50,-36+27*i,100,21,6,white);circle(-38,-25+27*i,4,[green,pink,blue][i]);path([[-26,-25+i*27],[17,-25+i*27]])}});
      tilt(163,91,8,()=>{path([[0,-19],[18,-12],[16,7],[0,22],[-16,7],[-18,-12]],yellow);path([[-8,0],[-2,6],[9,-6]])});break;
    case 'box':
      tilt(117,87,-4,()=>{rect(-44,-8,88,40,4,blue);path([[-43,-8],[-57,-24],[-12,-26],[0,-8]],green);path([[0,-8],[15,-28],[57,-26],[43,-8]],pink);path([[0,-8],[0,31]])});
      tilt(114,51,-9,()=>{rect(-27,-20,54,38,4,white);rect(-19,-12,21,16,2,violet);path([[8,-5],[18,-5]])});break;
    case 'tag':
      tilt(116,73,-13,()=>{path([[-52,0],[-28,-27],[48,-27],[48,28],[-28,28]],white);circle(-29,0,4,pink);rect(-10,-12,42,8,3,green);path([[-10,9],[22,9]])});
      tilt(159,100,2,()=>{for(let i=0;i<3;i++)rect(-16,-i*5,32,7,4,yellow)});break;
    case 'launch':
      tilt(118,75,24,()=>{path([[-14,16],[-22,32],[-9,28],[0,45],[8,28],[19,32],[13,15]],yellow);path([[-18,-8],[-34,16],[-12,13]],pink);path([[18,-8],[34,16],[12,13]],pink);
        g.beginPath();g.moveTo(0,-49);g.bezierCurveTo(19,-34,24,-7,14,16);g.lineTo(-14,16);g.bezierCurveTo(-24,-7,-19,-34,0,-49);shape(white);circle(0,-16,9,blue)});break;
  }
  g.lineWidth=1.4; spark(45,48,6,violet);spark(188,47,8,yellow);spark(61,112,4,pink);
}
const artObserver = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) continue;
    artObserver.unobserve(target);
    drawIllustration(target, target.dataset.art);
  }
}, {rootMargin:'600px 0px'});

document.querySelectorAll('[data-art]').forEach(host => {
  if (host.matches('.benefit-art, .plan-art')) artObserver.observe(host);
  else drawIllustration(host, host.dataset.art);
});

;
'use strict';

window.BitterSelect = (() => {
  const instances = new WeakMap();
  let current = null;
  let serial = 0;

  function element(tag, name) {
    const node = document.createElement(tag);
    if (name) node.className = 'bitter-pick-' + name;
    return node;
  }

  function searchableText(value) {
    return value.toLocaleLowerCase('fa').replace(/ي|ى/g, 'ی').replace(/ك/g, 'ک')
      .replace(/[\u064B-\u065F\u0670]/g, '').replace(/[\s\u200C\u200D-]+/g, '');
  }

  function enhance(select, {searchable = false, label, placeholder = 'جست‌وجو…'} = {}) {
    if (instances.has(select)) return instances.get(select);
    const id = 'bitter-choice-' + (++serial);
    const caption = label || select.getAttribute('aria-label') || select.name;
    const trigger = element('button', 'trigger');
    const value = element('span');
    const panel = element('div', 'panel');
    const list = element('div', 'list');
    const empty = element('div', 'empty');
    const search = searchable ? element('input') : null;
    let rows = [];
    let active = -1;
    let listeners;
    let frame = 0;
    let aboveAnchor = null;

    trigger.type = 'button';
    trigger.id = id;
    trigger.setAttribute('aria-haspopup', searchable ? 'dialog' : 'listbox');
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', id + (searchable ? '-panel' : '-list'));
    trigger.append(value);
    panel.id = id + '-panel';
    panel.hidden = true;
    panel.dir = 'rtl';
    if (typeof panel.showPopover === 'function') panel.popover = 'manual';
    list.id = id + '-list';
    list.tabIndex = -1;
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', caption);
    if (search) {
      panel.setAttribute('role', 'dialog');
      panel.setAttribute('aria-label', caption);
      const searchWrap = element('div', 'search');
      search.type = 'text';
      search.dir = 'rtl';
      search.autocomplete = 'off';
      search.spellcheck = false;
      search.placeholder = placeholder;
      search.setAttribute('aria-label', placeholder);
      search.setAttribute('role', 'combobox');
      search.setAttribute('aria-autocomplete', 'list');
      search.setAttribute('aria-expanded', 'true');
      search.setAttribute('aria-controls', list.id);
      searchWrap.append(search);
      panel.append(searchWrap);
      search.addEventListener('input', () => draw(true));
    }
    empty.textContent = 'طرحی پیدا نشد. یه اسم یا زمینهٔ دیگه رو امتحان کن.';
    empty.setAttribute('role', 'status');
    panel.append(list, empty);
    const labels = [...select.labels];
    const wrap = select.closest('label');
    select.after(trigger);
    (wrap || trigger).after(panel);
    labels.forEach(node => { node.htmlFor = trigger.id; });
    select.hidden = true;
    select.dataset.bitterSelect = '';

    function refresh() {
      const option = select.selectedOptions[0];
      value.textContent = option?.dataset.title || option?.textContent || caption;
      trigger.disabled = select.disabled;
      trigger.setAttribute('aria-label', caption + '، ' + value.textContent);
      if (!panel.hidden) {
        if (select.disabled) close();
        else draw(false);
      }
    }

    function highlight(index, scroll) {
      rows[active]?.removeAttribute('data-active');
      active = index;
      const row = rows[index];
      for (const focusTarget of [list, search].filter(Boolean)) {
        if (row) focusTarget.setAttribute('aria-activedescendant', row.id);
        else focusTarget.removeAttribute('aria-activedescendant');
      }
      if (!row) return;
      row.dataset.active = '';
      if (scroll) {
        const offset = row.getBoundingClientRect().top - list.getBoundingClientRect().top;
        if (offset < 0) list.scrollTop += offset;
        else if (offset + row.offsetHeight > list.clientHeight) list.scrollTop += offset + row.offsetHeight - list.clientHeight;
      }
    }

    function draw(filtered) {
      const query = searchableText(search?.value || '');
      const items = document.createDocumentFragment();
      for (const option of select.options) {
        const searchParts = [option.text, option.dataset.detail, option.dataset.search, option.value];
        if (option.disabled || (query && (!option.value || !searchableText(searchParts.join(' ')).includes(query)))) continue;
        const row = element('div', 'option');
        row.id = id + '-option-' + option.index;
        row.dataset.index = option.index;
        row.setAttribute('role', 'option');
        row.setAttribute('aria-selected', String(option.selected));
        if (option.dataset.color) {
          const dot = element('span','dot');
          dot.style.backgroundColor = option.dataset.color;
          row.append(dot);
        }
        const text = element('span');
        const name = element('strong');
        name.textContent = option.dataset.title || option.text;
        text.append(name);
        if (option.dataset.detail) {
          const detail = element('small');
          detail.textContent = option.dataset.detail;
          text.append(detail);
        }
        row.append(text);
        items.append(row);
      }
      list.replaceChildren(items);
      rows = [...list.children];
      empty.hidden = !!rows.length;
      const selected = filtered ? -1 : rows.findIndex(row => Number(row.dataset.index) === select.selectedIndex);
      if (aboveAnchor !== null) place(true);
      highlight(rows.length ? Math.max(selected, 0) : -1, true);
    }

    function place(keepSide = false) {
      frame = 0;
      if (panel.hidden) return;
      const rect = trigger.getBoundingClientRect();
      const viewport = window.visualViewport;
      const top = viewport?.offsetTop || 0;
      const left = viewport?.offsetLeft || 0;
      const height = viewport?.height || document.documentElement.clientHeight;
      const width = viewport?.width || document.documentElement.clientWidth;
      const below = top + height - rect.bottom - 16;
      const above = rect.top - top - 16;
      if (!rect.width || !rect.height || rect.bottom <= top || rect.top >= top + height) { close(false); return; }
      const desired = Math.min(356, panel.scrollHeight + list.scrollHeight - list.clientHeight + 2);
      const flip = keepSide && aboveAnchor !== null ? aboveAnchor : below < desired && above > below;
      aboveAnchor = flip;
      const available = Math.max(64, flip ? above : below);
      const panelWidth = Math.min(Math.max(rect.width, searchable ? 280 : 235), width - 16);
      panel.style.width = panelWidth + 'px';
      panel.style.maxHeight = Math.min(356, available) + 'px';
      panel.style.left = Math.max(left + 8, Math.min(rect.right - panelWidth, left + width - panelWidth - 8)) + 'px';
      const y = flip ? rect.top - panel.offsetHeight - 6 : rect.bottom + 6;
      panel.style.top = Math.max(top + 6, Math.min(y, top + height - panel.offsetHeight - 6)) + 'px';
      panel.style.setProperty('--origin', flip ? 'bottom' : 'top');
      panel.style.setProperty('--enter', flip ? '3px' : '-3px');
    }

    function queuePlace(event) {
      if (panel.contains(event.target instanceof Node ? event.target : null)) return;
      if (!frame) frame = requestAnimationFrame(() => place());
    }

    function close(focus = false) {
      if (panel.hidden) return;
      listeners.abort();
      cancelAnimationFrame(frame);
      frame = 0;
      if (panel.popover) panel.hidePopover();
      panel.hidden = true;
      aboveAnchor = null;
      trigger.setAttribute('aria-expanded', 'false');
      current = null;
      if (focus) trigger.focus({preventScroll:true});
    }

    function open() {
      if (trigger.matches(':disabled') || !panel.hidden) return;
      current?.close();
      current = api;
      listeners = new AbortController();
      const options = {signal:listeners.signal};
      const capture = {...options, capture:true};
      if (search) search.value = '';
      panel.hidden = false;
      if (panel.popover) panel.showPopover();
      trigger.setAttribute('aria-expanded','true');
      draw(false);
      place();
      if (panel.hidden) return;
      highlight(active,true);
      // On touch, the list opens first. Tapping the search box then opens the keyboard.
      const focusTarget = search && !matchMedia('(hover: none) and (pointer: coarse)').matches ? search : list;
      focusTarget.focus({preventScroll:true});
      document.addEventListener('pointerdown', event => {
        if (!panel.contains(event.target) && !trigger.contains(event.target)) close();
      },capture);
      document.addEventListener('focusin', event => {
        if (!panel.contains(event.target) && !trigger.contains(event.target)) close();
      },capture);
      select.closest('dialog')?.addEventListener('close', () => close(),options);
      window.addEventListener('scroll',queuePlace,capture);
      window.addEventListener('resize',queuePlace,options);
      window.visualViewport?.addEventListener('resize',queuePlace,options);
      window.visualViewport?.addEventListener('scroll',queuePlace,options);
    }

    function choose(row) {
      if (!row) return;
      const index = Number(row.dataset.index);
      const changed = select.selectedIndex !== index;
      select.selectedIndex = index;
      close(true);
      refresh();
      if (changed) {
        select.dispatchEvent(new Event('input',{bubbles:true}));
        select.dispatchEvent(new Event('change',{bubbles:true}));
      }
    }

    trigger.addEventListener('click', () => panel.hidden ? open() : close(true));
    trigger.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        open();
      }
    });
    panel.addEventListener('keydown', event => {
      if (event.isComposing) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close(true);
      } else if (event.key === 'Enter' || (event.key === ' ' && event.target !== search)) {
        event.preventDefault();
        choose(rows[active]);
      } else if (event.key === 'Tab') {
        // Let the browser continue from the trigger in the form's natural tab order.
        close(true);
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const move = event.key === 'ArrowDown' ? 1 : -1;
        highlight(rows.length ? Math.max(0,Math.min(rows.length-1,active+move)) : -1,true);
      } else if (event.target !== search && ['Home','End'].includes(event.key)) {
        event.preventDefault();
        highlight(event.key === 'Home' ? 0 : rows.length-1,true);
      }
    });
    list.addEventListener('pointermove', event => {
      const row = event.target.closest('[role=option]');
      if (event.pointerType === 'mouse' && row) highlight(rows.indexOf(row),false);
    });
    list.addEventListener('click', event => choose(event.target.closest('[role=option]')));
    select.addEventListener('change', refresh);
    select.form?.addEventListener('reset', () => queueMicrotask(refresh));
    const api = {refresh, close, trigger};
    instances.set(select, api);
    refresh();
    return api;
  }

  return {enhance};
})();

;
'use strict';

const extraDesigns = [
  {name:'مدار',slug:'madar',style:'orbit',mood:'جسور',field:'فناوری',bg:'#19182e',ink:'#e1d5ff',dot:'#834af5',title:'مدارِ کار<br>در دست تو.',action:'دیدن محصول',sub:'محصول　 امکانات',desc:'داشبوردی برای تیم‌های محصول. مدارهای رنگی جریان تیم را نشان می‌دهند و اطلاعات کاربردی به شکل بلوک‌های کوچک گروه‌بندی شده‌اند.'},
  {name:'رد',slug:'rad',style:'track',mood:'تازه',field:'ورزش',bg:'#acf298',ink:'#113d2c',dot:'#1cac85',title:'با هم<br>می‌دویم.',action:'برنامهٔ دویدن',sub:'باشگاه　 تمرین',desc:'برای باشگاه دویدن شهری. مسیرهای منحنی زمین دو و تایپوگرافی فشرده، جلسه‌های تمرین و ثبت‌نام را در اولویت می‌گذارند.'},
  {name:'سطر',slug:'satr',style:'folio',mood:'ظریف',field:'انتشارات',bg:'#ece9dc',ink:'#30332e',dot:'#bc9761',title:'از سطری<br>به سطر دیگر.',action:'فهرست کتاب‌ها',sub:'تازه‌ها　 نویسندگان',desc:'ویترینی تحریریه‌ای برای نشر مستقل. جلدهای فارسی روی محور مورب چیده شده‌اند تا تازه‌های نشر و دسته‌بندی کتاب‌ها سریع پیدا شوند.'},
  {name:'کادر',slug:'kadr',style:'frame',mood:'آرام',field:'عکاسی',bg:'#262925',ink:'#fbf6e8',dot:'#669cf2',img:3,title:'نورِ<br>ماندگار.',action:'نمایش مجموعه',sub:'مجموعه‌ها　 عکاس',desc:'برای عکاس معماری. یک نگاتیو افقی از حیاط ایرانی، مرز میان تصویر، فضای خالی و حروف را مشخص می‌کند.'},
  {name:'چین',slug:'chin',style:'weave',mood:'گرم',field:'نساجی',bg:'#f4bb8b',ink:'#641f2d',dot:'#e47745',title:'رنگ در<br>تار و پود.',action:'دیدن بافته‌ها',sub:'پارچه‌ها　 کارگاه',desc:'برای کارگاه پارچه‌بافی. نقش‌های شطرنجی خرد و درشت با رنگ طبیعی نخ‌ها، مجموعهٔ بافته‌ها را از هم جدا می‌کنند.'},
  {name:'طوق',slug:'togh',style:'loop',mood:'ظریف',field:'زیورآلات',bg:'#e3dfee',ink:'#312538',dot:'#ad9163',title:'یک حلقه،<br>هزار روایت.',action:'کشف قطعات',sub:'مجموعه　 مواد',desc:'ویترینی خلوت برای طراح زیورآلات. دو حلقهٔ پرداخت‌شده زیر نور استودیویی، نقره و آبکاری طلایی مجموعه را کنار هم نشان می‌دهند.'},
  {name:'چفت',slug:'cheft',style:'join',mood:'جسور',field:'طراحی محصول',bg:'#e3422e',ink:'#fff2de',dot:'#834af5',title:'بردار.<br>کنار هم بچین.',action:'کشف قطعات',sub:'سیستم　 سفارش',desc:'برای سیستم قفسه‌های مدولار. شبکه‌ای از اتصالات چوبی با کنتراست تند، نحوهٔ کنار هم قرار گرفتن قطعه‌ها را نمایش می‌دهد.'},
  {name:'تال',slug:'tal',style:'tilework',mood:'بازیگوش',field:'کودک',bg:'#fff0c8',ink:'#29395a',dot:'#ec66aa',title:'بازی را<br>تو بساز.',action:'دیدن جعبه‌ها',sub:'جعبه‌ها　 روش بازی',desc:'برای جعبه‌های بازی فکری. چهار شکل هندسی رنگی، ریتم یک بازی چیدنی را از صفحهٔ اول به انتخاب جعبه منتقل می‌کنند.'},
  {name:'بخار',slug:'bokhar',style:'mist',mood:'گرم',field:'کافه',bg:'#623524',ink:'#fff3cd',dot:'#e47745',img:2,title:'صبح،<br>یک فنجان.',action:'منوی امروز',sub:'منو　 کافه',desc:'برای کافهٔ صبحانه. عکسی با قاب قوسی کنار فهرست کوتاه منو، مراجعهٔ حضوری و سفارش را به هم وصل می‌کند.'}
];

const designDetails = [
  ['پوستری','تازه‌های نشر','تک‌آهنگ‌ها','اجرای زنده','آرشیو ضرب'],
  ['مینیمال','روتین روزانه','پاک‌کننده','سرم گیاهی','کرم سبک'],
  ['تصویری','کارگاه این هفته','بازی گروهی','نقاشی','بازی با فرم'],
  ['عکاسانه','روی میز امروز','اسپرسو','قهوهٔ دمی','کیک روز'],
  ['مینیمال','مجموعهٔ خانه','کاسه‌ها','فنجان‌ها','گلدان‌ها'],
  ['عکاسانه','پروژه‌های منتخب','خانهٔ حیاط‌دار','خانهٔ باغ','بازسازی'],
  ['دیجیتال','فضای تیم','داشبورد','کارها','گزارش‌ها'],
  ['هندسی','قرار بعدی باشگاه','دویدن شهری','تمرین سرعت','مسیر پارک'],
  ['تحریریه‌ای','پیشخوان سطر','شعر امروز','جستارها','داستان'],
  ['عکاسانه','مجموعه‌های اخیر','انعکاس','حیاط‌ها','سایه‌روشن'],
  ['هندسی','بافته‌های کارگاه','چهارخانه','راه‌راه','کتیبه'],
  ['مینیمال','قطعه‌های منتخب','حلقه','گوشواره','گردنبند'],
  ['هندسی','سیستم چفت','قطعهٔ پایه','اتصال','قفسه'],
  ['تصویری','جعبه‌های بازی','رنگ و ریتم','چیدن','روایت'],
  ['عکاسانه','صبحانهٔ بخار','تخم مرغ','قهوهٔ روز','نان تازه']
];

const featuredDeck = [
  { name:'ضرب', mood:'جسور', field:'موسیقی', style:'poster', ink:'#1c1920', bg:'#cefa43', dot:'#813df4', wash:'#e6def8', title:'صدای تازه،<br>ضرب تازه.', action:'شنیدن مجموعه', sub:'آثار　 هنرمندان', desc:'برای یک نشر موسیقی مستقل. جلدهای هندسی و کنتراست زیاد، تازه‌ترین انتشار را در مرکز صفحه قرار می‌دهند.' },
  { name:'فلورا', mood:'تازه', field:'زیبایی', style:'flora', ink:'#243c2b', bg:'#edf3e2', dot:'#16b89b', wash:'#daefea', img:1, title:'از دل<br>طبیعت.', action:'کشف مجموعه', sub:'محصولات　 داستان ما', desc:'برای مراقبت گیاهی پوست. برگ و شیشهٔ مات کنار فضای سفید قرار گرفته‌اند تا جنس محصول دیده شود.' },
  { name:'هلو', mood:'بازیگوش', field:'کودک', style:'playful', ink:'#26492e', bg:'#a8d4a0', dot:'#eb62a7', wash:'#f2e0f1', title:'یه دنیا<br>بازی کن!', action:'دیدن بازی‌ها', sub:'بازی‌ها　 کارگاه', desc:'برای یک کارگاه خلاقیت کودک. تصویرسازی رنگی و شکل‌های گرد، انتخاب بازی و کارگاه را برای خانواده‌ها ساده می‌کند.' },
  { name:'سور', mood:'گرم', field:'کافه', style:'soor', ink:'#fff1dc', bg:'#722331', dot:'#f4824f', wash:'#f4e5da', img:2, title:'قهوه و<br>قرار عصر.', action:'دیدن منو', sub:'منو　 نشانی', desc:'برای کافه‌ای محلی. عکس نزدیک میز عصرانه به منو و اطلاعات بازدید می‌رسد.' },
  { name:'روز', mood:'ظریف', field:'طراحی محصول', style:'roz', ink:'#4c4033', bg:'#f7f2e8', dot:'#ad9262', wash:'#eee9da', img:4, title:'اشیای<br>روزمره.', action:'دیدن اشیا', sub:'مجموعه‌ها　 درباره', desc:'برای اشیای دست‌ساز خانه. قاب‌های خلوت و نور طبیعی اجازه می‌دهند بافت سفال دیده شود.' },
  { name:'آوند', mood:'آرام', field:'معماری', style:'avand', ink:'#fcf9ee', bg:'#666752', dot:'#5a99ee', wash:'#e1ebf7', img:3, title:'فضایی<br>برای زیستن.', action:'دیدن پروژه', sub:'پروژه‌ها　 دفتر', desc:'برای یک دفتر معماری. عکس سرتاسری حیاط و نوشته‌های کوتاه، بازدیدکننده را مستقیم به پروژه می‌رسانند.' }
];
const featuredSlugs = ['zarb','flora','holu','soor','rooz','avand'];
const catalogDesigns = [...featuredDeck, ...extraDesigns].map((project, index) => ({
  ...project,
  slug: featuredSlugs[index] || project.slug,
  layout: designDetails[index][0],
  section: designDetails[index][1],
  entries: designDetails[index].slice(2)
}));

// Source-order is retained for briefs saved in older browsers; display order is independent.
const studioTemplates = [
  ['raster','راستر','عکاسی','جسور','شبکهٔ بنتو','#dfd7ff','#19182b','#763ff5','پرتره، به سبک خودت','نمونه‌عکس‌ها','تعرفهٔ عکاسی','روند عکاسی','دربارهٔ عکاس'],
  ['vitalnetz','ویتال‌نتس','سلامت','تازه','مدرن','#66adf1','#112e63','#bce92a','برنامه‌ای هم‌مسیر با تو','برنامه‌ها','خدمات','همراهان','پرسش‌ها'],
  ['neutral','نوترال','طراحی و مشاوره','ظریف','مینیمال','#3d3e3d','#ffffff','#90918f','کار ما شفافیت است','خدمات استودیو','هویت بصری','طراحی دیجیتال','دربارهٔ استودیو'],
  ['gefuege','گفوگه','معماری','تازه','مدرن','#efeade','#303c30','#93a67a','هر جزء، در جای خودش','ساخت با چوب','پروژه‌ها','روند ساخت','همکاران'],
  ['wiese','ویزه','معماری منظر','تازه','مدرن','#eff3dd','#293c2b','#81ac67','فضای سبز برای فردا','پروژه‌های منظر','خدمات','پروژه‌ها','دربارهٔ دفتر'],
  ['zugabe','تسوگابه','هنر و اجرا','جسور','مدرن','#f8f5f7','#17141c','#8b29cf','از صحنه به دست تو','پیام‌های هنرمندان','مناسبت‌ها','گروه‌ها','درخواست پیام'],
  ['korb','کورب','ورزش','جسور','مدرن','#663cf1','#ffffff','#ff8d36','بازی از اینجا شروع می‌شود','بسکتبال خیابانی','مسابقات','ثبت‌نام','پرسش‌ها'],
  ['versal','ورزال','طراحی گرافیک','جسور','تایپوگرافیک','#f6f5f0','#191919','#a699ec','نظم، حروف و فضای سفید','پروژه‌های گرافیک','فهرست پروژه‌ها','دربارهٔ دفتر','روند کار'],
  ['hocker','هوکر','طراحی مبلمان','ظریف','مدرن','#f1eadf','#342d27','#b49576','نشستن، از نگاهی تازه','مجموعهٔ مبلمان','کالکشن','متریال','کارگاه'],
  ['prisma','پریزما','نرم‌افزار','ظریف','شیشه‌ای','#101020','#f5f5fb','#8496ff','داده‌ها در یک نگاه','فضای کاری ابری','داشبورد','امکانات','آغاز همکاری']
].map(([slug,name,field,mood,layout,bg,ink,dot,title,section,...entries])=>({
  slug,name,field,mood,layout,bg,ink,dot,title,section,entries,template:true,
  wash:'color-mix(in srgb,'+dot+' 14%,#f1f2f6)', desc:({
    raster:'چیدمان موزاییکی یک استودیو عکاسی؛ پرتره‌ها، ابزار کار و نمونه‌عکس‌ها در قاب‌هایی با اندازه‌های متفاوت کنار هم می‌نشینند.',
    vitalnetz:'یک سایت تندرستی با آسمان آبی و تصویرسازی چهره. برنامه‌ها و خدمات از صفحهٔ اصلی در دسترس‌اند.',
    neutral:'استودیوی طراحی در طیف خاکستری؛ عنوان درشت و ترکیب‌های معماری مسیر را به خدمات و معرفی دفتر می‌رسانند.',
    gefuege:'دفتر طراحی ساختمان چوبی. تصویر تفکیک‌شدهٔ خانه، رابطهٔ طبقه‌ها و اجزای سازه را همان ابتدا نشان می‌دهد.',
    wiese:'دفتر معماری منظر با تپه‌های سبز و قاب‌های عریض؛ از منظرهٔ نخست به خدمات و پروژه‌های فضای باز برسید.',
    zugabe:'یک سایت اجرای هنری با تصویر صحنه روی گوشی‌ها؛ از انتخاب مناسبت تا نوشتن درخواست پیام.',
    korb:'بسکتبال خیابانی با حروف بزرگ، زمین بنفش و توپ نارنجی؛ تقویم مسابقات و فرم شرکت در بازی در یک صفحه.',
    versal:'پورتفولیوی تایپوگرافی با فضای سفید و نام استودیو در مقیاس بزرگ؛ پروژه‌ها را به شکل تصویر یا فهرست ببینید.',
    hocker:'کاتالوگ مبلمان چوبی با تمرکز روی فرم و جنس محصول؛ متریال را انتخاب کنید و مجموعه را ببینید.',
    prisma:'معرفی یک نرم‌افزار ابری با زمینهٔ تیره، کارت‌های شیشه‌ای و پیش‌نمایش داده‌ها در همان نمای نخست.'
  })[slug]
}));
studioTemplates.push(...[
  ["elan","اِلان","ورزش و تناسب‌اندام","جسور","مدرن","#bfc1ca","#21222a","#bad342","تمرین با یک هدف روشن","برنامه‌های تمرینی","دوره‌ها","تیم مربیان","برنامهٔ کلاس‌ها","صفحهٔ باشگاه با تایپ درشت و نمای پیشرفت تمرین. از معرفی برنامه‌ها به دوره و مربی برسید."],
  ["samt","سامت","دندان‌پزشکی","آرام","نرم","#eaf4f6","#16383c","#2597a6","یک لبخند آسوده","مراقبت دندان","خدمات","مطب","درخواست نوبت","طراحی آرام یک مطب با زمینهٔ نعنایی، گوشه‌های گرد و اولویت دادن به مسیر پیدا کردن خدمات و نوبت."],
  ["matz","ماتس","نوشیدنی","بازیگوش","مدرن","#b2c797","#193d2c","#638447","ماچا با حال‌وهوای تازه","نوشیدنی‌ها","طعم‌ها","ترکیبات","داستان برند","معرفی نوشیدنی ماچا با تصویر بسته‌بندی و ترکیب رنگ سبز؛ برای برندی که خود محصول باید مرکز صفحه باشد."],
  ["norm","نورم","طراحی صنعتی","ظریف","مدرن","#e2e3df","#202a2b","#44ac9e","فرم از عملکرد آغاز می‌شود","طراحی محصول","محصولات","فرایند طراحی","جزئیات فنی","پورتفولیوی صنعتی با خطوط شبکه، ترسیم چراغ و حاشیه‌نویسی‌هایی شبیه نقشهٔ فنی محصول."],
  ["grotesk","گروتسک","هویت بصری و حروف","جسور","تایپوگرافیک","#f3f0e9","#141413","#cc2979","حروفی که هویت می‌سازند","آزمایشگاه حروف","حروف‌نگاری","پروژه‌ها","تماس با استودیو","یک استودیوی حروف با نمونهٔ تایپ قابل‌تغییر؛ بازدیدکننده فرم حروف را در خود صفحه امتحان می‌کند."],
  ["klarblick","کلاربلیک","مشاوره","آرام","کلاسیک","#f0f1fc","#122345","#3d5cf4","فضایی برای روشن‌تر دیدن","جلسه‌های مشاوره","رویکرد","معرفی مشاور","شروع گفت‌وگو","قاب پرتره و حلقه‌های آبی مسیر معرفی مشاور، روش کار و درخواست جلسه را به هم وصل می‌کنند."],
  ["polster","پولستر","آموزش مالی","جسور","مدرن","#f7f5ee","#1e2025","#ec7856","نگاه تازه به پول","مسیر یادگیری","جلسات","داستان‌ها","درخواست مشاوره","چیدمان زندهٔ کارت‌های تصویری برای یک مربی مالی، با خواندن مسیر هر جلسه از همان صفحهٔ اصلی."],
  ["klangwelle","کلانگ‌وله","موسیقی و جشنواره","جسور","مدرن","#261b40","#fff5f3","#ef4b8f","نبض جشنواره","روی صحنه","هنرمندان","زمان اجرا","برنامهٔ جشنواره","سایت یک رویداد موسیقی با نور صحنه، کنتراست زیاد و دسترسی مستقیم به اجراها."],
  ["atem","آتِم","یوگا","آرام","مدرن","#dfdcd6","#30302d","#aca69a","نفس بکش و حرکت کن","تمرین یوگا","کلاس‌ها","مربیان","برنامهٔ استودیو","فضای خلوت یک استودیوی یوگا با ترکیب‌بندی مجله‌ای و امکان مرور کلاس‌ها و زمان تمرین."],
  ["kapitel","کاپیتل","مشاورهٔ سازمانی","جسور","مدرن","#16141b","#f9f7ff","#9168fb","فصل بعدی سازمان شما","کارگاه راهبردی","خدمات","کارگاه‌ها","تماس","رنگ بنفش و تصویر یک کارگاه، معرفی فرایند تصمیم‌گیری و همکاری را برای یک دفتر مشاوره شکل می‌دهند."],
  ["mosaik","موزاییک","استودیو و فریلنسر","تازه","شبکهٔ بنتو","#e0f3e8","#162922","#3ab982","استودیو در چند قاب","پروژه‌های منتخب","نمونه‌کار","خدمات","دربارهٔ استودیو","قاب‌های موزاییکی برای معرفی استودیو، خدمات و کارهای گرافیکی، با اولویت دادن به تصویر پروژه‌ها."],
  ["sonnseite","زون‌زایته","انرژی خورشیدی","تازه","مدرن","#eef6e7","#21381d","#67b744","انرژی از آفتاب","شبکهٔ خورشیدی","انرژی محلی","مشارکت","تماس","یک شبکهٔ انرژی خورشیدی با توضیح تصویری تولید برق و مسیر پیوستن به طرح محلی."],
  ["bleibe","بلایبه","اقامتگاه","تازه","مدرن","#d0d9ce","#29322c","#b26b36","جایی برای ماندن","اقامتگاه‌ها","فضاها","امکانات","درخواست اقامت","معرفی اقامتگاه برای مسافری که می‌خواهد پیش از انتخاب، فضاها و امکانات را ببیند."],
  ["radlwerk","رادل‌وِرک","دوچرخه","جسور","مدرن","#f0efea","#241c18","#f34b16","حرکت برقی","دوچرخه‌های برقی","مدل‌ها","رنگ‌ها","مشخصات","ویترین دوچرخهٔ برقی با امکان مرور مدل و رنگ و بررسی جزئیات محصول."],
  ["doppel","دوپل","پدل","جسور","مدرن","#274f9f","#ffffff","#ff893a","وقت رفتن به زمین است","برنامهٔ باشگاه","زمین‌ها","جلسات","درخواست بازی","زمین پدل و برنامهٔ باشگاه در یک صفحه؛ از پیدا کردن جلسه تا انتخاب بازی."],
  ["bogen","بوگن","نمایشگاه خودرو","ظریف","گرد","#e7e7ed","#292a35","#e8553b","خودرو در نمای نزدیک","نمایشگاه خودرو","مدل‌ها","جزئیات","بازدید","نمایشگاه خودرو با کارت‌های گرد و فضای کافی برای دیدن شمایل خودرو و مقایسهٔ مدل‌ها."],
  ["groschen","گروشن","نرم‌افزار مالی","تازه","مدرن","#e7f3ec","#143228","#19a468","پس‌انداز در یک نگاه","نمای برنامه","هدف‌ها","امکانات","شروع","معرفی یک برنامهٔ پس‌انداز با زبان تصویری ساده برای نمایش هدف‌ها و پیشرفت."],
  ["zack","زاک","خدمات تأسیسات","جسور","مدرن","#f2f3ef","#12251d","#148d5a","کمک فنی برای خانه","خدمات فنی","تعمیرات","روند کار","درخواست سرویس","صفحهٔ خدمات تأسیساتی که پیدا کردن نوع تعمیر و نوشتن درخواست سرویس را کوتاه می‌کند."],
  ["lot","لوت","معماری","ظریف","مدرن","#dedbd1","#26251e","#afa077","خط، فضا، معماری","پروژه‌های دفتر","ساختمان‌ها","رویکرد","دفتر","پورتفولیوی معماری با قاب‌های باز و نظم هندسی برای مرور طرح‌ها و آشنایی با دفتر."],
  ["blende","بلِنده","عکاسی و فیلم","جسور","مجله‌ای","#15120f","#fbf6f3","#c88850","قاب ثابت، تصویر متحرک","عکس و فیلم","گالری عکس","فیلم‌ها","تماس","گالری مجله‌ای یک استودیوی عکاسی و فیلم با مسیر جداگانه برای دیدن قاب ثابت و آثار متحرک."],
  ["malve","مالوه","فروشگاه آرایشی گیاهی","آرام","مدرن","#e8e1f2","#271b33","#3d7bf2","مراقبت از پوست با نیروی گیاهان","محصولات گیاهی","فروشگاه","راهنمای مراقبت","مشاوره","فروشگاه مراقبت از پوست با ویترین محصولات، تصویرسازی گیاهی و راهنمای انتخاب."],
  ["neugier","نوی‌گیر","هوش مصنوعی","جسور","مدرن","#10110b","#edfa62","#7a2bff","محصولات دیجیتال با ذهنی مستقل","محصولات و ابزارها","ابزارهای هوش مصنوعی","پروژه‌ها","معرفی تیم","معرفی یک استودیوی محصول دیجیتال با زمینهٔ تیره، تایپ نئونی و ویترین ابزارهای هوش مصنوعی."],
  ["lehm","لِهم","معماری پایدار","آرام","مدرن","#e7e8db","#1e241b","#3d7bf2","زندگی پایدار، ساختن طبیعی","معماری و مصالح","خدمات معماری","پروژه‌ها","پرسش‌ها","دفتر معماری پایدار با تصویر خانه‌ای میان کوه و علفزار، نمونه‌پروژه‌ها و معرفی مصالح."],
  ["funke","فونکه","استودیوی خلاق","تازه","مجله‌ای","#5142ec","#f0ffc0","#19c48e","ایده‌هایی که جرقه می‌زنند","آثار استودیو","هویت بصری","طراحی وب","کمپین‌ها","استودیوی خلاق با حروف درشت، ترکیب آبی و لیمویی و مجموعه‌ای از پروژه‌های هویت و وب."],
  ["phase","فاز","برق ساختمان","آرام","مدرن","#f3f0ea","#191919","#3d7bf2","برق‌کشی دقیق، از طرح تا اجرا","خدمات برق","خدمات و بازرسی","مراحل اجرا","ساعت کار","معرفی خدمات برق ساختمان با تصویر تعاملی روشنایی، روند اجرا و اطلاعات تماس."],
  ["papierarchiv","پاپیرآرشیو","کاغذ و اشیای قدیمی","بازیگوش","مدرن","#161512","#fff4dc","#ff4fc1","آرشیو کاغذ و یادگاری","یافته‌های آرشیو","یافته‌ها","داستان اشیا","تماس","آرشیو کاغذ و اشیای قدیمی با کلاژی از پاکت، بلیت، گل و یادگاری‌های چاپی."],
  ["mohn","مون","تنفس و ذهن‌آگاهی","آرام","مدرن","#21382d","#ffe4cc","#3d7bf2","آرامش از یک نفس شروع می‌شود","جلسات ذهن‌آگاهی","تمرین تنفس","برنامهٔ هفتگی","شیوهٔ همراهی","تمرین تنفس و انتخاب جلسهٔ ذهن‌آگاهی در فضایی با تصویر گل‌های شقایق."],
  ["pulver","پولور","باشگاه اسکی","تازه","مدرن","#dfe8f4","#1a2a3c","#19c48e","کوه تو، رد تو","دوره‌های باشگاه","دوره‌های اسکی","باشگاه","شرکت در دوره","معرفی یک باشگاه اسکی با منظرهٔ کوهستان، بررسی دوره‌ها و انتخاب سطح تمرین."],
  ["kachel","کاخِل","کافه و برشته‌کاری","گرم","شبکهٔ بنتو","#fff4e7","#2b1b13","#ff6a3d","قهوهٔ خوب عجله ندارد","قهوه‌های کافه","منو","رُست‌های قهوه","کافه","کافه و برشته‌کاری با ویترینی از کارت‌های آجری، منوی نوشیدنی و معرفی رُست‌های قهوه."],
  ["klotz","کلوتس","استودیوی تاتو","جسور","نئوبروتالیسم","#ffdf39","#131110","#7a2bff","جوهر با شخصیت","آثار استودیو","سبک‌های تاتو","هنرمندان","درخواست مشاوره","استودیوی تاتو با رنگ‌های تخت، قاب‌های ضخیم و گالری سبک‌ها و هنرمندان."],
  ["nordlicht","نوردلیشت","نرم‌افزار حسابداری","ظریف","مدرن","#f1f1e9","#1c2530","#b8914a","حسابداری با دید روشن","محصولات و پلن‌ها","پردازش رسید","امکانات نرم‌افزار","انتخاب پلن","معرفی یک نرم‌افزار حسابداری با ابزارهای هوشمند، دموی رسید و مقایسهٔ پلن‌ها."],
  ["abschlag","آبشلاگ","باشگاه گلف","تازه","مدرن","#e1edd2","#243425","#19c48e","از اولین ضربه تا آخرین حفره","باشگاه و زمین","معرفی زمین","دوره‌های آموزش","عضویت","باشگاه گلف با نمای زمین، دوره‌های تمرین و مسیر درخواست عضویت."],
  ["weitsicht","وایت‌زیخت","عینک‌سازی و سنجش بینایی","آرام","مدرن","#e6ebe6","#262726","#3d7bf2","دیدی تازه برای هر روز","عینک و بینایی","فریم‌ها","خدمات بینایی","درخواست نوبت","فروشگاه عینک با معرفی فریم‌ها، خدمات بینایی‌سنجی و امکان انتخاب خدمت."],
  ["klecks","کلِکس","بستنی‌فروشی","بازیگوش","ارگانیک","#fce4dc","#322332","#ff4fc1","بستنی به طعم امروز","طعم‌ها و سفارش","منوی بستنی","کیک و دسر","سفارش مهمانی","بستنی‌فروشی با رنگ‌های شاد و فرم‌های نرم، منوی طعم‌ها و سفارش مهمانی."],
  ["vorlauf","فورلاوف","تأسیسات و گرمایش","گرم","مدرن","#e8e2d6","#1d2925","#ff6a3d","گرمای خانه از اینجا شروع می‌شود","گرمایش ساختمان","پمپ حرارتی","خدمات نصب","مقایسهٔ اجرا","معرفی پمپ‌های حرارتی، گرمایش و تأسیسات با مقایسهٔ تصویری پیش و پس از اجرا."],
  ["glanz","گلانْتس","استودیوی طراحی با هوش مصنوعی","ظریف","مدرن","#f5f0e8","#181817","#b8914a","طراحی دیجیتال با نگاهی تازه","پروژه‌های استودیو","هویت بصری","تصویرسازی دیجیتال","پروژه‌ها","استودیوی طراحی با هوش مصنوعی و گالری پروژه‌های هویت بصری و تصویرسازی."],
  ["stapel","اشتَپل","موشن‌دیزاین و تصویرسازی","بازیگوش","مدرن","#f2e9d3","#212020","#ff4fc1","تصویرهایی در حرکت","آثار موشن و تصویرسازی","پوسترها","موشن‌دیزاین","آثار منتخب","استودیوی موشن و تصویرسازی با پوسترهای رنگارنگ و آثار قابل مرور."],
  ["kern","کِرن","استودیوی پیلاتس","تازه","شبکهٔ بنتو","#eeeade","#1c271b","#19c48e","از مرکز بدن حرکت کن","کلاس‌های پیلاتس","دوره‌ها","جلسات","استودیو","معرفی استودیوی پیلاتس با شبکه‌ای از کارت‌های تصویری، کلاس‌ها و برنامهٔ جلسات."],
  ["kehre","کِره","نمایشگاه خودرو و تعمیرگاه","ظریف","مدرن","#e4e6e6","#182124","#b8914a","همراه هر پیچ جاده","خودرو و خدمات","نمایشگاه","تعمیرگاه","درخواست بازدید","معرفی نمایشگاه خودرو و تعمیرگاه با نمایش خودروها، خدمات و امکان ثبت درخواست."],
  ["stempel","اشتِمپل","فروشگاه پوشاک خیابانی","جسور","نئوبروتالیسم","#ff654d","#181712","#7a2bff","خیابان به سبک خودت","مجموعهٔ پوشاک","لباس‌ها","کالکشن‌ها","سفارش","فروشگاه پوشاک خیابانی با قاب‌های ضخیم و پوسترهای گرافیکی و امکان انتخاب محصول."],
  ["wirbel","ویربل","استودیوی خلاق","بازیگوش","مدرن","#f1edff","#1b1340","#ff4fc1","ما برندهایی می‌سازیم که از یاد نمی‌روند","کارهای منتخب","هویت بصری","طراحی وب","موشن","استودیوی طراحی با تایپ درشت و رنگ‌های شاد که از پروژه‌های منتخب به خدمات و درخواست همکاری می‌رسد.","51-60"],
  ["fink","فینک","کافه و قهوه‌خانه","بازیگوش","مدرن","#e0643b","#4a2a1a","#ff4fc1","خوشمزه‌ترین طعم در دل محله","منوی کافه","صبحانه","شیرینی","رزرو میز","کافه‌ای با رنگ سفالی و منوی مصور برای انتخاب صبحانه، دیدن فضای کافه و رزرو میز.","51-60"],
  ["schnitt","اشنیت","معماری و مهندسی ساختمان","آرام","مدرن","#0f2238","#eaf1f8","#3d7bf2","از درون به بیرون طراحی می‌کنیم","مراحل طراحی","برداشت بنا","طراحی نقشه","نظارت بر اجرا","دفتر معماری با مقطع فنی ساختمان، پنج مرحلهٔ طراحی و پرسش‌های کارفرما.","51-60"],
  ["flussbett","فلوس‌بِت","گلخانه و طراحی باغ","تازه","ارگانیک","#f4f1e6","#233021","#19c48e","گیاهانی که در خانه‌ات ریشه می‌دوانند","خدمات گلخانه","گیاهان چندساله","درختان میوه","طراحی باغ","گلخانه‌ای با قاب‌های سبز و ارگانیک برای مرور گیاهان، خدمات باغ و بازدید از گلخانه.","51-60"],
  ["trubel","تروبِل","جشنوارهٔ موسیقی و رویداد","بازیگوش","مجله‌ای","#fff4e0","#1c1633","#ff4fc1","سه روز موسیقی کنار دریاچه","برنامهٔ جشنواره","اجراها","کمپ","برنامهٔ خانواده","جشنواره‌ای با پوسترهای رنگی، معرفی اجراها و راهنمای اقامت کنار دریاچه.","51-60"],
  ["kalma","کالما","نوشیدنی گیاهی و مکمل غذایی","آرام","مدرن","#f6f7f4","#1d221f","#3d7bf2","آرامشی که می‌شود نوشید","ترکیب‌های گیاهی","محصولات","مواد اولیه","پرسش‌ها","ویترین ترکیب‌های گیاهی با معرفی محصول، منشأ مواد و راهنمای انتخاب نوشیدنی.","51-60"],
  ["stimmen","اشتیمِن","پادکست و روایت صوتی","گرم","مدرن","#1e1a44","#ffffff","#ff6a3d","نزدیکی","فصل‌های روایت","نزدیکی","خداحافظی","شروع دوباره","پروژهٔ روایت صوتی با چهره‌های رنگی و فصل‌هایی دربارهٔ نزدیکی، جدایی و شروع دوباره.","51-60"],
  ["quelle","کوئله","آب معدنی و نوشیدنی","تازه","سیال","#f0fbf6","#0d2a20","#19c48e","زلال، مثل کوهستان","آب‌های چشمه","بدون گاز","کم‌گاز","نوشیدنی میوه‌ای","برند آب معدنی با موج و حباب‌های سبز، معرفی نوشیدنی‌ها و داستان چشمه.","51-60"],
  ["karst","کارست","اقامتگاه کپسولی در طبیعت","ظریف","مدرن","#16120f","#f3ece3","#b8914a","نزدیک‌تر به طبیعت. نزدیک‌تر به خودت","کپسول‌های اقامتی","اقامتگاه‌ها","امکانات","رزرو اقامت","اقامتگاه کوهستانی با نمای شب، معرفی کپسول‌ها و راهنمای انتخاب اقامت.","51-60"],
  ["villa","ویلا","املاک و مشاور مسکن","آرام","مجله‌ای","#f3f0ea","#1e1d1b","#3d7bf2","زندگی با چشم‌انداز باز","خدمات املاک","خرید خانه","فروش ملک","ارزیابی ملک","دفتر املاک با تصاویر معماری، خدمات خرید و فروش و درخواست ارزیابی ملک.","51-60"],
  ["kost","کوست","جشنوارهٔ غذا","گرم","مدرن","#e05a43","#2b1913","#ff6a3d","جشنوارهٔ خوراک و موسیقی","برنامهٔ جشنواره","برنامه‌ها","بلیت‌ها","پرسش‌ها","یک جشنوارهٔ غذا و موسیقی با نمای ساحلی پیکسلی، برنامهٔ اجراها و انتخاب بلیت."],
  ["hui","هویی","نوشیدنی ماته","بازیگوش","مدرن","#afd58a","#1c5b22","#ff4fc1","طالبی و نعنا","طعم‌های هویی","طعم‌ها","ترکیبات","اشتراک نوشیدنی","معرفی نوشیدنی ماته با قوطی‌های رنگی و تصویرسازی میوه‌ها. طعم‌ها و ترکیبات را ببین و بستهٔ اشتراک را انتخاب کن."],
  ["lava","لاوا","کافه و موسیقی زنده","جسور","سیال","#1a0f14","#ffefe6","#ff5a3c","شب‌های گرم، نوشیدنی‌های خنک.","شب‌های لاوا","منوی نوشیدنی‌ها","فضای کافه","رزرو میز","کافه‌ای با رنگ‌های گرم، منوی نوشیدنی و انتخاب میز برای یک شب موسیقی.","61-70"],
  ["atelier","آتلیه","معماری و طراحی داخلی","ظریف","کلاسیک","#f3f2ee","#0e2e28","#0e6b58","فضاهایی که می‌مانند.","کارهای آتلیه","طراحی ساختمان","بازسازی","پروژه‌ها","دفتر طراحی داخلی با عکس‌های معماری و معرفی پروژه‌ها و خدمات.","61-70"],
  ["tonart","تون‌آرت","کارگاه سفال","گرم","مدرن","#f1e4d3","#2b1e16","#c65a33","ساخته از خاک.","در کارگاه","کلاس‌های سفال","فروشگاه","مراحل ساخت","کارگاه سفال با کلاس‌های حضوری و مجموعهٔ ظرف‌های دست‌ساز.","61-70"],
  ["flausch","فلاوش","مامایی و کلاس والدین","بازیگوش","نرم","#fff3f6","#34202a","#ea84aa","همراهت در شروعی تازه","کنار خانواده","دوره‌ها","همراهی ماما","تماس","فضایی آرام برای آشنایی با ماما و انتخاب کلاس والدین.","61-70"],
  ["kumo","کومو","رستوران ژاپنی","جسور","مدرن","#1c2543","#fff3f6","#f1a4ba","کومو در بازار شهر","از آشپزخانه","منوی غذا","میز گروهی","رزرو","رستوران ژاپنی با منوی غذا و انتخاب میز برای دورهمی.","61-70"],
  ["kreisel","کرایزل","اجارهٔ قایق","آرام","گرد","#d5eee7","#112c29","#f28c40","به اسکلهٔ آبی خوش آمدی","کنار آب","قایق‌ها","تعرفه‌ها","ساعت کاری","اسکله‌ای برای مقایسهٔ قایق‌ها و پیدا کردن زمان مناسب گشت.","61-70"],
  ["sichtbar","زیشت‌بار","مربیگری شبکه‌های اجتماعی","بازیگوش","مدرن","#ffffff","#151515","#ff604b","دیده شو. قصه‌ات رو تعریف کن.","مسیر یادگیری","جلسه‌ها","دربارهٔ مربی","درخواست مشاوره","معرفی مربی و برنامه‌های تولید محتوا برای شبکه‌های اجتماعی.","61-70"],
  ["achse","آکسه","دفتر معماری","جسور","مجله‌ای","#eeeee8","#181917","#e55d37","معماری با زاویه‌ای تازه.","معماری آکسه","پروژه‌ها","خدمات دفتر","تماس","دفتر معماری با چیدمان مجله‌ای و گالری پروژه‌ها.","61-70"],
  ["orbit","اوربیت","نرم‌افزار و خودکارسازی","گرم","مدرن","#ffffff","#151515","#ff9528","کارهایی که خودشان پیش می‌روند.","همراه اوربیت","امکانات","راهکارها","مشاوره","معرفی ابزار خودکارسازی برای کارهای تکراری تیم‌ها.","61-70"],
  ["rundlauf","روندلاوف","سینما","جسور","گرد","#151521","#f7f7ff","#ffcf3e","به سینما نور خوش آمدی","روی پرده","فیلم‌ها","سانس‌ها","انتخاب بلیت","سینمایی برای مرور فیلم‌ها و انتخاب سانس نمایش.","61-70"]
].map(([slug,name,field,mood,layout,bg,ink,dot,title,section,first,second,third,desc,comparison])=>({
  slug,name,field,mood,layout,bg,ink,dot,title,section,entries:[first,second,third],desc,comparison,
  template:true,wash:'color-mix(in srgb,'+dot+' 14%,#f1f2f6)'
})));
catalogDesigns.push(...studioTemplates);
const galleryDesigns=[...studioTemplates,...catalogDesigns.filter(p=>!p.template)];
function templatePath(p){return 'templates/'+p.slug+'/index.html'}
function templateShot(p){return 'templates/'+p.slug+'/card.webp'}

function preview(p) {
  if(p.template)return '<div class="face template-face" aria-hidden="true"><img draggable="false" src="'+templateShot(p)+'" alt=""></div>';
  const artwork = p.img ? '<img loading="lazy" decoding="async" src="concept-' + p.img + '.webp" alt="" draggable="false">' :
    '<span class="' + (p.style === 'poster' ? 'poster-art' : p.style === 'playful' ? 'playful-art' : 'sample-art') + '"></span>';
  return '<div aria-hidden="true" class="face ' + p.style + '" style="--face-ink:' + p.ink + ';--face-bg:' + p.bg + '">' + artwork +
    '<div class="microbar"><b>' + p.name + '</b><small>' + p.sub + '</small></div><div class="face-title">' + p.title + '</div><span class="face-action">' + p.action + '</span></div>';
}

function foot(project, gallery) {
  const field = gallery ? '<small>'+project.field+'</small>' : '';
  const styleTag = gallery ? '<span class="layout-tag">'+project.layout+'</span>' : '';
  return '<div class="card-foot"><span class="card-name"><strong>'+project.name+'</strong>'+field+
    '</span><span class="card-tags">'+styleTag+'<span class="mood-label" style="--dot:'+project.dot+
    '"><i></i>'+project.mood+'</span></span></div>';
}

function pageStrip(project) {
  const cards = project.entries.map((entry,i)=>'<div><i class="strip-thumb t'+i+'"></i><b>'+entry+'</b></div>').join('');
  return '<div aria-hidden="true" class="sample-strip strip-'+project.style+'" style="--strip-bg:'+project.bg+
    ';--strip-ink:'+project.ink+';--strip-dot:'+project.dot+'"><b>'+project.section+
    '</b><div class="strip-grid">'+cards+'</div></div>';
}

const phoneCards = matchMedia('(max-width:700px), (pointer:coarse)');
let currentStrip;
function stopPhoneStrip() {
  if (!currentStrip) return;
  const {button, animation} = currentStrip;
  currentStrip = null;
  const card=button.closest('.gallery-card,.deck-card');
  card?.classList.remove('is-live');
  card?.querySelector('.live-card-window')?.remove();
  animation?.cancel();
  delete button.dataset.playback;
}
phoneCards.addEventListener('change', stopPhoneStrip);
const reduceStripMotion=matchMedia('(prefers-reduced-motion:reduce)');
reduceStripMotion.addEventListener('change',stopPhoneStrip);
let stripWidth = innerWidth;
window.addEventListener('resize', () => {
  if (innerWidth !== stripWidth) stopPhoneStrip();
  stripWidth = innerWidth;
});
function openLiveCard(state, project) {
  if(currentStrip!==state || !state.button.isConnected)return;
  const card=state.button.closest('.gallery-card,.deck-card');
  const panel=document.createElement('div');
  panel.className='live-card-window';
  panel.dataset.opening='';
  panel.style.backgroundImage='url(previews/'+project.slug+'-mobile.webp)';
  const bar=document.createElement('div');
  bar.className='live-card-bar';
  const status=document.createElement('span');
  status.textContent='در حال باز شدن قالب…';
  status.setAttribute('role','status');
  const close=document.createElement('button');
  close.type='button';close.textContent='بستن پیش‌نمایش';
  const frame=document.createElement('iframe');
  frame.title='قالب تعاملی '+project.name;
  frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-modals allow-downloads');
  close.onclick=()=>{
    stopPhoneStrip();
    (card.querySelector('.deck-trigger') || state.button).focus({preventScroll:true});
  };
  bar.append(status,close);panel.append(bar,frame);
  let initial=true;
  frame.addEventListener('load',async()=>{
    if(currentStrip!==state)return;
    const doc=frame.contentDocument;
    if(!doc || !doc.body){delete panel.dataset.opening;status.textContent=project.name;return;}
    doc.documentElement.style.overscrollBehaviorY='contain';
    // The standalone templates link back to Bitter at the top level. Inside
    // a card, their detail and order links belong to this browsing context.
    doc.addEventListener('click',event=>{
      const link=event.target.closest?.('a[target]');
      if(link && link.origin===location.origin)link.target='_self';
    },true);
    if(initial){
      initial=false;
      await doc.fonts.ready;
      if(currentStrip!==state || frame.contentDocument!==doc)return;
      frame.contentWindow.scrollTo({top:doc.documentElement.scrollHeight,behavior:'instant'});
    }
    delete panel.dataset.opening;
    panel.style.removeProperty('background-image');
    status.textContent='پیش‌نمایش تعاملی '+project.name;
  });
  frame.src=project.template ? templatePath(project) : 'design-preview.html?name='+encodeURIComponent(project.slug);
  card.prepend(panel);
  card.classList.add('is-live');
  state.button.dataset.playback='live';
}

async function playPhoneStrip(button, viewport, image, project) {
  if (currentStrip?.button === button && currentStrip.animation) {
    const animation = currentStrip.animation;
    if (animation.playState === 'running' || animation.playState === 'paused') {
      if (animation.playState === 'paused') animation.play(); else animation.pause();
      button.dataset.playback = animation.playState;
      return;
    }
  }
  stopPhoneStrip();
  const state = currentStrip = {button, animation:null};
  button.dataset.playback = 'loading';
  image.loading = 'eager';
  try { await image.decode(); } catch {
    if (currentStrip === state) stopPhoneStrip();
    return;
  }
  if (currentStrip !== state || !button.isConnected) return;
  const distance = Math.max(0, image.offsetHeight - viewport.clientHeight);
  const duration = reduceStripMotion.matches ? 0 : Math.min(18000, Math.max(3000, distance * 4));
  const animation = state.animation = image.animate(
    [{transform:'translateY(0)'},{transform:'translateY(-'+distance+'px)'}],
    {duration, easing:'linear', fill:'forwards'}
  );
  button.dataset.playback = 'running';
  animation.onfinish = () => openLiveCard(state, project);
}

function loadCardPreview(event) {
  const card=event.target.closest('.gallery-card');
  if(!card || phoneCards.matches || matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  if(event.type==='pointerover' && (event.pointerType!=='mouse'||card.contains(event.relatedTarget)))return;
  if(event.type==='focusin' && !event.target.matches(':focus-visible'))return;
  const placeholder=card.querySelector('[data-preview]');
  if(!placeholder)return;
  const image=new Image();
  image.className='card-scrollshot';image.alt='';image.decoding='async';image.setAttribute('aria-hidden','true');
  // Paint the top of a cached image before starting its travel through the frame.
  image.onload=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>image.classList.add('ready')));
  image.onerror=()=>image.replaceWith(placeholder);
  placeholder.replaceWith(image);
  image.src=placeholder.dataset.preview;
}
document.addEventListener('pointerover',loadCardPreview,{passive:true});
document.addEventListener('focusin',loadCardPreview);

function designTile(project) {
  const tile=document.createElement('article');
  const link=document.createElement('a');
  const url=new URL('design.html',location.href);
  url.searchParams.set('name',project.slug);
  const query=new URLSearchParams(location.search);
  for(const field of ['search','mood','field']) if(query.get(field)) url.searchParams.set(field,query.get(field));
  link.href=url.href;
  link.className='tile-link';
  tile.className='gallery-card';
  link.setAttribute('aria-label','مشاهدهٔ طرح '+project.name+'، '+project.field);
  const surface=project.template ? '<img class="template-shot" src="'+templateShot(project)+'" loading="lazy" decoding="async" alt="">' : preview(project)+pageStrip(project);
  link.innerHTML='<div class="gallery-shot"><div class="sample-page">'+surface+
    '</div><span class="card-scrollshot" data-preview="previews/'+project.slug+'-desktop.webp" aria-hidden="true"></span>'+
    '<span class="sample-cta" aria-hidden="true"><i style="background:'+project.dot+'"></i>دیدن طرح<span class="card-chevron"></span></span></div>'+foot(project,true);
  const button=document.createElement('button');
  button.type='button';
  button.className='tile-play';
  button.setAttribute('aria-label','پیش‌نمایش موبایل '+project.name+'، پخش یا مکث');
  button.innerHTML='<picture><source media="(max-width:700px), (pointer:coarse)" srcset="previews/'+project.slug+'-mobile.webp"><img class="phone-strip" loading="lazy" decoding="async" alt=""></picture><span class="play-caption"><span>پیش‌نمایش</span></span>';
  button.onclick=()=>playPhoneStrip(button,button,button.querySelector('img'),project);
  link.querySelector('.card-name').insertAdjacentHTML('beforeend','<span class="tile-open-label">دیدن صفحهٔ طرح ←</span>');
  link.addEventListener('click',event=>{
    if(!phoneCards.matches || event.detail===0 || event.target.closest('.tile-open-label') ||
       event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)return;
    event.preventDefault();
    if(tile.classList.contains('is-live'))tile.querySelector('iframe').focus();
    else button.click();
  });
  tile.append(link,button);
  return tile;
}

function mountProjectBrief(onDialogChange=()=>{}) {
  const byId=id=>document.getElementById(id);
  const brief=byId('brief');
  brief.innerHTML=`
    <form id="brief-form">
      <header class="brief-head">
        <div><h2 id="brief-heading" tabindex="-1" autofocus>طرحت رو امتحان کن</h2>
        <p>اسم برند و تیترت رو بنویس تا ببینی روی طرح چه شکلی می‌شن.</p></div>
        <button class="close brief-close" type="button" aria-label="بستن پیش‌نمایش">×</button>
      </header>
      <div class="brief-body">
        <div class="brief-layout">
          <figure class="brief-sample">
            <figcaption><span>پیش‌نمایش زنده</span><span class="brief-preview-indicator" aria-hidden="true"></span></figcaption>
            <div class="brief-face"></div>
            <div class="brief-caption"><strong data-brief-name></strong><span data-brief-field></span></div>
          </figure>
          <div class="brief-fields">
            <div class="brief-pair">
              <div><label for="brief-service">نوع سایت</label><select id="brief-service" name="service"><option value="معرفی">سایت معرفی</option><option value="صفحهٔ فرود">صفحهٔ فرود</option><option value="فروشگاه">فروشگاه</option><option value="نگهداری">نگهداری سایت</option><option value="سایر">پروژهٔ سفارشی</option></select></div>
              <div><label for="brief-design">طرح دلخواه</label><select name="design" id="brief-design"></select></div>
            </div>
            <label>اسم برندت<input name="brand" maxlength="100" placeholder="مثلاً کافه آبان" required></label>
            <label>تیتر صفحهٔ اول<input name="headline" maxlength="85" placeholder="مثلاً یه گوشهٔ دنج برای قهوه"></label>
            <label>چه سایتی توی ذهنت داری؟<textarea name="goal" rows="2" maxlength="3500" required placeholder="از کارت بگو و اینکه دوست داری بازدیدکننده توی سایتت چه کاری انجام بده."></textarea></label>
            <label class="brief-cover"><span class="brief-file-button">انتخاب عکس جلد</span><span class="brief-file-text"><strong data-cover-file>عکس دلخواهت</strong><small>فقط برای پیش‌نمایش روی دستگاهت</small></span><input type="file" aria-label="انتخاب عکس جلد برای پیش‌نمایش" accept="image/png,image/jpeg,image/webp" name="cover"></label>
          </div>
        </div>
      </div>
      <div class="brief-actions">
        <button type="submit" class="pill primary" value="order" formnovalidate>ادامهٔ ثبت سفارش <span aria-hidden="true">←</span></button>
        <button type="submit" class="brief-download" value="download">دانلود خلاصه</button>
      </div>
      <p role="status" id="saved"></p>
    </form>`;
  const form=byId('brief-form');
  const design=form.elements.design;
  catalogDesigns.forEach((project,index)=>{
    const option=new Option(project.name,index);
    option.dataset.detail=project.field;
    option.dataset.search=project.slug;
    option.dataset.color=project.dot;
    design.add(option);
  });
  const pickers=[
    window.BitterSelect?.enhance(form.elements.service,{label:'نوع سایت'}),
    window.BitterSelect?.enhance(design,{searchable:true,label:'طرح دلخواه',placeholder:'اسم یا زمینهٔ طرح رو جست‌وجو کن…'})
  ];
  const refreshPickers=()=>pickers.forEach(picker=>picker?.refresh());
  brief.addEventListener('close',()=>pickers.forEach(picker=>picker?.close()));
  brief.addEventListener('click',event=>{if(event.target===brief)brief.close()});
  const sample=form.querySelector('.brief-face');
  let lastDesign, coverUrl='';
  let templateEditor;
  const phonePreview=matchMedia('(max-width:700px)');
  function scaleFrame(){
    const width=phonePreview.matches ? 390 : 1280;
    sample.style.setProperty('--brief-viewport',width+'px');
    sample.style.setProperty('--brief-scale',sample.clientWidth/width);
  }
  phonePreview.addEventListener('change',scaleFrame);
  new ResizeObserver(scaleFrame).observe(sample);
  function mountTemplate(project){
    sample.replaceChildren();sample.classList.add('live-template');
    const frame=document.createElement('iframe');
    frame.inert=true;frame.tabIndex=-1;frame.title='پیش‌نمایش زندهٔ '+project.name;
    frame.addEventListener('load',()=>{
      if(!frame.isConnected)return;
      const page=frame.contentDocument;
      // The editor is a fixed, inert thumbnail. Keep decorative overflow
      // inside its viewport, including wide moving strips in RTL templates.
      page.documentElement.style.overflow='clip';
      page.body.style.overflowX='clip';
      const title=page.querySelector('[data-template-title]') || page.querySelector('h1');
      const brands=[...page.querySelectorAll(project.template?'[data-template-brand]':'.microbar b')];
      const concept=project.template?null:page.querySelector('.face');
      const cover=page.querySelector('[data-template-cover]') || concept?.querySelector('img');
      form.elements.cover.closest('label').hidden=!(cover||concept);
      const textFields=[[title,form.elements.headline],...brands.map(node=>[node,form.elements.brand])].filter(([node])=>node);
      const originals=textFields.map(([node])=>node.innerHTML);
      const photo=page.createElement('img');
      photo.alt='';photo.style.cssText='width:100%;height:100%;object-fit:cover;display:block';
      const originalSrc=cover?.getAttribute('src');
      const coverChildren=cover && cover.tagName!=='IMG' ? [...cover.childNodes] : [];
      templateEditor=()=>{
        textFields.forEach(([node,input],i)=>{
          if(input.value.trim())node.textContent=input.value.trim();
          else if(node.innerHTML!==originals[i])node.innerHTML=originals[i];
        });
        if(concept){
          concept.classList.toggle('custom-cover',Boolean(coverUrl));
          if(!cover && coverUrl){
            photo.src=coverUrl;
            if(photo.parentNode!==concept)concept.prepend(photo);
          }else photo.remove();
        }
        if(!cover)return;
        if(cover.tagName==='IMG'){
          if(coverUrl)cover.src=coverUrl;else if(originalSrc)cover.src=originalSrc;
        }else if(coverUrl){
          photo.src=coverUrl;if(photo.parentNode!==cover)cover.replaceChildren(photo);
        }else if(photo.parentNode===cover){cover.replaceChildren(...coverChildren)}
      };
      templateEditor();scaleFrame();
    });
    frame.src=project.template ? templatePath(project) : 'design-preview.html?name='+encodeURIComponent(project.slug);
    sample.append(frame);scaleFrame();
  }
  function updatePreview(){
    const project=catalogDesigns[Number(byId('brief-design').value)];
    if(!project)return;
    if(project!==lastDesign){
      templateEditor=null;lastDesign=project;
      form.querySelector('[data-brief-name]').textContent=project.name;
      form.querySelector('[data-brief-field]').textContent=project.field;
      form.querySelector('.brief-sample').style.setProperty('--sample-tone',project.wash);
      form.elements.cover.closest('label').hidden=false;
      mountTemplate(project);
    }
    templateEditor?.();
  }
  form.elements.cover.addEventListener('change',()=>{
    if(coverUrl)URL.revokeObjectURL(coverUrl);
    const file=form.elements.cover.files[0];
    form.querySelector('[data-cover-file]').textContent=file?.name || 'عکس دلخواهت';
    coverUrl=file?URL.createObjectURL(file):'';
    updatePreview();
  });
  form.addEventListener('input',updatePreview);
  form.addEventListener('change',updatePreview);
  brief.querySelector('.close').onclick=()=>brief.close();
  brief.addEventListener('close',onDialogChange);
  byId('brief-form').onsubmit=event=>{
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const p = catalogDesigns[Number(data.get('design'))];
    if (event.submitter?.value !== 'download') {
      const service = data.get('service');
      const plan = ({'معرفی':'business','صفحهٔ فرود':'landing','فروشگاه':'shop'})[service] || 'custom';
      const url = new URL('order.html', location.href);
      url.searchParams.set('design', p.slug);
      url.searchParams.set('plan', plan);
      window.name = 'bitter.order.prefill:' + JSON.stringify({
        brand: data.get('brand'), headline: data.get('headline'), description: data.get('goal'),
        design: p.slug, plan
      });
      location.assign(url.href);
      return;
    }
    const lines=['خلاصهٔ پروژه بیتر','نام برند: '+data.get('brand'),'طرح و حال‌وهوا: '+p.name+'، '+p.mood];
    if(data.get('service')) lines.push('نوع پروژه: '+data.get('service'));
    if(data.get('headline'))lines.push('تیتر انتخابی: '+data.get('headline'));
    if(data.get('cover')?.name)lines.push('تصویر جلد: '+data.get('cover').name);
    lines.push(String(data.get('goal')));
    const url=URL.createObjectURL(new Blob(['\uFEFF',lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');
    a.href=url;
    a.download='خلاصه-پروژه-بیتر.txt';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(url),10000);
    byId('saved').textContent='خلاصهٔ پروژه‌ات آمادهٔ دانلوده.';
  };
  return index=>{
    design.value=String(index);
    refreshPickers();
    updatePreview();
    byId('saved').textContent='';
    if(!brief.open){
      brief.showModal();
      brief.querySelector('.brief-body').scrollTop=0;
    }
    onDialogChange();
  };
}
const moodInks={'آرام':'#3d7bf2','بازیگوش':'#ff4fc1','تازه':'#19c48e','گرم':'#ff6a3d','ظریف':'#b8914a','جسور':'#7a2bff'};
const fieldsByGroup={
  'زیبایی و مراقبت':'malve klotz kalma flora',
  'غذا و کافه':'lava kumo kost hui matz kachel klecks fink quelle soor bokhar',
  'فنی و ساختمان':'sonnseite bogen zack phase vorlauf kehre flussbett',
  'معماری و دکوراسیون':'atelier achse gefuege wiese hocker lot lehm schnitt avand cheft rooz',
  'مشاوره و خدمات':'sichtbar orbit neutral prisma klarblick polster kapitel groschen neugier mohn nordlicht madar',
  'سلامت و درمان':'flausch vitalnetz samt mohn weitsicht kalma',
  'ورزش و تناسب اندام':'korb elan atem doppel mohn pulver abschlag kern rad',
  'هنر و استودیوهای خلاق':'tonart rundlauf raster neutral zugabe versal norm grotesk mosaik blende funke glanz stapel wirbel stimmen zarb satr kadr chin togh',
  'گردشگری و رویداد':'kreisel rundlauf kost zugabe klangwelle bleibe trubel stimmen karst zarb',
  'فروشگاه آنلاین':'tonart hui hocker matz radlwerk malve papierarchiv stempel kalma quelle flora holu satr chin togh cheft tal rooz',
  'املاک و مسکن':'villa',
  'سایر کسب‌وکارها':'radlwerk papierarchiv stempel holu tal'
};
const sectorGroups=Object.entries(fieldsByGroup).map(([name,members])=>({name,value:'group:'+name,members:new Set(members.split(' '))}));
function matchesField(project,value){
  if(!value)return true;
  return value.startsWith('group:')?sectorGroups.find(group=>group.value===value)?.members.has(project.slug):project.field===value;
}
function normalizeSearch(value){
  return value.normalize('NFKC').toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک')
    .replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[\u200c\u200d]/g,' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
const vocabulary=[
  ['قهوه','کافه','کافی شاپ','کافی‌شاپ','coffee','cafe'],
  ['ورزش','باشگاه','fitness'],['معماری','معمار','architecture'],['وب','سایت','وبسایت'],
  ['عکاسی','عکاس','عکس','photography'],['خودرو','ماشین','اتومبیل'],['تاتو','تتو','خالکوبی'],
  ['آنلاین','اینترنتی'],['پزشکی','درمان','کلینیک'],['آرایشی','زیبایی'],['تکنولوژی','فناوری'],
  ['نرم افزار','نرم‌افزار','software'],['شیرینی','دسر'],['پوشاک','لباس'],['موبایل','گوشی'],
  ['لوکس','ظریف','شیک'],['جسورانه','جسور'],['شاد','بازیگوش'],['مینیمالیستی','مینیمال']
].map(group=>group.map(normalizeSearch));
function searchCatalogue(query){
  const text=normalizeSearch(query);
  if(!text)return {items:galleryDesigns,note:''};
  const terms=[...new Set(text.split(' '))];
  const rows=galleryDesigns.map(project=>{
    const name=normalizeSearch(project.name+' '+project.slug);
    const header=normalizeSearch([project.field,project.mood,project.layout,project.title].join(' '));
    const body=normalizeSearch([project.desc,...project.entries].join(' '));
    const scores=terms.map(term=>{
      const aliases=vocabulary.find(group=>group.includes(term))||[];
      if(name.includes(term))return 8;
      if(header.includes(term))return 5;
      if(body.includes(term))return 2;
      return aliases.some(alias=>header.includes(alias)||body.includes(alias))?1:0;
    });
    return {project,scores,score:scores.reduce((sum,n)=>sum+n,0)};
  });
  const known=terms.map((_,i)=>rows.some(row=>row.scores[i]>0));
  const positive=rows.filter(row=>row.score>0);
  const all=positive.filter(row=>known.every((exists,i)=>!exists||row.scores[i]>0));
  const matches=all.length?all:positive;
  const missing=terms.filter((_,i)=>!known[i]).map(word=>'«'+word+'»').join('، ');
  const note=[missing && positive.length?'برای '+missing+' طرحی پیدا نشد.':'',positive.length&&!all.length?'نتیجه‌ها با بخشی از عبارت شما هم‌خوانی دارند.':''].filter(Boolean).join(' ');
  return {items:matches.sort((a,b)=>b.score-a.score).map(row=>row.project),note};
}

function cataloguePicker(select){
  const label=select.options[0].textContent;
  const wrap=document.createElement('div'),trigger=document.createElement('button'),list=document.createElement('div');
  const group=select.closest('.filter-group'),choices=[...select.options];
  select.hidden=true;wrap.className='catalog-picker';select.after(wrap);
  trigger.type='button';trigger.setAttribute('aria-haspopup','listbox');
  trigger.setAttribute('aria-expanded','false');trigger.setAttribute('aria-controls',select.id+'-choices');
  list.id=select.id+'-choices';list.className='picker-list';list.tabIndex=-1;list.hidden=true;
  list.setAttribute('role','listbox');list.setAttribute('aria-label',label);
  wrap.append(trigger);group.append(list);
  let active=0,typed='',lastKey=0;
  const entries=choices.map((option,i)=>{
    const item=document.createElement('button');item.type='button';item.tabIndex=-1;item.id=select.id+'-item-'+i;
    item.setAttribute('role','option');
    const mark=document.createElement('i'),name=document.createElement('span'),count=document.createElement('small');
    mark.setAttribute('aria-hidden','true');
    const color=select.id==='mood' && moodInks[option.value];
    if(color){
      mark.style.setProperty('--swatch',color);
      if(option.value!=='جسور')mark.style.setProperty('--check-ink','#18162b');
    }
    name.textContent=option.dataset.label||option.value||('همهٔ '+(select.id==='mood'?'حال‌وهواها':'زمینه‌ها'));
    item.append(mark,name,count);list.append(item);
    item.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')markActive(i,false)});
    item.addEventListener('mousedown',e=>e.preventDefault());
    item.onclick=()=>{select.selectedIndex=i;close(true);select.dispatchEvent(new Event('change',{bubbles:true}))};
    return {item,count,name:name.textContent};
  });
  function refresh(counts){
    const selected=Math.max(0,select.selectedIndex);
    trigger.textContent=select.value?entries[selected].name:label;
    trigger.setAttribute('aria-label',label+'، '+entries[selected].name);trigger.classList.toggle('picked',Boolean(select.value));
    if(select.id==='mood')trigger.style.setProperty('--mood-fill',moodInks[select.value]||'var(--mood-wheel)');
    entries.forEach(({item,count},i)=>{
      item.hidden=choices[i].hidden && selected!==i;
      item.setAttribute('aria-selected',String(i===selected));
      const n=counts.get(choices[i].value)||0;count.textContent=n.toLocaleString('fa-IR');item.classList.toggle('zero',n===0);
    });
  }
  function place(reveal=false){
    if(list.hidden)return;
    const viewport=window.visualViewport;
    const left=viewport?.offsetLeft||0,top=viewport?.offsetTop||0;
    const width=viewport?.width||document.documentElement.clientWidth,height=viewport?.height||innerHeight;
    const gutter=12,gap=8;
    let btn=trigger.getBoundingClientRect();
    list.style.maxWidth=Math.max(0,width-2*gutter)+'px';
    list.style.minWidth=Math.min(width-2*gutter,Math.max(248,btn.width))+'px';
    const naturalHeight=Math.min(list.scrollHeight,640,height*.72);
    if(reveal){
      // Use layout dimensions: the opening animation scales the painted bounds.
      const missing=btn.bottom+gap+naturalHeight+gutter-(top+height);
      const shift=Math.min(missing,btn.top-top-96);
      if(shift>0){
        window.scrollBy({top:shift,behavior:'instant'});
        btn=trigger.getBoundingClientRect();
      }
    }
    const rail=trigger.closest('.filter-rail').getBoundingClientRect();
    if(btn.bottom<=top||btn.top>=top+height||btn.right<=rail.left||btn.left>=rail.right){
      close();
      return;
    }
    const below=top+height-gutter-btn.bottom-gap;
    const above=btn.top-top-gutter-gap;
    const opensUp=below+1<naturalHeight && above>below;
    list.dataset.side=opensUp?'above':'below';
    list.style.maxHeight=Math.max(0,Math.min(naturalHeight,opensUp?above:below))+'px';
    const host=group.getBoundingClientRect();
    const x=Math.max(left+gutter,Math.min(left+width-list.offsetWidth-gutter,btn.right-list.offsetWidth));
    list.style.left=(x-host.left)+'px';
    list.style.top=((opensUp?btn.top-gap-list.offsetHeight:btn.bottom+gap)-host.top)+'px';
  }
  function markActive(i,scroll=true){
    active=i;list.setAttribute('aria-activedescendant',entries[i].item.id);
    entries.forEach((entry,n)=>entry.item.classList.toggle('current',n===i));
    const item=entries[i].item;
    if(scroll){if(item.offsetTop<list.scrollTop)list.scrollTop=item.offsetTop-8;else if(item.offsetTop+item.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=item.offsetTop+item.offsetHeight-list.clientHeight+8}
  }
  function close(returnFocus=false){
    list.hidden=true;typed='';trigger.setAttribute('aria-expanded','false');
    if(returnFocus)trigger.focus({preventScroll:true});
  }
  function open(){
    list.hidden=false;trigger.setAttribute('aria-expanded','true');place(true);
    if(list.hidden)return;
    markActive(Math.max(0,select.selectedIndex));list.focus({preventScroll:true});
  }
  trigger.onclick=()=>list.hidden?open():close();
  trigger.onkeydown=e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();open()}};
  list.onkeydown=e=>{
    const visible=entries.map((v,i)=>v.item.hidden?-1:i).filter(i=>i>=0),at=visible.indexOf(active);
    if(e.key==='Escape'||e.key==='Tab'){close(true);if(e.key==='Escape')e.preventDefault();return}
    if(e.key==='Enter'||e.key===' '){e.preventDefault();entries[active].item.click();return}
    const next={ArrowDown:Math.min(at+1,visible.length-1),ArrowUp:Math.max(at-1,0),Home:0,End:visible.length-1,PageUp:0,PageDown:visible.length-1}[e.key];
    if(next!==undefined){e.preventDefault();markActive(visible[next]);return}
    if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
      const now=performance.now(),letter=normalizeSearch(e.key);
      if(!letter)return;
      e.preventDefault();
      typed=now-lastKey<700&&typed!==letter?typed+letter:letter;lastKey=now;
      const start=typed.length===1?at+1:at;
      for(let step=0;step<visible.length;step++){
        const i=visible[(start+step)%visible.length];
        if(normalizeSearch(entries[i].name).startsWith(typed)){markActive(i);break}
      }
    }
  };
  document.addEventListener('pointerdown',e=>{if(!wrap.contains(e.target)&&!list.contains(e.target))close()});
  list.onfocusout=e=>{if(!list.contains(e.relatedTarget)&&e.relatedTarget!==trigger)close()};
  let frame=0;
  function schedulePlace(){
    if(list.hidden||frame)return;
    frame=requestAnimationFrame(()=>{frame=0;place()});
  }
  window.addEventListener('resize',schedulePlace);
  window.addEventListener('scroll',schedulePlace,{passive:true});
  window.visualViewport?.addEventListener('resize',schedulePlace);
  window.visualViewport?.addEventListener('scroll',schedulePlace,{passive:true});
  group.querySelector('.filter-rail').addEventListener('scroll',schedulePlace,{passive:true});
  return refresh;
}

function mountDesignCatalogue({homepage=false,onDialogChange=()=>{}} = {}) {
  const byId = id=>document.getElementById(id);
  const num = n=>n.toLocaleString('fa-IR');
  const gallery = byId('gallery');
  const detail = byId('detail');

  const filters = ['search','mood','field'];
  let selected = 0;

  const cardElements=new Map();
  const openBrief=mountProjectBrief(onDialogChange);
  const moodSelect=byId('mood'),fieldSelect=byId('field'),search=byId('search');
  if(homepage){
    const group=document.createElement('div'),rail=document.createElement('div');
    group.className='filter-group';rail.className='filter-rail';
    byId('reset').before(group);
    group.append(rail);rail.append(byId('reset'),moodSelect,fieldSelect);
  }
  const fields=[...new Set(catalogDesigns.map(p=>p.field))];
  Object.keys(moodInks).forEach(name=>moodSelect.add(new Option(name,name)));
  sectorGroups.forEach(({name,value})=>{
    const opt=new Option(name,value);opt.dataset.label=name;fieldSelect.add(opt);
  });
  fields.forEach(name=>{
    const opt=new Option(name,name);
    // Direct industry links saved in earlier versions still select that exact industry.
    opt.hidden=true;fieldSelect.add(opt);
    if(homepage){
      const sector=document.createElement('a');sector.href='designs.html?field='+encodeURIComponent(name);
      sector.textContent=name;byId('sector-links').append(sector);
    }
  });
  const refreshMood=cataloguePicker(moodSelect),refreshFields=cataloguePicker(fieldSelect);
  const empty=byId('empty'),emptyReset=byId('empty-reset'),clear=byId('clear-search');
  let lastOrder='',recovery='all';
  const linkToAll=document.querySelector('.catalog-more a');
  function filterCards(){
    const query=search.value.trim(),mood=moodSelect.value,field=fieldSelect.value;
    const {items,note}=searchCatalogue(query);
    const fitsMood=p=>!mood||p.mood===mood, fitsField=p=>matchesField(p,field);
    const shown=items.filter(p=>fitsMood(p)&&fitsField(p));
    const availableMood=items.filter(fitsField),availableFields=items.filter(fitsMood);
    refreshMood(new Map([...moodSelect.options].map(o=>[o.value,o.value?availableMood.filter(p=>p.mood===o.value).length:availableMood.length])));
    refreshFields(new Map([...fieldSelect.options].map(o=>[o.value,availableFields.filter(p=>matchesField(p,o.value)).length])));
    const visible=new Set(homepage&&!query&&!mood&&!field?shown.slice(0,12):shown);
    for(const project of visible){
      if(cardElements.has(project))continue;
      const tile=designTile(project);
      tile.id='template-'+project.slug;
      cardElements.set(project,tile);
    }
    for(const [project,card] of cardElements){
      card.hidden=!visible.has(project);
      if(card.hidden && currentStrip && card.contains(currentStrip.button))stopPhoneStrip();
      if(!card.hidden){
        const link=card.querySelector('.tile-link');
        const url=new URL(link.href);
        for(const key of filters){const value=byId(key).value;if(value)url.searchParams.set(key,value);else url.searchParams.delete(key)}
        if(link.href!==url.href)link.href=url.href;
      }
    }
    const order=Array.from(visible,p=>p.slug).join('|');
    if(order!==lastOrder){
      // Moving only visible cards avoids recreating focus targets or fetching their images again.
      let position=gallery.firstElementChild;
      for(const p of visible){
        const node=cardElements.get(p);
        if(node!==position)gallery.insertBefore(node,position);
        position=node.nextElementSibling;
      }
      lastOrder=order;
    }
    byId('reset').setAttribute('aria-pressed',String(!mood&&!field));
    byId('reset').querySelector('span').textContent=num(items.length);
    empty.hidden=shown.length>0;
    if(clear){
      clear.hidden=!search.value;
      byId('search-note').textContent=note;byId('search-note').hidden=!note;
      const status=[num(shown.length)+' طرح',mood,fieldSelect.value?fieldSelect.selectedOptions[0]?.textContent:''].filter(Boolean);
      byId('found').textContent=status.join('، ');
      if(!shown.length){
        recovery=mood&&field&&availableFields.length?'field':(mood||field)&&items.length?'filters':'all';
        empty.querySelector('h2').textContent=query?'طرحی برای «'+query+'» با این انتخاب پیدا نشد':'طرحی با این انتخاب پیدا نشد';
        empty.querySelector('p').textContent=recovery==='field'?num(availableFields.length)+' طرح با همین حال‌وهوا در زمینه‌های دیگر هست.':recovery==='filters'?num(items.length)+' طرح برای این جست‌وجو در کل گالری هست.':'عبارت دیگری بنویسید یا از یکی از این جست‌وجوها شروع کنید.';
        emptyReset.textContent={field:'نمایش همهٔ زمینه‌ها',filters:'جست‌وجو در همهٔ طرح‌ها',all:'نمایش همهٔ طرح‌ها'}[recovery];
        empty.querySelector('.empty-suggestions').hidden=recovery!=='all';
      }
    }
    if(linkToAll)linkToAll.href='designs.html'+location.search;
  }
  function readFilters(){
    const params=new URLSearchParams(location.search);
    for(const key of filters)byId(key).value=params.get(key)||'';
    filterCards();
  }
  function filterURL(base){
    const url=new URL(base,location.href);
    for(const key of filters){const value=byId(key).value;if(value)url.searchParams.set(key,value);else url.searchParams.delete(key)}
    return url;
  }
  function saveFilters(){
    const url=filterURL(location.href);
    if(url.hash.startsWith('#template-'))url.hash='';
    history.replaceState(history.state,'',url);filterCards();
  }
  search.oninput=saveFilters;
  search.addEventListener('keydown',event=>{if(homepage&&event.key==='Enter'){event.preventDefault();location.assign(filterURL('designs.html'))}});
  moodSelect.onchange=fieldSelect.onchange=()=>{if(homepage)location.assign(filterURL('designs.html'));else saveFilters()};
  byId('reset').onclick=()=>{moodSelect.value='';fieldSelect.value='';if(homepage)search.value='';saveFilters()};
  if(clear){
    clear.onclick=()=>{search.value='';saveFilters();search.focus()};
    emptyReset.onclick=()=>{
      fieldSelect.value='';
      if(recovery!=='field')moodSelect.value='';
      if(recovery==='all')search.value='';
      saveFilters();search.focus({preventScroll:true});
    };
    empty.querySelector('.empty-suggestions').onclick=e=>{
      const button=e.target.closest('button');if(!button)return;
      moodSelect.value='';fieldSelect.value='';search.value=button.textContent;saveFilters();search.focus({preventScroll:true});
    };
  }
  readFilters();
  window.addEventListener('popstate',readFilters);
  if(!homepage){
    gallery.addEventListener('click',event=>{
      const card=event.target.closest('.gallery-card');
      if(event.defaultPrevented||!event.target.closest('.tile-link')||!card||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      const spot={id:card.id,top:card.getBoundingClientRect().top,query:location.search};
      history.replaceState({...history.state,bitterGallerySpot:spot},'');
    });
    window.addEventListener('pageshow',event=>{
      const spot=history.state?.bitterGallerySpot;
      if(event.persisted||performance.getEntriesByType('navigation')[0]?.type!=='back_forward'||!spot||spot.query!==location.search)return;
      const previous=byId(spot.id);
      if(previous&&!previous.hidden)document.fonts.ready.then(()=>{
        const delta=previous.getBoundingClientRect().top-spot.top;
        if(Math.abs(delta)>2)scrollBy({top:delta,behavior:'instant'});
      });
    });
  }
  const rail=document.querySelector('.filter-rail');
  if(rail){
    let start=null,swallow=false;
    rail.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='mouse'||e.button!==0||rail.scrollWidth<=rail.clientWidth)return;
      start={x:e.clientX,left:rail.scrollLeft,id:e.pointerId,moved:false};
    });
    window.addEventListener('pointermove',e=>{
      if(start?.id!==e.pointerId)return;
      const dx=e.clientX-start.x;
      if(Math.abs(dx)>5)start.moved=true;
      if(start.moved){rail.setPointerCapture(e.pointerId);rail.scrollLeft=start.left-dx}
    });
    function release(e){if(start?.id===e.pointerId){swallow=start.moved;start=null;setTimeout(()=>swallow=false,0)}}
    window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
    rail.addEventListener('click',e=>{if(swallow){e.preventDefault();e.stopImmediatePropagation()}},true);
  }

  function syncCase() {
    const index=catalogDesigns.findIndex(project=>location.hash==='#design-'+project.slug);
    if(index<0) {
      if(detail.open) detail.close();
      return;
    }
    selected=index;
    const p=catalogDesigns[index];
    byId('detail-view').innerHTML=preview(p)+pageStrip(p);
    byId('detail-view').scrollTop=0;
    byId('case-name').textContent=p.name;
    byId('case-tag').textContent='طرح مفهومی · '+p.field+' · '+p.layout+' · '+p.mood;
    byId('case-desc').textContent=p.desc;
    const palette=byId('case-palette');
    palette.textContent='رنگ‌های طرح';
    for(const color of [p.bg,p.ink,p.dot]) {
      const chip=document.createElement('i');
      chip.style.backgroundColor=color;
      palette.append(chip);
    }
    if(!detail.open) detail.showModal();
    onDialogChange();
  }
  window.addEventListener('hashchange',syncCase);
  byId('choose').onclick=()=>{detail.close();openBrief(selected)};
  detail.querySelector('.close').onclick=()=>detail.close();
  detail.addEventListener('close',()=>{
    if(location.hash.startsWith('#design-')) history.replaceState(history.state,'',location.pathname+location.search+(homepage?'#work':''));
    onDialogChange();
  });
  syncCase();
  return {openBrief};
}


if (document.body.classList.contains('design-catalogue')) mountDesignCatalogue();

;
'use strict';

const projects = ['vitalnetz','glanz','kost','hui','stempel','atem'].map(slug=>studioTemplates.find(p=>p.slug===slug));
const activeProjectIndex=()=>catalogDesigns.indexOf(projects[active]);
const stageArt = ['swatches','photos','window','launch'];
const stages = [
  ['انتخاب طرح','طرح‌ها رو ورق بزن و یکی که به سلیقه‌ات نزدیکه بردار.','رنگ‌ها، عکس‌ها و چیدمان رو کنار هم ببین. یه طرح رو باز کن و اسم برندت رو روش امتحان کن.'],
  ['ثبت درخواست','بگو چه سایتی می‌خوای و کد پیگیریت رو بگیر.','از کارت و چیزی که لازم داری برامون بنویس. راه تماست رو بذار تا دربارهٔ هزینه و زمان ساخت باهات هماهنگ کنیم.'],
  ['طراحی و ساخت','سایت رو با محتوای خودت می‌سازیم تا امتحانش کنی.','اولین نسخه رو با نوشته‌ها و عکس‌های خودت می‌بینی. صفحه‌ها رو روی گوشی و کامپیوتر امتحان می‌کنیم و تغییرها رو با هم مرور می‌کنیم.'],
  ['انتشار سایت','با تأیید تو، سایت روی دامنهٔ خودت بالا می‌آد.','وقتی جزئیات رو تأیید کردی، سایت رو برای انتشار آماده می‌کنیم. حالا وقتشه لینک سایتت رو برای اولین مشتریت بفرستی.']
];
const $ = id => document.getElementById(id);
const fa = value => value.toLocaleString('fa-IR');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let active = 0, step = 0, timer, paused = reduce.matches, heroVisible = true, caseIndex = 0;

// Positions are expressed in card widths, with the foremost card lowest in the fan.
const deck=$('deck');
const hero=document.querySelector('.hero');
const story=document.querySelector('.story');
const slots=[[.04,.20,-2],[-.28,.02,-8],[.30,-.06,7],[-.16,-.26,-4],[.22,-.32,9],[0,-.44,2]];
const order=projects.map((_,i)=>i);
const deckAccents=['#19c48e','#b8914a','#ff6a3d','#ff4fc1','#7a2bff','#3d7bf2'];
const motion=projects.map((_,i)=>({x:0,y:0,angle:i%2?3:-3,dx:0,dy:0,spin:0}));
const pointer={x:0,y:0};
let drag=null, suppressClick=null, lastFrame=0, frame=0, seconds=0, cardWidth=1;
let hoveringStory=false, focusedStory=false;

function animateDeck(now){
  frame=0;
  const dt=Math.min((now-lastFrame)/1000,1/30);
  lastFrame=now;
  seconds+=dt;
  order.forEach((index,depth)=>{
    const card=deck.children[index], state=motion[index];
    const [left,top,turn]=slots[depth];
    const moving=!reduce.matches;
    const parallax=(1-depth/order.length)*(moving?1:0);
    const held=drag?.index===index;
    const phase=index*1.7;
    const targetX=left*cardWidth+parallax*pointer.x*40;
    const targetY=top*cardWidth+parallax*pointer.y*28+(moving?5*Math.sin(seconds*.8+phase):0);
    const targetR=held?Math.max(-22,Math.min(22,drag.vx*.025)):
      turn+parallax*pointer.x*3+(moving?1.4*Math.sin(seconds*.6+phase):0);
    if(moving){
      if(!held){
        state.dx+=(120*(targetX-state.x)-13*state.dx)*dt;
        state.dy+=(120*(targetY-state.y)-13*state.dy)*dt;
        state.x+=state.dx*dt;state.y+=state.dy*dt;
      }
      state.spin+=((held?170:150)*(targetR-state.angle)-(held?12:11)*state.spin)*dt;
      state.angle+=state.spin*dt;
    }else if(!held){Object.assign(state,{x:targetX,y:targetY,angle:turn,dx:0,dy:0,spin:0});}
    card.style.transform='translate3d('+state.x.toFixed(2)+'px,'+state.y.toFixed(2)+'px,0) rotate('+state.angle.toFixed(2)+'deg)';
  });
  if(!reduce.matches && heroVisible && !document.hidden && !document.querySelector('dialog[open]'))frame=requestAnimationFrame(animateDeck);
}
function wakeDeck(){
  if(!frame && heroVisible && !document.hidden && !document.querySelector('dialog[open]')){lastFrame=performance.now();frame=requestAnimationFrame(animateDeck)}
}
function showDeck(index) {
  const current=order.indexOf(index);
  order.splice(current,1);order.unshift(index);
  if (current > 0 && currentStrip && deck.contains(currentStrip.button)) stopPhoneStrip();
  active=index;
  deckLink.href='design.html?name='+projects[index].slug;
  deckLink.textContent='دیدن طرح '+projects[index].name+' ←';
  document.documentElement.style.setProperty('--accent',deckAccents[index]);
  document.documentElement.style.setProperty('--wash',projects[index].wash);
  hero.style.setProperty('--deck-glow',deckAccents[index]);
  order.forEach((cardIndex,depth)=>{
    const card=deck.children[cardIndex];
    card.dataset.depth=depth;card.querySelector('.deck-trigger').tabIndex=depth===0?0:-1;
    card.style.zIndex=String(order.length-depth);
  });
  if(!reduce.matches && current>0){
    motion[index].dy-=300;
    motion[index].spin+=motion[index].angle>0?-60:60;
  }
  wakeDeck();
}
function showStep(index) {
  step=index;
  $('step-count').textContent='قدم '+fa(step+1)+' از ۴';
  $('step-name').textContent=stages[step][0];
  $('step-copy').textContent=stages[step][1];
  const art=story.querySelector('.step-art');
  art.style.backgroundColor=['#d9efff','#ffe1f1','#ecf7c5','#ffecd1'][index];
  drawIllustration(art, stageArt[index]);
  if(!reduce.matches) story.querySelector('.story-row').animate(
    [{opacity:.1,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:500,easing:'ease-out'}
  );
  Array.from($('indicators').children).forEach((b,i)=>{
    b.classList.toggle('on',i<=step);
    b.setAttribute('aria-pressed',String(i===step));
  });
}
const slideDuration = 6000;
let remaining = slideDuration, startedAt = 0, progress;
function clock(restart = false) {
  clearTimeout(timer);
  if (startedAt) remaining = Math.max(0, remaining - (performance.now() - startedAt));
  startedAt = 0;
  if (restart === true) remaining = slideDuration;
  progress?.cancel();
  const bar = $('indicators').children[step].firstElementChild;
  progress = bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}], {duration:slideDuration,fill:'both'});
  progress.pause();
  progress.currentTime = slideDuration - remaining;
  wakeDeck();
  if (paused || !heroVisible || document.hidden || document.querySelector('dialog[open]') || hoveringStory || focusedStory) return;
  startedAt = performance.now();
  progress.play();
  timer = setTimeout(() => {
    showStep((step+1)%stages.length);
    clock(true);
  }, remaining);
}

function setPause(value) {
  paused=value;
  $('pause').textContent=paused?'▷':'Ⅱ';
  $('pause').setAttribute('aria-label',paused?'ادامهٔ ورق خوردن':'توقف ورق خوردن');
  $('pause').title=$('pause').getAttribute('aria-label');
  clock();
}

const deckTools=document.createElement('div');
deckTools.className='deck-tools';
deckTools.innerHTML='<button type="button">ورق بعدی</button><a></a>';
hero.querySelector('.intro').prepend(deckTools);
const deckLink=deckTools.querySelector('a');
function turnDeck(direction) {
  showDeck((active+direction+projects.length)%projects.length);
}
deckTools.querySelector('button').onclick=()=>turnDeck(1);

projects.forEach((p,index)=>{
  const card=document.createElement('article');
  card.className='deck-card';
  const trigger=document.createElement('button');
  trigger.type='button';trigger.className='deck-trigger';
  card.append(trigger);
  const labelCard=()=>trigger.setAttribute('aria-label',(phoneCards.matches?'پیش‌نمایش موبایل ':'طرح ')+p.name+'، '+p.mood);
  labelCard();phoneCards.addEventListener('change',labelCard);
  trigger.innerHTML=preview(p)+foot({...p,dot:deckAccents[index]},false);
  const cover=trigger.querySelector('.face img');
  cover.decoding='async';
  cover.fetchPriority=index===0?'high':'auto';
  card.querySelector('.face').insertAdjacentHTML('beforeend','<span class="deck-play-hint" aria-hidden="true">پیش‌نمایش</span>');
  card.onclick=event=>{
    if(event.target.closest('.live-card-window'))return;
    if(suppressClick===card){suppressClick=null;return;}
    if(phoneCards.matches){
      showDeck(index);
      const face=card.querySelector('.face');
      let strip=face.querySelector('.phone-strip');
      if(!strip){
        strip=new Image();
        strip.className='phone-strip';strip.alt='';strip.draggable=false;
        strip.src='previews/'+p.slug+'-mobile.webp';
        face.append(strip);
      }
      playPhoneStrip(card,face,strip,p);
      return;
    }
    if(index===active)location.assign('design.html?name='+p.slug);
    else showDeck(index);
  };
  $('deck').append(card);
});
stages.forEach(([name,,detail],index)=>{
  const b=document.createElement('button');
  b.setAttribute('aria-label','قدم '+fa(index+1)+'، '+name);
  b.innerHTML='<i></i>';
  b.onclick=()=>{showStep(index);clock(true)};
  $('indicators').append(b);
  const article=document.createElement('article');
  article.innerHTML='<div class="stage-art" data-art="'+stageArt[index]+'"></div><small>قدم '+fa(index+1)+'</small><h3>'+name+'</h3><p>'+detail+'</p>';
  $('steps').append(article);
  artObserver.observe(article.firstElementChild);
});
cardWidth=deck.children[0].offsetWidth;
showDeck(0);showStep(0);setPause(paused);
$('pause').onclick=()=>setPause(!paused);
reduce.addEventListener('change',e=>setPause(e.matches));
document.addEventListener('visibilitychange',clock);
new IntersectionObserver(([entry])=>{heroVisible=entry.isIntersecting;hero.classList.toggle('in-view',heroVisible);clock()}).observe(document.querySelector('.hero'));
const catalogue = mountDesignCatalogue({homepage:true,onDialogChange:clock});
$('new-brief').onclick=()=>catalogue.openBrief(activeProjectIndex());
document.querySelector('[data-brief]').onclick=()=>catalogue.openBrief(activeProjectIndex());
// A mouse pulls a card from its original slot. Touch keeps the page's native pan.
new ResizeObserver(entries=>{
  if(entries[0].target.classList.contains('is-live'))return;
  cardWidth=entries[0].borderBoxSize?.[0]?.inlineSize || deck.children[0].offsetWidth;
  wakeDeck();
}).observe(deck.children[0]);
window.addEventListener('pointermove',event=>{
  if(!heroVisible || reduce.matches || event.pointerType!=='mouse')return;
  pointer.x=event.clientX/innerWidth-.5;pointer.y=event.clientY/innerHeight-.5;
},{passive:true});
let touchStart;
deck.addEventListener('pointerdown',event=>{
  if(!event.target.closest('.live-card-window') && event.pointerType==='touch' && event.isPrimary){
    touchStart={id:event.pointerId,x:event.clientX,y:event.clientY,card:event.target.closest('.deck-card')};
  }
});
deck.addEventListener('touchmove',event=>{
  if(!touchStart || event.touches.length!==1 || !event.cancelable)return;
  const touch=event.touches[0];
  const dx=Math.abs(touch.clientX-touchStart.x),dy=Math.abs(touch.clientY-touchStart.y);
  if(dx>10 && dx>dy*1.3)event.preventDefault();
},{passive:false});
window.addEventListener('pointercancel',()=>{touchStart=null});
window.addEventListener('pointerup',event=>{
  if(!touchStart||touchStart.id!==event.pointerId)return;
  const {x,y,card}=touchStart;
  touchStart=null;
  const dx=event.clientX-x,dy=event.clientY-y;
  if(card && Math.abs(dx)>30 && Math.abs(dx)>Math.abs(dy)*1.3){
    suppressClick=card;
    setTimeout(()=>{if(suppressClick===card)suppressClick=null},350);
    turnDeck(dx<0?1:-1);
  }
});

deck.addEventListener('pointerdown',event=>{
  const card=event.target.closest('.deck-card');
  if(!card || card.classList.contains('is-live') || event.pointerType==='touch' || event.button!==0 || !event.isPrimary || drag)return;
  suppressClick=null;
  const index=Array.prototype.indexOf.call(deck.children,card);
  drag={id:event.pointerId,index,originX:event.clientX,originY:event.clientY,startX:motion[index].x,startY:motion[index].y,
    lastX:event.clientX,lastY:event.clientY,time:event.timeStamp,vx:0,vy:0,distance:0};
  card.setAttribute('data-grab','');
  card.style.zIndex='10';
  wakeDeck();
  card.setPointerCapture(event.pointerId);
});
window.addEventListener('pointermove',event=>{
  if(!drag || drag.id!==event.pointerId)return;
  const dx=event.clientX-drag.originX,dy=event.clientY-drag.originY;
  drag.distance+=Math.abs(event.clientX-drag.lastX)+Math.abs(event.clientY-drag.lastY);
  const dt=Math.max(.001,(event.timeStamp-drag.time)/1000);
  drag.vx=drag.vx*.6+.4*(event.clientX-drag.lastX)/dt;
  drag.vy=drag.vy*.6+.4*(event.clientY-drag.lastY)/dt;
  drag.time=event.timeStamp;drag.lastX=event.clientX;drag.lastY=event.clientY;
  motion[drag.index].x=drag.startX+dx;motion[drag.index].y=drag.startY+dy;
  wakeDeck();
},{passive:true});
function release(event){
  if(!drag || drag.id!==event.pointerId)return;
  const {index,distance,vx,vy}=drag;
  drag=null;
  const card=deck.children[index];
  if(distance>6 && event.type==='pointerup'){
    suppressClick=card;
    setTimeout(()=>{if(suppressClick===card)suppressClick=null},0);
  }
  card.removeAttribute('data-grab');card.style.zIndex=String(order.length-order.indexOf(index));
  const carry=event.type==='pointerup' ? .6 : 0;
  motion[index].dx=vx*carry;motion[index].dy=vy*carry;
  wakeDeck();
}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
deck.addEventListener('lostpointercapture',release);
deck.addEventListener('keydown',event=>{
  if(event.key!=='ArrowLeft' && event.key!=='ArrowRight')return;
  event.preventDefault();
  showDeck((active+(event.key==='ArrowLeft'?1:-1)+projects.length)%projects.length);
  deck.children[active].querySelector('.deck-trigger').focus({preventScroll:true});
});
story.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hoveringStory=true;clock()}});
story.addEventListener('pointerleave',()=>{hoveringStory=false;clock()});
story.addEventListener('focusin',()=>{focusedStory=true;clock()});
story.addEventListener('focusout',event=>{focusedStory=story.contains(event.relatedTarget);clock()});


function revealHeadline(){
  if(reduce.matches || !Element.prototype.animate)return;
  const title=$('headline'), original=title.cloneNode(true);
  const lines=title.innerHTML.split(/<br\s*\/?>/i).map(line=>line.trim());
  title.setAttribute('aria-label',lines.join(' '));
  const fragment=document.createDocumentFragment();
  let glyph=0;
  const animations=[];
  lines.forEach((line,lineIndex)=>{
    if(lineIndex)fragment.append(document.createElement('br'));
    for(const [wordIndex,word] of line.split(/\s+/).entries()){
      if(wordIndex)fragment.append(' ');
      const group=document.createElement('span');
      group.className='headline-word';group.setAttribute('aria-hidden','true');
      const measure=document.createElement('span');measure.className='word-space';measure.textContent=word;
      group.append(measure);
      // Reveal slices of the fully shaped word so joined Persian letters stay intact.
      const count=Array.from(word).filter(c=>!/[\u064b-\u065f\u200c]/.test(c)).length;
      for(let part=0;part<count;part++){
        const slice=document.createElement('span');slice.className='word-slice';slice.textContent=word;
        slice.style.clipPath='inset(-30% '+(part/count*100-.1)+'% -30% '+((count-part-1)/count*100-.1)+'%)';
        group.append(slice);
        animations.push(slice.animate([
          {opacity:0,transform:'translateY(.42em) scaleY(.68)'},
          {opacity:1,transform:'translateY(-.025em) scaleY(1.03)',offset:.68},
          {opacity:1,transform:'none'}
        ],{duration:1150,delay:120+glyph++*26,fill:'both',easing:'cubic-bezier(.2,.9,.25,1)'}));
      }
      fragment.append(group);
    }
  });
  title.replaceChildren(fragment);
  function finish(){
    title.replaceChildren(...original.childNodes);
    title.removeAttribute('aria-label');
    for(const animation of animations)animation.cancel();
  }
  animations.at(-1).addEventListener('finish',finish,{once:true});
}
revealHeadline();

;
'use strict';

function setupProcess() {
  const panel = document.querySelector('#process');
  const row = panel.querySelector('#steps');
  const cards = Array.from(row.children);
  cards.forEach((card,index)=>{
    const badge=card.querySelector('small');
    badge.textContent=fa(index+1);
    badge.className='step-number';
    badge.setAttribute('aria-label','قدم '+fa(index+1));
    badge.parentNode.insertBefore(badge,card.querySelector('h3'));
  });
  const pin=panel.querySelector('.process-pin');
  const stage=panel.querySelector('.process-stage');
  const trail=stage.querySelector('.process-trail');
  trail.setAttribute('viewBox','0 0 1000 400');
  trail.querySelector('path').setAttribute('d',
    'M1020 266 C908 274 829 100 704 130 S532 311 452 286 C378 263 365 110 433 113 C522 111 500 233 377 242 S189 105 69 136 Q22 149 -22 179');
  const motion=matchMedia('(min-width:900px) and (min-height:580px) and (prefers-reduced-motion:no-preference)');
  const clamp=value=>Math.max(0,Math.min(1,value));
  const stagger=.45, dealLength=1+stagger*(cards.length-1), total=dealLength+.35;
  let frame=0, previous=0, progress=0, line=0, inView=false;
  const depth=[16,24,20,28];
  const aim={x:0,y:0};
  const drift={x:0,y:0,turn:0};
  function point(event){
    if(!inView || !motion.matches || event.pointerType!=='mouse')return;
    aim.x=event.clientX/innerWidth-.5;
    aim.y=event.clientY/innerHeight-.5;
    queue();
  }
  window.addEventListener('pointermove',point,{passive:true});
  function metrics(){
    const style=getComputedStyle(panel);
    const start=panel.getBoundingClientRect().top+scrollY+parseFloat(style.paddingTop);
    return {start, distance:Math.max(1,panel.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)-pin.offsetHeight)};
  }
  function update(time){
    frame=0;
    if(!motion.matches)return;
    const {start,distance}=metrics();
    const target=clamp((scrollY-start)/distance);
    const trailTarget=clamp((scrollY-start+innerHeight*.7)/(distance+innerHeight*.7));
    const dt=previous?Math.min((time-previous)/1000,.1):1/60;
    previous=time;
    const follow=(a,b,tau)=>Math.abs(a-b)<.0001?b:b+(a-b)*Math.exp(-dt/tau);
    drift.x=follow(drift.x,aim.x,.125);
    drift.y=follow(drift.y,aim.y,.125);
    drift.turn=follow(drift.turn,aim.x,.167);
    progress=follow(progress,target,.145);
    line=follow(line,trailTarget,.34);
    stage.style.setProperty('--trail',line.toFixed(4));
    cards.forEach((card,i)=>{
      const t=clamp(progress*total-i*stagger);
      const spread=t<.5?4*t**3:1-4*(1-t)**3;
      card.style.setProperty('--fan',spread.toFixed(4));
      card.style.setProperty('--pointer-x',(drift.x*depth[i]*2).toFixed(2)+'px');
      card.style.setProperty('--pointer-y',(drift.y*depth[i]*1.5).toFixed(2)+'px');
      card.style.setProperty('--pointer-turn',(drift.turn*depth[i]*.14).toFixed(2)+'deg');
    });
    if(progress!==target || line!==trailTarget || drift.x!==aim.x || drift.y!==aim.y || drift.turn!==aim.x)queue();
  }
  function queue(){
    if(inView&&motion.matches&&!frame)frame=requestAnimationFrame(update);
  }
  function layout(){
    if(!motion.matches)return;
    const center=row.clientWidth/2;
    cards.forEach((card,i)=>{
      const slot=(cards.length-1)/2-i;
      card.style.setProperty('--offset',(center-card.offsetLeft-card.offsetWidth/2)+'px');
      card.style.setProperty('--pile',[5,-4,2,-6][i]+'deg');
      card.style.setProperty('--turn',slot*4+'deg');
      card.style.setProperty('--stack-y',-6*i+'px');
      card.style.setProperty('--level',(Math.abs(slot)*26-14)+'px');
      card.style.setProperty('--z',cards.length-i);
    });
    queue();
  }
  new ResizeObserver(layout).observe(row);
  new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    previous=0;
    if(inView){window.addEventListener('scroll',queue,{passive:true});queue()}
    else{window.removeEventListener('scroll',queue);cancelAnimationFrame(frame);frame=0}
  },{rootMargin:'20% 0px'}).observe(panel);
  motion.addEventListener('change',layout);
  layout();

  // A link to the process opens the settled hand, with room to scroll either way.
  function land(behavior){
    if(!motion.matches){
      const padding=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;
      const margin=parseFloat(getComputedStyle(panel).scrollMarginTop)||0;
      window.scrollTo({top:scrollY+panel.getBoundingClientRect().top-padding-margin,behavior});
      return;
    }
    const {start,distance}=metrics();
    const landing=(dealLength+.175)/total;
    const dest=Math.round(start+distance*landing);
    if(behavior==='instant'){
      progress=landing;
      line=clamp((dest-start+innerHeight*.7)/(distance+innerHeight*.7));
    }
    window.scrollTo({top:dest,behavior});queue();
  }
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href]');
    if(!motion.matches||!a||a.hash!=='#process'||a.origin!==location.origin||
       a.pathname!==location.pathname||event.defaultPrevented||event.button!==0||
       event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(location.hash!=='#process')history.pushState(null,'','#process');
    land('smooth');
  });
  const restoreHash=()=>{if(location.hash==='#process')land('instant')};
  window.addEventListener('hashchange',restoreHash);
  if(location.hash==='#process'){
    const listeners=new AbortController();
    const root=document.documentElement;
    root.dataset.processArrival='';
    const stop=()=>{listeners.abort();delete root.dataset.processArrival};
    const align=()=>{if(!listeners.signal.aborted)restoreHash()};
    for(const input of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(input,stop,{passive:true,signal:listeners.signal});
    window.addEventListener('pageshow',align,{signal:listeners.signal});
    requestAnimationFrame(align);
    Promise.all([document.fonts.ready,new Promise(resolve=>{
      if(document.readyState==='complete')resolve();else window.addEventListener('load',resolve,{once:true});
    })]).then(()=>requestAnimationFrame(()=>{
      align();
      requestAnimationFrame(()=>{align();stop()});
    }));
  }
}

setupProcess();
document.querySelectorAll('[data-service]').forEach(button=>{
  button.addEventListener('click',()=>{
    const field=document.querySelector('#brief-form [name=service]');
    field.value=button.dataset.service;
    catalogue.openBrief(activeProjectIndex());
  });
});
// Keep the current destination visible in the compact navigation.
const navLinks=[...document.querySelectorAll('#nav a[href^="#"]')];
const seen=new Set();
const navSections=new IntersectionObserver(entries=>{
  for(const entry of entries) {
    if(entry.isIntersecting)seen.add(entry.target.id);else seen.delete(entry.target.id);
  }
  for(const link of navLinks) {
    if(seen.has(link.hash.slice(1)))link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
},{rootMargin:'-14% 0px -60%'});
for(const link of navLinks)navSections.observe(document.getElementById(link.hash.slice(1)));

document.querySelector('[data-question-brief]').addEventListener('click',()=>catalogue.openBrief(activeProjectIndex()));

function setupPanelMotion(){
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const panels=[...document.querySelectorAll('#why,#process,#pricing,#faq,#game')];
  const titles=[...document.querySelectorAll('#main .section-head h2')];
  const visible=new Set(), headings=new Map(), orbs=new Map();
  const clamp=value=>Math.max(0,Math.min(1,value));
  for(const panel of panels)orbs.set(panel,[...panel.querySelectorAll('.panel-orb')]);
  // Each piece contains a fully shaped Persian word. Stretching individual
  // Arabic characters would replace their connected forms with isolated glyphs.
  for(const title of titles){
    const text=title.textContent.trim();
    title.setAttribute('aria-label',text);
    const words=text.split(/\s+/).map(word=>{
      const span=document.createElement('span'), ink=document.createElement('span');
      span.className='stretch-word';span.setAttribute('aria-hidden','true');
      span.textContent=word;ink.className='stretch-ink';ink.textContent=word;
      span.append(ink);return span;
    });
    title.replaceChildren();
    words.forEach((word,i)=>{if(i)title.append(' ');title.append(word)});
    headings.set(title,{words,progress:null});
  }
  let frame=0, previous=0, faqProgress=null;
  function queue(){if(!frame&&!reduced.matches)frame=requestAnimationFrame(paint)}
  function paint(time){
    frame=0;
    const height=window.innerHeight, dt=previous?Math.min((time-previous)/1000,.1):1/60;
    previous=time;
    let catchingUp=false;
    for(const element of visible){
      const box=element.getBoundingClientRect();
      const heading=headings.get(element);
      if(heading){
        const target=clamp((height*.94-box.top)/(height*.46));
        if(heading.progress===null||Math.abs(target-heading.progress)<.001)heading.progress=target;
        else{heading.progress=target+(heading.progress-target)*Math.exp(-dt/.11);catchingUp=true}
        const count=heading.words.length;
        heading.words.forEach((word,i)=>{
          const p=clamp(heading.progress*(1+.1*(count-1))-.1*i);
          const remaining=(1-p)**3;
          word.style.setProperty('--stretch-y',(1+1.4*remaining).toFixed(3));
          word.style.setProperty('--stretch-x',(1-.28*remaining).toFixed(3));
          word.style.setProperty('--stretch-weight',Math.round(430+375*remaining));
        });
      }else{
        element.style.setProperty('--dome-progress',clamp((box.top-height*.18)/(height*.82)).toFixed(4));
        if(element.id==='faq'){
          const target=clamp((height-box.top-box.height*.45)/((height+box.height)*.55));
          if(faqProgress===null || Math.abs(faqProgress-target)<.0001)faqProgress=target;
          else{faqProgress=target+(faqProgress-target)*Math.exp(-dt/.28);catchingUp=true}
          element.style.setProperty('--faq-offset',(1-faqProgress).toFixed(4));
        }
        const progress=clamp((height-box.top)/(height+box.height));
        for(const [i,orb] of orbs.get(element).entries()){
          const speed=element.id==='pricing'?[1.2,.7][i]:1;
          orb.style.setProperty('--drift',((.5-progress)*140*speed).toFixed(2)+'%');
        }
      }
    }
    if(catchingUp)queue();else previous=0;
  }
  const observe=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(isIntersecting)visible.add(target);
      else{
        visible.delete(target);
        const heading=headings.get(target);if(heading)heading.progress=null;
      }
    }
    queue();
  },{rootMargin:'25% 0px'});
  for(const el of [...panels,...titles])observe.observe(el);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  reduced.addEventListener('change',queue);

  const mobileMotion=matchMedia('(max-width:899px) and (prefers-reduced-motion:no-preference)');
  const steps=[...document.querySelectorAll('#steps article')], flights=new Map();
  const reveal=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!mobileMotion.matches || !isIntersecting)continue;
      reveal.unobserve(target);
      target.classList.remove('awaiting-flight');
      const turn=steps.indexOf(target)%2?-9:9;
      const effect=target.animate([
        {opacity:0,transform:'translateY(90px) rotate('+turn+'deg)'},
        {opacity:1,transform:'none'}
      ],{duration:1000,easing:'cubic-bezier(.165,.84,.44,1)'});
      flights.set(target,effect);
      effect.onfinish=()=>flights.delete(target);
    }
  },{rootMargin:'0px 0px -8% 0px'});
  function mode(){
    reveal.disconnect();
    for(const effect of flights.values())effect.cancel();
    flights.clear();
    for(const card of steps){
      const upcoming=mobileMotion.matches&&card.getBoundingClientRect().top>innerHeight*.92;
      card.classList.toggle('awaiting-flight',upcoming);
      if(upcoming)reveal.observe(card);
    }
  }
  mode();mobileMotion.addEventListener('change',mode);
}
setupPanelMotion();

function openLinkedBrief() {
  if(location.hash==='#start-brief' && !document.querySelector('#brief').open){
    document.querySelector('#new-brief').click();
    history.replaceState(history.state,'',location.pathname+location.search+'#main');
  }
}
window.addEventListener('hashchange',openLinkedBrief);
window.addEventListener('pageshow',openLinkedBrief);

// Reflow can move a section by thousands of pixels on rotation. Keep the
// item the visitor was reading at the same point in the resized viewport.
(() => {
  const main=document.querySelector('main');
  const targets='.gallery-card,.why article,#steps article,#pricing article,.faq-list details,.studio-profile,.hero,.sectors,.section,footer';
  const process=document.getElementById('process'), pin=process.querySelector('.process-pin');
  const steps=[...process.querySelectorAll('#steps article')];
  function pinnedTrack(){
    if(getComputedStyle(pin).position!=='sticky')return null;
    const css=getComputedStyle(process);
    return {
      top:scrollY+process.getBoundingClientRect().top+parseFloat(css.paddingTop),
      span:process.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)-pin.offsetHeight
    };
  }
  let width=document.documentElement.clientWidth, mark=null, frame=0;
  function remember(){
    if(document.documentElement.clientWidth!==width || document.querySelector('dialog[open]'))return;
    const y=innerHeight*.42;
    if(scrollY<8){mark=null;return}
    const node=document.elementFromPoint(innerWidth/2,y)?.closest(targets);
    const section=node || [...main.children].find(el=>{
      const rect=el.getBoundingClientRect();return rect.top<=y && rect.bottom>y;
    });
    if(!section)return;
    const bounds=section.getBoundingClientRect();
    const ratio=Math.max(0,Math.min(1,(y-bounds.top)/Math.max(bounds.height,1)));
    const track=process.contains(section)?pinnedTrack():null;
    if(track&&scrollY>=track.top&&scrollY<=track.top+track.span){
      mark={section:process,ratio:(scrollY-track.top)/track.span,wasPinned:true};
    }else mark={section,ratio};
  }
  function resize(){
    const next=document.documentElement.clientWidth;
    if(next===width)return;
    width=next;
    if(!mark || document.querySelector('dialog[open]'))return;
    let {section,ratio,wasPinned}=mark;
    if(!section.isConnected || !section.offsetHeight)return;
    const track=process.contains(section)?pinnedTrack():null;
    const stepNumber=steps.indexOf(section);
    if(track&&(wasPinned||stepNumber!==-1)){
      const progress=wasPinned?ratio:(1+stepNumber*.45)/2.7;
      window.scrollTo({top:track.top+track.span*progress,behavior:'instant'});
      return;
    }
    if(wasPinned){
      section=steps[Math.min(steps.length-1,Math.floor(ratio*steps.length))];
      ratio=.42;
    }
    const rect=section.getBoundingClientRect();
    const delta=rect.top+rect.height*ratio-innerHeight*.42;
    if(Math.abs(delta)>2)window.scrollBy({top:delta,behavior:'instant'});
  }
  window.addEventListener('scroll',()=>{
    if(!frame)frame=requestAnimationFrame(()=>{frame=0;remember()});
  },{passive:true});
  window.addEventListener('resize',resize);
  window.addEventListener('pageshow',remember);
})();

;
'use strict';

(() => {
  const mast=document.querySelector('.mast');
  const menu=document.getElementById('menub');
  const nav=document.getElementById('nav');
  if(!mast || !menu || !nav)return;
  const action=mast.querySelector('.nav-action');
  const desktop=matchMedia('(min-width:961px)');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const menuText=document.createElement('span');
  for(const node of [...menu.childNodes])if(node.nodeType===Node.TEXT_NODE)node.remove();
  menuText.textContent='منو';
  menu.append(menuText);
  const mobileAction=action.cloneNode(true);
  mobileAction.className='mobile-action';
  nav.append(mobileAction);
  const clip=document.createElement('div');
  const sheet=document.createElement('div');
  clip.className='menu-clip';
  sheet.className='menu-sheet';
  sheet.append(...nav.children);
  clip.append(sheet);
  nav.append(clip);
  const dismiss=document.createElement('div');
  dismiss.className='menu-dismiss';
  dismiss.setAttribute('aria-hidden','true');
  mast.prepend(dismiss);
  const tones=['#dceaff','#ebe4ff','#ffc19c','#f1ffc9','#fff1c2','#dbf4e6'];
  [...nav.querySelectorAll('a')].forEach((link,i)=>{
    link.draggable=false;
    link.style.setProperty('--row',i);
    if(tones[i])link.style.setProperty('--menu-tone',tones[i]);
  });

  function toggle(open,returnFocus=false) {
    const wasOpen=nav.classList.contains('open');
    nav.classList.toggle('open',open);
    mast.classList.toggle('menu-open',open);
    document.documentElement.classList.toggle('mobile-nav-open',open);
    nav.inert=!desktop.matches && !open;
    menu.setAttribute('aria-expanded',String(open));
    menuText.textContent=open?'بستن':'منو';
    if(open && !wasOpen)sheet.scrollTop=0;
    if(!open && wasOpen && returnFocus)menu.focus({preventScroll:true});
  }
  menu.addEventListener('click',()=>toggle(menu.getAttribute('aria-expanded')!=='true'));
  mast.addEventListener('click',event=>{
    if(event.target.closest('a') && nav.classList.contains('open'))toggle(false);
  });
  dismiss.addEventListener('click',()=>toggle(false,true));
  mast.addEventListener('focusout',event=>{
    if(event.relatedTarget && !mast.contains(event.relatedTarget) && nav.classList.contains('open'))toggle(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && nav.classList.contains('open')){
      event.preventDefault();
      toggle(false,true);
    }
  });
  desktop.addEventListener('change',()=>{
    const focusedLink=nav.contains(document.activeElement);
    const focusedToggle=document.activeElement===menu;
    toggle(false);
    if(focusedLink && !desktop.matches)menu.focus({preventScroll:true});
    if(focusedToggle && desktop.matches)nav.querySelector('a').focus({preventScroll:true});
  });
  window.addEventListener('pagehide',()=>toggle(false));
  toggle(false);

  // The menu stays centered. Its measured width sets both edges of the dock.
  const bar=mast.querySelector('.bar');
  function measureDock() {
    if(!desktop.matches)return;
    mast.style.setProperty('--bar-half',(bar.clientWidth/2)+'px');
    mast.style.setProperty('--menu-width',nav.offsetWidth+'px');
    if(nav.classList.contains('highlight'))placeHighlight(hovered || focused);
  }
  const dockObserver=new ResizeObserver(measureDock);
  dockObserver.observe(nav);
  dockObserver.observe(bar);
  desktop.addEventListener('change',measureDock);
  function compact(){mast.classList.toggle('compact',scrollY>24)}
  window.addEventListener('scroll',compact,{passive:true});
  compact();

  // Move only the reflected highlight. The actual buttons retain their hit areas.
  const hasFinePointer=matchMedia('(hover:hover) and (pointer:fine)');
  let shineFrame=0, shineX=0;
  bar.addEventListener('pointermove',event=>{
    if(!hasFinePointer.matches || reduced.matches)return;
    shineX=event.clientX;
    if(!shineFrame)shineFrame=requestAnimationFrame(()=>{
      shineFrame=0;
      const rect=bar.getBoundingClientRect();
      const glass=getComputedStyle(bar,'::after');
      const left=parseFloat(glass.left)||0;
      const right=parseFloat(glass.right)||0;
      const fraction=Math.max(0,Math.min(1,(shineX-rect.left-left)/Math.max(1,rect.width-left-right)));
      mast.style.setProperty('--shine-x',(fraction*100).toFixed(1)+'%');
    });
  },{passive:true});
  bar.addEventListener('pointerleave',()=>{
    cancelAnimationFrame(shineFrame);shineFrame=0;mast.style.removeProperty('--shine-x');
  });

  const links=[...sheet.querySelectorAll('a:not(.mobile-action)')];
  const thumb=document.createElement('span');
  thumb.className='nav-thumb';
  thumb.setAttribute('aria-hidden','true');
  nav.prepend(thumb);
  let hovered=null, focused=null, scrub=null, skipClick=false;
  function placeHighlight(link) {
    if(!desktop.matches || !link){
      nav.classList.remove('highlight');
      return;
    }
    thumb.style.translate=link.offsetLeft+'px';
    thumb.style.width=link.offsetWidth+'px';
    if(!nav.classList.contains('highlight')){
      // Position the first highlight before revealing it at that link.
      thumb.getBoundingClientRect();
      nav.classList.add('highlight');
    }
  }
  function nearestLink(center){
    return links.reduce((best,link)=>
      Math.abs(link.offsetLeft+link.offsetWidth/2-center)<Math.abs(best.offsetLeft+best.offsetWidth/2-center)?link:best
    );
  }
  function clearDrag(){
    delete nav.dataset.scrubbing;
    thumb.style.removeProperty('scale');
    scrub=null;
    placeHighlight(hovered || focused);
  }
  nav.addEventListener('pointerover',event=>{
    const link=event.target.closest('a');
    if(!desktop.matches || scrub?.dragging || event.pointerType==='touch' || !link)return;
    hovered=link;
    placeHighlight(link);
  });
  nav.addEventListener('pointerleave',()=>{
    hovered=null;
    if(!scrub?.dragging)placeHighlight(focused);
  });
  nav.addEventListener('focusin',event=>{
    const link=event.target.closest('a:focus-visible');
    if(!desktop.matches || !link)return;
    focused=link;
    placeHighlight(link);
  });
  nav.addEventListener('focusout',()=>{
    focused=null;
    if(!scrub?.dragging)placeHighlight(hovered);
  });
  nav.addEventListener('pointerdown',event=>{
    const link=event.target.closest('a');
    if(!desktop.matches || !event.isPrimary || event.button!==0 || !link)return;
    placeHighlight(link);
    const left=Math.min(...links.map(item=>item.offsetLeft));
    const right=Math.max(...links.map(item=>item.offsetLeft+item.offsetWidth));
    scrub={id:event.pointerId,start:event.clientX,origin:link.offsetLeft,width:link.offsetWidth,left,right,
      y:event.clientY,lastX:event.clientX,time:event.timeStamp,target:link,dragging:false};
  });
  nav.addEventListener('pointermove',event=>{
    if(scrub?.id!==event.pointerId)return;
    const delta=event.clientX-scrub.start;
    if(!scrub.dragging){
      if(Math.abs(delta)<4 || Math.abs(delta)<Math.abs(event.clientY-scrub.y))return;
      nav.setPointerCapture(event.pointerId);
      nav.dataset.scrubbing='';
      scrub.dragging=true;
    }
    const x=Math.max(scrub.left,Math.min(scrub.right-scrub.width,scrub.origin+delta));
    scrub.target=nearestLink(x+scrub.width/2);
    const width=scrub.target.offsetWidth;
    thumb.style.translate=Math.min(x,scrub.right-width)+'px';
    thumb.style.width=width+'px';
    if(!reduced.matches){
      const speed=Math.abs(event.clientX-scrub.lastX)/Math.max(1,event.timeStamp-scrub.time);
      const stretch=Math.min(.14,speed*.08);
      thumb.style.scale=(1+stretch)+' '+(1-stretch/2);
    }
    scrub.lastX=event.clientX;
    scrub.time=event.timeStamp;
  });
  window.addEventListener('pointerup',event=>{
    if(scrub?.id!==event.pointerId)return;
    const link=scrub.dragging?scrub.target:null;
    if(link)hovered=event.pointerType==='mouse'?link:null;
    clearDrag();
    if(!link)return;
    link.click();
    skipClick=true;
    setTimeout(()=>{skipClick=false},0);
  });
  window.addEventListener('pointercancel',event=>{if(scrub?.id===event.pointerId)clearDrag()});
  desktop.addEventListener('change',()=>{hovered=null;focused=null;clearDrag()});
  nav.addEventListener('click',event=>{if(skipClick){event.preventDefault();event.stopImmediatePropagation()}},true);
  measureDock();
  if(!reduced.matches) menu.animate([{opacity:0},{opacity:1}],{duration:250});
})();

;
// Optional visitor preferences stay on this browser. No form text is retained.
(() => {
  const consentKey='bitter.storage.v1', choicesKey='bitter.choices.v1';
  function get(key) {try{return localStorage.getItem(key)}catch{return null}}
  function put(key,value){try{localStorage.setItem(key,value)}catch{/* Storage can be disabled. */}}
  let consent=get(consentKey);
  const preferences=document.createElement('aside');
  preferences.className='preferences';
  preferences.setAttribute('aria-labelledby','prefs-title');
  preferences.hidden=true;
  preferences.innerHTML='<div class="biscuit" aria-hidden="true"><i></i></div><h2 id="prefs-title">دفعهٔ بعد از همین طرح شروع کنیم؟</h2><p>اگه دوست داری، نوع سایت و طرحی که انتخاب کردی رو توی همین مرورگر نگه می‌داریم.</p><p>اسم برند و نوشته‌هات توی این حافظه ذخیره نمی‌شن. هر وقت بخوای می‌تونی انتخابت رو از پایین صفحه عوض کنی. <a href="privacy.html">دربارهٔ حریم خصوصی</a></p><div class="pref-actions"><button value="off"><i></i>ذخیره نشود</button><button value="on"><i></i>موافقم</button></div><details><summary>انتخاب جزئیات</summary><label><input type="checkbox"> حفظ انتخاب‌های فرم پروژه</label><button class="save-preferences">ثبت تنظیمات</button></details>';
  document.body.append(preferences);
  const check=preferences.querySelector('input'), buttons=preferences.querySelector('.pref-actions');
  let opener;
  function show(focus=false){
    check.checked=consent==='on'; preferences.hidden=false;
    if(focus)preferences.querySelector('button').focus({preventScroll:true});
  }
  function remember(value){
    consent=value;put(consentKey,value);
    if(value==='off')try{localStorage.removeItem(choicesKey)}catch{}
    preferences.hidden=true;
    preferences.querySelector('details').open=false;
    opener?.focus({preventScroll:true});
  }
  buttons.addEventListener('click',e=>{const button=e.target.closest('button');if(button)remember(button.value)});
  preferences.querySelector('.save-preferences').onclick=()=>remember(check.checked?'on':'off');
  document.addEventListener('click',e=>{const b=e.target.closest('[data-preferences]');if(b){opener=b;show(true)}});
  document.addEventListener('change',e=>{
    if(consent!=='on' || !e.target.matches('#brief-form select'))return;
    const form=e.target.form;
    const values={};
    for(const select of form.querySelectorAll('select[name]'))values[select.name]=select.value;
    put(choicesKey,JSON.stringify(values));
  });
  // Explicit design and plan selections take precedence over saved defaults.
  document.addEventListener('click',e=>{
    if(consent!=='on' || !e.target.closest('[data-brief],#new-brief'))return;
    const form=document.querySelector('#brief-form');
    if(!form)return;
    let values={};try{values=JSON.parse(get(choicesKey)||'{}')}catch{return}
    for(const select of form.querySelectorAll('select[name]')){
      if([...select.options].some(o=>o.value===values[select.name])){
        select.value=values[select.name];
        select.dispatchEvent(new Event('change',{bubbles:true}));
      }
    }
    form.querySelector('select')?.dispatchEvent(new Event('input',{bubbles:true}));
  });
  if(!consent)show();
})();
