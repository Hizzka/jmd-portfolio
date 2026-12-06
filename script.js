/* =========================================================
   EDIT YOUR DETAILS HERE
   ========================================================= */
const CONFIG = {
  name: "Jobai Damba",
  city: "Philippines",
  timezone: "Asia/Manila", // e.g. "Africa/Nairobi", "Europe/London", "America/New_York"
  email: "jobaidamba@gmail.com",
  github: "https://github.com/Hizzka",
  typedWords: ["web apps.", "clean APIs.", "fast interfaces.", "digital products."],
  // EmailJS (public key is meant to be public; restrict allowed domains in the EmailJS dashboard)
  emailjs: {
    serviceId: "service_eabe6hj",
    templateId: "template_pc8xugo",
    publicKey: "m4QsOuM41ewK1JK-x",
  },
};

(function () {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  /* =======================================================
     DAY / NIGHT MODE
     ======================================================= */
  const toggle = document.getElementById("themeToggle");
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.dataset.theme = theme;
    toggle.setAttribute("aria-checked", String(theme === "dark"));
    metaTheme.setAttribute("content", theme === "dark" ? "#0a0a0c" : "#f2efe9");
  }

  function switchTheme() {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("theme", next);

    const rect = toggle.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;

    root.classList.add("theme-switching");
    const done = () => root.classList.remove("theme-switching");

    // Fallback: instant swap
    if (!document.startViewTransition || reduceMotion) {
      applyTheme(next);
      requestAnimationFrame(() => requestAnimationFrame(done));
      return;
    }

    // Circular reveal expanding from the toggle
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = document.startViewTransition(() => applyTheme(next));
    transition.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 750, easing: "cubic-bezier(0.7, 0, 0.3, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    });
    transition.finished.finally(done);
  }

  applyTheme(root.dataset.theme || "light");
  toggle.addEventListener("click", switchTheme);

  // Press "T" anywhere (except while typing) to switch theme
  document.addEventListener("keydown", (e) => {
    const typing = /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable;
    if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "t") switchTheme();
  });

  // Follow the OS until the visitor picks a theme
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
    if (!localStorage.getItem("theme")) applyTheme(e.matches ? "dark" : "light");
  });

  /* =======================================================
     NAV: scrolled state, mobile menu, active link
     ======================================================= */
  const nav = document.getElementById("nav");
  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");

  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setMenu(open) {
    navLinks.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("is-open")));
  navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
  document.addEventListener("click", (e) => { if (!nav.contains(e.target)) setMenu(false); });

  const links = [...navLinks.querySelectorAll("a")];
  const sectionObserver = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + entry.target.id));
      }
    }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  document.querySelectorAll("main section[id]").forEach((s) => sectionObserver.observe(s));

  // "Hire me": bring the contact form itself into view and focus the first field
  const hireBtn = document.querySelector(".nav__cta");
  const contactForm = document.getElementById("contactForm");
  if (hireBtn && contactForm) {
    hireBtn.addEventListener("click", (e) => {
      e.preventDefault();
      setMenu(false);
      // Finish the reveal instantly so we measure the form's final position,
      // not its offset (translated) starting point.
      contactForm.style.transition = "none";
      contactForm.classList.add("is-visible");
      const navBottom = nav.getBoundingClientRect().bottom;
      const top = contactForm.getBoundingClientRect().top + window.scrollY - navBottom - 20;
      contactForm.style.transition = "";
      window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
      const first = contactForm.querySelector("input[name='name']");
      if (first) setTimeout(() => first.focus({ preventScroll: true }), reduceMotion ? 0 : 700);
    });
  }

  /* =======================================================
     HERO: typewriter, local time, cursor spotlight
     ======================================================= */
  const typed = document.getElementById("typed");
  const words = CONFIG.typedWords;

  // Reserve the height of the tallest word so the content below never jumps
  // when a word wraps onto an extra line (measured synchronously: no flicker).
  const heroTitle = typed.closest(".hero__title");
  const reserveTitleHeight = () => {
    const current = typed.textContent;
    heroTitle.style.minHeight = "";
    let max = 0;
    for (const word of words) {
      typed.textContent = word;
      max = Math.max(max, heroTitle.getBoundingClientRect().height);
    }
    typed.textContent = current;
    heroTitle.style.minHeight = `${Math.ceil(max)}px`;
  };
  reserveTitleHeight();
  if (document.fonts) document.fonts.ready.then(reserveTitleHeight);
  let titleResizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(titleResizeTimer);
    titleResizeTimer = setTimeout(reserveTitleHeight, 150);
  });

  if (reduceMotion) {
    typed.textContent = words[0];
  } else {
    let w = 0, c = words[0].length, deleting = true;
    const tick = () => {
      const word = words[w];
      if (deleting) {
        c--;
        typed.textContent = word.slice(0, c);
        if (c === 0) { deleting = false; w = (w + 1) % words.length; return setTimeout(tick, 350); }
        setTimeout(tick, 40);
      } else {
        c++;
        typed.textContent = words[w].slice(0, c);
        if (c === words[w].length) { deleting = true; return setTimeout(tick, 2000); }
        setTimeout(tick, 85);
      }
    };
    typed.textContent = words[0];
    setTimeout(tick, 2200);
  }

  document.querySelectorAll("[data-city]").forEach((el) => (el.textContent = CONFIG.city));
  const timeEl = document.getElementById("localTime");
  const updateTime = () => {
    try {
      timeEl.textContent = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit", minute: "2-digit", timeZone: CONFIG.timezone, timeZoneName: "short",
      }).format(new Date());
    } catch {
      timeEl.textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
  };
  updateTime();
  setInterval(updateTime, 30000);

  const hero = document.querySelector(".hero");
  if (finePointer && !reduceMotion) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--hx", `${e.clientX - r.left}px`);
      hero.style.setProperty("--hy", `${e.clientY - r.top}px`);
    });
  }

  /* =======================================================
     REVEAL ON SCROLL (with stagger) + COUNT UP
     ======================================================= */
  const revealObserver = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("is-visible");
      revealObserver.unobserve(el);
      // After the entrance, drop the delay so hover effects respond instantly
      setTimeout(() => el.style.setProperty("--delay", "0s"), 1500);
    }),
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );
  // Stagger siblings that share a parent
  const groups = new Map();
  document.querySelectorAll(".reveal").forEach((el) => {
    const i = groups.get(el.parentElement) || 0;
    groups.set(el.parentElement, i + 1);
    el.style.setProperty("--delay", `${Math.min(i, 6) * 0.08}s`);
    revealObserver.observe(el);
  });

  const countObserver = new IntersectionObserver(
    (entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = Number(el.dataset.count);
      const suffix = el.dataset.suffix || "";
      countObserver.unobserve(el);
      if (reduceMotion) { el.textContent = target + suffix; return; }
      const start = performance.now();
      const dur = 1600;
      const step = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }),
    { threshold: 0.6 }
  );
  document.querySelectorAll("[data-count]").forEach((el) => countObserver.observe(el));

  /* =======================================================
     SPOTLIGHT CARDS + MAGNETIC BUTTONS
     ======================================================= */
  if (finePointer) {
    document.querySelectorAll(".spot").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
  }

  if (finePointer && !reduceMotion) {
    document.querySelectorAll(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.3}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* =======================================================
     TOAST + COPY EMAIL
     ======================================================= */
  const toast = document.getElementById("toast");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  const copyBtn = document.getElementById("copyEmail");
  copyBtn.dataset.email = CONFIG.email;
  copyBtn.querySelector(".email-btn__text").textContent = CONFIG.email;
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(CONFIG.email);
      showToast("Email copied to clipboard ✓");
    } catch {
      window.location.href = `mailto:${CONFIG.email}`;
    }
  });

  /* =======================================================
     CONTACT FORMS → EmailJS (REST API, no SDK needed)
     Shared by the contact section form and the floating chat.
     ======================================================= */
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  async function sendEmail({ name, email, subject, message }) {
    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: CONFIG.emailjs.serviceId,
        template_id: CONFIG.emailjs.templateId,
        user_id: CONFIG.emailjs.publicKey,
        // common variable names so most templates "just work"
        template_params: {
          name, from_name: name,
          email, from_email: email, reply_to: email,
          subject, title: subject,
          message,
          time: new Date().toLocaleString(),
        },
      }),
    });
    if (!res.ok) throw new Error(await res.text());
  }

  function wireForm(form, { defaultSubject, successMsg, onSent } = {}) {
    if (!form) return;
    const status = form.querySelector(".contact-form__status");
    const submitBtn = form.querySelector(".contact-form__submit");
    const submitLabel = submitBtn.querySelector(".contact-form__label");
    const idleLabel = submitLabel.textContent;

    const setStatus = (msg, type = "") => {
      status.textContent = msg;
      status.className = status.className.replace(/\s?is-(error|success)/g, "") + (type ? ` is-${type}` : "");
    };

    form.querySelectorAll(".field__input").forEach((el) =>
      el.addEventListener("input", () => el.classList.remove("is-invalid"))
    );

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (submitBtn.disabled) return;
      const data = Object.fromEntries(new FormData(form));
      if (data.company) return; // honeypot filled → bot

      const name = (data.name || "").trim();
      const email = (data.email || "").trim();
      const subject = (data.subject || "").trim() || defaultSubject || "New message from your portfolio";
      const message = (data.message || "").trim();

      const invalid = [];
      if (!name) invalid.push("name");
      if (!emailRe.test(email)) invalid.push("email");
      if (!message) invalid.push("message");
      invalid.forEach((n) => form.elements[n].classList.add("is-invalid"));
      if (invalid.length) {
        setStatus(invalid.includes("email") && email ? "Please enter a valid email address." : "Please fill in the highlighted fields.", "error");
        form.elements[invalid[0]].focus();
        return;
      }

      submitBtn.disabled = true;
      submitLabel.textContent = "Sending…";
      setStatus("");

      try {
        await sendEmail({ name, email, subject, message });
        if (onSent) onSent({ name, email, message });
        else form.reset();
        setStatus(successMsg || "", successMsg ? "success" : "");
        showToast("Message sent ✓");
      } catch (err) {
        console.error("EmailJS error:", err);
        setStatus(`Something went wrong. Please email me directly at ${CONFIG.email}.`, "error");
      } finally {
        submitBtn.disabled = false;
        submitLabel.textContent = idleLabel;
      }
    });
  }

  wireForm(document.getElementById("contactForm"), {
    successMsg: "Thanks! Your message is on its way. I'll get back to you soon.",
  });

  /* =======================================================
     FLOATING CHAT FORM (Messenger-style)
     ======================================================= */
  const chat = document.getElementById("chat");
  if (chat) {
    const fab = document.getElementById("fabMessage");
    const panel = document.getElementById("chatPanel");
    const chatBody = document.getElementById("chatBody");
    const chatForm = document.getElementById("chatForm");
    const msgBox = chatForm.elements.message;

    const addBubble = (text, dir) => {
      const b = document.createElement("div");
      b.className = `chat__bubble chat__bubble--${dir}`;
      b.textContent = text;
      chatBody.appendChild(b);
      chatBody.scrollTop = chatBody.scrollHeight;
    };

    const setOpen = (open) => {
      chat.classList.toggle("is-open", open);
      panel.hidden = !open;
      fab.setAttribute("aria-expanded", String(open));
      fab.setAttribute("aria-label", open ? "Close chat" : "Open chat");
      if (open) {
        const first = [chatForm.elements.name, chatForm.elements.email, msgBox].find((el) => !el.value.trim());
        (first || msgBox).focus({ preventScroll: true });
      }
    };

    fab.addEventListener("click", () => setOpen(panel.hidden));
    document.getElementById("chatClose").addEventListener("click", () => { setOpen(false); fab.focus(); });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) { setOpen(false); fab.focus(); }
    });

    // Auto-grow the message box; Enter sends, Shift+Enter adds a new line
    msgBox.addEventListener("input", () => {
      msgBox.style.height = "auto";
      msgBox.style.height = `${msgBox.scrollHeight}px`;
    });
    msgBox.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        chatForm.requestSubmit();
      }
    });

    wireForm(chatForm, {
      defaultSubject: "New chat message from your portfolio",
      onSent: ({ name, message }) => {
        addBubble(message, "out");
        // keep name/email so they can send a follow-up
        msgBox.value = "";
        msgBox.style.height = "";
        setTimeout(() => addBubble(`Thanks, ${name.split(" ")[0]}! Got your message. I'll reply to your email soon.`, "in"), reduceMotion ? 0 : 600);
      },
    });
  }

  /* =======================================================
     INTERACTIVE TERMINAL
     ======================================================= */
  const term = document.getElementById("terminal");
  const body = document.getElementById("termBody");
  const form = document.getElementById("termForm");
  const input = document.getElementById("termInput");
  const history = [];
  let historyIndex = 0;

  function print(text, kind) {
    const line = document.createElement("div");
    line.className = "term__line" + (kind ? ` term__line--${kind}` : "");
    line.textContent = text;
    body.appendChild(line);
    body.scrollTop = body.scrollHeight;
  }

  const commands = {
    help: () => print(
      "Available commands:\n" +
      "  about     who I am\n" +
      "  skills    what I work with\n" +
      "  projects  things I've built\n" +
      "  contact   how to reach me\n" +
      "  socials   where to find me\n" +
      "  theme     switch day / night\n" +
      "  date      current date & time\n" +
      "  clear     clear the screen", "muted"),
    about: () => print(`${CONFIG.name}: software developer who loves building fast, accessible and well-crafted products. Based in ${CONFIG.city}.`),
    skills: () => print(
      "Frontend      → HTML, CSS, JavaScript, TypeScript, Vue.js, React, Next.js\n" +
      "Backend       → PHP, Laravel, CodeIgniter, REST APIs, GraphQL\n" +
      "Data          → MySQL, PostgreSQL, Supabase, MongoDB, Redis\n" +
      "Integrations  → Stripe, QuickBooks Desktop, Pipedrive\n" +
      "Tools         → Git, Docker, GitHub Actions, Linux, AWS"),
    projects: () => {
      print(
        "defynedseo.com\n" +
        "diypolebarns.com\n" +
        "eliteportablebuildings.com\n" +
        "nolansstoragesolutions.com\n" +
        "struxsureplans.com\n" +
        "landmarkbarns.com\n" +
        "hooverbuildings.com");
      print("Scrolling you to the work section…", "muted");
      setTimeout(() => document.getElementById("work").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" }), 600);
    },
    contact: () => print(`Email: ${CONFIG.email}`, "accent"),
    socials: () => print(`GitHub:    ${CONFIG.github}\nPortfolio: https://hizzka.github.io/jmd-portfolio/`),
    theme: () => { switchTheme(); print(`Switched to ${root.dataset.theme === "dark" ? "night" : "day"} mode.`, "accent"); },
    date: () => print(new Date().toString()),
    whoami: () => print("visitor, and hopefully my next collaborator."),
    sudo: () => print("Nice try. Permission denied.", "warn"),
    ls: () => print("about.md  skills.json  projects/  contact.txt"),
    clear: () => { body.innerHTML = ""; },
  };

  function run(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    print(raw.trim(), "cmd");
    history.push(raw.trim());
    historyIndex = history.length;
    const name = cmd.split(/\s+/)[0];
    (commands[name] || (() => print(`command not found: ${name}. Type 'help'.`, "warn")))();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    run(input.value);
    input.value = "";
  });

  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp" && historyIndex > 0) {
      e.preventDefault();
      input.value = history[--historyIndex];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      historyIndex = Math.min(historyIndex + 1, history.length);
      input.value = history[historyIndex] || "";
    } else if (e.key === "Tab") {
      const match = Object.keys(commands).find((c) => input.value && c.startsWith(input.value.toLowerCase()));
      if (match) { e.preventDefault(); input.value = match; }
    }
  });

  term.addEventListener("click", (e) => {
    if (!window.getSelection().toString() && e.target.tagName !== "INPUT") input.focus({ preventScroll: true });
  });

  print(`Welcome to ${CONFIG.name}'s terminal ✦`, "accent");
  print("Type 'help' to see what you can do. Try 'skills' or 'theme'.", "muted");

  /* =======================================================
     TOOLBOX 3D LOGO GLOBE
     Logos come from the Simple Icons CDN. An entry without a
     slug (or one that fails to load) shows its short label.
     ======================================================= */
  const globe = document.getElementById("toolGlobe");
  if (globe) {
    const tools = [
      ["php", "PHP"], ["laravel", "Laravel"], ["codeigniter", "CI"], ["graphql", "GQL"],
      ["html5", "HTML"], ["css", "CSS"], ["javascript", "JS"], ["typescript", "TS"],
      ["vuedotjs", "Vue"], ["react", "React"], ["nextdotjs", "Next", true], ["tailwindcss", "TW"],
      ["mysql", "MySQL"], ["postgresql", "PG"], ["supabase", "Supa"], ["mongodb", "Mongo"],
      ["redis", "Redis"], ["firebase", "Fire"], ["stripe", "Stripe"], ["quickbooks", "QB"],
      ["pipedrive", "PD"], ["git", "Git"], ["docker", "Docker"], ["githubactions", "GHA"],
      ["linux", "Linux"], [null, "AWS"], ["vercel", "Vercel", true],
    ];

    const n = tools.length;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const points = tools.map(([slug, label, mono], i) => {
      // Fibonacci sphere: evenly spread points on a unit sphere
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      const el = document.createElement("div");
      el.className = "globe__item";
      el.title = label;
      const fallback = () => { el.innerHTML = `<b>${label}</b>`; };
      if (slug) {
        const img = new Image();
        img.alt = "";
        img.loading = "lazy";
        img.src = `https://cdn.simpleicons.org/${slug}${mono ? "/000000" : ""}`;
        if (mono) img.className = "is-mono";
        img.onerror = fallback;
        el.appendChild(img);
      } else {
        fallback();
      }
      globe.appendChild(el);
      return { el, x: Math.cos(theta) * r, y, z: Math.sin(theta) * r };
    });

    let rotX = -0.25, rotY = 0;
    let velX = 0, velY = reduceMotion ? 0 : 0.0035;
    const autoSpin = velY;
    let radius = 0, dragging = false, lastX = 0, lastY = 0, visible = true, raf = 0;

    const measure = () => { radius = globe.clientWidth * 0.38; };
    measure();
    window.addEventListener("resize", measure);

    function render() {
      const cx = Math.cos(rotX), sx = Math.sin(rotX);
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      for (const p of points) {
        // rotate around Y, then X
        const x1 = p.x * cy + p.z * sy;
        const z1 = -p.x * sy + p.z * cy;
        const y2 = p.y * cx - z1 * sx;
        const z2 = p.y * sx + z1 * cx;
        const depth = (z2 + 1) / 2; // 0 = back, 1 = front
        const scale = 0.55 + depth * 0.6;
        p.el.style.transform = `translate3d(${(x1 * radius).toFixed(1)}px, ${(y2 * radius).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        p.el.style.opacity = (0.25 + depth * 0.75).toFixed(2);
        p.el.style.zIndex = String(Math.round(depth * 100));
        p.el.style.filter = depth < 0.4 ? `blur(${((0.4 - depth) * 3).toFixed(1)}px)` : "";
      }
    }

    function tick() {
      raf = 0;
      if (!dragging) {
        rotY += velY;
        rotX += velX;
        // ease back toward the idle spin after a flick
        velY += (autoSpin - velY) * 0.03;
        velX *= 0.95;
      }
      rotX = Math.max(-1.2, Math.min(1.2, rotX));
      render();
      const moving = dragging || Math.abs(velY) > 0.0001 || Math.abs(velX) > 0.0001;
      if (visible && moving) raf = requestAnimationFrame(tick);
    }
    const start = () => { if (!raf) raf = requestAnimationFrame(tick); };

    globe.addEventListener("pointerdown", (e) => {
      dragging = true;
      lastX = e.clientX; lastY = e.clientY;
      globe.setPointerCapture(e.pointerId);
      globe.classList.add("is-dragging");
      start();
    });
    globe.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      velY = dx * 0.006; velX = -dy * 0.006;
      rotY += velY; rotX += velX;
    });
    const release = () => {
      dragging = false;
      globe.classList.remove("is-dragging");
      start();
    };
    globe.addEventListener("pointerup", release);
    globe.addEventListener("pointercancel", release);

    // Only animate while the globe is on screen
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    }).observe(globe);

    render();
  }

  /* =======================================================
     FOOTER YEAR
     ======================================================= */
  document.getElementById("year").textContent = new Date().getFullYear();
})();
