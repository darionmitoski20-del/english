/* Izgovor app — all logic. Works on GitHub Pages (Web Speech API) and inside Claude (claude.use). */
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s).toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]/g,' ').split(/\s+/).filter(Boolean);
const dstr = d => d.toLocaleDateString('sv');
const today = () => dstr(new Date());
const pick = (arr, n) => arr[((n % arr.length) + arr.length) % arr.length];
const dayNum = () => Math.floor((new Date() - new Date(new Date().getFullYear(),0,0)) / 864e5);
const weekNum = () => { const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7); const w1 = new Date(d.getFullYear(),0,4); return d.getFullYear()*100 + 1 + Math.round(((d - w1) / 864e5 - 3 + (w1.getDay() + 6) % 7) / 7); };

/* ---------- icons ---------- */
const I = {
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
 ear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="5" height="7" rx="2"/><rect x="16" y="14" width="5" height="7" rx="2"/></svg>',
 chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
 me:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
 pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
 fire:'<svg viewBox="0 0 24 24" fill="#ffb703" stroke="none"><path d="M12 2s5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 1-3s0 2 2 3c0-4 2-6 2-10z"/></svg>',
 star:'<svg viewBox="0 0 24 24" fill="#ffb703"><path d="M12 2l3 7 7 .6-5.3 4.7 1.6 7.2L12 17.8 5.7 21.5l1.6-7.2L2 9.6 9 9z"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>',
 medal:'<svg viewBox="0 0 48 48"><path d="M14 4h8l4 12h-8zM34 4h-8l-4 12h8z" fill="#6d4aff"/><circle cx="24" cy="30" r="14" fill="#ffb703"/><circle cx="24" cy="30" r="9" fill="#ffd166"/><path d="M24 24l2 4 4 .5-3 3 .8 4.5-3.8-2-3.8 2 .8-4.5-3-3 4-.5z" fill="#c96a00"/></svg>'
};

/* ---------- state ---------- */
const DEF = {xp:0,best:{},attempts:0,perfect:0,days:{},streak:0,streakMax:0,lastDay:'',talks:0,listens:0,journals:0,challenges:0,chalWeek:0,words:[],mine:[],journal:[],tried:{},listened:{},plan:{},rate:0.9,strict:true,apiKey:'',remind:'20:00',badges:{},showTr:false};
let S = {};
try { S = JSON.parse(localStorage.getItem('izg2') || 'null') || {}; } catch (e) { S = {}; }
S = Object.assign({}, DEF, S);
try { const old = JSON.parse(localStorage.getItem('izg') || 'null'); if (old && old.best && !S.migrated) { Object.assign(S.best, old.best); S.migrated = 1; } } catch (e) {}
const save = () => { try { localStorage.setItem('izg2', JSON.stringify(S)); } catch (e) {} };

const plan = () => { if (S.plan.day !== today()) S.plan = {day:today(),warm:0,listen:0,talk:0,journal:0,bonus:false}; return S.plan; };
const liveStreak = () => { const y = new Date(); y.setDate(y.getDate()-1); return (S.lastDay === today() || S.lastDay === dstr(y)) ? S.streak : 0; };
const lvl = xp => { let i = 0; while (i < LEVELS.length-1 && xp >= LEVELS[i+1]) i++; return i; };

function toast(msg){ const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2200); }

function addXP(n, why){
  const d = today();
  if (S.lastDay !== d) { const y = new Date(); y.setDate(y.getDate()-1); S.streak = S.lastDay === dstr(y) ? S.streak + 1 : 1; S.lastDay = d; S.streakMax = Math.max(S.streakMax, S.streak); }
  const before = lvl(S.xp);
  S.xp += n; S.days[d] = (S.days[d] || 0) + n;
  const p = plan();
  if (!p.bonus && p.warm >= 5 && p.listen && p.talk && p.journal) { p.bonus = true; S.xp += 30; S.days[d] += 30; setTimeout(() => toast('Daily plan complete! +30 XP bonus'), 2400); }
  const now = lvl(S.xp);
  save();
  toast('+' + n + ' XP' + (why ? ' · ' + why : ''));
  if (now > before) setTimeout(() => toast('Level up! You are now ' + LEVEL_NAMES[now]), 2400);
  checkBadges(); renderHud();
}
function badgeStats(){ return {attempts:S.attempts,perfect:S.perfect,streakMax:S.streakMax,xp:S.xp,talks:S.talks,listens:S.listens,journals:S.journals,words:S.words.length,challenges:S.challenges,topics:Object.keys(S.tried).filter(k => TOPICS.some(t => t.id === k)).length}; }
function checkBadges(){ const st = badgeStats(); BADGES.forEach(b => { if (!S.badges[b.id] && b.test(st)) { S.badges[b.id] = today(); save(); setTimeout(() => toast('New badge: ' + b.name), 4600); } }); }

/* ---------- voice out ---------- */
let T = null, D = null, AIC = null, voices = [];
function loadVoices(){ try { voices = speechSynthesis.getVoices().filter(v => /^en[-_]US/i.test(v.lang)); } catch (e) {} }
try { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; } catch (e) {}
function voiceFor(kind){
  const f = /samantha|zira|aria|jenny|ava|allison|susan|victoria|female|google us english/i, m = /alex|david|guy|daniel|fred|aaron|tom|male/i;
  const re = kind === 'm' ? m : f;
  return voices.find(v => re.test(v.name) && !(kind === 'f' && /male/i.test(v.name) && !/female/i.test(v.name))) || voices[0] || null;
}
function speak(text, o = {}){
  const rate = o.rate || S.rate;
  if (T) return T.speak(text, {language:'en', rate:Math.max(.7, Math.min(1.5, rate)), voice:o.kind === 'm' ? 'rounded' : 'airy'}).catch(e => { if (e && e.code === 'not_granted') { T = null; return speak(text, o); } });
  return new Promise(res => {
    try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; const v = voiceFor(o.kind || 'f'); if (v) u.voice = v; u.rate = rate; u.pitch = o.kind === 'm' ? .9 : 1.05; u.onend = res; u.onerror = res; speechSynthesis.speak(u); }
    catch (e) { res(); }
  });
}

