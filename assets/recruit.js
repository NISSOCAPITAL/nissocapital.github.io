/* 採用ページ 応募フォーム（送信先は Googleフォーム） */
(function () {
  // Googleフォームを作成したら、送信先URL（…/formResponse）と各項目の entry 番号を入れる
  var GFORM = {
    action: '',
    entry: { kubun: '', name: '', kana: '', birth: '', tel: '', email: '', school: '', career: '', motive: '', agree: '' }
  };
  var LABELS = { kubun: '応募区分', name: 'お名前', kana: 'ふりがな', birth: '生年月日', tel: '電話番号', email: 'メールアドレス', school: '学校名・学部／最終学歴', career: '職務経歴', motive: '志望動機・自己PR' };

  var form = document.getElementById('entry-form');
  if (!form) return;
  var box = form.parentNode;
  var confirmEl = box.querySelector('.rc-confirm');
  var listEl = box.querySelector('.rc-confirm__list');
  var doneEl = box.querySelector('.rc-done');
  var errEl = form.querySelector('.rc-form__err');
  var sendBtn = box.querySelector('.rc-send');

  if (!GFORM.action) {
    var note = document.createElement('p');
    note.className = 'rc-form__pending';
    note.innerHTML = '応募フォームは現在準備中です。<br>ご応募・お問い合わせは、お電話<span style="white-space: nowrap">（052-855-2699）</span>にてご連絡ください。';
    form.insertBefore(note, form.firstChild);
    form.querySelector('.rc-submit').disabled = true;
  }

  function val(n) {
    var el = form.elements[n];
    if (!el) return '';
    if (el.length !== undefined && el.tagName === undefined) {
      for (var i = 0; i < el.length; i++) if (el[i].checked) return el[i].value;
      return '';
    }
    if (el.type === 'checkbox') return el.checked ? el.value : '';
    return el.value.trim();
  }

  function markInvalid() {
    var bad = false;
    Array.prototype.forEach.call(form.querySelectorAll('[required]'), function (el) {
      var ok = el.type === 'radio' ? !!val(el.name) : el.type === 'checkbox' ? el.checked : el.checkValidity() && el.value.trim() !== '';
      var wrap = el.closest('.rc-field') || el.closest('.rc-agree');
      if (wrap) wrap.classList.toggle('is-invalid', !ok);
      if (!ok) bad = true;
    });
    return !bad;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!markInvalid()) {
      errEl.hidden = false;
      var first = form.querySelector('.is-invalid input, .is-invalid textarea');
      if (first) first.focus();
      return;
    }
    errEl.hidden = true;
    listEl.innerHTML = '';
    Object.keys(LABELS).forEach(function (k) {
      var dt = document.createElement('dt'); dt.textContent = LABELS[k];
      var dd = document.createElement('dd'); dd.textContent = val(k) || '（未記入）';
      listEl.appendChild(dt); listEl.appendChild(dd);
    });
    form.hidden = true;
    confirmEl.hidden = false;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  form.addEventListener('input', function (e) {
    var wrap = e.target.closest('.rc-field, .rc-agree');
    if (wrap && wrap.classList.contains('is-invalid')) markInvalid();
  });
  form.addEventListener('change', function (e) {
    var wrap = e.target.closest('.rc-field, .rc-agree');
    if (wrap && wrap.classList.contains('is-invalid')) markInvalid();
  });

  box.querySelector('.rc-back').addEventListener('click', function () {
    confirmEl.hidden = true;
    form.hidden = false;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  sendBtn.addEventListener('click', function () {
    if (!GFORM.action) {
      alert('ただいま応募フォームの準備中です。お手数ですが、お電話（052-855-2699）でご連絡ください。');
      return;
    }
    var f = document.createElement('form');
    f.method = 'POST';
    f.action = GFORM.action;
    f.target = 'rc-gform-sink';
    f.hidden = true;
    Object.keys(GFORM.entry).forEach(function (k) {
      if (!GFORM.entry[k]) return;
      var v = val(k);
      if (!v) return;
      var i = document.createElement('input');
      i.type = 'hidden'; i.name = 'entry.' + GFORM.entry[k]; i.value = v;
      f.appendChild(i);
    });
    document.body.appendChild(f);
    sendBtn.disabled = true;
    f.submit();
    setTimeout(function () {
      confirmEl.hidden = true;
      doneEl.hidden = false;
      doneEl.focus();
      f.remove();
    }, 800);
  });
})();
