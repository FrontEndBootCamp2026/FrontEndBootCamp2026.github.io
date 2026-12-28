/* =====================================================
   script.js — رفتارهای جاوااسکریپتِ سایت رزومه
   بخش‌ها:
     ۰) مشخص‌کردن حالت جاوااسکریپت + تغییر تم روشن/تیره
     ۱) منوی موبایل (باز/بسته شدن + بستن با کلیک بیرون یا Escape)
     ۲) نوار پیشرفت اسکرول + پررنگ‌شدن هدر + دکمه بازگشت به بالا
     ۳) هایلایت خودکار لینکِ بخشِ فعال (Scroll Spy)
     ۴) انیمیشن ظهور عناصر هنگام اسکرول (Reveal)
     ۵) جایگزین خودکار برای عکسی که لود نمی‌شود
     ۶) سال شمسی فوتر
   ===================================================== */

(function () {
  'use strict';

  /* با افزودن کلاس js به تگ html، به CSS می‌گوییم که جاوااسکریپت فعال است؛
     این کار باعث می‌شود انیمیشن ظهور فقط وقتی JS هست اجرا شود
     و اگر JS غیرفعال بود، محتوای سایت همچنان دیده شود. */
  document.documentElement.classList.add('js');

  /* =====================================================
     ۰) تم روشن و تیره
     -----------------------------------------------------
     - تم فعلی روی تگ <html> با ویژگی data-theme تعیین می‌شود
       (مقادیر: "dark" یا "light")
     - انتخاب کاربر در localStorage ذخیره می‌شود تا دفعه‌ی بعد
       سایت با همان تم بالا بیاید.
     - پیش از این فایل، یک اسکریپت کوچک داخل <head> فایل HTML
       هم تم ذخیره‌شده را اعمال کرده تا صفحه با تم درست «فلش» نزند.
     ===================================================== */
  var themeToggle = document.getElementById('themeToggle');
  var themeIcon = document.getElementById('themeIcon');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  /* رنگ نوار بالای مرورگر (موبایل) را هم هماهنگ با تم می‌کنیم */
  var META_DARK = '#0b1026';
  var META_LIGHT = '#f2f3fb';

  /* اعمال تم روی صفحه + عوض‌کردن آیکون دکمه */
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);

    /* در تم تیره، آیکون «خورشید» نشان داده می‌شود یعنی «برو به روشن»؛
       در تم روشن، آیکون «ماه» یعنی «برو به تیره». */
    if (themeIcon) {
      themeIcon.className = (theme === 'light')
        ? 'fa-solid fa-moon'
        : 'fa-solid fa-sun';
    }

    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'light' ? META_LIGHT : META_DARK);
    }
  }

  /* اجرای اولیه: همان تمی که اسکریپت داخل head تعیین کرده را
     اینجا هم اعمال می‌کنیم تا آیکون دکمه و رنگ مرورگر درست باشند */
  var savedTheme = 'dark';
  try { savedTheme = localStorage.getItem('theme') || 'dark'; } catch (e) { }
  applyTheme(savedTheme === 'light' ? 'light' : 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme') === 'light'
        ? 'light'
        : 'dark';
      var next = (current === 'light') ? 'dark' : 'light';

      applyTheme(next);

      /* ذخیره‌ی انتخاب کاربر؛ داخل try/catch تا اگر مرورگر اجازه ندهد، خطا ندهد */
      try { localStorage.setItem('theme', next); } catch (e) { }
    });
  }

  /* =====================================================
     ۱) منوی موبایل
     ===================================================== */
  var header = document.getElementById('siteHeader');
  var progressBar = document.getElementById('progressBar');
  var menuToggle = document.getElementById('menuToggle');
  var mainNav = document.getElementById('mainNav');
  var navOverlay = document.getElementById('navOverlay');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));

  function isMobile() {
    return window.innerWidth <= 860;
  }

  function openMenu() {
    if (!mainNav || !navOverlay || !menuToggle) { return; }
    mainNav.classList.add('open');
    navOverlay.classList.add('show');
    menuToggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll'); // قفل اسکرول پشت منو
  }

  function closeMenu() {
    if (!mainNav || !navOverlay || !menuToggle) { return; }
    mainNav.classList.remove('open');
    navOverlay.classList.remove('show');
    menuToggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
  }

  if (menuToggle && mainNav && navOverlay) {
    // کلیک روی دکمه‌ی همبرگری = باز/بسته کردن منو
    menuToggle.addEventListener('click', function () {
      var isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) { closeMenu(); } else { openMenu(); }
    });

    // کلیک روی لایه‌ی تاریک = بستن منو
    navOverlay.addEventListener('click', closeMenu);

    // کلیک روی هر لینک منو = بستن منو
    navLinks.forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    // دکمه‌ی Escape = بستن منو و برگرداندن فوکوس به دکمه
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        menuToggle.focus();
      }
    });

    // اگر پنجره به اندازه‌ی دسکتاپ بزرگ شد، منو بسته شود
    window.addEventListener('resize', function () {
      if (!isMobile()) { closeMenu(); }
    });
  }

  /* =====================================================
     ۲) نوار پیشرفت اسکرول + سایه‌ی هدر + دکمه بازگشت به بالا
     ===================================================== */
  var backToTop = document.getElementById('backToTop');

  function updateScrollUI() {
    // میزان اسکرول صفحه به‌صورت عددی بین ۰ تا ۱
    var doc = document.documentElement;
    var maxScroll = doc.scrollHeight - window.innerHeight;
    var progress = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    if (progress > 1) { progress = 1; }

    if (progressBar) {
      progressBar.style.transform = 'scaleX(' + progress + ')';
    }

    // بعد از ۱۰ پیکسل اسکرول، هدر پررنگ‌تر و سایه‌دار شود
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
    }

    // بعد از ۶۰۰ پیکسل اسکرول، دکمه‌ی بازگشت به بالا نشان داده شود
    if (backToTop) {
      backToTop.classList.toggle('show', window.scrollY > 600);
    }
  }

  // برای کارایی بهتر، هر فریم فقط یک‌بار اجرا می‌شود (requestAnimationFrame)
  var scrollScheduled = false;
  window.addEventListener('scroll', function () {
    if (!scrollScheduled) {
      scrollScheduled = true;
      window.requestAnimationFrame(function () {
        updateScrollUI();
        highlightActiveSection(); // همان منطق Scroll Spy (بخش ۳)
        scrollScheduled = false;
      });
    }
  }, { passive: true });

  window.addEventListener('resize', updateScrollUI);
  updateScrollUI(); // اجرای اولیه هنگام باز شدن صفحه

  // کلیک روی دکمه‌ی بازگشت به بالا = اسکرول نرم به ابتدای صفحه
  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* =====================================================
     ۳) Scroll Spy — هایلایت لینک بخش فعال
     -----------------------------------------------------
     هر بخش صفحه یک آی‌دی دارد:
       hero / about / skills / projects / contact
     این کد تشخیص می‌دهد الان کدام بخش در دید کاربر است و
     لینک همان بخش در منو را هایلایت می‌کند.
     ===================================================== */
  var sections = navLinks
    .map(function (link) {
      var id = (link.getAttribute('href') || '').replace('#', '');
      return id ? document.getElementById(id) : null;
    })
    .filter(Boolean); // فقط بخش‌هایی که واقعاً در صفحه وجود دارند

  function highlightActiveSection() {
    if (sections.length === 0) { return; }

    // یک تکه کمی پایین‌تر از هدر؛ هر بخشی که بالای این خط باشد = در حال مشاهده
    var marker = window.scrollY + 140;
    var activeId = sections[0].id;

    sections.forEach(function (section) {
      if (section.offsetTop <= marker) { activeId = section.id; }
    });

    // وقتی به انتهای صفحه رسیدیم، آخرین بخش (تماس با من) فعال باشد
    var atBottom = window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;
    if (atBottom) { activeId = sections[sections.length - 1].id; }

    navLinks.forEach(function (link) {
      var target = (link.getAttribute('href') || '').replace('#', '');
      link.classList.toggle('active', target === activeId);
    });
  }

  highlightActiveSection(); // اجرای اولیه

  /* =====================================================
     ۴) انیمیشن ظهور عناصر هنگام اسکرول (Reveal)
     -----------------------------------------------------
     هر عنصری که کلاس reveal دارد، وقتی وارد دید کاربر شود،
     کلاس visible می‌گیرد و با استایل CSS از پایین محو-ظاهر می‌شود.
     برای ستاره‌های مهارت‌ها هم همین کلاس، انیمیشن پلکانی را
     راه می‌اندازد (تعریف آن در style.css است).
     ===================================================== */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        /* isIntersecting: عنصر در دید کاربر است؛
           boundingClientRect.top < 0: عنصر بالای صفحه است (وقتی کاربر
           مستقیماً با لینکی مثل example.com/#projects وارد صفحه شده
           و بخش‌های بالایی از دید گذشته‌اند، همان اول ظاهرشان کنیم) */
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target); // فقط یک‌بار کافی است
        }
      });
    }, {
      threshold: 0.15,            // با ۱۵٪ دیده‌شدن عنصر، انیمیشن شروع شود
      rootMargin: '0px 0px -40px 0px'
    });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    // مرورگرهای خیلی قدیمی: همه را همان اول ظاهر کن
    revealEls.forEach(function (el) { el.classList.add('visible'); });
  }

  /* =====================================================
     ۵) جایگزین خودکار برای عکسی که لود نمی‌شود
     -----------------------------------------------------
     تصاویر پروفایل که data-fallback دارند، اگر به هر دلیل
     لود نشوند (مثلاً عکس موقت اینترنتی در دسترس نباشد)،
     ظرف آن‌ها کلاس img-error می‌گیرد و به‌جای عکس، کادر
     گرادیانی با حرف «ب» نمایش داده می‌شود (استایل در CSS).
     ===================================================== */
  var fallbackImgs = Array.prototype.slice.call(document.querySelectorAll('img[data-fallback]'));

  fallbackImgs.forEach(function (img) {
    var showFallback = function () {
      var wrap = img.closest('.avatar-wrap') || img.closest('.about-frame');
      if (wrap) { wrap.classList.add('img-error'); }
    };

    // اگر عکس قبلاً (قبل از اجرای این کد) خطا داده باشد
    if (img.complete && img.naturalWidth === 0) {
      showFallback();
    }

    img.addEventListener('error', showFallback);
  });

  /* =====================================================
     ۶) سال فوتر به‌صورت خودکار (تقویم شمسی)
     -----------------------------------------------------
     با Intl و منطقه‌ی زمانی ایران، سال جاری شمسی ساخته و
     داخل تگ span#year در فوتر گذاشته می‌شود؛ پس هر سال
     لازم نیست عدد را دستی عوض کنی.
     ===================================================== */
  var yearEl = document.getElementById('year');
  if (yearEl) {
    try {
      yearEl.textContent = new Intl.DateTimeFormat('fa-IR', {
        year: 'numeric'
      }).format(new Date());
    } catch (e) { /* اگر مرورگر پشتیبانی نکرد، عدد پیش‌فرض HTML می‌ماند */ }
  }

})();
