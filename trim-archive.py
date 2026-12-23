"""Optimize only the built /old/ copy. Run: python trim-archive.py public"""
import html
import io
import json
import re
import sys
from pathlib import Path
from tempfile import NamedTemporaryFile


def trim_css(data, classes):
    import tinycss2 as css

    def prune(rules):
        for rule in rules:
            if rule.type == "error":
                raise ValueError(rule.message)
            if rule.type == "qualified-rule":
                # CSS tokens decode escaped Tailwind names, e.g. .md\:w-2\/5.
                # Only drop a selector with a required, absent leading class.
                # Leave comma lists, compound theme roots and pseudo functions intact.
                p = rule.prelude
                if (len(p) >= 2 and p[0] == "." and p[1].type == "ident"
                        and p[1].value not in classes and "," not in p):
                    continue
            elif (rule.type == "at-rule" and rule.content is not None
                  and rule.lower_at_keyword in {"media", "supports", "layer", "container"}):
                nested = css.parse_rule_list(rule.content, skip_whitespace=True, skip_comments=True)
                rule.content = list(prune(nested))
                if not rule.content:
                    continue
            yield rule

    source = data.decode("utf-8-sig")
    rules = css.parse_stylesheet(source, skip_comments=True, skip_whitespace=True)
    result = css.serialize(list(prune(rules)))
    for name in ("font-serif", "font-light", "text-gray-700", "md:sticky", "md:w-2/5"):
        selector = "." + css.serialize_identifier(name)
        if selector in source and selector not in result:
            raise ValueError(f"Lost selector {selector}")
    if not result or result.count("@font-face") != source.count("@font-face"):
        raise ValueError("Missing rules or font declarations")
    return result.encode()


def trim_font(data, chars):
    from fontTools import subset
    from fontTools.ttLib import TTFont

    font = TTFont(io.BytesIO(data), recalcTimestamp=False)
    needed = set(font.getBestCmap()).intersection(map(ord, chars))
    if font.flavor != "woff2" or len(needed) < 100:
        raise ValueError("Unexpected source font or insufficient archive text")
    options = subset.Options()
    options.layout_features = ["*"]
    worker = subset.Subsetter(options=options)
    worker.populate(unicodes=needed)
    worker.subset(font)
    out = io.BytesIO()
    font.save(out)
    out.seek(0)
    check = TTFont(out)
    if check.flavor != "woff2" or needed.difference(check.getBestCmap()):
        raise ValueError("WOFF2 coverage check failed")
    return out.getvalue()


def optimize(path, transform, arg):
    temp = None
    try:
        data = path.read_bytes()
        result = transform(data, arg)
        if 0 < len(result) < len(data):
            with NamedTemporaryFile(dir=path.parent, delete=False) as f:
                temp = Path(f.name)
                f.write(result)
            temp.chmod(path.stat().st_mode)
            temp.replace(path)
        print(f"{path.name}: {len(data):,} -> {path.stat().st_size:,} bytes")
    except Exception as exc:
        print(f"Archive optimization skipped for {path.name}: {exc}")
    finally:
        if temp:
            temp.unlink(missing_ok=True)


def compact_pages(root, pages, chars):
    """Share a tiny title font set across short archive listings."""
    short = {}
    for page in pages:
        source = page.read_text(encoding="utf-8")
        if "noto-serif-sc-v7" not in source:
            continue
        visible = re.sub(r"<(script|style)\b.*?</\1>", "", source, flags=re.S | re.I)
        visible = html.unescape(re.sub(r"<[^>]+>", "", visible))
        if len(visible.split()) < 170 and len("".join(visible.split())) < 620:
            short[page] = source
            chars.update(visible)
            for value in re.findall(r'(?:alt|placeholder)="([^"]*)"', source):
                chars.update(html.unescape(value))
    if not short:
        return
    for item in json.loads((root / "index.json").read_text(encoding="utf-8")):
        chars.update(item.get("title", ""))
    chars.update("加载失败，请重试未找到文章搜索旧博客")
    for weight in ("300", "regular", "500"):
        full = root / "fonts" / f"noto-serif-sc-v7-latin_chinese-simplified-{weight}.woff2"
        small = full.with_name(f"list-{weight}.woff2")
        data = trim_font(full.read_bytes(), chars)
        if len(data) >= full.stat().st_size:
            continue
        small.write_bytes(data)
        print(f"{small.name}: {len(data):,} bytes for {len(short)} listings")
        for page, source in short.items():
            short[page] = source.replace(full.name, small.name)
    for page, source in short.items():
        page.write_text(source, encoding="utf-8")


def main(public):
    root = public / "old"
    read = lambda p: p.read_text(encoding="utf-8-sig")
    pages = list(root.rglob("*.html"))
    if root / "index.html" not in pages:
        raise ValueError("Missing old/index.html")
    text = "\n".join(map(read, pages))
    text += "\n" + json.dumps(json.loads(read(root / "index.json")), ensure_ascii=False)
    text += "\n" + "\n".join(read(p) for p in public.rglob("*.html") if root not in p.parents)
    text = html.unescape(text)
    classes = set(re.findall(r"[\w:!./%-]+", text)) | {"dark", "light", "group", "peer"}
    # Also cover bracketed utility names and compact, unquoted HTML attributes.
    for attr in re.finditer(r"""\bclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))""", text, re.I):
        classes.update(attr[1].split() if attr[1] else (attr[2] or attr[3] or "").split())
    common = set(map(chr, range(32, 127))) | set("　。！？，、：；「」『』“”‘’…—·©←→")
    chars = set(text) | common
    print(f"Archive: {len(pages)} pages, {len(chars)} distinct characters")
    optimize(root / "dist/app.css", trim_css, classes)
    for weight in ("300", "regular", "500"):
        path = root / "fonts" / f"noto-serif-sc-v7-latin_chinese-simplified-{weight}.woff2"
        optimize(path, trim_font, chars)
    compact_pages(root, pages, common)


if __name__ == "__main__":
    try:
        main(Path(sys.argv[1]))
    except Exception as exc:
        print(f"Archive optimization skipped: {exc}")
