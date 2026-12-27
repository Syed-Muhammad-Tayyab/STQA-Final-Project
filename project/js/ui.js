/* CRAVE. browser interface
   Developed by Syed Muhammad Tayyab
   Reads the page and calls the business rules in js/app.js. No rule is decided here. */
/* global PRODUCTS, DEMO_ACCOUNT, MAX_QUANTITY, COUPON_CODE, COUPON_THRESHOLD, validateQuantity, validateEmail,
   validateLogin, validateRegistration, calculateDiscount, calculateCartTotal, countItems, addToCart, restoreCart,
   normalizeSearch, searchProducts, getOrderStatusTransition, canPlaceOrder, createOrderId, formatPrice */
{
  const $ = id => document.getElementById(id);
  const esc = s =>
    String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const BAG_KEY = `crave-bag-${document.documentElement.dataset.version}`;
  const IMG = n => `../assets/img/${n}.webp`;
  const findProduct = id => PRODUCTS.find(p => p.id === id);
  const items = [
    {
      id: "pancakes",
      img: "pancakes",
      bg: "#5a4fe0",
      wc: "rgba(236,233,255,.9)",
      w1: "Sweet",
      w2: "Bliss",
      tag: "Berry Bliss Pancakes",
      h: "Stack up<br>the happiness.",
      p: "Fluffy buttermilk pancakes loaded with blueberries, a melting butter cube and a slow pour of warm maple syrup.",
      fw: "27vw",
      fr: "-3deg",
      cardSm: "Berry Big Hit Breakfast",
      cardDs: "Five fluffy stacks, blueberries and maple.",
    },
    {
      id: "hotdog",
      img: "hotdog",
      bg: "#ffcf3a",
      wc: "#e1141d",
      w1: "Hot",
      w2: "Dog",
      tag: "The Ultimate Loaded Dog",
      h: "Loaded with<br>flavour.",
      p: "A flame-grilled beef frank in a toasted brioche roll, piled with crispy onions, pickles, ketchup and mustard.",
      fw: "44vw",
      fr: "-5deg",
      dark: 1,
      hc: "#7a0f14",
      pc: "#5a1a10",
      tc: "#7a0f14",
      cardSm: "Fire-grilled & stacked",
      cardDs: "Beef frank, crispy onion, house relish.",
    },
    {
      id: "pizza",
      img: "pizza",
      bg: "#d3141d",
      wc: "#f8c52e",
      w1: "Slice",
      w2: "It",
      tag: "Cheesy Pepperoni Slice",
      h: "One slice is<br>never enough.",
      p: "A big hand-tossed slice with crisp pepperoni cups, a blanket of stretchy mozzarella and a dusting of Italian herbs.",
      fw: "30vw",
      fr: "0deg",
      cardSm: "One Slice is Never Enough",
      cardDs: "Pepperoni cups and a mozzarella pull.",
    },
    {
      id: "taco",
      img: "taco",
      bg: "#1d8a3c",
      wc: "#f8c52e",
      w1: "Taco",
      w2: "Time",
      tag: "Mexican Crunch Taco",
      h: "Crunch into<br>something wild.",
      p: "Golden corn shells packed with seasoned beef, crisp lettuce, fresh tomato, red onion, cheddar and fresh cilantro.",
      fw: "34vw",
      fr: "-4deg",
      cardSm: "Crunch into Something Wild",
      cardDs: "Seasoned beef, salsa, cheddar, cilantro.",
    },
    {
      id: "burger",
      img: "burger",
      bg: "#e5421b",
      wc: "rgba(255,214,130,.92)",
      w1: "Crispy",
      w2: "",
      tag: "The Crispy King",
      h: "Crunch beyond<br>expectations.",
      p: "A thick, buttermilk-fried chicken fillet with pickles, crisp lettuce and smoky house sauce in a glossy brioche bun.",
      fw: "29vw",
      fr: "0deg",
      cardSm: "Buttermilk fried, double crunch",
      cardDs: "Hand-battered fillet, pickles, smoky mayo.",
    },
  ];
  items.forEach(it => Object.assign(it, { name: findProduct(it.id).name, price: findProduct(it.id).price }));
  const floats = {
    pancakes: [
      ["taco", 8, 78, 6, 0.5, 4],
      ["pizza", 84, 16, 5, 0.6, 3],
      ["burger", 88, 68, 6, 0.45, 5],
      ["hotdog", 4, 20, 9, 0.4, 6],
    ],
    hotdog: [
      ["burger", 6, 18, 7, 0.55, 4],
      ["pizza", 86, 14, 5, 0.6, 3],
      ["taco", 88, 66, 7, 0.5, 5],
      ["pancakes", 3, 78, 6, 0.45, 6],
    ],
    pizza: [
      ["pizza", 6, 16, 6, 0.55, 4],
      ["burger", 86, 66, 7, 0.5, 5],
      ["hotdog", 84, 14, 9, 0.45, 5],
      ["taco", 3, 78, 6, 0.45, 6],
    ],
    taco: [
      ["pizza", 7, 14, 5, 0.6, 3],
      ["hotdog", 85, 14, 9, 0.5, 5],
      ["burger", 88, 68, 6, 0.5, 4],
      ["pancakes", 2, 78, 6, 0.4, 6],
    ],
    burger: [
      ["taco", 5, 16, 8, 0.5, 4],
      ["pizza", 88, 14, 5, 0.6, 3],
      ["hotdog", 85, 66, 9, 0.45, 5],
      ["pancakes", 3, 78, 6, 0.4, 6],
    ],
  };
  const split = s => [...s].map(c => `<span>${c === " " ? "&nbsp;" : c}</span>`).join("");
  const star = (c = "#ffc72c") =>
    `<svg viewBox="0 0 100 100"><path fill="${c}" d="${(() => {
      let d = "";
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * Math.PI * 2,
          r = i % 2 ? 44 : 50;
        d += (i ? "L" : "M") + (50 + Math.cos(a) * r).toFixed(1) + " " + (50 + Math.sin(a) * r).toFixed(1);
      }
      return d + "Z";
    })()}"/></svg>`;

  /* ---- hero ---- */
  const hero = document.getElementById("home"),
    slidesEl = document.getElementById("slides");
  slidesEl.innerHTML = items
    .map(
      (it, i) => `
<div class="slide" data-i="${i}" style="--wc:${it.wc};--fw:${it.fw};--fr:${it.fr};${it.hc ? `--hc:${it.hc};--pc:${it.pc};--tc:${it.tc};` : ""}">
  ${floats[it.id].map(([f, x, y, w, o, b]) => `<div class="fl" style="left:${x}%;top:${y}%;width:${w}vw;--o:${o + 0.4};--bl:${b > 4 ? 2 : 0}px"><img src="${IMG(f)}" alt="" style="animation-delay:-${b}s"></div>`).join("")}
  <div class="bw t" aria-hidden="true">${split(it.w1)}</div>
  ${it.w2 ? `<div class="bw b" aria-hidden="true">${split(it.w2)}</div>` : ""}
  <div class="food"><img src="${IMG(it.img)}" alt="${it.name}"></div>
  <div class="lt"><span class="tag"><b>★</b>${it.tag}</span><h2>${it.h}</h2><p>${it.p}</p></div>
  <div class="rt"><div class="price">${star()}<span><small>Only</small>${formatPrice(it.price)}</span></div><button class="pill y addc" data-add="${it.id}">+ Add to cart</button></div>
  <div class="chip">${it.name}</div>
</div>`,
    )
    .join("");
  document.getElementById("thumbs").innerHTML = items
    .map((it, i) => `<button data-go="${i}" aria-label="${it.name}"><img src="${IMG(it.img)}" alt=""></button>`)
    .join("");
  const slides = [...document.querySelectorAll(".slide")],
    thumbs = [...document.querySelectorAll("[data-go]")];
  const pg = document.getElementById("pg"),
    num = document.getElementById("num");
  let cur = -1,
    t0 = 0,
    paused = false,
    el = 0;
  const DUR = 5200;
  function go(i) {
    i = (i + items.length) % items.length;
    if (i === cur) {
      return;
    }
    if (cur > -1) {
      const o = slides[cur];
      o.classList.remove("on");
      o.classList.add("out");
      setTimeout(() => o.classList.remove("out"), 900);
    }
    cur = i;
    slides[i].classList.add("on");
    hero.style.setProperty("--hb", items[i].bg);
    hero.classList.toggle("dark-ui", !!items[i].dark);
    thumbs.forEach((b, k) => b.classList.toggle("on", k === i));
    num.textContent = String(i + 1).padStart(2, "0");
    el = 0;
    t0 = performance.now();
  }
  function tick(now) {
    if (!paused) {
      el = now - t0;
      if (el >= DUR) {
        go(cur + 1);
      }
    } else {
      t0 = now - el;
    }
    pg.style.strokeDashoffset = 157 - 157 * Math.min(el / DUR, 1);
    requestAnimationFrame(tick);
  }
  go(0);
  requestAnimationFrame(tick);
  document.getElementById("next").onclick = () => go(cur + 1);
  document.getElementById("prev").onclick = () => go(cur - 1);
  thumbs.forEach(b => (b.onclick = () => go(+b.dataset.go)));
  const pIco = document.getElementById("pIco");
  document.getElementById("pause").onclick = e => {
    paused = !paused;
    pIco.innerHTML = paused
      ? '<path d="M3 1l8 5-8 5z"/>'
      : '<rect x="2" y="1" width="3" height="10" rx="1"/><rect x="7" y="1" width="3" height="10" rx="1"/>';
    e.currentTarget.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
  };
  addEventListener("keydown", e => {
    if (scrollY < innerHeight * 0.8) {
      if (e.key === "ArrowRight") {
        go(cur + 1);
      }
      if (e.key === "ArrowLeft") {
        go(cur - 1);
      }
    }
  });
  let sx = null;
  hero.addEventListener("touchstart", e => (sx = e.touches[0].clientX), { passive: true });
  hero.addEventListener("touchend", e => {
    if (sx === null) {
      return;
    }
    const d = e.changedTouches[0].clientX - sx;
    if (Math.abs(d) > 50) {
      go(cur + (d < 0 ? 1 : -1));
    }
    sx = null;
  });
  hero.addEventListener("mousemove", e => {
    const r = hero.getBoundingClientRect(),
      x = e.clientX / r.width - 0.5,
      y = e.clientY / r.height - 0.5;
    slides[cur]
      ?.querySelectorAll(".fl")
      .forEach((f, k) => (f.style.transform = `translate(${x * (k % 2 ? 30 : -24)}px,${y * (k % 2 ? -20 : 26)}px)`));
  });

  /* ---- menu cards + search ---- */
  const cardLook = {
    pancakes: { c: "#5b4fe2", sm: "Berry big hit breakfast", ds: "Five fluffy stacks, blueberries and maple." },
    hotdog: { c: "#ffc93a", dk: true, sm: "Fire-grilled and stacked", ds: "Beef frank, crispy onion, house relish." },
    pizza: { c: "#d8141c", sm: "One slice is never enough", ds: "Pepperoni cups and a mozzarella pull." },
    taco: { c: "#1e8b3d", sm: "Crunch into something wild", ds: "Seasoned beef, salsa, cheddar, cilantro." },
    burger: {
      c: "linear-gradient(110deg,#e0321a,#f2781c)",
      sm: "Buttermilk fried, double crunch",
      ds: "Hand-battered fillet, pickles, smoky mayo.",
    },
    veggie: { c: "#33302c", sm: "Back tomorrow", ds: "Sweetcorn, peppers and red onion." },
  };
  const dishes = PRODUCTS.filter(p => p.type === "dish");
  function renderMenu(list) {
    $("grid").innerHTML = list
      .map(p => {
        const look = cardLook[p.id];
        return `
<article class="card in${look.dk ? " dk" : ""}${p.available ? "" : " off"}" style="--c:${look.c}" data-product="${p.id}">
  <img class="im" src="${IMG(p.image)}" alt="${esc(p.name)}" loading="lazy">
  <div class="sm">${look.sm}</div><h3 class="disp">${esc(p.name)}</h3><p class="ds">${look.ds}</p>
  <div class="row"><span class="pr">${formatPrice(p.price)}</span>${p.available ? `<div class="qty"><button data-q="-1" aria-label="Fewer">−</button><span>1</span><button data-q="1" aria-label="More">+</button></div><button class="pill y" data-add="${p.id}" data-card>Add to cart</button>` : '<button class="pill no" disabled>Sold out</button>'}</div>
</article>`;
      })
      .join("");
  }
  renderMenu(dishes);
  $("grid").addEventListener("click", e => {
    const b = e.target.closest("[data-q]");
    if (!b) {
      return;
    }
    const s = b.parentElement.querySelector("span");
    const next = Number(s.textContent) + Number(b.dataset.q);
    if (validateQuantity(next)) {
      s.textContent = next;
    }
  });
  $("searchInput").addEventListener("input", () => {
    const query = $("searchInput").value,
      found = searchProducts(dishes, query);
    renderMenu(found);
    if (!normalizeSearch(query)) {
      $("searchMessage").textContent = "";
    } else {
      $("searchMessage").textContent = found.length
        ? `${found.length} ${found.length === 1 ? "dish" : "dishes"} found`
        : "No matching food found.";
    }
  });

  /* ---- combos ---- */
  const tape = "Spend more • Combo drops • Save up to Rs. 560 • ";
  document.getElementById("ta").innerHTML = `<span>${tape.repeat(4)}</span><span>${tape.repeat(4)}</span>`;
  document.getElementById("tb").innerHTML =
    `<span>${"Combo drops • Late-night specials • ".repeat(4)}</span><span>${"Combo drops • Late-night specials • ".repeat(4)}</span>`;
  const combos = [
    {
      id: "duo",
      b: "Best seller",
      inc: "The Ultimate Loaded Dog + Mexican Crunch Taco",
      o: 1150,
      g: "linear-gradient(160deg,#25a245,#0f6b2a 70%,#9acd32 130%)",
      sh: "#1e8b3d",
      im: ["hotdog", "taco"],
    },
    {
      id: "feast",
      b: "Most loaded",
      inc: "The Crispy King + Cheesy Pepperoni Slice",
      o: 1250,
      g: "linear-gradient(160deg,#e5281b,#f07a1a)",
      sh: "#e5421b",
      im: ["burger", "pizza"],
    },
    {
      id: "sweet",
      b: "Brunch pick",
      inc: "Berry Bliss Pancakes + The Ultimate Loaded Dog",
      o: 1250,
      g: "linear-gradient(160deg,#6a5ff0,#3d31c4)",
      sh: "#5a4fe0",
      im: ["pancakes", "hotdog"],
    },
  ];
  document.getElementById("cgrid").innerHTML = combos
    .map(c => {
      const p = findProduct(c.id);
      return `
<article class="cc" style="--g:${c.g};--sh:${c.sh}">
  <span class="badge">${c.b}</span><h3 class="disp">${esc(p.name).replace(" ", "<br>")}</h3><p class="inc">${c.inc}</p>
  <div class="pp"><b>${formatPrice(p.price)}</b><s>${formatPrice(c.o)}</s></div>
  <button class="pill y" data-add="${p.id}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/></svg>Order combo</button>
  <div class="pics"><img src="${IMG(c.im[0])}" alt="" style="left:-4%;width:54%"><img src="${IMG(c.im[1])}" alt="" style="right:-4%;width:46%"></div>
</article>`;
    })
    .join("");

  /* ---- reveal on scroll ---- */
  const io = new IntersectionObserver(
    es =>
      es.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.15 },
  );
  document.querySelectorAll(".cc,.feat div").forEach((n, i) => {
    n.style.transitionDelay = (i % 3) * 0.1 + "s";
    io.observe(n);
  });
  const cio = new IntersectionObserver(
    es =>
      es.forEach(e => {
        if (!e.isIntersecting) {
          return;
        }
        cio.unobserve(e.target);
        const b = e.target,
          n = +b.dataset.n;
        let k = 0;
        const s = setInterval(() => {
          b.textContent = ++k;
          if (k >= n) {
            clearInterval(s);
          }
        }, 70);
      }),
    { threshold: 0.6 },
  );
  document.querySelectorAll("[data-n]").forEach(b => cio.observe(b));

  /* ---- header + life section scroll ---- */
  const hdr = document.getElementById("hdr"),
    life = document.getElementById("life"),
    ls = document.getElementById("lstick");
  const words = [...document.querySelectorAll("#lq .w")],
    lfl = [...document.querySelectorAll(".lfl")];
  const pal = [
    [168, 104, 74],
    [150, 20, 24],
    [74, 44, 28],
    [22, 96, 46],
    [18, 14, 12],
  ];
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  function onScroll() {
    hdr.classList.toggle("solid", scrollY > 40);
    const r = life.getBoundingClientRect(),
      tot = r.height - innerHeight,
      p = Math.min(1, Math.max(0, -r.top / tot));
    const seg = p * (pal.length - 1),
      k = Math.min(pal.length - 2, Math.floor(seg));
    ls.style.setProperty("--lb", `rgb(${mix(pal[k], pal[k + 1], seg - k).join(",")})`);
    words.forEach((w, i) => {
      const s = (i / words.length) * 0.82,
        f = Math.min(1, Math.max(0, (p - s) / (0.82 / words.length)));
      w.style.backgroundPosition = `${100 - f * 100}% 0`;
      w.style.transform = `translateY(${(1 - f) * 8}px)`;
    });
    lfl.forEach(f => {
      const [dx, dy, rot] = f.dataset.p.split(",").map(Number);
      f.style.transform = `translate(${dx * (p - 0.5) * innerWidth * 0.35}px,${dy * (p - 0.5) * innerHeight * 0.5}px) rotate(${rot * (p - 0.5) * 2}deg) scale(${0.85 + p * 0.3})`;
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();
  document.getElementById("menuT").onclick = () => document.getElementById("nav").classList.toggle("open");
  document
    .querySelectorAll("#nav a")
    .forEach(a => (a.onclick = () => document.getElementById("nav").classList.remove("open")));

  /* ---- bag ---- */
  const colors = { pancakes: "#5b4fe2", hotdog: "#ffc93a", pizza: "#d8141c", taco: "#1e8b3d", burger: "#ea5a1b" };
  let cart = [];
  try {
    cart = restoreCart(JSON.parse(localStorage.getItem(BAG_KEY) || "[]"));
  } catch {
    cart = [];
  }
  function save() {
    try {
      localStorage.setItem(BAG_KEY, JSON.stringify(cart));
    } catch {
      /* storage is blocked: the bag still works until refresh */
    }
  }
  const currentCoupon = () => $("coupon").value.trim().toUpperCase();
  function updateTotal() {
    const result = calculateDiscount(calculateCartTotal(cart), currentCoupon(), $("member").checked);
    $("subtotal").textContent = formatPrice(result.subtotal);
    $("discount").textContent = result.discount ? `− ${formatPrice(result.discount)}` : formatPrice(0);
    $("total").textContent = formatPrice(result.total);
    return result;
  }
  function showCouponMessage() {
    const code = currentCoupon(),
      box = $("couponMessage"),
      subtotal = calculateCartTotal(cart);
    box.className = "cmsg";
    if (!code) {
      box.textContent = "CRAVE10 takes 10% off from Rs. 1,000.";
      return;
    }
    if (code !== COUPON_CODE) {
      box.textContent = "This coupon code is not valid.";
      box.classList.add("er");
      return;
    }
    if (subtotal < COUPON_THRESHOLD) {
      box.textContent = `Add ${formatPrice(COUPON_THRESHOLD - subtotal)} more to use CRAVE10.`;
      box.classList.add("er");
      return;
    }
    box.textContent = "CRAVE10 applied: 10% off.";
    box.classList.add("ok");
  }
  function renderBag() {
    const n = countItems(cart);
    $("cartCount").textContent = n;
    $("cartCount").classList.toggle("on", n > 0);
    $("dl").innerHTML = cart.length
      ? cart
          .map(
            c =>
              `<div class="ci"><div class="th" style="--c:${colors[c.image] || "#eee"}"><img src="${IMG(c.image)}" alt=""></div><div><h6>${esc(c.name)}</h6><small>${formatPrice(c.price)} each</small></div><div class="qty"><button data-line="${c.id}" data-d="-1" aria-label="Fewer">−</button><span>${c.quantity}</span><button data-line="${c.id}" data-d="1" aria-label="More">+</button></div></div>`,
          )
          .join("")
      : '<p class="empty">Your bag is empty.<br>Go pick a craving.</p>';
    updateTotal();
    showCouponMessage();
  }
  let toastTimer;
  function toast(message) {
    $("tmsg").textContent = message;
    $("toast").classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("toast").classList.remove("on"), 2200);
  }
  function changeCart(next) {
    cart = next;
    save();
    renderBag();
    $("checkoutMessage").textContent = "";
  }
  function handleAdd(button) {
    const product = findProduct(button.dataset.add);
    const wanted = button.hasAttribute("data-card")
      ? Number(button.parentElement.querySelector(".qty span").textContent)
      : 1;
    const before = countItems(cart);
    changeCart(addToCart(cart, product.id, wanted));
    const added = countItems(cart) - before;
    toast(
      added === wanted ? `${added} × ${product.name} added to your bag` : `The limit is ${MAX_QUANTITY} of each item`,
    );
    $("cartBtn").animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(1)" }], {
      duration: 450,
      easing: "cubic-bezier(.3,1.6,.5,1)",
    });
  }
  function handleLine(button) {
    const line = cart.find(c => c.id === button.dataset.line),
      quantity = line.quantity + Number(button.dataset.d);
    if (quantity < 1) {
      changeCart(cart.filter(c => c.id !== line.id));
      return;
    }
    if (!validateQuantity(quantity)) {
      toast(`The limit is ${MAX_QUANTITY} of each item`);
      return;
    }
    changeCart(cart.map(c => (c.id === line.id ? { ...c, quantity } : c)));
  }
  document.addEventListener("click", e => {
    const add = e.target.closest("[data-add]"),
      line = e.target.closest("[data-line]");
    if (add) {
      handleAdd(add);
    }
    if (line) {
      handleLine(line);
    }
  });
  function openBag(on) {
    $("drawer").classList.toggle("on", on);
    $("drawer").inert = !on;
    $("scrim").classList.toggle("on", on);
  }
  $("cartBtn").onclick = () => openBag(true);
  $("closeD").onclick = () => openBag(false);
  $("scrim").onclick = () => openBag(false);
  addEventListener("keydown", e => {
    if (e.key === "Escape") {
      openBag(false);
    }
  });
  $("applyOffer").onclick = () => {
    updateTotal();
    showCouponMessage();
  };
  $("coupon").addEventListener("input", () => {
    updateTotal();
    showCouponMessage();
  });
  $("member").addEventListener("change", updateTotal);

  /* ---- account ---- */
  const accounts = [DEMO_ACCOUNT];
  let user = null;
  function note(id, text, good) {
    $(id).textContent = text;
    $(id).className = `note ${good ? "ok" : "er"}`;
  }
  function setUser(next) {
    user = next;
    $("loginForm").hidden = $("registerForm").hidden = Boolean(user);
    $("welcome").hidden = !user;
    $("navAccount").textContent = user ? user.name.split(" ")[0] : "Account";
    if (user) {
      $("welcomeName").textContent = `Welcome, ${user.name}.`;
      $("checkoutMessage").textContent = "";
    }
  }
  $("loginForm").addEventListener("submit", e => {
    e.preventDefault();
    const email = $("loginEmail").value,
      password = $("loginPassword").value;
    if (!validateLogin(email, password, accounts)) {
      note("loginMessage", "Invalid email or password.", false);
      return;
    }
    note("loginMessage", "", true);
    $("loginPassword").value = "";
    setUser(accounts.find(a => a.email === email.trim().toLowerCase()));
    toast("Login successful");
  });
  $("registerForm").addEventListener("submit", e => {
    e.preventDefault();
    const details = {
      name: $("regName").value,
      age: $("regAge").value,
      email: $("regEmail").value,
      password: $("regPassword").value,
    };
    const errors = validateRegistration(details, accounts);
    ["Name", "Age", "Email", "Password"].forEach(field => {
      const text = errors[field.toLowerCase()] || "";
      $(`err${field}`).textContent = text;
      $(`reg${field}`).classList.toggle("bad", Boolean(text));
    });
    if (Object.keys(errors).length) {
      note("registerMessage", "Please fix the marked fields.", false);
      return;
    }
    const account = {
      name: details.name.trim(),
      email: details.email.trim().toLowerCase(),
      password: details.password,
    };
    accounts.push(account);
    e.target.reset();
    note("registerMessage", "", true);
    setUser(account);
    toast("Account created");
  });
  $("logoutBtn").onclick = () => {
    setUser(null);
    toast("You are logged out");
  };

  /* ---- orders ---- */
  let orders = [];
  const STEPS = ["Pending", "Confirmed", "Shipped", "Delivered"];
  const EVENTS = { confirm: "Confirm", ship: "Ship", deliver: "Deliver", cancel: "Cancel order" };
  function renderOrders() {
    $("orderArea").innerHTML = orders.length
      ? orders
          .map(o => {
            const reached = STEPS.indexOf(o.status);
            const buttons = Object.keys(EVENTS)
              .filter(ev => getOrderStatusTransition(o.status, ev) !== "Invalid")
              .map(
                ev =>
                  `<button data-order="${o.id}" data-event="${ev}"${ev === "cancel" ? ' class="c"' : ""}>${EVENTS[ev]}</button>`,
              )
              .join("");
            return `<article class="ord" data-id="${o.id}"><header><b>${o.id}</b><span>Status: <strong data-status>${o.status}</strong></span><b>${formatPrice(o.total)}</b></header>
<p class="lines">${esc(o.lines)}</p>
${o.status === "Cancelled" ? '<p class="stopped">This order was cancelled.</p>' : `<ol class="steps">${STEPS.map((s, i) => `<li${i <= reached ? ' class="done"' : ""}>${s}</li>`).join("")}</ol>`}
${buttons ? `<div class="row">${buttons}</div>` : ""}</article>`;
          })
          .join("")
      : '<p class="noord">No orders yet. Fill your bag, then place an order.</p>';
  }
  $("orderArea").addEventListener("click", e => {
    const button = e.target.closest("[data-event]");
    if (!button) {
      return;
    }
    orders = orders.map(o =>
      o.id === button.dataset.order ? { ...o, status: getOrderStatusTransition(o.status, button.dataset.event) } : o,
    );
    renderOrders();
  });
  const CHECKOUT_MESSAGES = {
    LOGIN_REQUIRED: "Please log in before placing an order.",
    EMPTY_CART: "Your bag is empty. Add food first.",
  };
  $("checkoutBtn").onclick = () => {
    const status = canPlaceOrder(Boolean(user), countItems(cart));
    if (status !== "ORDER_ALLOWED") {
      $("checkoutMessage").textContent = CHECKOUT_MESSAGES[status];
      return;
    }
    const order = {
      id: createOrderId(orders.length),
      status: "Pending",
      total: updateTotal().total,
      lines: cart.map(c => `${c.quantity} × ${c.name}`).join(", "),
    };
    orders = [order, ...orders];
    $("coupon").value = "";
    $("member").checked = false;
    changeCart([]);
    renderOrders();
    openBag(false);
    toast(`Order ${order.id} placed`);
    $("orders").scrollIntoView();
  };
  $("drawer").inert = true;
  renderBag();
  renderOrders();

  /* ---- newsletter ---- */
  $("sub").addEventListener("submit", e => {
    e.preventDefault();
    const valid = validateEmail($("email").value);
    $("msg").textContent = valid ? "You're on the list." : "Please enter a valid email address.";
    if (valid) {
      $("email").value = "";
    }
  });
}
