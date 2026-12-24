(() => {
  const installBtn = document.getElementById('install-btn');
  const installBtnLabel = document.getElementById('install-btn-label');
  const installHint = document.getElementById('install-hint');
  const installedBadge = document.getElementById('installed-badge');
  const shareBtn = document.getElementById('share-btn');
  const copyLinkBtn = document.getElementById('copy-link-btn');
  const appUrlEl = document.getElementById('app-url');
  const connectionDot = document.getElementById('connection-dot');
  const connectionLabel = document.getElementById('connection-label');
  const guideCard = document.getElementById('install-guide');
  const tabAndroid = document.getElementById('tab-android');
  const tabIos = document.getElementById('tab-ios');
  const panelAndroid = document.getElementById('panel-android');
  const panelIos = document.getElementById('panel-ios');
  const toastEl = document.getElementById('toast');

  const SHARE_URL = 'https://badraldeenalarify722-lab.github.io/sn21/';
  let deferredPrompt = null;
  let toastTimer = null;

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
    }, 2600);
  }

  function isStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function updateInstallUI() {
    if (isStandalone()) {
      installedBadge.hidden = false;
      installBtn.hidden = true;
      installHint.textContent = 'يعمل sn21 الآن كتطبيق مستقل على جهازك.';
      return;
    }

    installedBadge.hidden = true;
    installBtn.hidden = false;

    if (deferredPrompt) {
      installBtnLabel.textContent = 'تثبيت التطبيق الآن';
      installHint.textContent = 'اضغط الزر أعلاه لتثبيت sn21 مباشرة من متصفح Chrome.';
    } else {
      installBtnLabel.textContent = 'طريقة التثبيت على الهاتف';
      installHint.textContent = 'إذا لم يظهر زر التثبيت التلقائي، اتبع الخطوات السريعة بالأسفل.';
    }
  }

  function selectTab(platform) {
    const isIos = platform === 'ios';
    tabAndroid.setAttribute('aria-selected', String(!isIos));
    tabIos.setAttribute('aria-selected', String(isIos));
    panelAndroid.hidden = isIos;
    panelIos.hidden = !isIos;
  }

  function updateConnectionStatus() {
    const online = navigator.onLine;
    connectionDot.classList.toggle('offline', !online);
    connectionLabel.textContent = online ? 'متصل وجاهز للعمل بدون إنترنت' : 'وضع عدم الاتصال (مخزّن محلياً)';
  }

  // Detect default guide tab
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua)) {
    selectTab('ios');
  } else {
    selectTab('android');
  }

  tabAndroid.addEventListener('click', () => selectTab('android'));
  tabIos.addEventListener('click', () => selectTab('ios'));

  // Display canonical share URL
  if (appUrlEl) {
    appUrlEl.textContent = SHARE_URL;
  }

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredPrompt = event;
    updateInstallUI();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    updateInstallUI();
    showToast('تم تثبيت تطبيق sn21 بنجاح');
  });

  installBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;
      updateInstallUI();
      if (outcome === 'accepted') {
        showToast('جارٍ تثبيت تطبيق sn21...');
      }
      return;
    }

    guideCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast('اتبع الخطوات بالأسفل لتثبيت التطبيق');
  });

  shareBtn.addEventListener('click', async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'تطبيق sn21',
          text: 'افتح الرابط في Google Chrome لتشغيل وتثبيت تطبيق sn21 مباشرة:',
          url: SHARE_URL
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(SHARE_URL);
      showToast('تم نسخ رابط التطبيق للمشاركة');
    } catch {
      showToast('انسخ الرابط الظاهر أسفل الأزرار');
    }
  });

  copyLinkBtn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(SHARE_URL);
      showToast('تم نسخ الرابط');
    } catch {
      const range = document.createRange();
      range.selectNodeContents(appUrlEl);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      showToast('تم تحديد الرابط للنسخ');
    }
  });

  window.addEventListener('online', updateConnectionStatus);
  window.addEventListener('offline', updateConnectionStatus);

  updateInstallUI();
  updateConnectionStatus();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
        connectionLabel.textContent = 'متصل بالإنترنت';
      });
    });
  }
})();
