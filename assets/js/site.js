(function () {
  var ESCAPED_DOLLAR_TOKEN = '\uE000';
  var MERMAID_HEADER_RE = /^(flowchart|graph|sequenceDiagram|stateDiagram(?:-v2)?|classDiagram|erDiagram|gantt|pie|gitGraph|journey|mindmap)\b/;
  var lastMermaidDark = null;
  var searchIndexCache = null;

  function getBasePath() {
    var attr = document.documentElement.getAttribute('data-base-path') || '/cobalt';
    return attr.replace(/\/+$/, '');
  }

  function isDarkTheme() {
    var root = document.documentElement;
    return (
      root.getAttribute('data-theme') === 'dark' ||
      root.classList.contains('dark')
    );
  }

  function buildToc() {
    var prose = document.getElementById('cobalt-prose');
    var list = document.getElementById('cobalt-toc-list');
    var aside = document.getElementById('cobalt-toc-aside');
    if (!prose || !list || !aside) return;

    var headings = prose.querySelectorAll('h2, h3');
    if (!headings.length) {
      aside.style.display = 'none';
      return;
    }

    headings.forEach(function (h, idx) {
      if (!h.id) {
        var slug = (h.textContent || '')
          .trim()
          .toLowerCase()
          .replace(/[^\w\u4e00-\u9fa5]+/g, '-')
          .replace(/^-+|-+$/g, '');
        h.id = slug || 'section-' + (idx + 1);
      }
      var li = document.createElement('li');
      if (h.tagName.toLowerCase() === 'h3') {
        li.className = 'toc-h3';
      }
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent || '';
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  function replaceInTextNodes(root, fromPattern, replacement) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent || parent.closest('code, pre, script, style, textarea, .katex')) {
        continue;
      }
      if (node.nodeValue && fromPattern.test(node.nodeValue)) {
        fromPattern.lastIndex = 0;
        node.nodeValue = node.nodeValue.replace(fromPattern, replacement);
      }
    }
  }

  function renderMath() {
    if (typeof window.renderMathInElement !== 'function') return;
    var prose = document.getElementById('cobalt-prose') || document.body;

    replaceInTextNodes(prose, /\\\$/g, ESCAPED_DOLLAR_TOKEN);

    window.renderMathInElement(prose, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false },
        { left: '$', right: '$', display: false }
      ],
      ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code'],
      throwOnError: false
    });

    replaceInTextNodes(prose, /\uE000/g, '$');
  }

  function prepareMermaidContainers() {
    var codeBlocks = document.querySelectorAll('pre > code');
    codeBlocks.forEach(function (codeEl) {
      var pre = codeEl.closest('pre');
      if (!pre || pre.dataset.mermaidChecked === '1') return;
      pre.dataset.mermaidChecked = '1';
      var src = (codeEl.textContent || '').trim();
      if (!src) return;
      var hasMermaidClass = codeEl.classList.contains('language-mermaid');
      if (!hasMermaidClass && !MERMAID_HEADER_RE.test(src)) return;

      var container = document.createElement('div');
      container.className = 'cobalt-mermaid-wrap';
      container.setAttribute('data-mermaid-src', src);
      pre.replaceWith(container);
    });
  }

  async function renderMermaid(force) {
    if (!window.mermaid) return;
    prepareMermaidContainers();
    var containers = document.querySelectorAll('.cobalt-mermaid-wrap[data-mermaid-src]');
    if (!containers.length) return;

    var dark = isDarkTheme();
    if (!force && lastMermaidDark === dark && containers[0].querySelector('svg')) {
      return;
    }
    lastMermaidDark = dark;

    window.mermaid.initialize({
      startOnLoad: false,
      theme: dark ? 'dark' : 'default',
      securityLevel: 'loose'
    });

    for (var i = 0; i < containers.length; i++) {
      var wrap = containers[i];
      var src = wrap.getAttribute('data-mermaid-src');
      if (!src) continue;
      try {
        var id = 'cobalt-mermaid-' + Date.now() + '-' + i;
        var out = await window.mermaid.render(id, src);
        wrap.innerHTML = out.svg;
      } catch (err) {
        console.error('Mermaid render error:', err);
      }
    }
  }

  function decorateHighlightedLines() {
    var frames = document.querySelectorAll('.code-frame[data-hl-lines]');
    frames.forEach(function (frame) {
      var spec = frame.getAttribute('data-hl-lines') || '';
      var codeEl = frame.querySelector('pre > code');
      if (!spec || !codeEl || codeEl.dataset.hlApplied === '1') return;
      codeEl.dataset.hlApplied = '1';

      var wanted = {};
      spec.split(',').forEach(function (part) {
        var p = part.trim();
        if (!p) return;
        if (p.indexOf('-') !== -1) {
          var bounds = p.split('-');
          var s = parseInt(bounds[0], 10);
          var e = parseInt(bounds[1], 10);
          for (var n = s; n <= e; n++) wanted[n] = true;
        } else {
          wanted[parseInt(p, 10)] = true;
        }
      });

      var rawHtml = codeEl.innerHTML;
      var lines = rawHtml.split('\n');
      if (lines.length && lines[lines.length - 1] === '') {
        lines.pop();
      }
      codeEl.innerHTML = lines
        .map(function (lineHtml, idx) {
          var lineNo = idx + 1;
          if (wanted[lineNo]) {
            return '<span class="code-hl-line">' + lineHtml + '</span>';
          }
          return lineHtml;
        })
        .join('\n');
    });
  }

  function initCodeTabs() {
    var groups = document.querySelectorAll('.code-tabs');
    groups.forEach(function (group) {
      var buttons = group.querySelectorAll('.code-tab-btn');
      var panels = group.querySelectorAll('.code-tab-panel');
      buttons.forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
          buttons.forEach(function (b) { b.classList.remove('active'); });
          panels.forEach(function (p) { p.classList.remove('active'); });
          btn.classList.add('active');
          if (panels[idx]) panels[idx].classList.add('active');
        });
      });
    });
  }

  async function loadSearchIndex() {
    if (searchIndexCache) return searchIndexCache;
    var url = getBasePath() + '/search_index.json';
    try {
      var res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      var data = await res.json();
      searchIndexCache = Array.isArray(data.docs) ? data.docs : [];
    } catch (_) {
      searchIndexCache = [];
    }
    return searchIndexCache;
  }

  function initSearch() {
    var input = document.getElementById('cobalt-search-input');
    var dropdown = document.getElementById('cobalt-search-results');
    var wrap = document.getElementById('cobalt-search-wrap');
    if (!input || !dropdown || !wrap) return;

    function closeDropdown() {
      dropdown.hidden = true;
    }

    input.addEventListener('focus', function () {
      void loadSearchIndex();
      if (input.value.trim()) dropdown.hidden = false;
    });

    input.addEventListener('input', async function () {
      var q = input.value.trim().toLowerCase();
      if (!q) {
        closeDropdown();
        return;
      }
      var docs = await loadSearchIndex();
      var basePath = getBasePath();
      var matches = docs.filter(function (d) {
        var hay = ((d.title || '') + ' ' + (d.text || '')).toLowerCase();
        return hay.indexOf(q) !== -1;
      });

      dropdown.innerHTML = '';
      if (!matches.length) {
        var empty = document.createElement('div');
        empty.className = 'search-empty';
        empty.textContent = '未找到匹配的章节或代码符号';
        dropdown.appendChild(empty);
      } else {
        matches.slice(0, 8).forEach(function (m) {
          var a = document.createElement('a');
          a.className = 'search-item';
          a.href = basePath + m.location;
          var t = document.createElement('div');
          t.className = 'search-item-title';
          t.textContent = m.title;
          var s = document.createElement('div');
          s.className = 'search-item-snippet';
          var text = m.text || '';
          var pos = text.toLowerCase().indexOf(q);
          var start = Math.max(0, pos - 24);
          s.textContent = (start > 0 ? '…' : '') + text.slice(start, start + 96) + '…';
          a.appendChild(t);
          a.appendChild(s);
          dropdown.appendChild(a);
        });
      }
      dropdown.hidden = false;
    });

    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) closeDropdown();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== input) {
        e.preventDefault();
        input.focus();
      } else if (e.key === 'Escape') {
        closeDropdown();
        input.blur();
      }
    });
  }

  function init() {
    buildToc();
    decorateHighlightedLines();
    initCodeTabs();
    renderMath();
    void renderMermaid(true);
    initSearch();

    var btn = document.getElementById('cobalt-theme-toggle');
    if (btn) {
      btn.addEventListener('click', function () {
        var nextDark = !isDarkTheme();
        document.documentElement.classList.toggle('dark', nextDark);
        document.documentElement.setAttribute('data-theme', nextDark ? 'dark' : 'light');
        try {
          localStorage.setItem('cobalt-benchmark-theme', nextDark ? 'dark' : 'light');
        } catch (_) {}
        void renderMermaid(true);
      });
    }

    var lastAttr = document.documentElement.getAttribute('data-theme');
    new MutationObserver(function () {
      var cur = document.documentElement.getAttribute('data-theme');
      if (cur && cur !== lastAttr) {
        lastAttr = cur;
        document.documentElement.classList.toggle('dark', cur === 'dark');
        void renderMermaid(true);
      }
    }).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
