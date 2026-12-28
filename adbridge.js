/* Unified Native AdMob Rewarded Bridge + Safe Web Preview (Family-Safe, Opt-In Only) */
(function () {
  'use strict';
  var seq = 0;
  var pending = {};
  var busy = false;

  function showToast(msg) {
    var el = document.getElementById('ad-toast-msg');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ad-toast-msg';
      el.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:99999;background:#2a2150;color:#fff;padding:10px 18px;border-radius:16px;font:700 15px/1.4 Tahoma,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.35);max-width:90vw;text-align:center;direction:rtl;pointer-events:none;transition:opacity .2s';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.style.opacity = '0'; }, 2800);
  }

  window.__onNativeReward = function (cbId, earned) {
    var fn = pending[cbId];
    if (!fn) return;
    delete pending[cbId];
    busy = false;
    fn(!!earned);
  };

  function browserPreview(onDone) {
    var ov = document.getElementById('ad-preview-ov');
    if (ov) ov.remove();
    ov = document.createElement('div');
    ov.id = 'ad-preview-ov';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(15,23,42,.82);display:grid;place-items:center;padding:16px;direction:rtl;font-family:Tahoma,sans-serif';
    ov.innerHTML =
      '<div style="background:#fff;color:#1e1b4b;border-radius:24px;padding:22px;width:min(380px,92vw);text-align:center;box-shadow:0 12px 30px rgba(0,0,0,.4)">' +
        '<div style="display:inline-block;background:#fef3c7;color:#92400e;font-weight:800;font-size:12px;padding:3px 10px;border-radius:99px;margin-bottom:8px">إعلان فيديو بمكافأة (معاينة ويب)</div>' +
        '<h3 style="margin:4px 0 8px;font-size:20px">🎬 جاري عرض الفيديو...</h3>' +
        '<p style="margin:0 0 14px;font-size:13px;color:#475569">في تطبيق الأندرويد سيظهر إعلان Google AdMob حقيقي مناسب للأطفال (فئة G).</p>' +
        '<div style="height:10px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin-bottom:14px"><div id="ad-prev-bar" style="height:100%;width:0%;background:#16a34a;transition:width 2.2s linear"></div></div>' +
        '<button id="ad-prev-cancel" type="button" style="border:0;background:#e2e8f0;color:#334155;font-weight:700;padding:8px 18px;border-radius:12px;cursor:pointer;font-size:14px">إلغاء (بدون مكافأة)</button>' +
      '</div>';
    document.body.appendChild(ov);
    var bar = document.getElementById('ad-prev-bar');
    void bar.offsetWidth;
    bar.style.width = '100%';
    var done = false;
    function finish(ok) {
      if (done) return;
      done = true;
      clearTimeout(tm);
      ov.remove();
      busy = false;
      onDone(ok);
    }
    var tm = setTimeout(function () { finish(true); }, 2250);
    document.getElementById('ad-prev-cancel').onclick = function () { finish(false); };
  }

  window.GameAds = {
    isNative: function () {
      return !!(window.AndroidAds && typeof window.AndroidAds.isNative === 'function' && window.AndroidAds.isNative());
    },
    toast: showToast,
    showReward: function (onSuccess, onFail) {
      if (busy) return;
      busy = true;
      if (this.isNative()) {
        var id = 'rw_' + (++seq);
        var safety = setTimeout(function () {
          if (pending[id]) {
            delete pending[id];
            busy = false;
            showToast('مفيش فيديو إعلاني جاهز دلوقتي — اتأكد من الإنترنت وجرّب تاني');
            if (onFail) onFail();
          }
        }, 45000);
        pending[id] = function (earned) {
          clearTimeout(safety);
          if (earned) { if (onSuccess) onSuccess(); }
          else {
            showToast('لم تكتمل مشاهدة الفيديو — جرّب تاني عشان تاخد المكافأة');
            if (onFail) onFail();
          }
        };
        try {
          window.AndroidAds.showRewarded(id);
        } catch (e) {
          clearTimeout(safety);
          delete pending[id];
          busy = false;
          showToast('تعذّر فتح الإعلان حالياً — جرّب بعد شوية');
          if (onFail) onFail();
        }
      } else {
        browserPreview(function (earned) {
          if (earned) { if (onSuccess) onSuccess(); }
          else if (onFail) onFail();
        });
      }
    }
  };
})();
