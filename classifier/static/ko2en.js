const blang = (navigator.language || navigator.userLanguage).includes('ko')?'ko':'en';
let lang = localStorage.getItem("classifier_language")?localStorage.getItem("classifier_language"):blang;

const translations = {
  title:            { ko: "AI 가르치기",              en: "Teach AI" },   // 대문 카드(home_cls)와 같은 이름(261123 — 전엔 분류기)
  tab_learn:        { ko: "학습",                     en: "Train" },
  tab_test:         { ko: "시험",                     en: "Test" },
  tab_store:        { ko: "보관함",                   en: "Models" },
  nav_fullscreen:   { ko: "전체화면",                 en: "Full screen" },
  ok:               { ko: "확인",                     en: "OK" },
  cancel:           { ko: "취소",                     en: "Cancel" },
  delete:           { ko: "지우기", en: "Delete" },
  refresh:          { ko: "새로고침",                 en: "Refresh" },

  // 무엇으로 가르칠까
  what_to_learn:    { ko: "무엇으로 가르칠까요?",     en: "What should it learn from?" },
  src_image:        { ko: "이미지",                   en: "Image" },
  src_hand:         { ko: "손",                       en: "Hand" },
  src_face:         { ko: "얼굴",                     en: "Face" },
  src_pose:         { ko: "포즈",                     en: "Pose" },
  var_one:          { ko: "한 손",                    en: "One hand" },
  var_two:          { ko: "두 손",                    en: "Two hands" },
  var_upper:        { ko: "상반신",                   en: "Upper body" },
  var_full:         { ko: "전신",                     en: "Full body" },
  hint_image:       { ko: "AI는 사진을 1024개의 숫자로 바꿔서 봐요.", en: "The AI turns the picture into 1024 numbers." },
  hint_hand:        { ko: "AI는 손을 21개 점의 좌표로 봐요.",        en: "The AI sees a hand as 21 points." },
  hint_face:        { ko: "AI는 얼굴을 52가지 표정 점수로 봐요.",    en: "The AI sees a face as 52 expression scores." },
  hint_pose:        { ko: "AI는 몸을 관절 점의 좌표로 봐요.",        en: "The AI sees a body as joint points." },
  confirm_source_change: { ko: "바꾸면 모은 예시가 지워져요. 바꿀까요?", en: "Changing this clears the examples you collected. Change it?" },

  // 종류
  classes_title:    { ko: "종류",                     en: "Classes" },
  class_add:        { ko: "종류 추가",                en: "Add class" },
  class_default:    { ko: "종류",                     en: "Class" },
  class_name:       { ko: "종류 이름",                en: "Class name" },
  hold_collect:     { ko: "꾹 눌러 모으기", en: "Hold to collect" },
  upload_photos:    { ko: "사진",                     en: "Photos" },
  clear_samples:    { ko: "비우기",                   en: "Clear" },
  no_samples:       { ko: "아직 예시가 없어요.", en: "No examples yet." },
  samples_n:        { ko: (n) => `${n}장`,            en: (n) => `${n}` },
  max_classes:      { ko: "종류는 10개까지 만들 수 있어요.", en: "You can make up to 10 classes." },
  max_samples:      { ko: (n) => `"${n}"의 예시는 200장까지 모을 수 있어요.`, en: (n) => `"${n}" can have up to 200 examples.` },
  name_dup:         { ko: "비어 있거나 겹치는 이름이에요.", en: "That name is empty or already used." },
  confirm_del_class:   { ko: (n) => `"${n}" 종류를 지울까요?`, en: (n) => `Delete class "${n}"?` },
  confirm_clear_class: { ko: (n) => `"${n}"의 예시를 모두 지울까요?`, en: (n) => `Clear all examples of "${n}"?` },
  photo_fail:       { ko: "읽지 못한 사진이 있어요.", en: "Some photos could not be read." },

  // 카메라
  cam_on:           { ko: "카메라 켜기",              en: "Camera on" },
  cam_off:          { ko: "카메라 끄기",              en: "Camera off" },
  cam_off_note:     { ko: "카메라가 꺼져 있어요.",    en: "The camera is off." },
  cam_wait:         { ko: "piBrain 카메라를 기다리는 중…", en: "Waiting for piBrain's camera…" },
  loading_model:    { ko: "AI 준비 중…", en: "Loading the AI…" },
  load_fail:        { ko: "AI를 불러오지 못했어요. 새로고침해 보세요.", en: "Could not load the AI. Try reloading the page." },
  ai_sees:          { ko: "AI가 보는 그림",           en: "What the AI sees" },
  see_none_hand:    { ko: "손이 안 보여요",           en: "No hand in view" },
  see_none_face:    { ko: "얼굴이 안 보여요",         en: "No face in view" },
  see_none_pose:    { ko: "몸이 안 보여요",           en: "No body in view" },

  // 배우기
  train:            { ko: "AI 가르치기", en: "Teach the AI" },
  need_two:         { ko: "종류 2개 이상에 예시를 모아 주세요.", en: "Collect examples for at least 2 classes." },
  training_ep:      { ko: (e, n) => `배우는 중 ${e}/${n}`, en: (e, n) => `Training ${e}/${n}` },
  acc:              { ko: "맞힌 비율",                en: "Accuracy" },
  train_done_ok:    { ko: "잘 배웠어요! 이제 시험해 보세요.", en: "Trained! Try it out." },
  train_done_low:   { ko: "아직 헷갈려 해요. 예시를 더 모아 볼까요?", en: "Still confused. Collect more examples?" },
  train_fail:       { ko: "배우다가 멈췄어요. 다시 해 보세요.", en: "Training stopped. Try again." },
  stale:            { ko: "예시나 종류가 바뀌었어요. 다시 가르쳐야 반영돼요.", en: "Examples or classes changed. Train again to apply." },
  confusion:        { ko: "헷갈린 표", en: "Confusion table" },
  confusion_hint:   { ko: "(줄 = 실제, 칸 = AI 답)", en: "(rows: actual, columns: AI answer)" },
  live_title:       { ko: "지금 보이는 것",           en: "Live" },

  // 저장
  save_title:       { ko: "piBrain에 저장", en: "Save to piBrain" },
  save_name_ph:     { ko: "모델 이름",                en: "Model name" },
  save_btn:         { ko: "저장",                     en: "Save" },
  save_exists:      { ko: (n) => `"${n}" 모델이 이미 있어요. 덮어쓸까요?`, en: (n) => `"${n}" already exists. Overwrite it?` },
  saved_ok:         { ko: (n) => `"${n}" 모델을 저장했어요.`, en: (n) => `Saved the model "${n}".` },
  block_hint:       { ko: (n) => `블록에서는 [분류 모델 (mymodel) (${n}) 을(를) 불러오기]로 불러 써요.`, en: (n) => `In blocks, use "Load classification model (mymodel) (${n})".` },
  err_model_name:   { ko: "모델 이름에 쓸 수 없는 글자가 있어요. (/ \\ : * ? \" < > |, 40자까지)", en: "The model name has characters that can't be used. (/ \\ : * ? \" < > |, up to 40 characters)" },
  err_model_exists: { ko: "같은 이름의 모델이 있어요.", en: "A model with that name already exists." },
  err_model_bad:    { ko: "모델 파일이 올바르지 않아요.", en: "The model files are not valid." },
  err_model_save:   { ko: "piBrain에 저장하지 못했어요.", en: "Could not save on piBrain." },
  err_model_missing:{ ko: "모델을 찾지 못했어요.",    en: "Model not found." },
  err_net:          { ko: "piBrain과 연결하지 못했어요.", en: "Could not reach piBrain." },

  // 시험
  test_pick:        { ko: "시험할 모델",              en: "Model to test" },
  test_unsaved:     { ko: "방금 배운 모델 (저장 전)", en: "Just trained (not saved)" },
  test_empty:       { ko: "왼쪽에서 모델을 골라 주세요.", en: "Pick a model on the left." },
  threshold:        { ko: "확신 정도",                en: "Confidence" },
  threshold_hint:   { ko: "이보다 덜 확실하면 \"모르겠어요\"라고 답해요.", en: "Below this, it answers \"Not sure\"." },
  unsure:           { ko: "모르겠어요",               en: "Not sure" },
  test_photo:       { ko: "사진으로 시험",            en: "Test with a photo" },
  no_models:        { ko: "저장한 모델이 없어요.",    en: "No saved models." },

  // 보관함
  store_hint:       { ko: "piBrain에 저장된 모델이에요. 블록이나 파이썬에서 이름으로 불러 써요.", en: "Models saved on piBrain. Load them by name in blocks or Python." },
  st_test:          { ko: "시험",                     en: "Test" },
  st_continue:      { ko: "이어서 배우기",            en: "Keep training" },
  st_rename:        { ko: "이름 바꾸기",              en: "Rename" },
  st_download:      { ko: "내려받기",                 en: "Download" },
  rename_prompt:    { ko: "새 이름",                  en: "New name" },
  confirm_delete_model: { ko: (n) => `"${n}" 모델을 지울까요? 되돌릴 수 없어요.`, en: (n) => `Delete "${n}"? This can't be undone.` },
  deleted_ok:       { ko: (n) => `"${n}" 모델을 지웠어요.`, en: (n) => `Deleted the model "${n}".` },
  replace_learn:    { ko: "지금 모은 예시가 지워져요. 불러올까요?", en: "This replaces the examples you have now. Continue?" },
  continue_ok:      { ko: (n) => `"${n}"의 예시를 불러왔어요.`, en: (n) => `Loaded the examples of "${n}".` },
  cam_fail:         { ko: "카메라를 켜지 못했어요. 잠시 뒤 다시 켜 보세요.", en: "Could not turn on the camera. Try again in a moment." },
  // 261028 — 접근성 이름·툴팁(data-aria-key / data-title-key)
  language:         { ko: "언어",                     en: "Language" },
  resize:           { ko: "크기 조절",                en: "Resize" },
  // 261027v4 — 화면 검토
  go_train:         { ko: "학습하러 가기",            en: "Go to training" },
  test_empty_none:  { ko: "모델을 학습해서 저장하면 여기서 시험할 수 있어요.", en: "Train and save a model to test it here." },
  st_more:          { ko: "더 보기",                  en: "More" },
  // 가져오기(261221) — [내려받기]로 받은 zip 을 다시 넣는다
  st_import:        { ko: "가져오기",                 en: "Import" },
  import_busy:      { ko: "모델을 가져오는 중…",      en: "Importing the model…" },
  import_done:      { ko: (n) => `"${n}" 모델을 가져왔어요.`, en: (n) => `Imported the model "${n}".` },
  import_renamed:   { ko: (n) => `같은 이름이 있어서 "${n}" 이름으로 가져왔어요.`, en: (n) => `A model with that name exists, so it was imported as "${n}".` },
  err_import_zip:   { ko: "zip 파일을 열지 못했어요.", en: "Could not open the zip file." },
  err_import_none:  { ko: "이 zip 에 모델 파일(project.json·classifier.json·classifier.bin)이 없어요.", en: "This zip has no model files (project.json, classifier.json, classifier.bin)." },
  err_import_many:  { ko: "이 zip 에 모델이 여러 개 있어요. 하나씩 넣어 주세요.", en: "This zip has more than one model. Import them one at a time." },
  err_import_old:   { ko: "예전 판(624)에서 만든 모델이라 쓸 수 없어요. 여기서 다시 가르쳐 주세요.", en: "This model was made with the old version (624) and can't be used. Teach it again here." },
  err_import_big:   { ko: "파일이 너무 커요(64MB까지).", en: "The file is too large (up to 64 MB)." },
  // 카메라 고르기(261120) — 보드 카메라 + 꽂혀 있는 USB 카메라
  cam_pick:         { ko: "카메라 고르기", en: "Choose camera" },
  marks_toggle:     { ko: "점 표시", en: "Show points" },
  cam_board:        { ko: "파이브레인 카메라", en: "piBrain camera" },
  cam_usb:          { ko: (n, name) => `cam${n} · ${name || "USB 카메라"}`, en: (n, name) => `cam${n} · ${name || "USB camera"}` },   // 블록 [USB 카메라 (cam1) 로 사진 찍기] 와 같은 이름(cam1·cam2)
  cam_missing:      { ko: (n) => `cam${n} · (빠짐)`, en: (n) => `cam${n} · (unplugged)` },
  cam_sel_fail:     { ko: (e) => { const m = String(e).match(/^(.*[가-힣].*?) \/ ([^가-힣]+)$/); return `카메라를 바꾸지 못했어요. (${m ? m[1] : e})`; },
                        en: (e) => { const m = String(e).match(/^(.*[가-힣].*?) \/ ([^가-힣]+)$/); return `Could not switch the camera. (${m ? m[2] : e})`; } },
  cam_sel_note:     { ko: "학습할 때와 쓸 때 같은 카메라를 쓰면 더 잘 맞아요.", en: "Use the same camera for training and for use for better results." },
  // 학습 단계 표시(261120) — 오른쪽 칸 위
  steps_label:      { ko: "학습 순서", en: "Training steps" },
  step_collect:     { ko: "모으기", en: "Collect" },
  step_train:       { ko: "가르치기", en: "Teach" },
  step_save:        { ko: "저장하고 시험", en: "Save and test" },
  // 지금 할 일 한 문장(261222) — 단계 이름 아래 크게
  say_collect:      { ko: (n) => `‘${n}’ 차례예요. 카메라에 보여 주고 꾹 눌러 모으세요.`, en: (n) => `Now “${n}”. Show it to the camera and hold the button to collect.` },
  say_add:          { ko: "[종류 추가]로 종류를 하나 더 만들어 주세요.", en: "Add one more class with [Add class]." },
  say_ready_few:    { ko: "이제 가르칠 수 있어요. 더 모으면 더 잘 맞혀요.", en: "Ready to teach. More examples make it better." },
  say_ready:        { ko: "다 모았어요. AI를 가르쳐 볼까요?", en: "All collected. Shall we teach the AI?" },
  say_training:     { ko: "AI가 배우고 있어요…", en: "The AI is learning…" },
  say_stale:        { ko: "예시가 바뀌었어요. 다시 가르쳐 주세요.", en: "The examples changed. Teach it again." },
  say_save:         { ko: (p) => `정확도 ${p}%! 이름을 정해 저장해 보세요.`, en: (p) => `${p}% accuracy! Name it and save.` },
  say_saved:        { ko: (n) => `‘${n}’ 저장했어요. [시험]에서 확인해 보세요.`, en: (n) => `Saved “${n}”. Try it in [Test].` },
  // 개발자 스타일의 짧은 글(261223, 사용자) — t() 와 setLanguage 가 '<키>_dev' 가 있으면 그것을 쓴다
  what_to_learn_dev: { ko: "입력", en: "Input" },
  no_samples_dev:   { ko: "예시 없음", en: "No examples" },
  say_collect_dev:  { ko: (n, c) => `${n} · 예시 ${c}장 · 카메라에 보이게 두고 [꾹 눌러 모으기]`, en: (n, c) => `${n} · ${c} examples · Show it to the camera and use [Hold to collect]` },
  say_add_dev:      { ko: "종류 2개 이상 필요 · [종류 추가]", en: "At least 2 classes needed · [Add class]" },
  say_ready_few_dev:{ ko: "학습 가능 · 종류마다 예시 10장 이상 권장", en: "Ready to train · 10 or more examples per class recommended" },
  say_ready_dev:    { ko: "예시 준비됨 · [AI 가르치기]로 학습 시작", en: "Examples ready · Start training with [Teach AI]" },
  say_training_dev: { ko: "학습 중…", en: "Training…" },
  say_stale_dev:    { ko: "예시가 바뀜 · 다시 학습 필요", en: "Examples changed · Train again" },
  say_save_dev:     { ko: (p) => `정확도 ${p}% · 이름을 넣고 [저장]`, en: (p) => `Accuracy ${p}% · Enter a name and [Save]` },
  say_saved_dev:    { ko: (n) => `${n} 저장됨 · [시험]에서 확인`, en: (n) => `${n} saved · Check it in [Test]` },
  curve_title:      { ko: "학습 곡선", en: "Training curve" },
};

