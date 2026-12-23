"""Build with python build.py /path/to/original-master /path/to/public [base-url]."""
import datetime as dt
import json, re, sys, shutil
from html import escape as esc
from pathlib import Path
from urllib.parse import urlsplit, quote
from email.utils import format_datetime
from markdown_it import MarkdownIt
from archive import build_archive

src = Path(__file__).resolve().parent
legacy, out = [Path(p).resolve() for p in sys.argv[1:3]]
base = (sys.argv[3] if len(sys.argv)>3 else 'http://localhost:8765/blog').rstrip('/')
if not (legacy/'index.html').is_file() or out == src or out == legacy:
    raise ValueError('Expected original blog as input and a distinct output directory.')
out.mkdir(exist_ok=True,parents=True)
# While using a project URL, do not embed account identifiers into public files.
if (urlsplit(base).hostname or '').endswith('.github.io'):
    base = urlsplit(base).path.rstrip('/')
prefix = urlsplit(base).path.rstrip('/')+'/' 
md = MarkdownIt('commonmark', {'html': False, 'typographer': True}).enable('table')
name = '水镜手记'
motto = '网络潮流中的一浮萍'
icons = {
    'search':'<circle cx="10.5" cy="10.5" r="7.3"/><path d="m16 16 5 5"/>',
    'moon':'<path d="M20.6 14A9.2 9.2 0 0 1 10 3.4 9.1 9.1 0 1 0 20.6 14Z"/>',
    'sun':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    'right':'<path d="M3 12h17m-6-6 6 6-6 6"/>',
    'out':'<path d="M5 19 19 5M6 5h13v13"/>',
    'close':'<path d="M5 5l14 14M5 19 19 5"/>',
    'rss':'<path d="M4 4a16 16 0 0 1 16 16M4 10a10 10 0 0 1 10 10"/><circle cx="5.2" cy="18.8" r="1.3" fill="currentColor"/>',
    'back':'<path d="M21 12H4m6-6-6 6 6 6"/>',
}
def icon(key):
    return f'<svg aria-hidden="true" class="i i-{key}" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">{icons[key]}</svg>'

def put(path, s):
    p = out / path
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(s, encoding='utf-8')

for file in ['style.css','journal.js','landscape.webp','mark.svg']:
    shutil.copyfile(src/file, out/file)