/* ---------- voice in ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let cur = null;
function canListen(){ return !!(D || SR); }
function listen({onPartial, continuous} = {}){
  return new Promise((resolve, reject) => {
    if (D) {
      cur = {fin:'', partial:onPartial, resolve, stop:() => D.stop().catch(() => {})};
      D.start().catch(e => { cur = null; reject(e && e.code === 'not_granted' ? 'denied' : 'fail'); });
      return;
    }
    if (!SR) { reject('nosr'); return; }
    try { speechSynthesis.cancel(); } catch (e) {}
    const r = new SR(); r.lang = 'en-US'; r.interimResults = true; r.continuous = !!continuous; r.maxAlternatives = 1;
    let fin = '', err = '';
    r.onresult = e => { let tmp = ''; for (let k = e.resultIndex; k < e.results.length; k++) { const t = e.results[k][0].transcript; if (e.results[k].isFinal) fin += ' ' + t; else tmp += t; } onPartial && onPartial((fin + ' ' + tmp).trim()); };
    r.onerror = e => { err = e.error; };
    r.onend = () => { cur = null; (err === 'not-allowed' || err === 'service-not-allowed') ? reject('denied') : resolve(fin.trim()); };
    cur = {stop:() => r.stop()};
    try { r.start(); } catch (e) { cur = null; reject('fail'); }
  });
}
const stopListen = () => { if (cur) cur.stop(); };
const listenErr = e => e === 'denied' ? 'Microphone is blocked. Allow it in browser settings. (Дозволи микрофон.)' : e === 'nosr' ? 'This browser cannot hear you. Use Chrome (Android) or Safari (iPhone).' : 'Did not work. Try again.';

/* ---------- AI ---------- */
const hasAI = () => !!(AIC || S.apiKey);
async function ask(system, user, max = 500){
  if (AIC) { const r = await AIC(system + '\n\n' + user, {modelTier:'quick'}); return r.text; }
  if (!S.apiKey) throw new Error('noai');
  if (!S.apiKey.startsWith('sk-ant-')) {
    const o = await fetch('https://api.openai.com/v1/chat/completions', {method:'POST', headers:{'content-type':'application/json','authorization':'Bearer ' + S.apiKey}, body:JSON.stringify({model:'gpt-6-luna', max_completion_tokens:max * 3, messages:[{role:'developer', content:system}, {role:'user', content:user}]})});
    if (!o.ok) throw new Error('OpenAI ' + o.status);
    const oj = await o.json(); return ((oj.choices || [])[0] || {}).message?.content || '';
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', {method:'POST', headers:{'content-type':'application/json','x-api-key':S.apiKey,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}, body:JSON.stringify({model:'claude-haiku-5-5', max_tokens:max, system, messages:[{role:'user', content:user}]})});
  if (!r.ok) throw new Error('API ' + r.status);
  const j = await r.json(); return (j.content || []).map(c => c.text || '').join('');
}
const asJSON = t => { const m = String(t).match(/\{[\s\S]*\}/); if (!m) return null; try { return JSON.parse(m[0]); } catch (e) { return null; } };
const NTFY = 'izgovor-fedb4a3e6a';
const MK = 'Пиши на македонски со кирилица, едноставно, за човек со основно ниво.';

/* ---------- navigation ---------- */
const TABS = [['today','Today',I.home],['practice','Practice',I.mic],['listen','Listen',I.ear],['talk','Talk',I.chat],['me','Me',I.me]];
$('tabbar').innerHTML = TABS.map(t => `<button data-v="${t[0]}">${t[2]}<span>${t[1]}</span></button>`).join('');
function show(v){
  if (!TABS.some(t => t[0] === v)) v = 'today';
  stopListen();
  document.querySelectorAll('.view').forEach(s => s.classList.toggle('on', s.id === 'v-' + v));
  document.querySelectorAll('#tabbar button').forEach(b => b.setAttribute('aria-current', b.dataset.v === v ? 'page' : 'false'));
  ({today:renderToday, practice:renderPractice, listen:renderListenList, talk:renderTalkHome, me:renderMe})[v]();
  if (location.hash.slice(1) !== v) history.replaceState(null, '', '#' + v);
  window.scrollTo(0, 0);
}
$('tabbar').addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.v); });
window.addEventListener('hashchange', () => show(location.hash.slice(1)));

/* ---------- TODAY ---------- */
function renderHud(){
  const L = lvl(S.xp), lo = LEVELS[L], hi = LEVELS[L+1] || LEVELS[L] + 2000;
  $('lvlName').innerHTML = I.star + ' Level ' + (L+1) + ' · ' + LEVEL_NAMES[L];
  $('streakPill').innerHTML = I.fire + ' ' + liveStreak() + ' day' + (liveStreak() === 1 ? '' : 's');
  $('xpFill').style.width = Math.min(100, (S.xp - lo) / (hi - lo) * 100) + '%';
  $('xpTxt').textContent = S.xp + ' / ' + hi + ' XP';
  $('xpToday').textContent = 'Today: ' + (S.days[today()] || 0) + ' XP';
}
function renderToday(){
  renderHud();
  const h = new Date().getHours();
  $('hello').textContent = h < 12 ? 'Good morning! Ready to talk?' : h < 18 ? 'Good afternoon! Let\'s practice.' : 'Good evening! Your 15 minutes start now.';
  const q = pick(QUOTES, dayNum());
  $('quote').innerHTML = esc(q[0]) + '<small hidden>' + esc(q[1]) + '</small>';
  $('quote').onclick = () => { $('quote').querySelector('small').hidden = false; speak(q[0]); };
  const p = plan();
  const items = [
    ['warm', 'Warm up: 5 sentences', Math.min(p.warm, 5) + '/5 · daily mix', '#ff6b3d', I.mic, p.warm >= 5, () => { show('practice'); setSource('mix'); }],
    ['listen', 'Listen to 1 dialog', 'type what you hear', '#3d7bff', I.ear, !!p.listen, () => show('listen')],
    ['talk', 'Talk: 1 chat or question', 'speak freely', '#a855f7', I.chat, !!p.talk, () => show('talk')],
    ['journal', 'Tonight\'s journal', '1 minute about your day', '#2f9e6e', I.pen, !!p.journal, () => { show('me'); meTab('journal'); }]
  ];
  const done = items.filter(i => i[5]).length;
  $('planPct').textContent = done + '/4';
  $('plan').innerHTML = items.map((it, k) => `<li class="${it[5] ? 'done' : ''}"><span class="ico" style="background:${it[3]}">${it[4]}</span><span><b>${it[1]}</b><br><small class="mut">${it[2]}</small></span><button class="btn sm${it[5] ? ' alt' : ''}" data-k="${k}">${it[5] ? 'Again' : 'Go'}</button></li>`).join('');
  $('plan').onclick = e => { const b = e.target.closest('button'); if (b) items[+b.dataset.k][6](); };
  const wk = weekNum();
  $('chal').textContent = pick(CHALLENGES, wk);
  const did = S.chalWeek === wk;
  $('chalDone').textContent = did ? 'Done this week ✓' : 'I did it! +50 XP';
  $('chalDone').disabled = did;
  const weak = weakItems().length;
  $('revTxt').textContent = (new Date().getDay() === 0 ? 'It\'s Sunday — review day! ' : 'Best on Sunday. ') + weak + ' sentences to repeat.';
  const tip = pick(BODY_TIPS, dayNum());
  $('tipT').textContent = tip[0]; $('tipD').textContent = tip[1];
}
$('chalDone').onclick = () => { if (S.chalWeek === weekNum()) return; S.chalWeek = weekNum(); S.challenges++; addXP(50, 'brave!'); renderToday(); };
$('revGo').onclick = () => { show('practice'); setSource('review'); };

