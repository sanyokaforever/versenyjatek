const vaszon = document.getElementById('c');
const rajz = vaszon.getContext('2d');
 
const SZELESSEG = 400;
const MAGASSAG = 600;
const UT_BAL = 50;
const UT_SZELESSEG = 300;
const SAVOK = 4;
const SAV_SZELESSEG = UT_SZELESSEG / SAVOK;
const AUTO_SZINEK = ['#3d8bff', '#2ecc71', '#b86bff', '#ffffff', '#ff9f1a'];
 
let jatekos;
let ellensegek;
let pont = 0;
let sebesseg = 0;
let utEltolas = 0;
let rekord = 0;
let fut = false;
let utolsoIdo = 0;
let kovetkezoAutoIdo = 0;
 
try { rekord = Number(localStorage.getItem('rekord')) || 0; } catch (e) {}
 
const pontKiiras = document.getElementById('sc');
const rekordKiiras = document.getElementById('hi');
const sebessegKiiras = document.getElementById('sp');
const menu = document.getElementById('menu');
const cim = document.getElementById('title');
const uzenet = document.getElementById('msg');
const gomb = document.getElementById('go');
rekordKiiras.textContent = rekord;
 
const nyomva = { bal: false, jobb: false, gaz: false, fek: false };
 
addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a') nyomva.bal = true;
  if (e.key === 'ArrowRight' || e.key === 'd') nyomva.jobb = true;
  if (e.key === 'ArrowUp' || e.key === 'w') nyomva.gaz = true;
  if (e.key === 'ArrowDown' || e.key === 's') nyomva.fek = true;
  if (e.key === 'Enter' && !fut) inditas();
  if (e.key.startsWith('Arrow')) e.preventDefault();
});
 
addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a') nyomva.bal = false;
  if (e.key === 'ArrowRight' || e.key === 'd') nyomva.jobb = false;
  if (e.key === 'ArrowUp' || e.key === 'w') nyomva.gaz = false;
  if (e.key === 'ArrowDown' || e.key === 's') nyomva.fek = false;
});
 
function erintesBeallit(elemId, irany) {
  const elem = document.getElementById(elemId);
  const le = (e) => { e.preventDefault(); nyomva[irany] = true; };
  const fel = () => { nyomva[irany] = false; };
  elem.addEventListener('touchstart', le);
  elem.addEventListener('touchend', fel);
  elem.addEventListener('touchcancel', fel);
  elem.addEventListener('mousedown', le);
  elem.addEventListener('mouseup', fel);
  elem.addEventListener('mouseleave', fel);
}
erintesBeallit('tl', 'bal');
erintesBeallit('tr', 'jobb');
erintesBeallit('tg', 'gaz');
erintesBeallit('tf', 'fek');

function savKozep(sav) {
  return UT_BAL + sav * SAV_SZELESSEG + SAV_SZELESSEG / 2;
}
 
function ujJatek() {
  jatekos = { x: SZELESSEG / 2, y: 490, szelesseg: 34, magassag: 60, vx: 0 };
  ellensegek = [];
  pont = 0;
  sebesseg = 260;
  utEltolas = 0;
  kovetkezoAutoIdo = 0;
}
 
function autoRajzol(x, y, szin, sajat) {
  const sz = 34, m = 60;
  rajz.save();
  rajz.translate(x, y);
 
  rajz.fillStyle = 'rgba(0,0,0,0.35)';
  rajz.fillRect(-sz / 2 + 3, -m / 2 + 4, sz, m);
 
  rajz.fillStyle = szin;
  rajz.fillRect(-sz / 2, -m / 2, sz, m);
 
  rajz.fillStyle = 'rgba(15,20,30,0.85)';
  if (sajat) {
    rajz.fillRect(-sz / 2 + 5, -m / 2 + 14, sz - 10, 12);
    rajz.fillRect(-sz / 2 + 5, m / 2 - 18, sz - 10, 8);
  } else {
    rajz.fillRect(-sz / 2 + 5, m / 2 - 26, sz - 10, 12);
    rajz.fillRect(-sz / 2 + 5, -m / 2 + 8, sz - 10, 8);
  }
 
  rajz.fillStyle = sajat ? '#fff6c2' : '#ff3b3b';
  const lampaY = sajat ? -m / 2 : m / 2 - 4;
  rajz.fillRect(-sz / 2 + 3, lampaY, 7, 4);
  rajz.fillRect(sz / 2 - 10, lampaY, 7, 4);
 
  if (sajat) {
    rajz.fillStyle = '#fff';
    rajz.fillRect(-3, -m / 2 + 2, 6, m - 4);
  }
  rajz.restore();
}
 