shutil.copyfile(src/'newyear.html', out/'fireworks.html')
put('.nojekyll','')
put('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
posts = []
for p in sorted(src.glob('????-??-??-*.md'),reverse=True):
    slug = p.stem[11:]
    assert re.fullmatch(r'[a-z0-9-]+',slug)
    title, meta, prose = p.read_text('utf-8-sig').strip().split('\n\n',2)
    title=title.removeprefix('# ').strip()
    date=dt.date.fromisoformat(p.name[:10])
    kind=meta.split('·')[-1].strip()
    line=re.sub(r'[*_`#]|\[([^]]+)\]\([^)]+\)',r'\1',prose.split('\n')[0])
    summary=line[:76]+('…' if len(line)>76 else '')
    posts.append(dict(title=title,cat=kind,date=str(date),summary=summary,url='notes/'+slug+'/',content=md.render(prose),text=prose))
posts.append(dict(title='再放一场烟花',cat='互动',date='2026-12-23',summary='把潍坊一中 2024 年跨年夜的祝福，重新放回夜空。',url='fireworks.html',text='潍坊一中 跨年 烟花 祝福'))
posts.sort(key=lambda p:p['date'],reverse=True)
assert len({p['url'] for p in posts}) == len(posts)
oldposts=[
    ('2023 新年祝词','post/新年祝词/','2023-01-01'),
    ('新冠溯源信息汇总 2 · 宿主','post/新冠溯源信息汇总2/','2022-12-24'),
    ('新冠溯源信息汇总 1 · 流行病学调查','post/新冠溯源信息汇总1/','2022-12-23'),
    ('唯我学社','weiwoxueshe/',''),('关于旧博客','about/','2022-12-23'),
    ('潍坊一中跨年快乐','newyear.html',''),('爱你贴贴','Love.html','')
]
original = json.loads((legacy/'index.json').read_text('utf-8-sig'))
search = [{k:p[k] for k in ['title','url','cat','date','text']} for p in posts]
for title, path, date in oldposts:
    text=next((q.get('contents','') for q in original if q.get('title','').replace(' ','')==title.split(' · ')[0].replace(' ','')), '')
    search.append(dict(title=title,url='old/'+path,cat='旧博客',date=date,text=text))
put('search.js','window.journalData='+json.dumps(search,ensure_ascii=False).replace('<','\\u003c')+';')
pages = []
nav_links=[('首页',''),('归档','archive/'),('关于','about/'),('旧博客','old/')]
def page(path, heading, body, desc=motto,tab=None):
    root='../'*path.count('/') or './'
    if path=='404.html': root=prefix
    else: pages.append(path)
    title=(heading+' · ' if heading else '')+name
    nav=''
    for caption,href in nav_links:
        current=' aria-current="page"' if (tab if tab is not None else path)==href else ''
        nav+=f'<a href="{root+href}"{current}>{caption}{icon("out") if href=="old/" else ""}</a>'
    content=f'''<!DOCTYPE html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title>
<meta name="color-scheme" content="light dark">
<meta name="description" content="{esc(desc)}">
<meta property="og:title" content="{esc(title)}"><meta property="og:description" content="{esc(desc)}">
<meta property="og:image" content="{esc(base)}/landscape.webp">
<link rel="canonical" href="{esc(base)}/{quote(path)}">
<link rel="icon" href="{root}mark.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="{name}" href="{root}index.xml">
<script>try{{const t=localStorage.getItem('sj-theme');if(t)document.documentElement.dataset.mode=t}}catch{{}}</script>
<link rel="stylesheet" href="{root}style.css">
<script defer src="{root}search.js"></script><script defer src="{root}journal.js"></script>
</head><body data-root="{root}">
<a href="#main" class="skip">跳到正文</a>
<header class="top wrap">
<a class="brand" href="{root}" aria-label="水镜手记首页"><img width="38" height="38" alt="" src="{root}mark.svg">Shuijing</a>
<nav aria-label="主导航">{nav}</nav>
<div class="tools"><button type="button" id="find" aria-label="搜索文章" title="搜索文章 ( / )">{icon('search')}</button>
<button type="button" id="mode" aria-label="切换明暗主题" title="切换明暗主题">{icon('moon')}{icon('sun')}</button></div>
</header>
<main id="main">{body}</main>
<footer class="wrap"><span>© 2022 – {max(p['date'][:4] for p in posts)} Shuijing</span>
<div><a href="{root}about/">关于</a><a href="{root}index.xml" title="订阅文章">{icon("rss")} RSS</a></div></footer>
<dialog id="search" aria-label="搜索文章"><div class="bar">{icon('search')}<input id="query" type="search" aria-label="搜索文章和旧博客" placeholder="搜索文章和旧博客" autocomplete="off" autofocus><button aria-label="关闭搜索" id="close">{icon('close')}</button></div><p class="hint" aria-live="polite"></p><div class="hits"></div></dialog>
</body></html>'''
    put(path if path.endswith('.html') else path+'index.html',content)
def row(p,root='./'):
    return f'''<a class="entry" href="{root+p['url']}"><time datetime="{p['date']}">{p['date'].replace('-','.')}</time>
    <div><h3>{esc(p['title'])}</h3><p>{esc(p['summary'])}</p></div><span class="type">{esc(p['cat'])}</span>{icon('right')}</a>'''
home=f'''<div class="hero wrap"><img class="scene" fetchpriority="high" width="2172" height="724" src="./landscape.webp" alt="">
<div class="hero-text"><h1>{name}<span class="seal" aria-hidden="true">水鏡</span></h1><p>{motto}</p></div></div>
<section class="list inside"><div class="section-title"><h2>近作</h2><a href="./archive/">全部归档 {icon('right')}</a></div>
{''.join(row(p) for p in posts[:6])}</section>'''
page('', '', home)
for p in posts:
    if 'content' not in p: continue
    page(p['url'], p['title'], f'''<article class="reading"><a class="return" href="../../archive/">{icon('back')} 文章归档</a>
<h1>{esc(p['title'])}</h1><div class="byline"><time datetime="{p['date']}">{p['date'].replace('-','.')}</time><span>{esc(p['cat'])}</span></div>
<div class="prose">{p['content']}</div><div class="endmark">◆</div><a class="return" href="../../">{icon("back")} 返回首页</a></article>''',p['summary'])
archive='<section class="inside sub"><h1>归档</h1>'
for year in sorted({p['date'][:4] for p in posts},reverse=True):
    archive+=f'<h2>{year}</h2>'+''.join(row(p,'../') for p in posts if p['date'].startswith(year))
archive+=f'<h2>旧博客</h2><a class="oldline" href="../old/">回到最初的 Shuijing’s Blog {icon("out")}</a></section>'
page('archive/','归档',archive)
page('about/','关于',f'''<article class="reading about"><h1>关于水镜</h1>
<div class="prose"><p>你好，我是 Shuijing。</p>
<p>2022 年 12 月 21 日，我在这里开了一个博客。那时写在自我介绍里的“网络潮流中的一浮萍”，现在放在了首页。</p>
<p>这里收着一些随笔、整理过的资料和在浏览器里可以把玩的小作品。过去的文章和「唯我学社」也都留着，沿用当年 Hugo 和 Tokiwa 主题的样子。</p>
<p><a href="../old/">去旧博客看看 {icon('out')}</a></p>
<hr><p><a href="../index.xml">RSS 订阅</a></p></div></article>''')
page('404.html','未找到页面',f'<div class="reading"><h1>没有找到这一页</h1><p class="prose">也许它还留在<a href="{prefix}old/">旧博客</a>里。</p><a class="return" href="{prefix}">{icon("back")} 回到首页</a></div>')
feed=[]
for p in posts:
    dtm=dt.datetime.fromisoformat(p['date']).replace(tzinfo=dt.timezone(dt.timedelta(hours=8)))
    link=esc(base+'/'+quote(p['url']))
    feed.append(f'<item><title>{esc(p["title"])}</title><link>{link}</link><guid>{link}</guid><description>{esc(p["summary"])}</description><pubDate>{format_datetime(dtm)}</pubDate></item>')
put('index.xml',f'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>{name}</title><link>{esc(base)}/</link><description>{motto}</description>{"".join(feed)}</channel></rss>')
pages+=['fireworks.html','old/']+['old/'+p for _,p,__ in oldposts]
put('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+esc(base+'/'+quote(url))+'</loc></url>' for url in pages)+'</urlset>')
build_archive(legacy, out, base)
print('Generated',len(pages),'sitemap entries for',base)

