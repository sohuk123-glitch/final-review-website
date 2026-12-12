(() => {
  'use strict';
  const course = document.currentScript.dataset.course;
  const nav = document.querySelector('.review-site-nav');
  if (!nav || !window.HTMLDialogElement) return;
  const make = (tag, text) => {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const trigger = make('button','심층 탐구');
  trigger.id = 'deep-open';
  trigger.setAttribute('aria-haspopup','dialog');
  const dialog = make('dialog');
  dialog.id = 'deep';
  dialog.setAttribute('aria-labelledby','deep-title');
  dialog.innerHTML = `
    <div class="deep-shell">
      <div class="deep-top">
        <div><small></small><h2 id="deep-title">심층 탐구</h2></div>
        <button type="button" id="deep-close" aria-label="닫고 복습으로 돌아가기">닫기 ×</button>
      </div>
      <div class="deep-filters">
        <select aria-label="탐구 주차"></select>
        <input type="search" placeholder="제목 또는 본문 검색" aria-label="탐구 내용 검색">
      </div>
      <div class="deep-body" tabindex="0" role="region" aria-label="탐구 목록">
        <div class="deep-empty" hidden>
          <svg width="52" height="52" viewBox="0 0 52 52" fill="none" stroke="#226689" stroke-width="2" stroke-linecap="round" aria-hidden="true">
            <rect x="10" y="6" width="26" height="34" rx="4" fill="#e4eff7"/><path d="M16 14h14M16 21h8M16 28h4"/>
            <circle cx="33" cy="32" r="10" fill="white"/><path d="M40 39l7 7"/>
          </svg>
          <strong>탐구 자료 준비 중</strong>
          <p>검증된 자료가 등록되면 이곳에서 주차별로 읽을 수 있어요.</p>
          <button type="button" id="deep-return">복습으로 돌아가기</button>
        </div>
        <div role="status"></div><div class="deep-list"></div>
      </div>
      <div class="deep-bottom">
        <span></span>
        <input type="file" accept=".json,application/json" hidden>
        <button type="button" id="deep-file">JSON 열기</button>
        <button type="button" id="deep-reload">다시 불러오기</button>
      </div>
    </div>`;
  document.body.append(dialog);
  nav.append(trigger);
  const $ = sel => dialog.querySelector(sel);
  $('small').textContent = nav.querySelector('span').textContent.split('·')[0].trim();
  const select = $('select'), search = $('input[type=search]'), file = $('input[type=file]');
  const list = $('.deep-list'), status = $('[role=status]'), source = $('.deep-bottom span');
  // Use the existing week controls in their displayed order. Never mutate review state.
  const buttons = () => [...document.querySelectorAll('.weekbtn, .weeknav, #nav button[data-week]')];
  const num = b => Number(b.dataset.week || b.dataset.target);
  const weeks = buttons().map(num);
  select.add(new Option('전체 주차',''));
  weeks.forEach(w => select.add(new Option(w+'주차',String(w))));
  let items = [], request = 0, controller, ready = false;
  const validText = s => typeof s === 'string' && s.trim().length > 0;
  function validate(data) {
    const ids = new Set();
    if (data?.version !== 1 || data.course !== course || !Array.isArray(data.items))
      throw Error('과목 또는 JSON 형식을 확인해 주세요.');
    for (const item of data.items) {
      if (!item || !validText(item.id) || ids.has(item.id) || !weeks.includes(item.week)
          || !validText(item.title) || !validText(item.body) || item.verified !== true)
        throw Error('항목의 검증 여부, 주차, ID와 필수 내용을 확인해 주세요.');
      ids.add(item.id);
    }
    return data.items;
  }
  function render() {
    if (!ready) return;
    const q = search.value.trim().toLowerCase();
    const results = items.filter(x => (!select.value || x.week === Number(select.value))
      && (x.title+'\n'+x.body).toLowerCase().includes(q));
    list.replaceChildren();
    $('.deep-empty').hidden = true;
    $('.deep-body').scrollTop = 0;
    $('.deep-empty').hidden = items.length > 0;
    status.textContent = !items.length ? '아직 등록된 탐구 자료가 없습니다.'
      : !results.length ? '조건에 맞는 자료가 없습니다. 주차나 검색어를 바꿔 보세요.'
      : '탐구 자료 '+results.length+'개';
    for (const x of results) {
      const card = make('details'), heading = make('summary');
      heading.append(make('span', x.week+'주차'),document.createTextNode(x.title));
      card.append(heading,make('div',x.body));
      list.append(card);
    }
  }
  async function load(local) {
    const id = ++request;
    controller?.abort();
    controller = new AbortController();
    const timer = setTimeout(() => { if (id === request) controller.abort(); }, 12000);
    ready = false;
    list.replaceChildren();
    $('.deep-empty').hidden = true;
    source.textContent = local ? '기기 파일 · 이 창에서만 사용' : '과목별 자료';
    status.textContent = '자료를 불러오는 중입니다…';
    try {
      let raw;
      if (local) raw = await local.text();
      else {
        if (location.protocol === 'file:') throw Error('오프라인에서는 JSON 열기로 과목 파일을 선택해 주세요.');
        const response = await fetch('./deep-'+course+'.json', {signal:controller.signal,cache:'no-cache',redirect:'error'});
        if (!response.ok) throw Error('자료를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.');
        raw = await response.text();
      }
      if (id !== request) return;
      items = validate(JSON.parse(raw.replace(/^\uFEFF/,'')));
      ready = true;
      render();
    } catch (e) {
      if (id === request) status.textContent = e instanceof SyntaxError ? 'JSON 문법을 확인해 주세요.'
        : e.name === 'AbortError' || e instanceof TypeError ? '연결을 확인하고 다시 불러와 주세요.' : e.message;
    } finally { clearTimeout(timer); }
  }
  trigger.onclick = () => {
    const b = buttons().find(b => b.matches('.active,[aria-current="page"]'));
    select.value = b ? String(num(b)) : '';
    search.value = '';
    dialog.showModal();
    load();
  };
  $('#deep-return').onclick = $('#deep-close').onclick = () => dialog.close();
  dialog.onclose = () => {
    ++request;
    controller?.abort();
    ready = false;
    items = [];
    list.replaceChildren();
    $('.deep-empty').hidden = true;
    search.value = '';
    file.value = '';
    trigger.focus({preventScroll:true});
  };
  select.onchange = search.oninput = render;
  $('#deep-reload').onclick = () => load();
  $('#deep-file').title = '기기에서만 열며 서버에 전송하지 않습니다';
  $('#deep-file').onclick = () => file.click();
  file.onchange = () => {
    const local = file.files[0];
    if (local) load(local);
    file.value = '';
  };
})();
