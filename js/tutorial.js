// Tutorial da primeira vez + questionário de boas-vindas (presente de 4 itens) do Mini War.
// Fica fora do game.js de propósito: o game.js só chama MWTut.tick/act/onMenu e expõe window.__tut (ver o fim do game.js).
//
// Ordem na primeira vez (depois da tela de início):
//   1. Questionário (4 perguntas, cartões grandes) → presente: 1 item Comum, 1 Raro, 1 Épico e 1 Lendário (nunca Ápice), com cartas virando.
//   2. Convite: "Começar tutorial" ou "Pular tutorial".
//   3. Tutorial no Campo de treino: olhar, andar, correr, pular, agachar, deitar, deslizar, atirar, mirar, recarregar,
//      trocar de arma, faca, granada, HUD explicado, habilidades, itens e uma luta final contra 3 bots fáceis.
//   4. Prêmio (● 500 + 300 XP, uma vez só) e volta ao menu com um guia apontando os objetos do cenário e o JOGAR.
// Refazer: menu ☰ → Tutorial, ou Configurações → Refazer tutorial.
// Guardado em S.tut e S.bv (vão para a nuvem junto com as configurações). Com conta, o presente e o prêmio são conferidos
// pelo servidor (supabase/migrations/0008_boas_vindas.sql: mw_boas_vindas e mw_tutorial), uma vez só por conta.
'use strict';
(function () {
  const $ = id => document.getElementById(id);
  let A = null;                       // ponte do game.js (window.__tut)
  const Q = new URLSearchParams(location.search);
  const T_GOLD = 500, T_XP = 300;     // prêmio do tutorial (mesmos números no 0008_boas_vindas.sql)
  const Tut = window.MWTut = { on: false, busy: false, perk: '', tick, act, onMenu, start, openQuiz, firstRun, get step() { return STEPS[cur] ? STEPS[cur].id : '' }, get stepIdx() { return cur }, get st() { return ST }, _go: i => go(i), _pick: r => pickGifts(r) };

  // ---------- estilo (injetado aqui para não mexer no style.css) ----------
  const CSS = `
#tutBox{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:40;width:min(560px,58vw);background:rgba(8,18,28,.88);border:2px solid #ffd34a;border-radius:16px;padding:10px 14px 10px;color:#fff;font-family:'Chakra Petch',sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.45);pointer-events:none;display:none}
#tutBox.show{display:block}#tutBox h3{margin:0 0 2px;font-size:20px;color:#ffd34a;display:flex;align-items:center;gap:8px}#tutBox h3 small{margin-left:auto;color:#9fdcff;font-size:13px}
#tutBox p{margin:0;font-size:16px;line-height:1.3}#tutBox kbd{display:inline-block;min-width:20px;padding:0 6px;border:1px solid #ffd34a;border-radius:5px;background:#1c2a36;color:#ffd34a;font:inherit;font-size:14px;text-align:center}
#tutBox .tbar{height:6px;border-radius:3px;background:rgba(255,255,255,.15);margin-top:7px;overflow:hidden}#tutBox .tbar i{display:block;height:100%;width:0;background:#5cf08a;transition:width .15s}
#tutBox .tskip{pointer-events:auto;margin-left:6px;background:rgba(255,255,255,.08);color:#cfe;border:1px solid #6a8aa0;border-radius:9px;padding:3px 10px;font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}
#tutBox.ok{border-color:#5cf08a}#tutBox.ok h3{color:#5cf08a}
body:not(.desk) #tutBox{width:min(460px,52vw);padding:7px 10px}body:not(.desk) #tutBox h3{font-size:16px}body:not(.desk) #tutBox p{font-size:13.5px}
#tutHi{position:fixed;inset:0;pointer-events:none;z-index:39}#tutHi i{position:absolute;border:3px solid #ffd34a;border-radius:14px;box-shadow:0 0 0 4px rgba(255,211,74,.25),0 0 22px #ffd34a;animation:tutP 1s ease-in-out infinite alternate}
#tutHi b{position:absolute;color:#ffd34a;font:700 30px sans-serif;text-shadow:0 0 8px #000;animation:tutB .6s ease-in-out infinite alternate}
@keyframes tutP{from{opacity:.55;transform:scale(1)}to{opacity:1;transform:scale(1.04)}}@keyframes tutB{from{translate:0 0}to{translate:0 8px}}
#tutEdge{position:fixed;z-index:39;width:0;height:0;border-left:18px solid transparent;border-right:18px solid transparent;border-bottom:34px solid #ffd34a;filter:drop-shadow(0 0 6px #000);display:none;pointer-events:none}
#tutCard{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.35);font-family:'Chakra Petch',sans-serif}
#tutCard.show{display:flex}#tutCard.low{align-items:flex-end;padding-bottom:calc(16px + env(safe-area-inset-bottom));background:transparent;pointer-events:none}
#tutCard .tc{pointer-events:auto;width:min(560px,92vw);max-height:86vh;overflow:auto;background:#0b1a26;border:2px solid #ffd34a;border-radius:18px;padding:16px 18px;color:#fff;box-shadow:0 10px 40px rgba(0,0,0,.6)}
#tutCard h2{margin:0 0 6px;color:#ffd34a;font-size:24px}#tutCard p{margin:6px 0;font-size:16px;line-height:1.35}#tutCard .acts{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;margin-top:12px}
#tutCard .pk{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:8px}#tutCard .pk button{font:inherit;text-align:left;background:#13283a;color:#fff;border:2px solid #3a6a8a;border-radius:12px;padding:10px;cursor:pointer}
#tutCard .pk button b{display:block;color:#cfd8dc}#tutCard .pk button span{font-size:13px;color:#9fdcff}#tutCard .pk button.sel{border-color:#5cf08a;background:#143a26}
#tutCard .rw{display:flex;gap:14px;justify-content:center;margin:14px 0}#tutCard .rw div{min-width:130px;text-align:center;background:#13283a;border-radius:14px;padding:12px;font-size:28px;font-weight:700}#tutCard .rw small{display:block;font-size:13px;color:#9fdcff;font-weight:500}
#tutRing{position:fixed;z-index:59;width:86px;height:86px;margin:-43px 0 0 -43px;border:4px solid #ffd34a;border-radius:50%;box-shadow:0 0 24px #ffd34a;pointer-events:none;display:none;animation:tutP .8s ease-in-out infinite alternate}
#bvOv{position:fixed;inset:0;z-index:70;display:none;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 30%,#173a55,#050b12 75%);color:#fff;font-family:'Chakra Petch',sans-serif;padding:calc(10px + env(safe-area-inset-top)) 12px calc(10px + env(safe-area-inset-bottom));overflow:auto}
#bvOv.show{display:flex}#bvOv h2{margin:0 0 4px;font-size:clamp(22px,4vw,34px);text-align:center}#bvOv .sub{margin:0 0 14px;color:#9fdcff;text-align:center;font-size:clamp(14px,2.2vw,18px)}
#bvOv .dots{display:flex;gap:6px;margin-bottom:10px}#bvOv .dots i{width:10px;height:10px;border-radius:50%;background:#2a4a5a}#bvOv .dots i.on{background:#ffd34a}
#bvOv .opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;width:min(760px,96vw)}
#bvOv .opt{font:inherit;color:#fff;background:linear-gradient(160deg,#16324a,#0c1c2a);border:3px solid #2f5a78;border-radius:20px;padding:14px 12px;min-height:118px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;transition:transform .12s,border-color .12s;touch-action:manipulation}
#bvOv .opt:hover,#bvOv .opt:focus-visible{border-color:#ffd34a;transform:translateY(-3px)}#bvOv .opt:active{transform:scale(.97)}
#bvOv .opt .e{font-size:clamp(34px,6vw,52px);line-height:1}#bvOv .opt b{font-size:clamp(17px,2.6vw,22px)}#bvOv .opt span{font-size:clamp(12px,1.8vw,15px);color:#9fdcff;text-align:center}
#bvOv .opt.b{border-color:#3aa0ff}#bvOv .opt.r{border-color:#ff4aa8}
#bvOv .skipq{margin-top:12px;background:none;border:0;color:#7f9fb4;font:inherit;text-decoration:underline;cursor:pointer}
#bvOv .cards{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;width:min(900px,96vw);perspective:1200px}
#bvOv .cd{position:relative;aspect-ratio:3/4.2;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.3,1.4,.5,1);cursor:pointer}#bvOv .cd.flip{transform:rotateY(180deg)}
#bvOv .cd>div{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8px;text-align:center}
#bvOv .cd .bk{background:repeating-linear-gradient(45deg,#13283a 0 12px,#0e1f2e 12px 24px);border:3px solid #ffd34a;font-size:clamp(40px,7vw,70px);color:#ffd34a}
#bvOv .cd .fr{transform:rotateY(180deg);background:linear-gradient(170deg,#1a2230,#0a0f16);border:3px solid var(--rc);box-shadow:0 0 28px var(--rg),inset 0 0 30px var(--rg)}
#bvOv .cd.flip .fr{animation:bvGlow 1.6s ease-in-out infinite alternate}@keyframes bvGlow{from{box-shadow:0 0 14px var(--rg),inset 0 0 18px var(--rg)}to{box-shadow:0 0 40px var(--rg),inset 0 0 34px var(--rg)}}
#bvOv .cd .fr em{font-style:normal;font-weight:700;color:var(--rc);font-size:clamp(13px,1.9vw,18px);letter-spacing:1px;text-transform:uppercase}
#bvOv .cd .fr .th{width:82%;aspect-ratio:1;border-radius:12px;background:#0d1620;margin:6px 0;overflow:hidden;display:grid;place-items:center}#bvOv .cd .fr .th canvas{width:100%;height:100%}
#bvOv .cd .fr b{font-size:clamp(13px,2vw,19px)}#bvOv .cd .fr small{color:#9fdcff;font-size:clamp(11px,1.5vw,14px)}
#bvOv .go{margin-top:16px;font:inherit;font-size:20px;font-weight:700;color:#081018;background:#ffd34a;border:0;border-radius:14px;padding:12px 28px;cursor:pointer}#bvOv .go[disabled]{opacity:.35}
#bvOv .note{margin-top:10px;color:#cfe;font-size:15px;text-align:center}
@media (max-width:640px){#bvOv .cards{grid-template-columns:repeat(2,minmax(0,1fr));width:min(420px,94vw)}#bvOv .opt{min-height:100px}}
@media (max-height:480px){#bvOv .opt{min-height:78px;padding:8px}#bvOv .opt .e{font-size:30px}#bvOv .cards{width:min(640px,80vw)}#bvOv h2{font-size:22px}#bvOv .sub{margin-bottom:8px}}
body.tut #campoBar,body.tut #rngHud{display:none!important}body.tut.tutTc #tc{display:flex!important}
body.tutTc #tutBox{top:calc(50px + env(safe-area-inset-top))}
body.tut .ctl[data-id=prone]{display:none!important}
body:not(.desk) #tutCard .tc{width:min(560px,72vw);padding:12px 14px}body:not(.desk) #tutCard h2{font-size:19px}body:not(.desk) #tutCard p{font-size:14.5px;margin:4px 0}body:not(.desk) #tutCard .pk{grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}body:not(.desk) #tutCard .pk button{padding:6px 8px}
`;
  function css() { if ($('tutCss')) return; const s = document.createElement('style'); s.id = 'tutCss'; s.textContent = CSS; document.head.appendChild(s) }
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e };
  const touch = () => !!(A && A.isTouch);
  const K = a => { try { return A.keyName(A.KEYB(a)) } catch (e) { return a } };
  const kb = a => '<kbd>' + esc(K(a)) + '</kbd>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function stT() { const S = A.S; if (!S.tut || typeof S.tut !== 'object') S.tut = {}; return S.tut }
  function stB() { const S = A.S; if (!S.bv || typeof S.bv !== 'object') S.bv = {}; return S.bv }

  // ---------- caixa de instrução, destaques e seta na borda ----------
  let box, hiL, edge, card, ring;
  function ui() {
    if (box) return; css();
    box = el('div'); box.id = 'tutBox'; box.innerHTML = '<h3><span class="tt"></span><small class="tn"></small><button type="button" class="tskip">Pular tutorial</button></h3><p class="tx"></p><div class="tbar"><i></i></div>';
    box.querySelector('.tskip').addEventListener('click', e => { e.stopPropagation(); askSkip() });
    for (const ev of ['pointerdown', 'touchstart']) box.querySelector('.tskip').addEventListener(ev, e => e.stopPropagation());
    hiL = el('div'); hiL.id = 'tutHi'; edge = el('div'); edge.id = 'tutEdge'; card = el('div'); card.id = 'tutCard'; ring = el('div'); ring.id = 'tutRing';
    document.body.append(box, hiL, edge, card, ring);
    card.addEventListener('pointerdown', e => e.stopPropagation()); card.addEventListener('keydown', e => e.stopPropagation());
  }
  let hiSel = [], hiT = 0;
  function hi(sels) { hiSel = sels || []; hiT = 0; drawHi() }
  function drawHi() {
    if (!hiL) return; hiL.textContent = '';
    for (const s of hiSel) {
      const e = document.querySelector(s); if (!e) continue; const r = e.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
      const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const i = el('i'); const p = 6; Object.assign(i.style, { left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + 2 * p + 'px', height: r.height + 2 * p + 'px' }); hiL.append(i);
      const b = el('b', null, r.top > innerHeight * .5 ? '▼' : '▲'); const up = r.top > innerHeight * .5;
      Object.assign(b.style, { left: r.left + r.width / 2 - 11 + 'px', top: (up ? r.top - p - 40 : r.bottom + p + 4) + 'px' }); hiL.append(b);
    }
  }
  function prompt(title, html, n) {
    ui(); box.classList.add('show'); box.classList.remove('ok');
    box.querySelector('.tt').textContent = title; box.querySelector('.tx').innerHTML = html; box.querySelector('.tn').textContent = n || ''; bar(0);
  }
  function bar(f) { if (box) box.querySelector('.tbar i').style.width = Math.round(Math.max(0, Math.min(1, f)) * 100) + '%' }
  // janela (pausa o jogo e solta o mouse). low = fica embaixo e deixa ver o cenário (guia do menu)
  function showCard(o) {
    ui(); Tut.busy = true; card.className = 'show' + (o.low ? ' low' : ''); card.textContent = '';
    const c = el('div', 'tc'); if (o.title) c.append(el('h2', null, o.title));
    if (o.html) { const d = el('div'); d.innerHTML = o.html; c.append(d) } if (o.node) c.append(o.node);
    const acts = el('div', 'acts');
    for (const b of o.buttons || []) { const bt = el('button', 'btn' + (b.g ? ' g' : ''), b.t); bt.type = 'button'; bt.id = b.id || ''; bt.addEventListener('click', e => { e.stopPropagation(); b.fn() }); acts.append(bt) }
    c.append(acts); card.append(c);
    if (A && A.mode && !o.low) { A.paused = true; A.clearInput() } A && A.unlock();
    const f = acts.querySelector('button'); if (f) try { f.focus({ preventScroll: true }) } catch (e) { }
  }
  function hideCard(lock) { if (!card) return; card.className = ''; card.textContent = ''; Tut.busy = false; if (A && A.mode && !A.overlayOpen()) { A.paused = false; if (lock) A.lockMouse() } }

  // ---------- marcador no mundo (seta grande + anel no chão) ----------
  let MK = null;
  function marker(p) {
    const T = A.T;
    if (!MK) {
      const mat = new T.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: .95, depthWrite: false });
      const g = new T.Group(), ring_ = new T.Mesh(new T.RingGeometry(.8, 1.15, 40), new T.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: .8, side: T.DoubleSide, depthWrite: false }));
      ring_.rotation.x = -Math.PI / 2; ring_.position.y = .05;
      const arrow = new T.Group(), cone = new T.Mesh(new T.ConeGeometry(.55, .9, 18), mat), shaft = new T.Mesh(new T.CylinderGeometry(.18, .18, 1, 10), mat);
      cone.rotation.x = Math.PI; cone.position.y = .45; shaft.position.y = 1.4; arrow.add(cone, shaft);
      const beam = new T.Mesh(new T.CylinderGeometry(1, 1, 7, 24, 1, true), new T.MeshBasicMaterial({ color: 0xffd34a, transparent: true, opacity: .09, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
      beam.position.y = 3.5; g.add(ring_, arrow, beam); MK = { g, ring: ring_, arrow, p: new T.Vector3(), v: new T.Vector3() };
    }
    if (!p) { if (MK.g.parent) MK.g.parent.remove(MK.g); return }
    MK.p.set(p.x, p.y || 0, p.z); MK.g.position.copy(MK.p); if (MK.g.parent !== A.scene) A.scene.add(MK.g);
  }
  function markerTick(t) {
    if (!MK || !MK.g.parent) { if (edge) edge.style.display = 'none'; return }
    MK.arrow.position.y = 2.1 + Math.sin(t * 3.2) * .3; MK.arrow.rotation.y = t * 1.5; const s = 1 + Math.sin(t * 4) * .08; MK.ring.scale.set(s, s, s);
    // seta na borda da tela quando o marcador está fora da vista
    const cam = A.camera; MK.v.copy(MK.p); MK.v.y += 1.5; MK.v.project(cam);
    const behind = MK.v.z > 1, off = behind || Math.abs(MK.v.x) > .92 || Math.abs(MK.v.y) > .9;
    if (!off) { edge.style.display = 'none'; return }
    let x = MK.v.x, y = MK.v.y; if (behind) { x = -x; y = -y } const m = Math.max(Math.abs(x), Math.abs(y)) || 1; x /= m; y /= m;
    const px = (x * .9 + 1) / 2 * innerWidth, py = (1 - y * .85) / 2 * innerHeight, ang = Math.atan2(x, y);
    Object.assign(edge.style, { display: 'block', left: px - 18 + 'px', top: py - 17 + 'px', transform: 'rotate(' + ang + 'rad)' });
  }
  const near = (p, r) => { const m = A.me.pos; return Math.hypot(m.x - p.x, m.z - p.z) < (r || 1.6) };

  // ---------- passos do tutorial ----------
  // cada passo: título, texto para PC e para celular, destaques (seletores), onde fica a seta e quando está feito
  const C = s => '.ctl[data-id=' + s + ']';
  const MK_WALK = { x: -17, z: -8 }, MK_RUN = { x: -19, z: -19 }, MK_BOX = { x: -12, y: 1.1, z: -14 }, MK_SHOT = { x: -21, z: 1 };
  const DUMS = [{ x: -9, z: -2 }, { x: -9, z: 4 }];
  const BOTS = [{ x: -3, z: -9 }, { x: -2, z: 1 }, { x: -3, z: 7 }];
  let cur = -1, ST = {}, doneT = 0, tDum = [], tBots = [];
  const STEPS = [
    { id: 'olhar', t: 'Olhe em volta', pc: () => 'Mexa o <b>mouse</b> para olhar para os lados e para cima e baixo.', cel: () => 'Arraste o dedo no <b>lado direito</b> da tela para olhar em volta.',
      hic: ['#look'], prog: s => Math.min((s.yaw || 0) / 2, 1) * .8 + Math.min((s.pit || 0) / .35, 1) * .2, ok: s => s.yaw > 2 && s.pit > .35 },
    { id: 'andar', t: 'Ande até a seta', pc: () => 'Use ' + kb('up') + kb('left') + kb('down') + kb('right') + ' para andar até a <b>seta amarela</b>.', cel: () => 'Use o <b>joystick</b> (canto esquerdo) para andar até a <b>seta amarela</b>.',
      hic: [C('stick')], mk: MK_WALK, ok: () => near(MK_WALK) },
    { id: 'correr', t: 'Corra!', pc: () => 'Segure ' + kb('up') + ' e corra em linha reta até a próxima seta. No PC você já anda na velocidade máxima.', cel: () => 'Empurre o joystick <b>até a borda</b> para correr até a próxima seta.',
      hic: [C('stick')], mk: MK_RUN, prog: s => Math.min((s.run || 0) / .6, 1) * .3 + (near(MK_RUN, 2) ? .7 : 0), ok: s => s.run > .6 && near(MK_RUN, 2) },
    { id: 'pular', t: 'Pule na caixa', pc: () => 'Chegue perto da caixa e aperte ' + kb('jump') + ' para pular em cima dela.', cel: () => 'Chegue perto da caixa e toque em <b>Pular</b>.',
      hic: [C('jump')], mk: MK_BOX, ok: () => A.me.pos.y > .9 && near(MK_BOX, 1.8) },
    { id: 'agachar', t: 'Agache', pc: () => 'Aperte ' + kb('crouch') + ' para agachar. Agachado você fica menor e mais difícil de acertar. (Nos modos de mata-mata dá até para <b>deitar</b> com ' + kb('prone') + '.)', cel: () => 'Toque em <b>Agachar</b>. Agachado você fica menor e mais difícil de acertar. (Nos modos de mata-mata aparece também o botão <b>Deitar</b>.)',
      hic: [C('crouch')], ok: () => A.me.stance === 1 },
    { id: 'deslizar', t: 'Deslize', pc: () => 'Levante (' + kb('jump') + '), corra com ' + kb('up') + ' e, correndo, aperte ' + kb('crouch') + ' para <b>deslizar</b>.', cel: () => 'Levante (<b>Pular</b>), corra com o joystick na borda e, correndo, toque em <b>Agachar</b> para <b>deslizar</b>.',
      hic: [C('stick'), C('crouch')], ok: () => !!A.me.slide },
    { id: 'atirar', t: 'Atire nos bonecos', pc: () => 'Vá até a seta, mire nos bonecos e <b>clique com o botão esquerdo</b> para atirar. Acerte 3 vezes.', cel: () => 'Vá até a seta, mire arrastando o dedo e toque em <b>Atirar</b>. Acerte 3 vezes.',
      hic: [C('fire')], mk: MK_SHOT, mkHide: 1, enter: () => { putDummies(); A.swapWeapon(A.me, 'main') }, prog: () => hits() / 3, ok: () => hits() >= 3 },
    { id: 'mirar', t: 'Mire com a arma', pc: () => 'Clique com o <b>botão direito</b> (ou ' + kb('scope') + ') para mirar com a arma. A mira deixa o tiro mais certeiro.', cel: () => 'Toque em <b>Mira</b> para mirar com a arma. Toque de novo para sair.',
      hic: [C('scope')], enter: () => { if (A.me.slot !== 'main') A.swapWeapon(A.me, 'main') }, ok: s => { if (A.me.zoom) s.z = (s.z || 0) + s.dt; return s.z > .4 } },
    { id: 'recarregar', t: 'Recarregue', pc: () => 'Aperte ' + kb('reload') + ' para recarregar. Fique de olho nas balas no canto da tela!', cel: () => 'Toque em <b>Recarregar</b>. Fique de olho nas balas no canto da tela!',
      hic: [C('reload'), '#tr #ammo'], enter: () => { const m = A.me; m.zoom = false; if (m.mag != null && m.mag > 1) m.mag = Math.max(1, m.mag - 12) }, ok: () => A.me.reload > 0 },
    { id: 'trocar', t: 'Troque de arma', pc: () => 'Aperte ' + kb('sec') + ' (pistola) ou ' + kb('swap') + ' para trocar de arma.', cel: () => 'Toque em <b>Arma</b> para trocar para a pistola.',
      hic: [C('swap'), '#slots'], ok: () => A.me.slot === 'sec' },
    { id: 'faca', t: 'Use a faca', pc: () => 'Aperte ' + kb('mel') + ' para pegar a faca e <b>clique</b> para dar um golpe. De perto é muito forte!', cel: () => 'Toque em <b>Arma</b> até aparecer a faca e toque em <b>Atirar</b> para dar um golpe.',
      hic: [C('swap'), C('fire')], ok: () => A.me.slot === 'mel' && (A.me.swing > 0 || ST.swung) },
    { id: 'granada', t: 'Jogue uma granada', pc: () => '<b>Segure</b> ' + kb('grenade') + ': a barra enche e a granada vai mais longe. <b>Solte</b> para jogar. Jogue perto dos bonecos!', cel: () => '<b>Segure</b> o botão <b>Granada</b>: a barra enche e ela vai mais longe. Arraste para mirar e <b>solte</b> para jogar.',
      hic: [C('grenade'), '#nadePow'], enter: () => { const m = A.me; if (m.nades && m.thr && (m.nades[m.thr] | 0) < 1) m.nades[m.thr] = 2 }, ok: () => ST.nade },
    { id: 'hud', t: 'O que tem na tela', card: hudCards },
    { id: 'habil', t: 'Habilidades', card: perkCard },
    { id: 'itens', t: 'Escolha um item', pc: () => 'Itens dão poderes na partida (escudo, cura, drone...). Toque num item para pegar. Depois use com ' + kb('item') + '.', cel: () => 'Itens dão poderes na partida (escudo, cura, drone...). Toque num item para pegar. Depois use com o botão <b>Item</b>.',
      enter: () => { ST.inv0 = (A.me.inv || []).slice(); A.openCampoItems() }, ok: () => { const v = A.me.inv || []; return v.length > 0 && v[0] !== ST.inv0[0] && !A.overlayOpen() }, tick: () => { if (!A.overlayOpen() && ST.t > .5 && !(A.me.inv || []).length) A.openCampoItems() } },
    { id: 'luta', t: 'Luta final!', pc: () => '3 bots fáceis vieram treinar com você. Elimine os 3! Use tudo o que aprendeu.', cel: () => '3 bots fáceis vieram treinar com você. Elimine os 3! Use tudo o que aprendeu.',
      hi: ['#tc'], enter: startFight, prog: () => ST.kills / 3, ok: () => ST.kills >= 3, tick: fightTick }
  ];
  const hits = () => tDum.reduce((n, f) => n + (f.dumN | 0), 0);
  function putDummies() {
    clearDummies();
    for (const p of DUMS) { try { const f = A.dummyAdd(false, p); if (f) { f.name = 'Alvo'; tDum.push(f) } } catch (e) { console.warn('[tut] boneco', e) } }
  }
  function clearDummies() { for (const f of tDum) { try { if (f.dumLbl) A.scene.remove(f.dumLbl); A.removeFighter(f) } catch (e) { } } tDum = [] }

  // luta final: 3 bots fáceis que não renascem
  function startFight() {
    clearDummies(); A.G.diff = 'ufacil'; ST.kills = 0; document.body.classList.add('tutTc');
    const me = A.me; if (me.slot !== 'main') A.swapWeapon(me, 'main'); me.hp = me.maxHp || 100;
    for (const p of BOTS) { const f = A.addBot(1 - me.team); f.name = 'Bot treino'; f.main = ''; f.tut = 1; A.spawnFighter(f, { x: p.x, y: 0, z: p.z }); f.pos.set(p.x, 0, p.z); f.yaw = Math.atan2(-(me.pos.x - p.x), -(me.pos.z - p.z)); tBots.push(f) }
    A.banner('Luta final!', 'Elimine os 3 bots', 2.2);
  }
  function fightTick() {
    const me = A.me;
    for (const f of tBots.slice()) {
      if (f.alive) continue; if (f.bot) f.bot.respawn = 999;
      if (!f._dead) { f._dead = ST.t; ST.kills++ } else if (ST.t - f._dead > 1.6) { try { A.removeFighter(f) } catch (e) { } tBots.splice(tBots.indexOf(f), 1) }
    }
    const t3 = $('t3'); if (t3) t3.textContent = ST.kills + ' de 3 abates';
    const t1 = $('t1'); if (t1) t1.textContent = 'Tutorial';
    if (!me.alive) { if (ST.dead == null) ST.dead = ST.t; else if (ST.t - ST.dead > .6) { ST.dead = null; A.respawnMe(); A.sub('Tudo bem! Tente de novo: agache atrás das caixas e mire com calma.', 3) } }
  }
  function clearBots() { for (const f of tBots) { try { A.removeFighter(f) } catch (e) { } } tBots = [] }

  // ---------- HUD explicado (janelas com "Próximo") ----------
  function hudCards(next) {
    const cel = touch();
    const L = [
      { t: 'Vida e colete', s: ['#tl .bars'], x: 'A barra <b>verde</b> é a sua vida. A barra <b>azul</b> é o colete, que protege você. Se a vida acabar, você cai.' },
      { t: 'Munição', s: ['#tr'], x: 'Aqui aparecem a arma na mão, as <b>balas no pente</b> e as balas de reserva. Embaixo ficam as suas armas.' },
      { t: 'Minimapa', s: ['#mm'], x: 'O minimapa mostra você no meio e onde estão os outros. ' + (cel ? 'O botão do <b>mapa</b> abre o mapa grande.' : 'A tecla ' + kb('map') + ' abre o mapa grande.') },
      { t: 'Abates e tempo', s: ['#tc'], x: 'Em cima ficam o tempo da partida e quantos <b>abates</b> você fez. ' + (cel ? '' : 'Segure ' + kb('board') + ' para ver o placar de todos.') },
      { t: 'Habilidades e itens', s: ['#fxT', '#hot', '#itemChip', C('item'), C('skill')], x: 'Quando você usa um item ou habilidade que precisa de tempo para voltar, aparece um <b>relógio</b> aqui contando. Espere ele zerar para usar de novo.' },
      { t: 'Chat e emojis', s: cel ? ['#socBtns'] : [], x: cel ? 'Embaixo do minimapa ficam o <b>balão</b> (chat com o time) e a <b>carinha</b> (emojis).' : 'Aperte ' + kb('chatTxt') + ' para escrever no chat, ' + kb('chat') + ' para mensagens prontas e segure ' + kb('emote') + ' para mandar um emoji.' },
      { t: 'Configurações', s: ['#gear'], x: 'A <b>engrenagem</b> pausa o jogo e mostra sensibilidade, teclas, tamanho dos botões e o botão de sair.' }
    ];
    document.body.classList.add('tutTc');
    let i = 0;
    const one = () => {
      const c = L[i]; hi(c.s);
      showCard({ low: true, title: c.t + '  (' + (i + 1) + '/' + L.length + ')', html: '<p>' + c.x + '</p>', buttons: [{ t: i < L.length - 1 ? 'Próximo' : 'Entendi!', id: 'tutNext', fn: () => { i++; if (i < L.length) one(); else { hi([]); document.body.classList.remove('tutTc'); hideCard(false); next() } } }] });
      A.paused = true; A.clearInput();
    };
    one();
  }
  // ---------- habilidades: explica e deixa testar uma durante o tutorial ----------
  function perkCard(next) {
    const d = el('div', 'pk'); let sel = '';
    for (const k in A.PERKS) {
      const p = A.PERKS[k], b = el('button'); b.type = 'button'; b.dataset.k = k; b.append(el('b', null, p.n), el('span', null, p.d(p.lv[0])));
      b.addEventListener('click', () => { sel = k; for (const o of d.children) o.classList.toggle('sel', o === b); const g = $('tutPerkGo'); if (g) g.disabled = false }); d.append(b);
    }
    showCard({ title: 'Habilidades', html: '<p>Habilidades dão uma ajudinha a mais: correr mais rápido, mais vida, recarregar rápido... Quem comprou antes equipa <b>2</b> na <b>Mochila</b>. Agora a <b>Loja</b> vende <b>Itens</b> da partida no lugar delas.</p><p><b>Escolha uma para testar agora</b> (só durante o tutorial):</p>', node: d,
      buttons: [{ t: 'Equipar e testar', id: 'tutPerkGo', fn: () => { if (!sel) return; Tut.perk = sel; try { A.applyFx(A.me) } catch (e) { } hideCard(false); A.sub('Habilidade de teste: ' + A.PERKS[sel].n, 2.5); next() } }] });
    const g = $('tutPerkGo'); if (g) g.disabled = true;
  }

  // ---------- motor ----------
  function go(i) {
    cur = i; ST = { t: 0, yaw: 0, pit: 0, run: 0, kills: 0 }; doneT = 0; hi([]);
    const s = STEPS[i]; if (!s) { finish(); return }
    const st = stT(); st.step = Math.max(st.step | 0, i); A.save();
    marker(s.mk || null);
    if (s.card) { if (box) box.classList.remove('show'); s.card(() => go(i + 1)); return }
    prompt(s.t, touch() ? s.cel() : s.pc(), (i + 1) + '/' + STEPS.length);
    hi(touch() ? (s.hic || s.hi || []) : (s.hi || []).concat(s.hip || []));
    if (s.enter) try { s.enter() } catch (e) { console.warn('[tut]', e) }
    last.y = A.me.yaw; last.p = A.me.pitch;
  }
  const last = { y: 0, p: 0 };
  function tick(dt) {
    if (!Tut.on || !A || !A.mode) return;
    const t = performance.now() / 1000; markerTick(t);
    hiT -= dt; if (hiT <= 0) { hiT = .25; drawHi() }
    const s = STEPS[cur]; if (!s || s.card || Tut.busy) return;
    const me = A.me; ST.dt = dt; ST.t += dt;
    let dy = Math.abs(me.yaw - last.y); if (dy > Math.PI) dy = 0; ST.yaw += dy; ST.pit += Math.abs(me.pitch - last.p); last.y = me.yaw; last.p = me.pitch;
    if (me.ground && (me.moveAmt || 0) > .85) ST.run += dt;
    if (s.tick) try { s.tick(dt) } catch (e) { }
    if (s.mkHide && MK && MK.g.parent && near(s.mk, 1.6)) marker(null);   // chegou: a seta sai da frente dos alvos
    if (doneT > 0) { doneT -= dt; if (doneT <= 0) go(cur + 1); return }
    if (s.prog) bar(s.prog(ST));
    let ok = false; try { ok = s.ok(ST) } catch (e) { }
    if (ok) { bar(1); box.classList.add('ok'); box.querySelector('.tt').textContent = '✓ ' + s.t; try { A.sfx.pick() } catch (e) { } doneT = .9 }
  }
  function act(a, down) {
    if (!Tut.on || !A) return; const s = STEPS[cur]; if (!s) return;
    if (a === 'grenade' && !down && A.press.gren) ST.nade = true;
    if (a === 'fire' && down && A.me.slot === 'mel') ST.swung = true;
  }

  // ---------- começar, pular, terminar ----------
  function start() {
    if (!A) return; ui(); hideCard(); quizClose(); closeOffer(); tourEnd();
    const S = A.S; stT().em = Date.now(); A.save();
    try { if (A.initAudio) A.initAudio() } catch (e) { }
    Tut.on = true; Tut.perk = ''; document.body.classList.add('tut');
    A.hideAll(); A.startCampo(true); A.hideAll();
    // arma principal com mira (para o passo "mire"), permitida no lado escolhido: a sugerida primeiro
    const me = A.me; me.sec = 'pistol'; me.mel = 'knife1';
    for (const k of [S.main, 'm4', 'rifle', 'semi', 'lmg', 'p90', 'sniper']) { const W = A.WEAP[k]; if (!W || !(W.ads || W.scope) || W.cat === 'pist') continue; me.main = k; A.equip(me); if (me.main === k) break }
    me.yaw = -Math.PI / 2; me.pitch = 0;
    A.paused = false; A.lockMouse();
    go(0);
  }
  function askSkip() {
    showCard({ title: 'Pular o tutorial?', html: '<p>Você pode fazer de novo quando quiser: menu <b>☰ → Tutorial</b> ou <b>Configurações → Refazer tutorial</b>.</p>',
      buttons: [{ t: 'Pular tutorial', id: 'tutSkipYes', fn: () => { hideCard(); skip() } }, { t: 'Continuar', g: 1, fn: () => hideCard(true) }] });
  }
  function skip() { const st = stT(); st.skip = 1; A.save(); end(); if (A.mode) A.toMenu(); setTimeout(() => tour(true), 700) }
  function end() { Tut.on = false; Tut.perk = ''; Tut.busy = false; clearDummies(); clearBots(); marker(null); hi([]); if (box) box.classList.remove('show'); if (edge) edge.style.display = 'none'; document.body.classList.remove('tut', 'tutTc'); hideCard() }
  function onMenu() { if (!Tut.on) return; const st = stT(); if (!st.done) st.skip = 1; A.save(); end() }
  function finish() {
    marker(null); hi([]); if (box) box.classList.remove('show'); clearBots();
    const st = stT(), first = !st.premio; st.done = 1; st.skip = 0;
    if (first) {
      st.premio = 1; const P = A.P; P.gold += T_GOLD; try { A.addXP(T_XP) } catch (e) { } A.save(); A.mwEv('tutorial', {});
    } else A.save();
    const h = '<p>Você aprendeu o básico do Mini War. Agora é com você!</p>' + (first ? '<div class="rw"><div>● ' + T_GOLD + '<small>de ouro</small></div><div>+' + T_XP + '<small>de XP</small></div></div><p>Dica: com ouro você compra sua primeira <b>habilidade</b> na Loja.</p>' : '<p>O prêmio do tutorial você já ganhou antes.</p>');
    showCard({ title: 'Tutorial completo! 🎉', html: h, buttons: [{ t: 'Voltar ao menu', id: 'tutEnd', fn: () => { hideCard(); end(); A.toMenu(); setTimeout(() => tour(false), 700) } }] });
  }

  // ---------- guia do menu: aponta os objetos do cenário e o JOGAR ----------
  let TR = null;
  const TOUR = [
    { p: 'kiosk', t: 'Loja', x: 'O terminal com o diamante girando é a <b>Loja</b>: skins, asas, finalizações e habilidades.' },
    { p: 'rack', t: 'Armas', x: 'A <b>estante de armas</b> mostra as armas e as skins delas. O cristal rosa é o das armas alienígenas.' },
    { p: 'crates', t: 'Mochila', x: 'As <b>caixas</b> abrem a Mochila: é lá que você equipa as 2 habilidades.' },
    { p: 'bannerB', t: 'Visual', x: 'As <b>bandeiras</b> abrem o Visual: asas, cabeças, espada e cores.' },
    { p: 'heroB', t: 'Personagens', x: 'Toque no <b>boneco</b> para trocar de personagem. Personagem é só visual.' },
    { s: '#mHub', t: 'Menu ☰', x: 'O <b>☰</b> lista todas as telas. O <b>Tutorial</b> também fica aqui, para fazer de novo.' },
    { s: '#mPlay', t: 'JOGAR', x: 'Pronto! Toque em <b>JOGAR</b> para começar uma partida. Boa sorte!' }
  ];
  function tour(short) {
    if (!A || A.mode) return; ui();
    const L = short ? TOUR.filter(o => o.s === '#mHub') : TOUR; let i = 0; TR = { raf: 0, o: null };
    const pos = o => { if (o.s) { const e = document.querySelector(o.s); if (!e) return null; const r = e.getBoundingClientRect(); if (r.width < 2) return null; return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width } } try { return window.MenuLoja && MenuLoja.screenPos(o.p) } catch (e) { return null } };
    const loop = () => { if (!TR) return; const p = TR.o && pos(TR.o); if (p) { ring.style.display = 'block'; ring.style.left = p.x + 'px'; ring.style.top = p.y + 'px'; const d = Math.max(86, (p.w || 0) + 30); ring.style.width = ring.style.height = d + 'px'; ring.style.margin = (-d / 2) + 'px 0 0 ' + (-d / 2) + 'px' } else ring.style.display = 'none'; TR.raf = requestAnimationFrame(loop) };
    const one = () => {
      while (i < L.length && !pos(L[i])) i++;
      if (i >= L.length) { tourEnd(); return }
      const o = L[i]; TR.o = o;
      showCard({ low: true, title: o.t, html: '<p>' + o.x + '</p>', buttons: [{ t: i < L.length - 1 ? 'Próximo' : 'Entendi!', id: 'tutNext', fn: () => { i++; one() } }].concat(i < L.length - 1 ? [{ t: 'Fechar', g: 1, fn: tourEnd }] : []) });
    };
    one(); loop();
  }
  function tourEnd() { if (TR) { cancelAnimationFrame(TR.raf); TR = null } if (ring) ring.style.display = 'none'; hideCard() }
  Tut.tourOn = () => !!TR;

  // ---------- questionário de boas-vindas + presente ----------
  const QS = [
    { k: 'jogo', t: 'Como você gosta de jogar?', o: [{ v: 'rush', e: '💥', n: 'Chegar atirando', d: 'De perto, rápido e sem medo' }, { v: 'tatico', e: '🧠', n: 'Estratégia e tática', d: 'Pensar antes de agir' }, { v: 'sniper', e: '🎯', n: 'De longe, sniper', d: 'Um tiro, um abate' }, { v: 'time', e: '🤝', n: 'Com o time, ajudando', d: 'Cobrir e apoiar os amigos' }] },
    { k: 'lado', t: 'Qual é o seu lado preferido?', o: [{ v: 'b', e: '🪖', n: 'Soldados', d: 'Lado azul', c: 'b' }, { v: 'r', e: '👽', n: 'Alienígenas', d: 'Lado vermelho', c: 'r' }] },
    { k: 'visual', t: 'Qual estilo visual é a sua cara?', o: [{ v: 'neon', e: '✨', n: 'Brilhante / neon', d: 'Luzes e cores fortes' }, { v: 'escuro', e: '🌑', n: 'Escuro / discreto', d: 'Preto, metal e sombra' }, { v: 'fogo', e: '🔥', n: 'Fogo', d: 'Vermelho, laranja e dourado' }, { v: 'gelo', e: '❄️', n: 'Gelo / cósmico', d: 'Azul, branco e estrelas' }] },
    { k: 'festa', t: 'Como você comemora um abate?', o: [{ v: 'arma', e: '🔫', n: 'Exibindo a arma', d: 'Skin bonita na mão' }, { v: 'visual', e: '🪽', n: 'Com visual chamativo', d: 'Asas e chapéus' }, { v: 'fin', e: '💀', n: 'Finalização épica', d: 'Efeito especial no abate' }, { v: 'anun', e: '📢', n: 'Anúncio bem alto', d: 'DOUBLE KILL!' }] }
  ];
  const MAIN = { rush: 'p90', tatico: 'm4', sniper: 'sniper', time: 'lmg' };
  // estilo de cada item do catálogo (o que não está aqui vale como neutro)
  const TAG = {
    neon: ['gsk:circuito', 'gsk:glitch', 'gsk:holo', 'wing:neon', 'wing:jato', 'hat:antena', 'sword:verde', 'anun:epico', 'gsk:carbono'],
    escuro: ['gsk:urbana', 'gsk:carbono', 'gsk:cromado', 'wing:morcego', 'hat:cartola', 'hat:chifres', 'sword:roxa', 'fin:robo', 'gsk:selva', 'gsk:ouro24'],
    fogo: ['gsk:deserto', 'gsk:poente', 'gsk:dragao', 'gsk:rubi', 'gsk:magma', 'gsk:ouro24', 'wing:fogo', 'hat:chifres', 'hat:coroa', 'sword:vermelha', 'sword:dourada', 'anun:lendario', 'fin:robo', 'gsk:tigre'],
    gelo: ['gsk:neve', 'gsk:oceano', 'gsk:cristal', 'gsk:galaxia', 'wing:anjo', 'hat:aureola', 'sword:branca', 'anun:raro', 'fin:arvore']
  };
  const SIDE_TAG = { b: ['hat:bone', 'hat:moicano', 'hat:cartola', 'hat:coroa', 'gsk:selva', 'gsk:deserto', 'gsk:urbana', 'wing:jato', 'wing:anjo'], r: ['hat:antena', 'hat:chifres', 'hat:orelhas', 'hat:aureola', 'gsk:glitch', 'gsk:holo', 'gsk:galaxia', 'gsk:circuito', 'wing:morcego', 'wing:neon'] };
  const FESTA = { arma: ['gsk'], visual: ['wing', 'hat'], fin: ['fin'], anun: ['anun'] };
  const GIFT_R = ['comum', 'rara', 'epica', 'lendaria'];      // Ápice nunca entra no presente
  const TIPO_N = { gsk: 'Skin de arma', wing: 'Asas', hat: 'Cabeça', sword: 'Espada de energia', fin: 'Finalização', anun: 'Anúncio de abates' };
  // itens que podem sair no presente (mesma lista da tabela boas_vindas_itens no 0008): pagos, das 4 raridades
  function pool() { return A.lojaItens().filter(o => GIFT_R.includes(o.raridade) && o.preco > 0 && ['gsk', 'wing', 'hat', 'sword', 'fin', 'anun'].includes(o.tipo)) }
  Tut.pool = () => pool().map(o => [o.tipo, o.id, o.raridade]);
  function pickGifts(r) {
    const main = MAIN[r.jogo] || 'rifle', L = pool(), out = [];
    for (const rar of GIFT_R) {
      let best = null, bs = -1e9;
      for (const o of L) {
        if (o.raridade !== rar || A.lojaTem(o.tipo, o.id)) continue;
        if (o.tipo === 'gsk' && !A.gskFits(o.id, main)) continue;
        if (o.tipo === 'gsk' && out.filter(x => x.tipo === 'gsk').length >= (r.festa === 'arma' ? 2 : 1)) continue;   // variar: no máximo 1 ou 2 skins de arma
        const k = o.tipo + ':' + o.id; let sc = 0;
        if ((TAG[r.visual] || []).includes(k)) sc += 5;
        if ((FESTA[r.festa] || []).includes(o.tipo)) sc += 3;
        if ((SIDE_TAG[r.lado] || []).includes(k)) sc += 1;
        if (o.tipo === 'gsk') { sc += rar === 'comum' ? 3 : 1; if (o.armas && o.armas !== '*') sc += 2 }
        if (o.tipo === 'sword') sc -= 1;
        if (out.some(x => x.tipo === o.tipo)) sc -= 9;        // variar os tipos (só dá para usar 1 asa, 1 cabeça...)
        if (sc > bs) { bs = sc; best = o }
      }
      if (best) out.push(best);
    }
    return { main, itens: out };
  }
  let QZ = null;
  function openQuiz(force) {
    if (!A) return false; const b = stB(); if (b.ok && !force) return false;
    css(); QZ = { i: 0, r: {} }; let ov = $('bvOv'); if (!ov) { ov = el('div'); ov.id = 'bvOv'; document.body.append(ov); ov.addEventListener('keydown', e => e.stopPropagation()); ov.addEventListener('pointerdown', e => e.stopPropagation()) }
    ov.classList.add('show'); Tut.busy = true; A.unlock(); quizStep(); return true;
  }
  function quizClose() { const ov = $('bvOv'); if (ov) { ov.classList.remove('show'); ov.textContent = '' } QZ = null; if (!Tut.on) Tut.busy = false }
  function quizStep() {
    const ov = $('bvOv'), q = QS[QZ.i]; ov.textContent = '';
    ov.append(el('h2', null, QZ.i === 0 ? 'Bem-vindo ao Mini War! 👋' : q.t));
    ov.append(el('p', 'sub', QZ.i === 0 ? 'Responda 4 perguntas rápidas e ganhe 4 itens de presente. ' + q.t : 'Pergunta ' + (QZ.i + 1) + ' de ' + QS.length));
    const dots = el('div', 'dots'); for (let k = 0; k < QS.length; k++) dots.append(el('i', k <= QZ.i ? 'on' : '')); ov.append(dots);
    const g = el('div', 'opts');
    for (const o of q.o) {
      const b = el('button', 'opt' + (o.c ? ' ' + o.c : '')); b.type = 'button'; b.dataset.v = o.v; b.append(el('i', 'e', o.e), el('b', null, o.n), el('span', null, o.d));
      b.addEventListener('click', () => { try { A.sfx.pick() } catch (e) { } QZ.r[q.k] = o.v; QZ.i++; if (QZ.i < QS.length) quizStep(); else reveal() }); g.append(b);
    }
    ov.append(g);
  }
  // dá os itens (no aparelho na hora; com conta, o servidor confere: mw_boas_vindas) e mostra as cartas virando
  function grant(r) {
    const b = stB(); if (b.ok) return null;
    const S = A.S, P = A.P, g = pickGifts(r);
    for (const o of g.itens) { const L = P.own[o.tipo]; if (Array.isArray(L) && !L.includes(o.id)) L.push(o.id) }
    // já deixa tudo equipado (só visual) e a arma sugerida como principal
    S.main = g.main; S.campoSide = r.lado === 'r' ? 'r' : 'b'; if (S.cfg) S.cfg.side = r.lado === 'r' ? 0 : 1;
    for (const o of g.itens) {
      if (o.tipo === 'gsk') A.gskEquip(g.main, o.id);
      else if (o.tipo === 'fin') S.fin = o.id; else if (o.tipo === 'anun') S.kbs = o.id;
      else P.eq[o.tipo] = o.id;
    }
    Object.assign(b, { ok: 1, r: Object.assign({}, r), itens: g.itens.map(o => [o.tipo, o.id, o.raridade]), main: g.main, em: Date.now() });
    A.save(); try { A.myCos() } catch (e) { } try { if (window.EfAbate && EfAbate.refreshCfg) EfAbate.refreshCfg() } catch (e) { }
    A.mwEv('boasvindas', { itens: g.itens.map(o => ({ tipo: o.tipo, item: o.id })), resp: b.r });
    try { A.renderTop() } catch (e) { }
    return g;
  }
  function reveal() {
    const ov = $('bvOv'); const g = grant(QZ.r); ov.textContent = '';
    if (!g) { quizClose(); afterQuiz(); return }
    ov.append(el('h2', null, 'Seus presentes! 🎁'), el('p', 'sub', touch() ? 'Toque nas cartas para virar.' : 'Clique nas cartas para virar.'));
    const cs = el('div', 'cards'); let left = g.itens.length;
    const go = el('button', 'go', 'Continuar'); go.type = 'button'; go.disabled = true;
    const flip = (c) => { if (c.classList.contains('flip')) return; c.classList.add('flip'); try { A.sfx.pick() } catch (e) { } left--; if (left <= 0) { go.disabled = false; note.hidden = false } };
    g.itens.forEach((o, k) => {
      const R = A.RARITY[o.raridade] || A.RARITY.comum, c = el('div', 'cd'); c.dataset.r = o.raridade; c.style.setProperty('--rc', R.c); c.style.setProperty('--rg', R.glow);
      const bk = el('div', 'bk', '?'), fr = el('div', 'fr'), th = el('div', 'th');
      fr.append(el('em', null, R.n), th, el('b', null, o.nome), el('small', null, TIPO_N[o.tipo] || ''));
      c.append(bk, fr); c.addEventListener('click', () => flip(c)); cs.append(c);
      try { if (window.MenuLoja && MenuLoja.thumbInto) MenuLoja.thumbInto(th, o.tipo, o.id) } catch (e) { }
      setTimeout(() => flip(c), 900 + k * 650);          // vira sozinho, um por um
    });
    const W = A.WEAP[g.main]; const note = el('p', 'note', 'Arma sugerida para você: ' + (W ? W.name : g.main) + ' (já está como sua arma principal). Tudo já está equipado!'); note.hidden = true;
    go.addEventListener('click', () => { quizClose(); afterQuiz() });
    ov.append(cs, note, go);
  }
  function afterQuiz() { const st = stT(); if (st.done || st.skip) return; offer() }
  function offer() {
    showCard({ title: 'Quer aprender a jogar?', html: '<p>O tutorial leva uns 3 minutos: andar, pular, atirar, granada e uma luta contra bots fáceis. No fim você ganha <b>● ' + T_GOLD + '</b> e <b>' + T_XP + ' XP</b>.</p>',
      buttons: [{ t: 'Começar tutorial', id: 'tutGo', fn: () => { hideCard(); start() } }, { t: 'Pular tutorial', g: 1, id: 'tutNo', fn: () => { hideCard(); const st = stT(); st.skip = 1; A.save(); setTimeout(() => tour(true), 300) } }] });
  }
  function closeOffer() { if (card && card.classList.contains('show') && !Tut.on) hideCard() }

  // ---------- primeira vez ----------
  async function waitConta() {
    const C_ = window.MWConta; if (!C_ || !C_.ligado) return;
    const has = (() => { try { return !!localStorage.getItem('mw_auth') || !!localStorage.getItem('mw_conta_uid') && localStorage.getItem('mw_conta_uid') !== '""' } catch (e) { return false } })();
    if (!has) return;
    const t0 = Date.now(); while (Date.now() - t0 < 8000 && !C_.pronto) await new Promise(r => setTimeout(r, 250));
  }
  let ran = false;
  async function firstRun() {
    if (ran || !A) return; ran = true;
    if (A.mode || (Q.get('sala') || '').length === 4) return;           // convite de sala: não atrapalha
    await waitConta(); if (A.mode) return;
    const b = stB(), st = stT();
    if (!b.ok) { openQuiz(); return }
    if (!st.done && !st.skip) offer();
  }

  // ---------- botões para refazer (menu ☰ e Configurações) ----------
  function buttons() {
    const L = $('mLeft'); if (L && !$('mTut')) { const b = el('button', 'mbtn', 'Tutorial'); b.id = 'mTut'; b.type = 'button'; b.addEventListener('click', e => { e.stopPropagation(); L.hidden = true; start() }); L.append(b) }
    const acts = document.querySelector('#cfg .acts');
    if (acts && !$('cfgTut')) {
      const b = el('button', 'btn g', 'Refazer tutorial'); b.id = 'cfgTut'; b.type = 'button'; b.addEventListener('click', () => { if (Tut.on) { A.hideAll(); askSkip() } else start() });
      acts.insertBefore(b, $('cfgMenu') || null);
      new MutationObserver(() => { b.textContent = Tut.on ? 'Pular tutorial' : 'Refazer tutorial' }).observe($('cfg'), { attributes: true, attributeFilter: ['class'] });
    }
  }

  function init() {
    A = window.__tut; if (!A) { setTimeout(init, 100); return }
    ui(); buttons();
    const T_ = window.MWTitle, wd = navigator.webdriver === true, force = Q.get('tut') === '1' || Q.get('boasvindas') === '1';
    if (wd && !force) return;                                           // testes automáticos: só com ?tut=1
    if (window.__titleOn && T_ && T_.onStart) T_.onStart.push(() => setTimeout(firstRun, 500));
    else setTimeout(firstRun, 700);
  }
  init();
})();
