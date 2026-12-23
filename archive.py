"""Publish the read-only Tokiwa snapshot below /old/, without modifying master."""
import json
import re
import shutil
from html import escape
from pathlib import Path
from urllib.parse import quote, urlsplit

# The rendered Hugo files contain links from two generations of the blog.
HOST = re.compile(r'https?://(?:blog\.shuijing\.life|shuijing\.life|[a-z0-9-]+\.github\.io)(?![\w.-])/?', re.I)
ATTR = re.compile(r'''(\b(?:href|src|action|poster)\s*=\s*(?:["']|&#34;|&quot;))/(?!/)''', re.I)
CSS = re.compile(r'''(url\(\s*["']?)/(?!/)''', re.I)
SCRIPT = re.compile(r'<script\b[^>]*>.*?</script>', re.I | re.S)
SPECIAL = {'Love.html', 'newyear.html'}
RESERVED = {'about', 'archive', 'notes', 'old', '404.html', 'index.html', 'index.xml', 'assets'}

SEARCH = """(() => {
  const input = document.getElementById("searchInput"), list = document.getElementById("searchResults");
  if (!input || !list) return;
  const url = new URL("../index.json", document.currentScript.src);
  let rows, pending;
  input.setAttribute("aria-label", "搜索旧博客");
  list.setAttribute("aria-live", "polite");
  async function search() {
    const q = input.value.trim().toLowerCase();
    list.replaceChildren();
    if (!q) return;
    if (!rows) {
      try {
        pending ||= fetch(url).then(res => {
          if (!res.ok) throw Error();
          return res.json();
        });
        rows = await pending;
      } catch {
        pending = null;
        list.textContent = "加载失败，请重试";
        return;
      }
      return search();
    }
    for (const row of rows) {
      const text = [row.title, row.contents, row.tags, row.categories].join(" ").toLowerCase();
      if (!row.title || !text.includes(q)) continue;
      const link = document.createElement("a");
      link.href = row.permalink;
      link.textContent = row.title;
      list.appendChild(document.createElement("li")).appendChild(link);
    }
    if (!list.children.length) list.textContent = "未找到文章";
  }
  input.addEventListener("input", search);
  input.addEventListener("keydown", e => {
    if (e.key === "Enter") list.querySelector("a")?.click();
    if (e.key === "Escape") { input.value = ""; search(); }
  });
})();"""

# Preserve the original local fireworks engine, hidden card, click-to-start
# and typewriter. Do not contact the old audio, analytics or redirect hosts.
START = r"""<script>
(() => {
  const btn = document.getElementById("yhBtn");
  btn.setAttribute("role", "button");
  btn.tabIndex = 0;
  btn.onkeydown = e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); btn.click(); }
  };
  btn.onclick = () => {
    btn.style.display = "none";
    if (typeof updateConfig === "function") updateConfig({autoLaunch: true});
    setTimeout(() => {
      document.querySelector(".page_two").classList.remove("hide");
      const out = document.getElementById("contents");
      const msg = document.querySelector("#text p").innerHTML.replace(/<br\s*\/?>/gi, "\n");
      const letters = Array.from(msg);
      let i = 0;
      const timer = setInterval(() => {
        out.textContent = letters.slice(0, ++i).join("") + (i < letters.length ? "∎" : "");
        if (i >= letters.length) clearInterval(timer);
      }, 100);
    }, 1600);
  };
})();
</script>"""

def strip_signature(text):
    # Remove only the former About heading, including its duplicate anchor in the RSS feed.
    signature = r'网络潮流中的一[\u4e00-\u9fff]{2}'
    text = re.sub(r'<h1[^>]*>' + signature + r'</h1>\s*', '', text)
    text = re.sub(r'&lt;h1 id=&#34;' + signature + r'&#34;&gt;' + signature + r'&lt;/h1&gt;\s*', '', text)
    return re.sub(signature + r' *', '', text)


def relocate(text, root):
    # Rewrite source paths before substituting the host so the output prefix
    # is never processed twice (including /blog on project Pages).
    text = ATTR.sub(lambda m: m[1] + root, text)
    text = CSS.sub(lambda m: m[1] + root, text)
    if r'\/' in text:
        text = re.sub(r'https:\\/\\/(?:blog\.shuijing\.life|[a-z0-9-]+\.github\.io)\\/lib\\/pangu\.min\.js',
                      lambda _: root + 'lib/pangu.min.js', text, flags=re.I)
    return HOST.sub(lambda _: root, text)