/* ---------- PRACTICE ---------- */
const mineTopic = () => ({id:'mine', name:'My sentences', color:'#64748b', tip:'Твои реченици што ти требаат во животот. Додавај нови во Me → My sentences.', gram:'Кажи ги секој ден додека не станат природни.', p:S.mine});
const allTopics = () => S.mine.length ? TOPICS.concat([mineTopic()]) : TOPICS;
const items = t => t.p.map((p, i) => ({k:t.id + i, en:p[0], mk:p[1], t}));
const allItems = () => allTopics().flatMap(items);
function weakItems(){ return allItems().filter(x => S.best[x.k] != null && S.best[x.k] < 90).sort((a, b) => S.best[a.k] - S.best[b.k]).slice(0, 15); }
function mixItems(){
  let seed = Number(today().replace(/-/g, ''));
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const all = allItems().filter(x => !/^(th|w|r|i)\d/.test(x.k) || rnd() < .3);
  const weak = weakItems().slice(0, 2), fresh = all.filter(x => S.best[x.k] == null), out = [...weak];
  while (out.length < 5 && (fresh.length || all.length)) { const src = fresh.length && rnd() < .75 ? fresh : all; const x = src.splice(Math.floor(rnd() * src.length), 1)[0]; if (x && !out.includes(x)) out.push(x); }
  return out;
}
const P = {src:'mix', list:[], pos:0, heard:'', open:false, recUrl:null, recording:null};
function setSource(src){
  P.src = src; P.pos = 0;
  if (src === 'mix') P.list = mixItems();
  else if (src === 'review') { P.list = weakItems(); if (!P.list.length) { toast('Nothing to review yet — great!'); P.src = 'mix'; P.list = mixItems(); } }
  else { const t = allTopics().find(x => x.id === src) || TOPICS[0]; P.src = t.id; P.list = items(t); }
  renderPractice();
}
function renderChips(){
  const c = [['mix','Daily mix','#6d4aff'],['review','Review','#ef4444']].concat(allTopics().map(t => [t.id, t.name, t.color]));
  $('chips').innerHTML = c.map(x => `<button class="chip" data-s="${x[0]}" aria-pressed="${P.src === x[0]}"><i style="background:${x[2]}"></i>${esc(x[1])}</button>`).join('');
  const b = $('chips').querySelector('[aria-pressed=true]'); if (b) b.scrollIntoView({block:'nearest', inline:'center'});
}
$('chips').onclick = e => { const b = e.target.closest('button'); if (b) setSource(b.dataset.s); };
$('wave').innerHTML = Array.from({length:24}, (_, k) => `<span style="animation-delay:${(k % 7) * .11}s"></span>`).join('');
function renderPractice(){
  if (!P.list.length) { P.list = P.src === 'mix' ? mixItems() : P.list; }
  if (!P.list.length) P.list = items(TOPICS[0]);
  renderChips();
  const it = P.list[P.pos], t = it.t;
  $('stage').style.setProperty('--tc', t.color);
  $('tname').textContent = P.src === 'mix' ? 'Daily mix · ' + t.name : P.src === 'review' ? 'Review · ' + t.name : t.name;
  $('count').textContent = (P.pos + 1) + ' / ' + P.list.length + (S.best[it.k] != null ? ' · best ' + S.best[it.k] + '%' : '');
  $('phrase').innerHTML = it.en.split(' ').map(w => `<button class="w" type="button">${esc(w)}</button>`).join('');
  P.open = S.showTr; trText(it);
  $('tip').textContent = t.tip; $('gram').textContent = t.gram || '';
  $('heard').textContent = ''; $('res').classList.remove('on'); P.heard = '';
  $('recPlay').hidden = true; P.recUrl = null;
  $('hint').textContent = 'Listen first. Then tap the red button and say it. Tap any word to save it.';
}
function trText(it){ const b = $('trb'); b.classList.toggle('open', P.open); b.textContent = P.open ? it.mk : 'Show translation 👁'; }
$('trb').onclick = () => { P.open = !P.open; trText(P.list[P.pos]); };
$('phrase').onclick = e => { const b = e.target.closest('.w'); if (!b) return; const w = norm(b.textContent)[0]; if (!w) return; speak(w, {rate:.8}); addWord(w, P.list[P.pos].en, P.list[P.pos].mk); };
function addWord(w, sentence, mk){
  if (S.words.some(x => x.w === w)) { toast('"' + w + '" is already in My words'); return; }
  const item = {w, s:sentence, smk:mk || '', mk:''}; S.words.unshift(item); save(); toast('Saved "' + w + '" to My words'); checkBadges();
  if (hasAI()) ask('Ти си речник.', 'Преведи го англискиот збор "' + w + '" на македонски (кирилица) како што е употребен во реченицата: "' + sentence + '". Одговори само со преводот, 1–3 збора.', 40).then(t => { item.mk = t.trim().slice(0, 40); save(); }).catch(() => {});
}
$('play').onclick = () => speak(P.list[P.pos].en);
$('slow').onclick = () => speak(P.list[P.pos].en, {rate:Math.max(.6, S.rate - .3)});
$('prev').onclick = () => { stopListen(); if (P.pos > 0) P.pos--; renderPractice(); };
$('nextb').onclick = () => { stopListen(); if (P.pos < P.list.length - 1) P.pos++; else { toast('Set finished! 🎉'); P.pos = 0; if (P.src === 'mix') P.list = mixItems(); } renderPractice(); };
function setLive(on, el = $('stage')){ el.classList.toggle('listening', on); }
function showHeard(txt, lbl){ $('heard').innerHTML = lbl + ' <i></i>'; $('heard').querySelector('i').textContent = txt; }
$('mic').onclick = () => {
  if (cur) { stopListen(); return; }
  [...document.querySelectorAll('#phrase .w')].forEach(s => s.className = 'w'); $('res').classList.remove('on');
  P.heard = ''; $('hint').textContent = 'Listening… say the sentence, then wait.';
  setLive(true);
  listen({onPartial:t => showHeard(t, 'Hearing:')}).then(txt => { setLive(false); P.heard = txt; if (txt) showHeard(txt, 'I heard:'); grade(); }).catch(e => { setLive(false); $('hint').textContent = listenErr(e); });
};
function align(t, h){
  const n = t.length, m = h.length, d = Array.from({length:n+1}, () => Array(m+1).fill(0));
  for (let a = n-1; a >= 0; a--) for (let b = m-1; b >= 0; b--) d[a][b] = t[a] === h[b] ? d[a+1][b+1] + 1 : Math.max(d[a+1][b], d[a][b+1]);
  const ok = Array(n).fill(false); let a = 0, b = 0;
  while (a < n && b < m) { if (t[a] === h[b]) { ok[a] = true; a++; b++; } else if (d[a+1][b] >= d[a][b+1]) a++; else b++; }
  return ok;
}
function wordHint(w){
  if (/th/.test(w)) return '„' + w + '“ има TH: јазикот меѓу забите, не „т“ или „д“.';
  if (/^w|wh/.test(w)) return '„' + w + '“ почнува со W: заокружи усни како „у“, без заби.';
  if (/^v/.test(w)) return '„' + w + '“ почнува со V: горните заби на долната усна.';
  if (/r/.test(w)) return '„' + w + '“ има американско R: јазикот назад, без треперење.';
  if (/(ee|ea|ie)/.test(w)) return '„' + w + '“ има долго „ии“ — развлечи го и насмевни се.';
  if (/i/.test(w) && w.length <= 5) return '„' + w + '“ има кратко „и“ — брзо и опуштено.';
  return '„' + w + '“ — кажи го полека, слог по слог, па побрзо.';
}
async function grade(){
  const it = P.list[P.pos], heard = P.heard.trim();
  if (!heard) { $('hint').textContent = 'I did not hear you. Try again, a bit louder and closer to the phone.'; return; }
  const tw = norm(it.en), hw = norm(heard), ok = align(tw, hw), m = ok.filter(Boolean).length;
  const spans = [...document.querySelectorAll('#phrase .w')];
  ok.forEach((v, k) => spans[k] && (spans[k].className = 'w ' + (v ? 'ok' : 'bad')));
  const pct = S.strict ? Math.round(2 * m / (tw.length + hw.length) * 100) : Math.round(m / tw.length * 100);
  S.best[it.k] = Math.max(S.best[it.k] || 0, pct); S.attempts++; if (pct === 100) S.perfect++;
  S.tried[it.t.id] = 1; plan().warm++;
  $('res').classList.add('on'); $('pct').textContent = pct + '%';
  $('arc').style.stroke = pct >= 90 ? 'var(--ok)' : pct >= 60 ? '#f0a020' : 'var(--bad)';
  requestAnimationFrame(() => $('arc').style.strokeDashoffset = 226 - 226 * pct / 100);
  addXP(Math.max(1, Math.round(pct / 10)) + (pct === 100 ? 5 : 0), pct === 100 ? 'perfect!' : '');
  const miss = tw.filter((_, k) => !ok[k]);
  const c = $('coach'); c.innerHTML = '<strong></strong><span></span>';
  const head = c.querySelector('strong'), out = c.querySelector('span');
  if (pct === 100) { head.textContent = 'Perfect! 🎉'; out.textContent = 'Секој збор е јасен. Продолжи на следната.'; $('hint').textContent = 'Green = understood.'; return; }
  head.textContent = pct >= 90 ? 'Almost! Listen to the correct version:' : 'Listen to the correct version and try again:';
  const extra = S.strict && hw.length > tw.length + 1 ? ' Рече и зборови што ги нема во реченицата.' : '';
  out.textContent = miss.slice(0, 3).map(wordHint).join(' ') + extra;
  $('hint').textContent = 'Red = not understood. Строго оценување: целиш 90%+.';
  setTimeout(() => speak(it.en, {rate:Math.max(.6, S.rate - .25)}), 700);
  if (!hasAI()) return;
  try {
    const t = await ask('Ти си строг но љубезен тренер за англиски изговор за Македонец. ' + MK + ' Најмногу 3 кратки реченици, без вовед.',
      `Целна реченица: "${it.en}"\nПрепознавачот на говор слушна: "${heard}"\nПогрешни/испуштени зборови: ${miss.join(', ') || 'нема (ама рече дополнителни зборови)'}.\nОбјасни кој звук или збор најверојатно бил погрешен и точно како да ги постави јазикот, усните или забите. Ако е граматика, објасни кратко.`, 300);
    if (t) out.textContent = t.trim();
  } catch (e) {}
}
/* record & compare */
$('recBtn').onclick = async () => {
  const b = $('recBtn');
  if (P.recording) { P.recording.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) { toast('Recording is not supported here'); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({audio:true});
    const mr = new MediaRecorder(stream), chunks = [];
    mr.ondataavailable = e => chunks.push(e.data);
    mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); P.recording = null; b.textContent = '● Record & compare'; b.classList.remove('live'); if (P.recUrl) URL.revokeObjectURL(P.recUrl); P.recUrl = URL.createObjectURL(new Blob(chunks, {type:mr.mimeType})); $('recPlay').hidden = false; toast('Recorded! Tap “Me vs. original”'); };
    mr.start(); P.recording = mr; b.textContent = '■ Stop recording'; setTimeout(() => P.recording === mr && mr.stop(), 10000);
  } catch (e) { toast('Microphone not allowed for recording'); }
};
$('recPlay').onclick = async () => { await speak(P.list[P.pos].en); if (P.recUrl) { const a = new Audio(P.recUrl); a.play().catch(() => {}); } };