function utRajzol() {
  rajz.fillStyle = '#1e2a1f';
  rajz.fillRect(0, 0, SZELESSEG, MAGASSAG);
  rajz.fillStyle = '#2b2f3a';
  rajz.fillRect(UT_BAL, 0, UT_SZELESSEG, MAGASSAG);
  rajz.fillStyle = '#e8e8e8';
  rajz.fillRect(UT_BAL - 4, 0, 4, MAGASSAG);
  rajz.fillRect(UT_BAL + UT_SZELESSEG, 0, 4, MAGASSAG);
  rajz.fillStyle = '#f4d35e';
  for (let sav = 1; sav < SAVOK; sav++) {
    for (let y = -60 + (utEltolas % 60); y < MAGASSAG; y += 60) {
      rajz.fillRect(UT_BAL + sav * SAV_SZELESSEG - 2, y, 4, 30);
    }
  }
  rajz.fillStyle = '#34503a';
  for (let y = -80 + (utEltolas % 80); y < MAGASSAG; y += 80) {
    rajz.fillRect(14, y, 10, 28);
    rajz.fillRect(SZELESSEG - 24, y, 10, 28);
  }
}
 
function mindentRajzol() {
  utRajzol();
  for (const e of ellensegek) autoRajzol(e.x, e.y, e.szin, false);
  autoRajzol(jatekos.x, jatekos.y, '#ff4d3d', true);
}
 
function ujEllenseg() {
  const felsoAutok = ellensegek.filter((e) => e.y < 160);
  if (felsoAutok.length >= SAVOK - 1) return;

  let sav = Math.floor(Math.random() * SAVOK);
  if (Math.random() < 0.5) {
    const jatekosSav = Math.floor((jatekos.x - UT_BAL) / SAV_SZELESSEG);
    sav = Math.max(0, Math.min(SAVOK - 1, jatekosSav));
  }
  const x = savKozep(sav);
 
  const foglalt = ellensegek.some((e) => e.y < 160 && (e.sav === sav || e.celSav === sav));
  if (foglalt) return;
 
  ellensegek.push({
    sav: sav,
    celSav: null,
    x: x,
    y: -60,
    szelesseg: 34,
    magassag: 60,
    sajatSebesseg: 80 + Math.random() * 80,
    szin: AUTO_SZINEK[Math.floor(Math.random() * AUTO_SZINEK.length)],
    celX: null,
    megallt: false
  });
}
 
function kormanyzas(dt) {
  let irany = 0;
  if (nyomva.bal) irany -= 1;
  if (nyomva.jobb) irany += 1;
 
  jatekos.vx += (irany * 320 - jatekos.vx) * Math.min(1, dt * 9);
  jatekos.x += jatekos.vx * dt;
}
 
function utSzelenEllenorzes(dt) {
  const bal = UT_BAL + jatekos.szelesseg / 2;
  const jobb = UT_BAL + UT_SZELESSEG - jatekos.szelesseg / 2;
 
  if (jatekos.x < bal || jatekos.x > jobb) {
    jatekos.x = Math.max(bal, Math.min(jobb, jatekos.x));
    jatekos.vx = 0;
    sebesseg = Math.max(200, sebesseg - 360 * dt);
  }
}
 
function utkozesVan() {
  for (const e of ellensegek) {
    const kozelVizszintesen = Math.abs(e.x - jatekos.x) < (e.szelesseg + jatekos.szelesseg) / 2 - 4;
    const kozelFuggolegesen = Math.abs(e.y - jatekos.y) < (e.magassag + jatekos.magassag) / 2 - 4;
    if (kozelVizszintesen && kozelFuggolegesen) return true;
  }
  return false;
}