def clean_script(match):
    script = match[0]
    if re.search(r'katex\.min\.js|auto-render\.min\.js|renderMathInElement|dist/app\.js|fuse\.min\.js', script, re.I):
        return ''
    if 'pangu.spacingPage()' in script:
        src = re.search(r"""['"]([^'"]*/lib/pangu\.min\.js)['"]""", script)
        if src:
            return (f'<script defer src="{src[1]}"></script>'
                    '<script>document.addEventListener("DOMContentLoaded",()=>window.pangu?.spacingPage());</script>')
    if re.search(r'gtag\(|google-analytics|googletagmanager|@waline|hm\.baidu|ai8\.top|files/jump\.js', script, re.I):
        return ''
    if re.search(r'''<script\b[^>]*\bsrc\s*=\s*["'](?:https?:)?//''', script, re.I):
        return ''
    return script


def special_page(text, name, root, home):
    if name == 'newyear.html':
        # Keep the greeting in its original year, never count down to an unrelated year.
        text = re.sub(r'<meta name="360-analysis-id"[^>]*>|<audio\b.*?</audio>|<!--!.*?-->', '', text, flags=re.S)
        text = SCRIPT.sub(lambda m: m[0] if 'src="files/js/' in m[0] and 'jquery.' not in m[0] else '', text)
        text = re.sub(r'倒计时.*?<span id="text1"></span>', '2024 新年快乐！', text, flags=re.S)
        text = re.sub(r'(?:<br>)+<span id="copyright"></span>', '', text)
        text = text.replace('倒计时', '').replace('lang="en"', 'lang="zh-CN"')
        text = text.replace(', user-scalable=no', '')
        text = text.replace('</head>', '''<style>
#yhBtn p{font: bold clamp(1.2rem,5vw,3rem) "KaiTi",serif;text-align:center}
#contents{white-space:pre-line;max-height:80vh;overflow:auto;line-height:1.6!important;
padding:0 1rem;top:10vh;left:0;right:0;max-width:40em;margin:auto;text-shadow:0 1px 4px black}
</style></head>''')
        text = text.replace('</body>', START + '\n</body>')
    else:
        text = text.replace('window.screen.availHeight', 'window.innerHeight')
        text = text.replace('window.screen.availWidth', 'window.innerWidth')
    nav = f'''<nav style="position:fixed;z-index:2000;bottom:18px;right:16px;
font:14px/2 system-ui;color:#eee;background:#0009;padding:4px 12px;border-radius:6px">
<a style="color:inherit" href="{root}">旧博客</a> · <a style="color:inherit" href="{home}">返回新站</a>
</nav>'''
    return text.replace('</body>', nav + '\n</body>')


def theme_page(text, path, root, home):
    text = re.sub(r'<hr\s*/>\s*<head>\s*<link\s+rel="stylesheet"\s+href="https://unpkg.com/@waline/.*?</body>\s*<hr\s*/>', '', text, flags=re.S)
    # No formulas in this fixed snapshot. Its local search also replaces Fuse.
    text = re.sub(r'<link\b[^>]*katex\.min\.css[^>]*>', '', text, flags=re.I)
    text = SCRIPT.sub(clean_script, text)
    text = text.replace('href="img/favicon-32x32.png"', f'href="{root}img/favicon-32x32.png"')
    text = text.replace(f'href="{root}" title="芽 page"', f'href="{home}" title="芽 page"')
    text = re.sub(r'''<a\b[^>]*title=["'](?:github|mail) link["'][^>]*>.*?</a>''', '', text, flags=re.I | re.S)
    # Two obsolete QR codes lived on an external, unverified image host.
    text = re.sub(r'''<a href=['"]https://i\.328888\.xyz/[^>]+>.*?</a>''', '', text, flags=re.S)
    text = re.sub(r'<img src="https://i\.328888\.xyz/[^>]+>', '<small>（旧二维码已失效）</small><br>', text)
    text = text.replace(':fa-weixin:', '').replace(':fa-qq:', '')
    # Keep the original link if Zhihu no longer permits image embedding.
    text = re.sub(r'<img src="(https://pic\d+\.zhimg\.com/[^"]+)" alt="">',
                  r'''<img src="\1" alt="查看原文插图 ↗" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="max-width:100%">''', text)
    text = re.sub(r'''<a\b[^>]+href=['"][^'"]+/tags/(?:html|css|markdown|themes)/?['"][^>]*>([^<]*)</a>''',
                  r'<span>\1</span>', text)
    if path == 'archives/index.html':
        text = text.replace('<h1 class="pt-2"></h1>', '<h1 class="pt-2">归档</h1>')
        text = text.replace('</main>', f'<a href="{root}post/">浏览全部旧文 →</a></main>')
    if '<header' not in text:
        return text
    text = text.replace('</head>', '<style>main{min-width:0;overflow-wrap:anywhere}</style></head>', 1)
    # Add small links inside the original sidebar. No overlay or new page shell.
    text = re.sub(r'(<header\b[^>]*>\s*<div\b[^>]*>)',
                  lambda m: m[0] + f'<div style="margin-bottom:.55rem;font-size:.88rem"><a style="color:#137b70" href="{home}">← 返回新站</a></div>',
                  text, count=1)
    extras = f'''<nav class="font-serif" aria-label="旧站独立页面" style="font-size:.9rem;margin:.6rem 0">
<a href="{root}Love.html">爱你贴贴</a> · <a href="{root}newyear.html">潍坊一中跨年</a></nav>'''
    return re.sub(r'(<ul id="searchResults"[^>]*>\s*</ul>\s*</div>\s*</ul>)',
                  lambda m: m[0] + extras, text, count=1)