// 개발자 스타일이면 '<키>_dev' 가 있을 때 그 짧은 글을 쓴다(261223)
const textOf = (key) => (document.documentElement.getAttribute('data-style') === 'dev' && translations[key + '_dev']) || translations[key] || {};

const t = (key, ...args) => {
  const v = textOf(key)[lang];
  if (v === undefined) return key;
  return typeof v === 'function' ? v(...args) : v;
};

const setLanguage = (langCode) => {
  lang = langCode;
  document.documentElement.lang = langCode;
  document.querySelectorAll('[data-key]').forEach(el => {
    const key = el.getAttribute('data-key');
    const v = textOf(key)[langCode];
    if (typeof v !== 'string') return;
    if (el.tagName === 'INPUT') el.placeholder = v;
    else el.textContent = v;
  });
  // 툴팁·접근성 이름(261028): data-title-key → title(+aria-label), data-aria-key → aria-label
  document.querySelectorAll('[data-title-key]').forEach(el => {
    const v = (translations[el.getAttribute('data-title-key')] || {})[langCode];
    if (typeof v === 'string') { el.title = v; el.setAttribute('aria-label', v); }
  });
  document.querySelectorAll('[data-aria-key]').forEach(el => {
    const v = (translations[el.getAttribute('data-aria-key')] || {})[langCode];
    if (typeof v === 'string') el.setAttribute('aria-label', v);
  });
  localStorage.setItem("classifier_language", langCode);
};

/* 언어는 쿠키 pibo_lang 로 모든 앱이 같이 쓴다(261215, 사용자) — 포트마다 localStorage 가 따로라 대문에서 바꿔도 다른 앱이 몰랐다.
   쿠키가 있으면 그 값. 바꿀 때는 키트(pibo-ui.js)가 쿠키에 적는다. 1·2행(영문판 델타)을 건드리지 않으려고 끝에 둔다 */
(function () {
  try {
    var m = document.cookie.match(/(?:^|;\s*)pibo_lang=(ko|en)(?:;|$)/);
    if (m) { lang = m[1]; localStorage.setItem("classifier_language", m[1]); localStorage.setItem("language", m[1]); }
  } catch (e) { /* 사생활 모드 */ }
})();
