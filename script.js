(() => {
  "use strict";

  const WORDS = `about above abuse actor acute admit adopt adult after again agent agree ahead alarm album alert alike alive allow alone along alter among anger angle angry apart apple apply arena argue arise armor array aside asset audio audit avoid award aware badly baker bases basic basis beach began begin being below bench billy birth black blade blame blank blast blaze bleed blend bless blind block blood bloom blown board boost booth bound brain brand brave bread break breed brick bride brief bring broad broke brown brush build built bunch burst buyer cable candy carry catch cause chain chair chalk champ chaos charm chart chase cheap check cheek cheer chess chest chief child chill china choir chose chunk civil claim class clean clear clerk click cliff climb clock close cloth cloud coach coast could count court cover crack craft crane crash crazy cream crime crisp cross crowd crown crush curve cycle daily dance death delay depth dirty doubt dozen draft drain drama drank dream dress dried drift drill drink drive drove eager early earth eight elect elite empty enemy enjoy enter entry equal error event every exact exist extra faith false fancy fault feast fence fever fiber field fifth fifty fight final first flame flash fleet flesh float flood floor flour fluid focus force forge forth forty forum found frame frank fraud fresh front frost fruit fully funny giant given glass globe glory grace grade grain grand grant grape graph grasp grass grave great green greet grief gross group grown guard guess guest guide habit happy harsh heart heavy hello hence honey honor horse hotel house human humor ideal image imply index inner input irony issue ivory jelly jewel joint judge juice jumbo knife knock known label labor large laser later laugh layer learn lease least leave legal lemon level light limit linen liver lobby local logic loose lover lower loyal lucky lunch magic major maker march match maybe mayor meant medal media melon mercy merge merit metal meter might minor minus mixed model money month moral motor mount mouse mouth movie music naive naval nerve never newly night noble noise north novel nurse ocean offer often olive onion opera orbit order organ other ought outer owner paint panel panic paper party pasta patch pause peace pearl phase phone photo piano piece pilot pitch pizza place plain plane plant plate plaza point polar pound power press price pride prime print prior prize proof proud prove pulse punch pupil queen query quest quick quiet quite quote radar radio raise rally ranch range rapid ratio reach react ready realm rebel refer relax reply rider ridge rifle right rigid rival river roast robot rocky rough round route royal rural salad sauce scale scare scene scope score scout screw sense serve seven shade shake shall shape share sharp sheep sheet shelf shell shift shine shirt shock shoot shore short shout shown sight silly since sixth sixty skill skirt sleep slice slide slope small smart smell smile smoke snake solar solid solve sorry sound south space spare spark speak speed spell spend spice spine split spoke sport staff stage stair stake stand stare start state steak steam steel steep stick still stock stone stood store storm story stove strip stuck study stuff style sugar suite sunny super sweet swept swift swing sword table taste teach thank theme there thick thing think third those three threw throw thumb tiger tight timer tired title toast today tooth topic total touch tough tower track trade trail train trash treat trend trial tribe trick tried troop truck truly trunk trust truth twice uncle under union unity until upper upset urban usage usual valid value video virus visit vital vivid vocal voice waste watch water weary weigh weird whale wheat wheel where which while white whole whose widow width woman world worry worse worth would wound write wrong yacht young youth zebra`
    .split(/\s+/).filter(w => w.length === 5);

  const $ = (s) => document.querySelector(s);
  const board = $("#board"), kb = $("#keyboard");
  const ROWS = 6, COLS = 5, HINT_COST = 20;
  const KEYS = ["qwertyuiop", "asdfghjkl", "+zxcvbnm-"];

  // ---------- persistent data ----------
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  let coins = load("wn_coins", 100);
  let stats = load("wn_stats", { played: 0, wins: 0, streak: 0, best: 0 });

  // ---------- game state ----------
  let answer, row, col, grid, over, keyState;

  function dailyWord() {
    const d = new Date();
    const day = Math.floor(new Date(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    return WORDS[day % WORDS.length];
  }

  function newGame(random = false) {
    answer = random ? WORDS[Math.floor(Math.random() * WORDS.length)] : dailyWord();
    row = 0; col = 0; over = false; keyState = {};
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(""));
    buildBoard(); buildKeyboard(); updateSubmit();
  }

  // ---------- UI build ----------
  function buildBoard() {
    board.innerHTML = "";
    for (let r = 0; r < ROWS; r++) {
      const rowEl = document.createElement("div");
      rowEl.className = "row";
      for (let c = 0; c < COLS; c++) {
        const t = document.createElement("div");
        t.className = "tile";
        rowEl.appendChild(t);
      }
      board.appendChild(rowEl);
    }
  }

  function buildKeyboard() {
    kb.innerHTML = "";
    KEYS.forEach((line) => {
      const r = document.createElement("div");
      r.className = "krow";
      [...line].forEach((ch) => {
        const b = document.createElement("button");
        b.className = "key";
        if (ch === "+") { b.textContent = "↵"; b.classList.add("wide"); b.dataset.k = "Enter"; }
        else if (ch === "-") { b.textContent = "⌫"; b.classList.add("wide"); b.dataset.k = "Backspace"; }
        else { b.textContent = ch.toUpperCase(); b.dataset.k = ch; }
        b.addEventListener("click", () => handleKey(b.dataset.k));
        r.appendChild(b);
      });
      kb.appendChild(r);
    });
  }

  const tileAt = (r, c) => board.children[r].children[c];

  function toast(msg, ms = 1400) {
    const t = $("#toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast.id);
    toast.id = setTimeout(() => t.classList.remove("show"), ms);
  }

  function updateSubmit() {
    $("#submitBtn").disabled = over || col < COLS;
    $("#coinCount").textContent = coins;
    $("#hintBtn").style.opacity = coins >= HINT_COST ? 1 : .5;
  }

  // ---------- input ----------
  function handleKey(k) {
    if (over) return;
    if (k === "Enter") return submit();
    if (k === "Backspace") {
      if (col > 0) {
        col--; grid[row][col] = "";
        const t = tileAt(row, col);
        t.textContent = ""; t.classList.remove("filled");
      }
    } else if (/^[a-z]$/.test(k) && col < COLS) {
      grid[row][col] = k;
      const t = tileAt(row, col);
      t.textContent = k; t.classList.add("filled");
      col++;
    }
    updateSubmit();
  }

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (k === "Enter" || k === "Backspace" || /^[a-z]$/.test(k)) handleKey(k);
  });

  // ---------- scoring ----------
  function score(guess, target) {
    const res = Array(COLS).fill("gray");
    const pool = {};
    for (let i = 0; i < COLS; i++) {
      if (guess[i] === target[i]) res[i] = "green";
      else pool[target[i]] = (pool[target[i]] || 0) + 1;
    }
    for (let i = 0; i < COLS; i++) {
      if (res[i] === "green") continue;
      if (pool[guess[i]] > 0) { res[i] = "yellow"; pool[guess[i]]--; }
    }
    return res;
  }

  function submit() {
    if (over) return;
    if (col < COLS) {
      toast("Pehle 5 letters bharo");
      board.children[row].classList.add("shake");
      setTimeout(() => board.children[row].classList.remove("shake"), 450);
      return;
    }
    const guess = grid[row].join("");
    const result = score(guess, answer);
    const currentRow = row;
    over = true; // lock while animating

    result.forEach((res, i) => {
      const t = tileAt(currentRow, i);
      setTimeout(() => {
        t.classList.add("flip");
        setTimeout(() => { t.classList.remove("filled"); t.classList.add(res); }, 275);
      }, i * 260);
    });

    setTimeout(() => {
      colorKeys(guess, result);
      if (guess === answer) return win(currentRow);
      row++; col = 0;
      if (row === ROWS) return lose();
      over = false; updateSubmit();
    }, COLS * 260 + 350);
  }

  function colorKeys(guess, result) {
    const rank = { gray: 1, yellow: 2, green: 3 };
    [...guess].forEach((ch, i) => {
      if (!keyState[ch] || rank[result[i]] > rank[keyState[ch]]) keyState[ch] = result[i];
      const key = kb.querySelector(`[data-k="${ch}"]`);
      key.classList.remove("gray", "yellow", "green");
      key.classList.add(keyState[ch]);
    });
  }

  // ---------- end of game ----------
  function win(r) {
    over = true;
    for (let i = 0; i < COLS; i++) setTimeout(() => tileAt(r, i).classList.add("bounce"), i * 90);
    const reward = 10 + (ROWS - r) * 5;
    coins += reward; save("wn_coins", coins);
    stats.played++; stats.wins++; stats.streak++;
    stats.best = Math.max(stats.best, stats.streak);
    save("wn_stats", stats);
    updateSubmit();
    setTimeout(() => showModal("🎉 Shabaash!", `${r + 1} try mein guess kar liya! +${reward} coins mile.`), 900);
  }

  function lose() {
    over = true;
    stats.played++; stats.streak = 0; save("wn_stats", stats);
    updateSubmit();
    showModal("😅 Try again!", "Sahi answer ye tha:", answer);
  }

  function showModal(title, text, reveal) {
    $("#modalTitle").textContent = title;
    $("#modalText").textContent = text;
    const rv = $("#answerReveal");
    rv.innerHTML = "";
    if (reveal) {
      [...reveal].forEach((ch) => {
        const t = document.createElement("span");
        t.className = "tile mini green";
        t.textContent = ch;
        rv.appendChild(t);
      });
      rv.classList.remove("hidden");
    } else {
      rv.classList.add("hidden");
    }
    $("#stPlayed").textContent = stats.played;
    $("#stWin").textContent = stats.played ? Math.round((stats.wins / stats.played) * 100) + "%" : "0%";
    $("#stStreak").textContent = stats.streak;
    $("#stBest").textContent = stats.best;
    $("#modal").classList.remove("hidden");
  }

  // ---------- hint ----------
  $("#hintBtn").addEventListener("click", () => {
    if (over) return;
    if (coins < HINT_COST) return toast("Hint ke liye 20 coins chahiye");
    const unknown = [];
    for (let i = 0; i < COLS; i++) if (keyState[answer[i]] !== "green") unknown.push(i);
    const known = new Set();
    for (let r = 0; r < row; r++) score(grid[r].join(""), answer).forEach((x, i) => x === "green" && known.add(i));
    const options = unknown.filter(i => !known.has(i));
    if (!options.length) return toast("Saare letters mil chuke hain!");
    const i = options[Math.floor(Math.random() * options.length)];
    coins -= HINT_COST; save("wn_coins", coins); updateSubmit();
    toast(`💡 Position ${i + 1} par letter "${answer[i].toUpperCase()}" hai`, 2600);
  });

  // ---------- misc buttons ----------
  $("#submitBtn").addEventListener("click", submit);
  $("#newBtn").addEventListener("click", () => newGame(true));
  $("#againBtn").addEventListener("click", () => { $("#modal").classList.add("hidden"); newGame(true); });
  $("#closeBtn").addEventListener("click", () => $("#modal").classList.add("hidden"));
  $("#infoBtn").addEventListener("click", () => $("#help").classList.remove("hidden"));
  $("#helpClose").addEventListener("click", () => $("#help").classList.add("hidden"));

  // theme
  const themeBtn = $("#themeBtn");
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    themeBtn.textContent = t === "dark" ? "☀️" : "🌙";
    save("wn_theme", t);
  }
  themeBtn.addEventListener("click", () =>
    setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
  setTheme(load("wn_theme", "light"));

  // date chip
  const now = new Date();
  $("#dateChip .mon").textContent = now.toLocaleString("en", { month: "short" }).toUpperCase();
  $("#dateChip .day").textContent = now.getDate();

  newGame(false);
})();