function ellensegUtkozesek() {
  for (let i = 0; i < ellensegek.length; i++) {
    for (let j = i + 1; j < ellensegek.length; j++) {
      const a = ellensegek[i];
      const b = ellensegek[j];

      const kozelX = Math.abs(a.x - b.x) < (a.szelesseg + b.szelesseg) / 2 - 2;
      const kozelY = Math.abs(a.y - b.y) < (a.magassag + b.magassag) / 2;

      if (kozelX && kozelY) {
        a.sajatSebesseg = 0;
        b.sajatSebesseg = 0;
        a.megallt = true;
        b.megallt = true;
        a.celX = null;
        b.celX = null;

        const atfedes = (a.magassag + b.magassag) / 2 - Math.abs(a.y - b.y);
        if (a.y < b.y) {
          a.y -= atfedes / 2;
          b.y += atfedes / 2;
        } else {
          b.y -= atfedes / 2;
          a.y += atfedes / 2;
        }
      }
    }
  }
}
 
function frissites(dt) {
  kormanyzas(dt);
  utSzelenEllenorzes(dt);
 
  if (nyomva.gaz) sebesseg += 180 * dt;
  else if (nyomva.fek) sebesseg -= 320 * dt;
  else sebesseg -= 30 * dt;
  sebesseg = Math.max(200, Math.min(620, sebesseg));
  utEltolas += sebesseg * dt;
  pont += (sebesseg * dt) / 20;
 
  kovetkezoAutoIdo -= dt;
  if (kovetkezoAutoIdo <= 0) {
    ujEllenseg();
    kovetkezoAutoIdo = Math.max(0.35, 1.1 - sebesseg / 900) * (0.7 + Math.random() * 0.6);
  }
 
  for (const e of ellensegek) {
    e.y += (sebesseg - e.sajatSebesseg) * dt;
  }

  ellensegUtkozesek();

  ellensegek = ellensegek.filter((e) => e.y < MAGASSAG + 80);

  for (const e of ellensegek) {
    if (e.megallt) continue;

    if (e.celX === null) {
      if (e.y > 0 && e.y < 350 && Math.random() < 0.25 * dt) {
        const irany = Math.random() < 0.5 ? -1 : 1;
        const ujSav = e.sav + irany;

        if (ujSav >= 0 && ujSav < SAVOK) {
          const ujX = savKozep(ujSav);
          const savSzabad = !ellensegek.some((m) => 
            m !== e && 
            Math.abs(m.y - e.y) < 110 && 
            (m.sav === ujSav || m.celSav === ujSav)
          );

          const kozeliAutok = ellensegek.filter((m) => m !== e && Math.abs(m.y - e.y) < 120);
          const foglaltSavok = new Set(kozeliAutok.map((m) => m.celSav !== null ? m.celSav : m.sav));
          foglaltSavok.add(ujSav);

          if (savSzabad && foglaltSavok.size <= SAVOK - 1) {
            e.celSav = ujSav;
            e.celX = ujX;
          }
        }
      }
    } else {
      const lepes = 90 * dt;
      if (Math.abs(e.celX - e.x) <= lepes) {
        e.x = e.celX;
        e.sav = e.celSav;
        e.celX = null;
        e.celSav = null;
      } else {
        e.x += Math.sign(e.celX - e.x) * lepes;
      }
    }
  }
 
  if (utkozesVan()) {
    jatekVege();
    return;
  }
 
  pontKiiras.textContent = Math.floor(pont);
  sebessegKiiras.textContent = Math.floor(sebesseg / 3.6 * 1.1) + ' km/h';
}
 
function ciklus(ido) {
  if (!fut) return;
  const dt = Math.min(0.05, (ido - utolsoIdo) / 1000);
  utolsoIdo = ido;
 
  frissites(dt);
  if (fut) mindentRajzol();
  requestAnimationFrame(ciklus);
}
 
function inditas() {
  ujJatek();
  menu.classList.add('hide');
  fut = true;
  utolsoIdo = performance.now();
  requestAnimationFrame(ciklus);
}
 
function jatekVege() {
  fut = false;
  mindentRajzol();
 
  const vegPont = Math.floor(pont);
  let szoveg = 'Pontszámod: ' + vegPont;
  if (vegPont > rekord) {
    rekord = vegPont;
    rekordKiiras.textContent = rekord;
    try { localStorage.setItem('rekord', rekord); } catch (e) {}
    szoveg += '. Új rekord!';
  }
 
  cim.textContent = 'Ütközés!';
  uzenet.innerHTML = szoveg + '<br>Próbáld újra: Enter vagy gomb.';
  gomb.textContent = 'Újra';
  menu.classList.remove('hide');
}
 
gomb.addEventListener('click', inditas);
ujJatek();
mindentRajzol();