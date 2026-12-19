/* Інтерактивні елементи сайту. Кожен блок працює лише на тій сторінці, де є потрібні елементи. */
{
  const $ = (id) => document.getElementById(id);

  /* На телефоні меню прокручується — показуємо в ньому поточну сторінку */
  const cur = document.querySelector('.menu [aria-current]');
  if (cur) cur.parentElement.scrollLeft = cur.offsetLeft - cur.parentElement.offsetLeft - 16;

  /* Кнопки-таймкоди: перехід до потрібного моменту відео чи аудіо */
  document.querySelectorAll('[data-seek]').forEach((b) => {
    b.addEventListener('click', () => {
      const m = $(b.dataset.for);
      if (!m) return;
      m.currentTime = Number(b.dataset.seek);
      m.play().catch(() => {});
    });
  });

  /* Підписи для таблиць, що на телефоні складаються в картки */
  document.querySelectorAll('table.stack').forEach((t) => {
    const head = [...t.rows[0].cells].map((c) => c.textContent);
    [...t.rows].slice(1).forEach((r) => [...r.cells].forEach((c, i) => { c.dataset.l = head[i] || ''; }));
  });

  /* Симулятор розумного дому */
  if ($('s-devs')) {
    const run = () => {
      const time = $('s-time').value;
      const home = $('s-home').checked;
      const temp = Number($('s-temp').value);
      const leak = $('s-leak').checked;
      const smoke = $('s-smoke').checked;
      $('s-temp-out').textContent = temp + ' °C';

      const d = {
        light: ['Світло', 'вимкнено', 0],
        blinds: ['Жалюзі', 'відкриті', 0],
        clim: ['Клімат', 'комфорт, очікує', 0],
        lock: ['Замок', 'відчинено', 0],
        alarm: ['Сигналізація', 'вимкнена', 0],
        vac: ['Робот-пилосос', 'на базі', 0],
        kettle: ['Чайник', 'вимкнено', 0],
        valve: ['Кран води', 'відкритий', 0],
      };
      const log = [];
      const set = (k, v) => { d[k][1] = v; d[k][2] = 1; };

      if (time === 'morning' && home) { set('blinds', 'відкриваються'); set('light', 'м\'яке, 40 %'); set('kettle', 'гріє воду'); log.push('Ранок і хтось удома → сценарій «Добрий ранок»: жалюзі, світло, чайник.'); }
      if (time === 'evening' && home) { set('light', 'тепле, 70 %'); set('blinds', 'закриваються'); log.push('Вечір → світло вмикається, жалюзі закриваються.'); }
      if (time === 'evening' || time === 'night') d.blinds[1] = d.blinds[2] ? d.blinds[1] : 'закриті';
      if (time === 'night') { set('lock', 'зачинено'); if (home) { set('alarm', 'нічний режим'); log.push('Ніч → сценарій «Добраніч»: двері зачинено, охорона периметра.'); } }
      if (!home) {
        set('lock', 'зачинено'); set('alarm', 'під охороною');
        log.push('Нікого вдома → замок зачинено, охорона, світло вимкнено.');
        if (time === 'morning' || time === 'day') { set('vac', 'прибирає'); log.push('Квартира порожня вдень → робот-пилосос прибирає.'); }
      }
      if (temp > 25) {
        if (home) { set('clim', 'охолоджує до 23 °C'); log.push(temp + ' °C > 25 °C і хтось удома → кондиціонер.'); }
        else { d.clim[1] = 'чекає повернення'; log.push(temp + ' °C, але вдома нікого → енергію не витрачаємо.'); }
      } else if (temp < 19) { set('clim', 'гріє до 21 °C'); log.push(temp + ' °C < 19 °C → опалення.'); }
      if (leak) { set('valve', 'перекрито'); log.push('Протікання → кран перекрито, сповіщення на телефон.'); }
      if (smoke) {
        set('alarm', 'ТРИВОГА, сирена'); set('light', '100 % для евакуації'); set('lock', 'відчинено для евакуації');
        d.kettle = ['Чайник', 'вимкнено', 0];
        log.push('Дим → сирена, повне світло, двері відчинено, сповіщення рідним і ДСНС (101).');
      }
      if (!log.length) log.push('Жодне правило не спрацювало: усе гаразд, пристрої чекають.');

      $('s-devs').innerHTML = Object.values(d).map(([n, v, on]) => `<li class="${on ? 'on' : ''}"><b>${n}</b><span>${v}</span></li>`).join('');
      $('s-log').innerHTML = '<p><b>Спрацювали правила:</b></p>' + log.map((l) => `<p>${l}</p>`).join('');
    };
    ['s-time', 's-home', 's-temp', 's-leak', 's-smoke'].forEach((id) => {
      $(id).addEventListener('input', run);
      $(id).addEventListener('change', run);
    });
    run();
  }

  /* Чекліст безпеки */
  if ($('checklist')) {
    const boxes = [...document.querySelectorAll('#checklist input')];
    const KEY = 'iot-checklist';
    try { const saved = JSON.parse(localStorage.getItem(KEY) || '[]'); boxes.forEach((b) => { b.checked = saved.includes(b.id); }); } catch (e) {}
    const upd = () => {
      const n = boxes.filter((b) => b.checked).length;
      const verdict = n === 10 ? 'Відмінно! Ваш дім захищений краще, ніж у більшості.'
        : n >= 7 ? 'Добрий рівень. Залишилося закрити кілька прогалин.'
        : n >= 4 ? 'Непогано, але зловмиснику ще є куди зайти.'
        : n > 0 ? 'Ваш дім — легка мішень. Почніть із паролів.'
        : 'Почніть позначати пункти ліворуч.';
      $('score').innerHTML = `<b>${n} з 10</b><span>${verdict}</span>`;
      $('meter').style.width = n * 10 + '%';
      try { localStorage.setItem(KEY, JSON.stringify(boxes.filter((b) => b.checked).map((b) => b.id))); } catch (e) {}
    };
    boxes.forEach((b) => b.addEventListener('change', upd));
    upd();
  }

  /* Тест */
  if ($('quiz')) {
    const sets = [...document.querySelectorAll('#quiz fieldset')];
    const upd = () => {
      let right = 0, done = 0;
      sets.forEach((f) => {
        const pick = f.querySelector('input:checked');
        const res = f.querySelector('.res');
        if (!pick) { res.textContent = ''; return; }
        done++;
        const ok = pick.value === f.dataset.a;
        if (ok) right++;
        res.className = 'res ' + (ok ? 'ok' : 'no');
        res.textContent = (ok ? 'Правильно. ' : 'Ні. ') + f.dataset.why;
      });
      $('quiz-total').innerHTML = done ? `<b>${right} з ${sets.length}</b><span>${done < sets.length ? 'Відповідайте далі.' : right === sets.length ? 'Усі відповіді правильні!' : 'Перечитайте сторінку і спробуйте ще раз.'}</span>` : '';
    };
    $('quiz').addEventListener('change', upd);
    $('quiz').addEventListener('submit', (e) => e.preventDefault());
    upd();
  }
}