/* ---------- LISTEN ---------- */
let LS = null, LF = 'All';
function renderListenList(){
  $('listenPlay').hidden = true; $('listenList').hidden = false; LS = null;
  const places = ['All'].concat([...new Set(DIALOGS.map(d => d.place || 'Other'))]);
  let ch = $('listenChips');
  if (!ch) { ch = document.createElement('nav'); ch.id = 'listenChips'; ch.className = 'chips'; $('listenList').before(ch);
    ch.onclick = e => { const b = e.target.closest('button'); if (b) { LF = b.dataset.p; renderListenList(); } }; }
  ch.hidden = false;
  ch.innerHTML = places.map(p => `<button class="chip" data-p="${esc(p)}" aria-pressed="${p === LF}">${esc(p)} <small class="mut">${p === 'All' ? DIALOGS.length : DIALOGS.filter(d => (d.place || 'Other') === p).length}</small></button>`).join('');
  $('listenList').innerHTML = DIALOGS.map((d, k) => [d, k]).filter(([d]) => LF === 'All' || (d.place || 'Other') === LF).map(([d, k]) => `<button data-k="${k}" class="${S.listened[d.id] ? 'done' : ''}"><b>${esc(d.title)}</b><small>${S.listened[d.id] ? '✓ done · ' + S.listened[d.id] + ' XP' : d.lines.length + ' lines · ' + d.qs.length + ' questions'}</small></button>`).join('');
}
$('listenList').onclick = e => { const b = e.target.closest('button'); if (!b) return; LS = {d:DIALOGS[+b.dataset.k], step:1, dict:null, ans:{}, xp:0}; renderListen(); window.scrollTo(0, 0); };
const kindOf = (d, who) => (d.lines.findIndex(l => l[0] === who) % 2 === 0) ? 'f' : 'm';
async function playDialog(){ const d = LS.d; for (const l of d.lines) { if (!LS || LS.d !== d) return; await speak(l[1], {kind:kindOf(d, l[0])}); await new Promise(r => setTimeout(r, 250)); } }
function renderListen(){
  const d = LS.d, el = $('listenPlay'); $('listenList').hidden = true; if ($('listenChips')) $('listenChips').hidden = true; el.hidden = false;
  let h = `<button class="btn alt sm" id="lsBack">← All dialogs</button><h3 class="h2" style="margin-top:14px">${esc(d.title)}</h3>`;
  h += `<div class="card"><span class="step">Step 1 · Listen</span><p class="small mut" style="margin:4px 0 10px">Слушај без да читаш. Може повеќе пати. Брзината ја менуваш во Me → Settings.</p><button class="btn wide" id="lsPlay">${I.play.replace('<svg', '<svg width="18" height="18" style="vertical-align:-3px"')} Play dialog</button></div>`;
  if (LS.step >= 2) {
    const line = d.lines[d.type][1];
    h += `<div class="card"><span class="step">Step 2 · Type what you hear</span><p class="small mut" style="margin:4px 0 10px">Слушни ја оваа реченица и напиши ја.</p><button class="btn alt sm" id="lsLine">▶ Play the sentence</button><textarea id="lsIn" style="margin-top:10px;min-height:70px" placeholder="Type here…" ${LS.dict ? 'disabled' : ''}>${LS.dict ? esc(LS.dict.typed) : ''}</textarea>`;
    if (LS.dict) { const tw = line.split(' '), ok = align(norm(line), norm(LS.dict.typed)); h += `<p class="diff">${tw.map((w, k) => `<span class="${ok[k] ? 'ok' : 'bad'}">${esc(w)}</span>`).join(' ')}</p><b>${LS.dict.pct}% correct</b>`; }
    else h += `<button class="btn" id="lsCheck" style="margin-top:10px">Check</button>`;
    h += `</div>`;
  } else h += `<button class="btn wide" id="lsNext">Next: type what you hear →</button>`;
  if (LS.step >= 3) {
    h += `<div class="card"><span class="step">Step 3 · Questions</span>`;
    d.qs.forEach((q, qi) => { const a = LS.ans[qi]; h += `<p style="margin:10px 0 4px;font-weight:800">${esc(q.q)}</p><div class="opts">${q.o.map((o, oi) => `<button data-q="${qi}" data-o="${oi}" class="${a == null ? '' : oi === q.a ? 'ok' : oi === a ? 'bad' : ''}" ${a != null ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>`; });
    h += `</div>`;
  }
  if (LS.step >= 4) h += `<div class="card"><span class="step">Transcript</span><div class="lines">${d.lines.map(l => `<p><b>${esc(l[0])}:</b> ${esc(l[1])}</p>`).join('')}</div><p style="font-weight:900;margin:10px 0 0">+${LS.xp} XP earned 🎉</p></div><button class="btn wide" id="lsDone">Back to dialogs</button>`;
  el.innerHTML = h;
}
$('listenPlay').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !LS) return; const d = LS.d;
  if (b.id === 'lsBack' || b.id === 'lsDone') { try { speechSynthesis.cancel(); } catch (x) {} renderListenList(); window.scrollTo(0, 0); return; }
  if (b.id === 'lsPlay') { playDialog(); return; }
  if (b.id === 'lsNext') { LS.step = 2; renderListen(); return; }
  if (b.id === 'lsLine') { speak(d.lines[d.type][1], {kind:kindOf(d, d.lines[d.type][0])}); return; }
  if (b.id === 'lsCheck') { const typed = $('lsIn').value.trim(); if (!typed) { toast('Type what you heard first'); return; } const line = norm(d.lines[d.type][1]), ok = align(line, norm(typed)); LS.dict = {typed, pct:Math.round(ok.filter(Boolean).length / line.length * 100)}; LS.step = 3; LS.xp += Math.round(LS.dict.pct / 10); renderListen(); return; }
  if (b.dataset.q != null) { const qi = +b.dataset.q, oi = +b.dataset.o; if (LS.ans[qi] != null) return; LS.ans[qi] = oi; if (oi === d.qs[qi].a) LS.xp += 5;
    if (Object.keys(LS.ans).length === d.qs.length) { LS.step = 4; LS.xp += 10; S.listens++; S.listened[d.id] = Math.max(S.listened[d.id] || 0, LS.xp); plan().listen = 1; addXP(LS.xp, 'listening'); }
    renderListen(); }
});

/* ---------- TALK ---------- */
let TK = null, QA = {i:Math.floor(Math.random() * QUESTIONS.length), heard:'', fb:null, open:false};
const noAiHtml = () => hasAI() ? '' : `<div class="noai"><b>AI is off.</b> За AI разговор, исправки и превод треба API клуч од Anthropic или OpenAI (Me → Settings). Без клуч: прашањата подолу работат со пример-одговори.</div>`;
function renderTalkHome(){
  $('talkChat').hidden = true; $('talkHome').hidden = false; TK = null;
  $('aiNote').innerHTML = noAiHtml();
  $('chars').innerHTML = CHARACTERS.map((c, k) => `<button data-k="${k}"><span class="av" style="background:${c.color}">${c.name[0]}</span><b>${esc(c.name)}</b><small class="mut">${esc(c.role)}</small></button>`).join('');
  renderQA();
}
$('chars').onclick = e => { const b = e.target.closest('button'); if (!b) return; const c = CHARACTERS[+b.dataset.k]; TK = {c, msgs:[{who:'ai', text:c.first}], sugg:null, busy:false, counted:false}; renderChat(); speak(c.first, {kind:charKind(c)}); window.scrollTo(0, 0); };
const charKind = c => (c.id === 'boss' || c.id === 'bank' || c.id === 'gymbro') ? 'm' : 'f';
function renderChat(){
  $('talkHome').hidden = true; const el = $('talkChat'); el.hidden = false; const c = TK.c;
  el.innerHTML = `<div class="row" style="gap:12px"><button class="btn alt sm" id="tkBack">←</button><span class="av" style="background:${c.color}">${c.name[0]}</span><div><b>${esc(c.name)}</b><br><small class="mut">${esc(c.role)}</small></div></div>
  ${noAiHtml()}<div class="chat" id="chatBox">${TK.msgs.map(m => m.who === 'fix' ? `<div class="fix">Better: <b>${esc(m.text)}</b>${m.mk ? '<br>' + esc(m.mk) : ''}</div>` : `<div class="bub ${m.who}">${esc(m.text)}</div>`).join('')}${TK.busy ? '<div class="bub ai mut">…</div>' : ''}</div>
  <div class="sugg" id="sugg">${TK.sugg ? TK.sugg.map((s, k) => `<button data-k="${k}">${esc(s.en)}<br><small class="mut">${esc(s.mk || '')}</small></button>`).join('') : ''}</div>
  <div class="talkbar"><button class="btn alt sm" id="tkHelp" style="min-height:64px">Help</button><input type="text" id="tkIn" placeholder="Speak or type…" autocomplete="off"><button class="mic" id="tkMic" aria-label="Speak">${I.mic}</button></div>`;
  const box = $('chatBox'); box.lastElementChild && box.lastElementChild.scrollIntoView({block:'nearest'});
}
$('talkChat').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !TK) return;
  if (b.id === 'tkBack') { try { speechSynthesis.cancel(); } catch (x) {} stopListen(); renderTalkHome(); return; }
  if (b.id === 'tkMic') { if (cur) { stopListen(); return; } b.classList.add('live'); const inp = $('tkIn');
    listen({onPartial:t => inp.value = t}).then(t => { b.classList.remove('live'); if (t) send(t); }).catch(er => { b.classList.remove('live'); toast(listenErr(er)); }); return; }
  if (b.id === 'tkHelp') { help(); return; }
  if (b.closest('#sugg')) { const s = TK.sugg[+b.dataset.k]; $('tkIn').value = s.en; speak(s.en, {rate:S.rate - .1}); toast('Now say it with the mic 🎤'); }
});
$('talkChat').addEventListener('keydown', e => { if (e.target.id === 'tkIn' && e.key === 'Enter' && e.target.value.trim()) { send(e.target.value.trim()); } });
async function send(text){
  if (!TK || TK.busy) return;
  TK.msgs.push({who:'me', text}); TK.sugg = null;
  if (!hasAI()) { TK.msgs.push({who:'ai', text:'(AI is off — add an API key in Me → Settings to talk with ' + TK.c.name + '.)'}); renderChat(); return; }
  TK.busy = true; renderChat();
  const tr = TK.msgs.filter(m => m.who !== 'fix').map(m => (m.who === 'ai' ? TK.c.name : 'Learner') + ': ' + m.text).join('\n');
  try {
    const t = await ask(TK.c.sys + ' The learner is from Macedonia with basic English and is nervous about speaking. Use simple, natural American English. Reply in 1–2 short sentences and usually ask one easy question back so the conversation continues. Be warm and encouraging.',
      'Conversation so far:\n' + tr + '\n\nReturn ONLY JSON: {"reply":"your next line as ' + TK.c.name + '","better":"a corrected, natural version of the learner\'s LAST message, or empty string if it was already fine","tip_mk":"if there was a mistake, one short explanation in Macedonian Cyrillic, else empty"}', 400);
    const j = asJSON(t) || {reply:t};
    if (j.better && norm(j.better).join(' ') !== norm(text).join(' ')) TK.msgs.push({who:'fix', text:j.better, mk:j.tip_mk || ''});
    TK.msgs.push({who:'ai', text:j.reply || '…'});
    TK.busy = false; renderChat(); speak(j.reply || '', {kind:charKind(TK.c)});
    if (!TK.counted) { TK.counted = true; S.talks++; plan().talk = 1; }
    addXP(5, 'conversation');
  } catch (e) { TK.busy = false; TK.msgs.push({who:'ai', text:'(Connection problem: ' + e.message + ')'}); renderChat(); }
}
async function help(){
  if (!hasAI()) { TK.sugg = pick([TOPICS.find(t => t.id === 'rescue').p], 0).slice(0, 3).map(p => ({en:p[0], mk:p[1]})); renderChat(); return; }
  toast('Thinking of ideas…');
  const tr = TK.msgs.filter(m => m.who !== 'fix').map(m => (m.who === 'ai' ? TK.c.name : 'Learner') + ': ' + m.text).join('\n');
  try { const t = await ask('You help a nervous Macedonian learner with basic English who does not know what to say.', 'Conversation:\n' + tr + '\n\nSuggest 3 short, simple, natural things the learner could say next. Return ONLY JSON: {"s":[{"en":"...","mk":"Macedonian Cyrillic translation"}]}', 400);
    const j = asJSON(t); if (j && j.s) { TK.sugg = j.s.slice(0, 3); renderChat(); } } catch (e) { toast('Could not get ideas'); }
}
function renderQA(){
  const q = QUESTIONS[QA.i];
  let h = `<p style="font-family:Unbounded;font-size:19px;margin:0 0 6px" lang="en">${esc(q[0])}</p><button class="trb${QA.open ? ' open' : ''}" id="qaTr">${QA.open ? esc(q[1]) : 'Show translation 👁'}</button>
  <div class="row" style="margin-top:12px;justify-content:center;gap:16px"><button class="round" id="qaPlay" aria-label="Listen">${I.play}</button><button class="mic" id="qaMic" aria-label="Answer">${I.mic}</button><button class="round" id="qaNew" aria-label="New question">↻</button></div>
  <div class="under"><span>Listen</span><span>Answer</span><span>New</span></div>`;
  if (QA.heard) h += `<p class="heard">You said: <i>${esc(QA.heard)}</i></p>`;
  if (QA.fb) h += `<div class="gram" style="margin-top:10px">${QA.fb}</div>`;
  h += `<button class="btn alt sm" id="qaSample" style="margin-top:12px">Show a sample answer</button>`;
  $('qa').innerHTML = h;
}
$('qa').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const q = QUESTIONS[QA.i];
  if (b.id === 'qaTr') { QA.open = !QA.open; renderQA(); }
  if (b.id === 'qaPlay') speak(q[0]);
  if (b.id === 'qaNew') { QA = {i:(QA.i + 1 + Math.floor(Math.random() * (QUESTIONS.length - 1))) % QUESTIONS.length, heard:'', fb:null, open:false}; renderQA(); speak(QUESTIONS[QA.i][0]); }
  if (b.id === 'qaSample') { QA.fb = '<b>Example:</b> ' + esc(q[2]) + '<br><small class="mut">Кажи го на свој начин — ова е само пример.</small> <button class="btn alt sm" id="qaSay" style="margin-top:8px">▶ Hear it</button>'; renderQA(); }
  if (b.id === 'qaSay') speak(q[2]);
  if (b.id === 'qaMic') {
    if (cur) { stopListen(); return; }
    b.classList.add('live'); QA.heard = ''; QA.fb = null;
    let txt = '';
    try { txt = await listen({continuous:true, onPartial:t => { const el = $('qa').querySelector('.heard i'); if (el) el.textContent = t; else { QA.heard = t; renderQA(); $('qaMic').classList.add('live'); } }}); }
    catch (er) { b.classList.remove('live'); toast(listenErr(er)); return; }
    QA.heard = txt; renderQA(); if (!txt) return;
    plan().talk = 1; addXP(10, 'you spoke!');
    if (!hasAI()) { QA.fb = '<b>Great, you spoke!</b> Compare with an example: ' + esc(q[2]); renderQA(); return; }
    QA.fb = 'Checking…'; renderQA();
    try { const t = await ask('You are a kind English speaking coach for a Macedonian learner with basic English.', `Question: "${q[0]}"\nLearner answered (speech-to-text): "${txt}"\nReturn ONLY JSON: {"better":"a corrected, natural version of the answer in simple English","tip_mk":"1-2 short sentences in Macedonian Cyrillic: what was good and one thing to improve"}`, 400);
      const j = asJSON(t) || {}; QA.fb = (j.tip_mk ? esc(j.tip_mk) + '<br>' : '') + (j.better ? '<b>Better:</b> ' + esc(j.better) + ' <button class="btn alt sm" id="qaBetter" style="margin-top:8px">▶ Hear it</button>' : ''); QA.better = j.better; renderQA();
    } catch (er) { QA.fb = 'Could not check: ' + esc(er.message); renderQA(); }
  }
  if (b.id === 'qaBetter' && QA.better) speak(QA.better);
});

/* ---------- ME ---------- */
const ME = [['progress','Progress'],['journal','Journal'],['mine','My sentences'],['words','My words'],['confidence','Confidence'],['settings','Settings']];
let meCur = 'progress';
$('meTabs').innerHTML = ME.map(t => `<button class="chip" data-t="${t[0]}">${t[1]}</button>`).join('');
$('meTabs').onclick = e => { const b = e.target.closest('button'); if (b) meTab(b.dataset.t); };
function renderMe(){ $('sXp').textContent = S.xp; $('sStreak').textContent = liveStreak(); $('sWords').textContent = S.words.length; meTab(meCur); }
function meTab(t){
  meCur = t; document.querySelectorAll('#meTabs button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
  const el = $('mePane');
  if (t === 'progress') {
    const days = []; for (let k = 13; k >= 0; k--) { const d = new Date(); d.setDate(d.getDate() - k); days.push(dstr(d)); }
    const max = Math.max(30, ...days.map(d => S.days[d] || 0)), L = lvl(S.xp);
    el.innerHTML = `<div class="card"><b>Level ${L + 1} · ${LEVEL_NAMES[L]}</b><div class="xpbar" style="margin:8px 0 4px"><i style="width:${Math.min(100, (S.xp - LEVELS[L]) / ((LEVELS[L+1] || LEVELS[L] + 2000) - LEVELS[L]) * 100)}%"></i></div><small class="mut">${S.attempts} sentences spoken · ${S.perfect} perfect · ${S.talks} chats · ${S.listens} dialogs · best streak ${S.streakMax}</small></div>
    <div class="card"><b>XP last 14 days</b><div class="chart">${days.map(d => `<div class="${d === today() ? 'today' : ''}"><i style="height:${(S.days[d] || 0) / max * 100}%"></i><span>${+d.slice(8)}</span></div>`).join('')}</div></div>
    <div class="card"><b>Badges</b><div class="badges" style="margin-top:10px">${BADGES.map(b => `<div class="badge${S.badges[b.id] ? ' got' : ''}">${I.medal}<b>${esc(b.name)}</b><small>${esc(b.mk)}</small></div>`).join('')}</div></div>`;
  }
  if (t === 'journal') {
    el.innerHTML = `<div class="card"><b>Tonight's journal</b><p class="small mut" style="margin:4px 0 10px">Кажи 1 минута на глас за денот, или напиши 3 реченици. AI ќе ти ги поправи грешките.</p>
    <div class="row"><button class="btn" id="jSpeak">🎤 Speak 1 minute</button><span class="pill" id="jTime" hidden>60</span></div>
    <textarea id="jText" style="margin-top:10px" placeholder="Today I worked on… After work I…"></textarea>
    <button class="btn wide" id="jCheck" style="margin-top:10px">${hasAI() ? 'Check with AI & save' : 'Save'}</button><div id="jOut"></div></div>
    <div class="lbl">Past entries</div>${S.journal.slice(0, 6).map(j => `<div class="card"><small class="mut">${esc(j.d)}</small><p style="margin:4px 0">${esc(j.text)}</p>${j.fix ? `<div class="gram"><b>Corrected:</b> ${esc(j.fix)}</div>` : ''}</div>`).join('') || '<p class="mut small">No entries yet.</p>'}`;
  }
  if (t === 'mine') {
    el.innerHTML = `<div class="card"><b>Add a sentence you need</b><p class="small mut" style="margin:4px 0 10px">Напиши на македонски што сакаш да кажеш — AI ќе го преведе на природен англиски.</p>
    <textarea id="mMk" style="min-height:70px" placeholder="пр. Може ли утре да дојдам порано на работа?"></textarea>
    ${hasAI() ? '' : '<input type="text" id="mEn" style="margin-top:8px" placeholder="English (ако знаеш — AI е исклучен)">'}
    <button class="btn wide" id="mAdd" style="margin-top:10px">${hasAI() ? 'Translate & add' : 'Add'}</button><div id="mOut"></div></div>
    <div class="card"><div class="row between"><b>My sentences (${S.mine.length})</b>${S.mine.length ? '<button class="btn sm" id="mPractice">Practice them</button>' : ''}</div><ul class="list">${S.mine.map((m, k) => `<li><span><b>${esc(m[0])}</b><br><small>${esc(m[1])}</small></span><span><button class="x" data-say="${k}" aria-label="Play">▶</button><button class="x" data-del="${k}" aria-label="Delete">×</button></span></li>`).join('')}</ul></div>`;
  }
  if (t === 'words') {
    el.innerHTML = `<div class="card"><b>My words (${S.words.length})</b><p class="small mut" style="margin:4px 0 6px">Допри збор во Practice за да го зачуваш тука.</p><ul class="list">${S.words.map((w, k) => `<li><span><b>${esc(w.w)}</b>${w.mk ? ' — ' + esc(w.mk) : ''}<br><small>${esc(w.s)}</small></span><span><button class="x" data-wsay="${k}" aria-label="Play">▶</button><button class="x" data-wdel="${k}" aria-label="Delete">×</button></span></li>`).join('') || '<li class="mut small">No words yet.</li>'}</ul></div>`;
  }
  if (t === 'confidence') {
    const rescue = TOPICS.find(x => x.id === 'rescue').p;
    el.innerHTML = `<div class="card"><b>Rescue phrases · кога ќе запнеш</b><ul class="list">${rescue.map((p, k) => `<li><span><b>${esc(p[0])}</b><br><small>${esc(p[1])}</small></span><button class="x" data-rsay="${k}" aria-label="Play">▶</button></li>`).join('')}</ul></div>
    <div class="card"><b>Body & voice · говор на тело</b><ul class="list">${BODY_TIPS.map(b => `<li><span><b>${esc(b[0])}</b><br><small>${esc(b[1])}</small></span></li>`).join('')}</ul></div>`;
  }
  if (t === 'settings') {
    el.innerHTML = `<div class="card"><div class="set"><label for="sRate">Voice speed: <span id="sRateV">${S.rate.toFixed(2)}×</span></label><input type="range" id="sRate" min="0.6" max="1.3" step="0.05" value="${S.rate}"><button class="btn alt sm" id="sTest">▶ Test voice</button></div>
    <div class="sw"><label for="sStrict"><b>Strict scoring</b><br><small class="mut">Extra or missing words lower the score</small></label><input type="checkbox" id="sStrict" ${S.strict ? 'checked' : ''}></div>
    <div class="sw"><label for="sTr"><b>Always show translation</b><br><small class="mut">Off = tap to see it</small></label><input type="checkbox" id="sTr" ${S.showTr ? 'checked' : ''}></div></div>
    <div class="card"><b>Daily push reminder · 20:00</b><p class="small mut" style="margin:4px 0 10px">Секоја вечер во 20:00 ќе добиеш известување на телефон. Еднаш само:</p>
    <ol class="small" style="margin:0 0 12px;padding-left:20px"><li>Инсталирај ја бесплатната апликација <b>ntfy</b> (App Store / Google Play).</li><li>Во ntfy притисни <b>+</b> и внеси ја темата: <b style="user-select:all">${NTFY}</b></li><li>Дозволи известувања. Готово!</li></ol>
    <div class="row"><button class="btn sm" id="sCopyTopic">Copy topic name</button><a class="btn alt sm" href="https://ntfy.sh/${NTFY}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;text-decoration:none">Open in ntfy</a></div></div>
    <div class="card"><div class="set"><label for="sTime">Calendar reminder (optional) — time</label><input type="time" id="sTime" value="${esc(S.remind)}"><button class="btn sm" id="sIcs">Add daily reminder to my phone calendar</button><small class="mut">Ќе преземе фајл за календар. Отвори го и додај го — телефонот ќе те потсетува секоја вечер.</small></div></div>
    <div class="card"><div class="set"><label for="sKey">AI key — Anthropic or OpenAI (for AI chat, corrections, translation)</label><input type="password" id="sKey" value="${esc(S.apiKey)}" placeholder="sk-ant-… or sk-…" autocomplete="off"><small class="mut">Работи со Anthropic (console.anthropic.com) или OpenAI (platform.openai.com) клуч — апликацијата сама препознава. Клучот се чува само на овој телефон. Секоја AI порака чини дел од цент.</small><button class="btn alt sm" id="sKeyTest">Save & test</button><div id="sKeyOut" class="small"></div></div>
    ${AIC ? '<p class="small" style="color:var(--ok);margin:0">✓ AI is on here (inside Claude).</p>' : ''}</div>
    <div class="card"><button class="btn alt sm" id="sReset">Reset all progress</button></div>`;
  }
}
let jTimer = null;
$('mePane').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  /* journal */
  if (b.id === 'jSpeak') {
    if (cur) { stopListen(); return; }
    const ta = $('jText'), base = ta.value ? ta.value.trim() + ' ' : ''; let left = 60; $('jTime').hidden = false; b.textContent = '■ Stop';
    jTimer = setInterval(() => { left--; $('jTime').textContent = left; if (left <= 0) stopListen(); }, 1000);
    try { const t = await listen({continuous:true, onPartial:x => ta.value = base + x}); ta.value = (base + t).trim(); } catch (er) { toast(listenErr(er)); }
    clearInterval(jTimer); b.textContent = '🎤 Speak 1 minute'; $('jTime').hidden = true; return;
  }
  if (b.id === 'jCheck') {
    const text = $('jText').value.trim(); if (!text) { toast('Say or write something first'); return; }
    const entry = {d:today(), text, fix:''};
    if (hasAI()) { $('jOut').innerHTML = '<p class="mut">Checking…</p>';
      try { const t = await ask('You are a kind English coach for a Macedonian learner with basic English.', `Learner's journal (may be speech-to-text): "${text}"\nReturn ONLY JSON: {"corrected":"the full text corrected into natural simple English","tips_mk":["max 3 short tips in Macedonian Cyrillic about the main mistakes"],"praise_mk":"one short encouraging sentence in Macedonian Cyrillic"}`, 700);
        const j = asJSON(t) || {}; entry.fix = j.corrected || '';
        $('jOut').innerHTML = `<div class="gram" style="margin-top:10px"><b>${esc(j.praise_mk || 'Браво!')}</b><br><b>Corrected:</b> ${esc(entry.fix)}<br>${(j.tips_mk || []).map(x => '• ' + esc(x)).join('<br>')}</div><button class="btn alt sm" id="jHear" style="margin-top:8px">▶ Hear the corrected text</button>`;
        $('jOut').dataset.fix = entry.fix;
      } catch (er) { $('jOut').innerHTML = '<p class="mut">Could not check (' + esc(er.message) + '). Saved anyway.</p>'; } }
    S.journal.unshift(entry); S.journal = S.journal.slice(0, 60); S.journals++; plan().journal = 1; addXP(20, 'journal');
    if (!hasAI()) meTab('journal'); return;
  }
  if (b.id === 'jHear') { speak($('jOut').dataset.fix || ''); return; }
  /* my sentences */
  if (b.id === 'mAdd') {
    const mk = $('mMk').value.trim(); if (!mk) { toast('Напиши реченица прво'); return; }
    if (!hasAI()) { const en = ($('mEn') || {}).value.trim(); if (!en) { toast('Add the English too (AI is off)'); return; } S.mine.push([en, mk]); save(); meTab('mine'); toast('Added!'); return; }
    $('mOut').innerHTML = '<p class="mut">Translating…</p>';
    try { const t = await ask('You translate Macedonian into natural, simple spoken American English.', `Translate: "${mk}"\nReturn ONLY JSON: {"en":"the English sentence"}`, 200); const j = asJSON(t) || {en:t.trim()};
      S.mine.push([j.en, mk]); save(); meTab('mine'); speak(j.en); toast('Added to My sentences'); }
    catch (er) { $('mOut').innerHTML = '<p class="mut">Error: ' + esc(er.message) + '</p>'; }
    return;
  }
  if (b.id === 'mPractice') { show('practice'); setSource('mine'); return; }
  if (b.dataset.say != null) { speak(S.mine[+b.dataset.say][0]); return; }
  if (b.dataset.del != null) { S.mine.splice(+b.dataset.del, 1); save(); meTab('mine'); return; }
  if (b.dataset.wsay != null) { const w = S.words[+b.dataset.wsay]; speak(w.w + '. ' + w.s); return; }
  if (b.dataset.wdel != null) { S.words.splice(+b.dataset.wdel, 1); save(); renderMe(); return; }
  if (b.dataset.rsay != null) { speak(TOPICS.find(x => x.id === 'rescue').p[+b.dataset.rsay][0]); return; }
  /* settings */
  if (b.id === 'sTest') { speak('Hi! This is how fast I talk. Is this good for you?'); return; }
  if (b.id === 'sIcs') { downloadIcs(); return; }
  if (b.id === 'sCopyTopic') { navigator.clipboard.writeText(NTFY).then(() => toast('Copied: ' + NTFY)).catch(() => toast('Topic: ' + NTFY)); return; }
  if (b.id === 'sKeyTest') { S.apiKey = $('sKey').value.trim(); save(); if (!S.apiKey) { $('sKeyOut').textContent = 'Key removed. AI is off.'; return; } $('sKeyOut').textContent = 'Testing…';
    try { const t = await ask('Reply with one short friendly sentence.', 'Say hello to an English learner from Macedonia.', 60); $('sKeyOut').textContent = '✓ Works: ' + t.trim(); } catch (er) { $('sKeyOut').textContent = '✗ ' + er.message + ' — check the key.'; } return; }
  if (b.id === 'sReset') { if (b.dataset.sure) { const keep = {apiKey:S.apiKey, rate:S.rate, remind:S.remind}; S = Object.assign({}, DEF, keep, {migrated:1}); save(); renderMe(); toast('Progress reset'); } else { b.dataset.sure = 1; b.textContent = 'Tap again to really reset'; } }
});
$('mePane').addEventListener('input', e => {
  if (e.target.id === 'sRate') { S.rate = +e.target.value; $('sRateV').textContent = S.rate.toFixed(2) + '×'; save(); }
  if (e.target.id === 'sTime') { S.remind = e.target.value; save(); }
});
$('mePane').addEventListener('change', e => {
  if (e.target.id === 'sStrict') { S.strict = e.target.checked; save(); }
  if (e.target.id === 'sTr') { S.showTr = e.target.checked; save(); }
});
function downloadIcs(){
  const [hh, mm] = (S.remind || '20:00').split(':'), d = new Date(); const p2 = n => String(n).padStart(2, '0');
  const start = d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + 'T' + p2(hh) + p2(mm) + '00';
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Izgovor//EN','BEGIN:VEVENT','UID:izgovor-daily-' + Date.now() + '@izgovor','DTSTAMP:' + stamp,'DTSTART:' + start,'DURATION:PT20M','RRULE:FREQ=DAILY','SUMMARY:English practice - Izgovor (15 min)','DESCRIPTION:Open the app: ' + location.href.split('#')[0],'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:Time to practice English!','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], {type:'text/calendar'})); a.download = 'izgovor-reminder.ics'; document.body.appendChild(a); a.click(); a.remove();
  toast('Open the file to add it to your calendar');
}

/* ---------- start ---------- */
P.list = mixItems();
show(location.hash.slice(1) || 'today');
document.addEventListener('visibilitychange', () => { if (document.hidden) { stopListen(); try { speechSynthesis.cancel(); } catch (e) {} } });

/* inside Claude: voice, dictation and AI */
if (window.claude && window.claude.use) {
  const use = n => window.claude.use(n).catch(() => null);
  use('tts').then(t => { T = t; });
  use('sample').then(s => { AIC = s; const v = location.hash.slice(1); if (v === 'talk') renderTalkHome(); });
  use('dictation').then(d => { D = d; if (!d) return;
    d.onPartial(({text}) => { if (cur && cur.partial) cur.partial((cur.fin + ' ' + text).trim()); });
    d.onFinal(({text}) => { if (cur) { cur.fin = (cur.fin + ' ' + text).trim(); cur.partial && cur.partial(cur.fin); } });
    d.onState(({state}) => { if (state === 'idle' && cur && cur.resolve) { const c = cur; cur = null; c.resolve(c.fin); } });
  });
} else if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
}