def redirect(url):
    safe = escape(url)
    return f'''<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<title>前往旧博客</title><link rel="canonical" href="{safe}">
<script>location.replace({json.dumps(url)}+location.search+location.hash)</script>
<meta http-equiv="refresh" content="0;url={safe}"><a href="{safe}">前往旧博客</a></html>'''


def build_archive(src: Path, out: Path, base: str):
    """Build the archive in the publication directory, never overwriting new routes."""
    home = urlsplit(base).path.rstrip('/') + '/'
    root = home + 'old/'
    absolute = base.rstrip('/') + '/old/'
    cache = out / 'old'
    if not (src / 'index.html').is_file():
        raise FileNotFoundError(f'Old site not found at {src}')
    pages = set()
    for file in src.rglob('*'):
        rel = file.relative_to(src)
        name = rel.as_posix()
        if file.is_symlink() or not file.is_file() or any(p.startswith('.') for p in rel.parts):
            continue
        if name in ('CNAME', 'README.md', 'files/jump.js', 'dist/app.js', 'lib/fuse.min.js'):
            continue
        target = cache / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        ext = file.suffix.lower()
        if ext not in {'.html', '.xml', '.json', '.css', '.js', '.mjs'}:
            shutil.copyfile(file, target)
            continue
        text = file.read_text(encoding='utf-8-sig')
        if ext in {'.xml', '.json', '.html'}:
            text = strip_signature(text)
        # First publication of this undated page in the source branch (0bd76655).
        if name in {'weiwoxueshe/index.html', 'index.json'}:
            text = text.replace('0001-01-01T00:00:00Z', '2023-01-18T15:41:45+08:00')
            text = text.replace('>0001-1-1</time>', '>2023-1-18</time>')
        if ext == '.html':
            pages.add(name)
            text = relocate(text, root)
            if name in SPECIAL:
                text = special_page(text, name, root, home)
            else:
                text = theme_page(text, name, root, home)
        elif ext == '.xml':
            text = relocate(text, absolute)
            text = re.sub(r'&lt;img src=&#34;https://i\.328888\.xyz/.*?&gt;', '（旧二维码已失效）', text)
        elif ext == '.json':
            text = relocate(text, root)
        elif name == 'lib/fastsearch.js':
            text = SEARCH
        elif name == 'files/js/script.js':
            # The unbundled remote audio bank otherwise blocks init on slow networks.
            engine, marker, _ = text.partition('const soundManager = {')
            if not marker:
                raise ValueError('Unexpected fireworks source')
            engine = engine.replace('console.clear();', '').replace('soundEnabled: true', 'soundEnabled: false')
            engine = engine.replace('store.load();', 'try { store.load(); } catch {}')
            engine = engine.replace('this.persist();', 'try { this.persist(); } catch {}')
            text = engine + 'const soundManager = {playSound(){}, pauseAll(){}, resumeAll(){}};\ninit();\n'
        elif ext == '.css':
            text = relocate(text, root)
        else:
            text = HOST.sub(lambda _: root, text)
        target.write_text(text, encoding='utf-8')

    # Some older taxonomy pages still link to articles absent from master.
    # Keep the links usable without republishing content removed from the site.
    for slug in ('中国式教育悲哀否', 'markdown-syntax'):
        name = f'post/{slug}/index.html'
        if name in pages:
            continue
        target = cache / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(f'''<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>旧博客 · 原文已不在旧站中</title><link href="{root}dist/app.css" rel="stylesheet">
<body class="bg-gray-100 text-gray-700 font-serif"><main style="max-width:32rem;margin:18vh auto;padding:2rem">
<h1>原文已不在旧站中</h1><p style="margin-top:1rem"><a href="{root}post/">浏览旧文</a>
 · <a href="{home}">返回新站</a></p></main></body></html>''', encoding='utf-8')
        pages.add(name)

    for name in sorted(pages):
        target = out / name
        if name.split('/')[0] in RESERVED or target.exists():
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(redirect(root + quote(name.removesuffix('index.html'))), encoding='utf-8')

