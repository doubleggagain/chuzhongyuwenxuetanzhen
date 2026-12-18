/* 2026版《西城区语文学习·探究·诊断》初中全套 8 册静态网站阅读、逐页翻书、刷题自测与全文检索引擎 */
(function () {
  "use strict";

  function safeGet(k) {
    try { return window.localStorage.getItem(k); } catch (e) { return null; }
  }
  function safeSet(k, v) {
    try { window.localStorage.setItem(k, v); } catch (e) {}
  }

  var rootPrefix = document.body.getAttribute("data-root-prefix") || "";

  // 1. 左侧目录在窄屏默认折叠，宽屏自动滚动到当前课
  var sideEl = document.getElementById("staticSidebar");
  var btnSide = document.getElementById("staticToggleSide");
  if (sideEl && window.innerWidth <= 880) {
    sideEl.classList.add("collapsed");
  }
  if (btnSide && sideEl) {
    btnSide.addEventListener("click", function () {
      sideEl.classList.toggle("collapsed");
    });
  }
  var activeLink = document.querySelector(".toc-sidebar .toc-lesson-link.is-active");
  if (activeLink) {
    try { activeLink.scrollIntoView({ block: "nearest" }); } catch (e) {}
  }

  // 2. 分节快速跳转下拉框
  var jumpSels = document.querySelectorAll("[data-sec-jump]");
  Array.prototype.forEach.call(jumpSels, function (sel) {
    sel.addEventListener("change", function () {
      if (sel.value) window.location.href = sel.value;
    });
  });

  // 3. 学习模式切换（full: 精讲全开 | toggle: 逐题点击看解析 | quiz: 纯做题自测）
  var selMode = document.getElementById("staticStudyMode");
  function ensureRevealBtns() {
    var boxes = document.querySelectorAll(".sol-box");
    for (var i = 0; i < boxes.length; i++) {
      var box = boxes[i];
      if (!box.previousElementSibling || !box.previousElementSibling.classList.contains("sol-reveal-btn")) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sol-reveal-btn";
        btn.textContent = "👁 查看考场满分答案与三层精讲";
        (function (b, t) {
          t.addEventListener("click", function () {
            var open = b.classList.toggle("revealed");
            t.textContent = open ? "🙈 收起本题答案与精讲" : "👁 查看考场满分答案与三层精讲";
          });
        })(box, btn);
        box.parentNode.insertBefore(btn, box);
      }
    }
  }
  function applyStudyMode(m) {
    if (m !== "full" && m !== "toggle" && m !== "quiz") m = "full";
    document.body.classList.remove("mode-full", "mode-toggle", "mode-quiz");
    document.body.classList.add("mode-" + m);
    if (m === "toggle") ensureRevealBtns();
    if (selMode && selMode.value !== m) selMode.value = m;
  }
  var initMode = safeGet("yw_xtz_study_mode") || "full";
  applyStudyMode(initMode);
  if (selMode) {
    selMode.addEventListener("change", function () {
      safeSet("yw_xtz_study_mode", selMode.value);
      applyStudyMode(selMode.value);
    });
  }

  // 4. 逐页翻书模式 vs 整课/整卷连读模式（支持 #page-N 深链精准定位）
  var pagesWrap = document.querySelector(".reader-pages-wrap");
  var pageBlocks = pagesWrap ? Array.prototype.slice.call(pagesWrap.querySelectorAll(":scope > .pdf-page")) : [];
  var modeBtn = document.getElementById("page-mode-toggle");
  var prevPageBtn = document.getElementById("bp-prev-btn");
  var nextPageBtn = document.getElementById("bp-next-btn");
  var pillsBox = document.getElementById("bp-pills-box");
  var prevSecLink = document.getElementById("nav-prev-sec");
  var nextSecLink = document.getElementById("nav-next-sec");
  var curPageIdx = 0;
  var singleMode = false;

  function findPageIdxByHash() {
    var h = (window.location.hash || "").replace(/^#/, "");
    if (!h) return -1;
    for (var i = 0; i < pageBlocks.length; i++) {
      if (pageBlocks[i].id === h) return i;
    }
    return -1;
  }

  function renderBookPageState() {
    if (!pageBlocks.length) return;
    pageBlocks.forEach(function (blk, idx) {
      blk.classList.toggle("is-visible-page", idx === curPageIdx);
    });
    if (pillsBox) {
      var btns = pillsBox.querySelectorAll(".bp-pill");
      Array.prototype.forEach.call(btns, function (b, idx) {
        b.classList.toggle("is-cur", idx === curPageIdx);
      });
    }
  }

  function setSingleMode(enable) {
    if (pageBlocks.length <= 1) enable = false;
    singleMode = enable;
    document.body.classList.toggle("single-page-mode", singleMode);
    if (modeBtn) {
      modeBtn.classList.toggle("is-active-toggle", singleMode);
      modeBtn.textContent = singleMode
        ? "📜 切换整课连读（共 " + pageBlocks.length + " 页）"
        : "📖 逐页翻书模式（共 " + pageBlocks.length + " 页）";
    }
    if (singleMode) renderBookPageState();
  }

  if (pageBlocks.length > 1 && modeBtn) {
    var hashIdx = findPageIdxByHash();
    if (hashIdx >= 0) curPageIdx = hashIdx;
    if (pillsBox) {
      pageBlocks.forEach(function (blk, idx) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "bp-pill" + (idx === curPageIdx ? " is-cur" : "");
        b.textContent = blk.getAttribute("data-folio-short") || ("P" + (idx + 1));
        b.addEventListener("click", function () {
          curPageIdx = idx;
          renderBookPageState();
          window.scrollTo({ top: 0, behavior: "smooth" });
        });
        pillsBox.appendChild(b);
      });
    }
    if (prevPageBtn) {
      prevPageBtn.addEventListener("click", function () {
        if (curPageIdx > 0) {
          curPageIdx--;
          renderBookPageState();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else if (prevSecLink && prevSecLink.getAttribute("href")) {
          window.location.href = prevSecLink.getAttribute("href");
        }
      });
    }
    if (nextPageBtn) {
      nextPageBtn.addEventListener("click", function () {
        if (curPageIdx + 1 < pageBlocks.length) {
          curPageIdx++;
          renderBookPageState();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else if (nextSecLink && nextSecLink.getAttribute("href")) {
          window.location.href = nextSecLink.getAttribute("href");
        }
      });
    }
    setSingleMode(safeGet("yw_xtz_single_page") === "1");
    modeBtn.addEventListener("click", function () {
      setSingleMode(!singleMode);
      safeSet("yw_xtz_single_page", singleMode ? "1" : "0");
    });
    window.addEventListener("hashchange", function () {
      var hi = findPageIdxByHash();
      if (hi >= 0) {
        curPageIdx = hi;
        if (singleMode) renderBookPageState();
      }
    });
  } else if (modeBtn) {
    modeBtn.style.display = "none";
  }

  // 5. 键盘左右方向键翻页
  document.addEventListener("keydown", function (e) {
    var modal = document.getElementById("globalSearchBackdrop");
    if (e.key === "Escape" && modal && modal.classList.contains("open")) {
      modal.classList.remove("open");
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      if (modal) {
        e.preventDefault();
        openSearchModal();
      }
      return;
    }
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
    if (tag === "input" || tag === "textarea" || tag === "select" || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowLeft") {
      if (singleMode && pageBlocks.length > 1 && curPageIdx > 0) {
        curPageIdx--;
        renderBookPageState();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (prevSecLink && prevSecLink.getAttribute("href")) {
        window.location.href = prevSecLink.getAttribute("href");
      }
    } else if (e.key === "ArrowRight") {
      if (singleMode && pageBlocks.length > 1 && curPageIdx + 1 < pageBlocks.length) {
        curPageIdx++;
        renderBookPageState();
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (nextSecLink && nextSecLink.getAttribute("href")) {
        window.location.href = nextSecLink.getAttribute("href");
      }
    }
  });

  // 6. 首页与总目录页即时目录筛选
  var filterInput = document.getElementById("toc-filter-input");
  var filterCount = document.getElementById("toc-filter-count");
  if (filterInput) {
    var items = Array.prototype.slice.call(document.querySelectorAll(".master-toc-block .vtp-item"));
    var blocks = Array.prototype.slice.call(document.querySelectorAll(".master-toc-block"));
    filterInput.addEventListener("input", function () {
      var q = filterInput.value.trim().toLowerCase();
      if (!q) {
        items.forEach(function (it) { it.style.display = ""; });
        Array.prototype.forEach.call(document.querySelectorAll(".vtp-ch-section"), function (s) { s.style.display = ""; });
        blocks.forEach(function (b) { b.style.display = ""; });
        if (filterCount) filterCount.textContent = "共 " + items.length + " 个课文与综合练习单元";
        return;
      }
      var matched = 0;
      blocks.forEach(function (blk) {
        var blkMatch = 0;
        var secs = Array.prototype.slice.call(blk.querySelectorAll(".vtp-ch-section"));
        secs.forEach(function (sec) {
          var secMatch = 0;
          var chTitle = (sec.getAttribute("data-ch-title") || "").toLowerCase();
          Array.prototype.forEach.call(sec.querySelectorAll(".vtp-item"), function (it) {
            var ok = (it.textContent || "").toLowerCase().indexOf(q) !== -1 || chTitle.indexOf(q) !== -1;
            it.style.display = ok ? "" : "none";
            if (ok) { secMatch++; matched++; blkMatch++; }
          });
          sec.style.display = secMatch > 0 ? "" : "none";
        });
        blk.style.display = blkMatch > 0 ? "" : "none";
        if (blkMatch > 0) blk.open = true;
      });
      if (filterCount) filterCount.textContent = "筛选出 " + matched + " 个匹配单元";
    });
  }

  // 7. 全站 874 页秒级全文检索弹窗（按需动态加载 search-index.js）
  var searchBtn = document.getElementById("btnGlobalSearch");
  var backdrop = document.getElementById("globalSearchBackdrop");
  var modalInput = document.getElementById("globalSearchInput");
  var modalClose = document.getElementById("globalSearchClose");
  var modalRes = document.getElementById("globalSearchResults");
  var idxLoading = false;

  function escHtml(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function runGlobalSearch() {
    if (!modalRes || !modalInput) return;
    var q = modalInput.value.trim();
    var db = window.__YW_SEARCH_INDEX__;
    if (!db) {
      modalRes.innerHTML = '<div style="padding:18px;color:#78716c;font-size:14px;">正在加载全套 8 册 874 页全文索引...</div>';
      return;
    }
    if (!q) {
      modalRes.innerHTML = '<div style="padding:18px;color:#78716c;font-size:13.5px;">输入课文篇名、古诗文名句、名著（如“社戏”“桃花源记”“红星照耀中国”“昆虫记”“病句”“书法”）即可在全套 8 册 874 页中秒级定位。</div>';
      return;
    }
    var ql = q.toLowerCase();
    var hits = [];
    for (var i = 0; i < db.length; i++) {
      var row = db[i];
      var hay = (row.b + " " + row.u + " " + row.l + " " + row.t).toLowerCase();
      if (hay.indexOf(ql) !== -1) {
        hits.push(row);
        if (hits.length >= 60) break;
      }
    }
    if (!hits.length) {
      modalRes.innerHTML = '<div style="padding:18px;color:#991b1b;font-size:14px;">未检索到包含“' + escHtml(q) + '”的页面，请换个关键词试试。</div>';
      return;
    }
    var out = '<div style="font-size:12.5px;color:#78716c;margin-bottom:10px;">找到 ' + hits.length + (hits.length >= 60 ? '+' : '') + ' 处匹配页面（点击直达对应原书页码）：</div>';
    for (var j = 0; j < hits.length; j++) {
      var h = hits[j];
      var pos = h.t.toLowerCase().indexOf(ql);
      var start = pos > 28 ? pos - 28 : 0;
      var snip = h.t.slice(start, start + 110);
      var safeSnip = escHtml(snip);
      var safeQ = escHtml(q);
      if (safeQ) {
        safeSnip = safeSnip.split(safeQ).join("<mark>" + safeQ + "</mark>");
      }
      var href = rootPrefix + h.s + "/" + h.f + "#page-" + h.p;
      out += '<a class="s-hit" href="' + href + '">'
          + '<div class="s-hit-top"><span>【' + escHtml(h.b) + '】' + escHtml(h.u) + ' · ' + escHtml(h.l) + '</span><span>第 ' + h.p + ' 页</span></div>'
          + '<div class="s-hit-snip">' + (start > 0 ? '...' : '') + safeSnip + '...</div>'
          + '</a>';
    }
    modalRes.innerHTML = out;
  }

  function ensureSearchIndexLoaded(cb) {
    if (window.__YW_SEARCH_INDEX__) { cb(); return; }
    if (idxLoading) return;
    idxLoading = true;
    var sc = document.createElement("script");
    sc.src = rootPrefix + "assets/search-index.js";
    sc.onload = function () { idxLoading = false; cb(); };
    sc.onerror = function () {
      idxLoading = false;
      if (modalRes) modalRes.innerHTML = '<div style="padding:18px;color:#991b1b;">索引脚本加载失败，请刷新页面重试。</div>';
    };
    document.body.appendChild(sc);
  }

  function openSearchModal() {
    if (!backdrop) return;
    backdrop.classList.add("open");
    if (modalInput) modalInput.focus();
    ensureSearchIndexLoaded(runGlobalSearch);
  }

  if (searchBtn) searchBtn.addEventListener("click", openSearchModal);
  if (modalClose && backdrop) {
    modalClose.addEventListener("click", function () { backdrop.classList.remove("open"); });
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) backdrop.classList.remove("open");
    });
  }
  if (modalInput) modalInput.addEventListener("input", runGlobalSearch);
})();
