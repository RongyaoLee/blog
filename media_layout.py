"""Reserve space for locally published illustrations without decoding pixels."""
from html import escape
from pathlib import Path
import re


# Match the double-quoted, escaped tags emitted by MarkdownIt (raw HTML is off).
_IMAGE = re.compile(r'<img src="/mp-media/([a-zA-Z0-9_-]+\.webp)"(?=[\s/>])[^>]*>')
_PLACEHOLDER = re.compile(r' alt="(?:插图|图片)\s*\d*"')


def _webp_size(path):
    """Read the WebP canvas header for simple, lossless, or extended WebP."""
    try:
        with path.open('rb') as stream:
            header = stream.read(30)
    except OSError:
        return None
    if header[:4] != b'RIFF' or header[8:12] != b'WEBP':
        return None
    codec, data = header[12:16], header[20:]
    if codec == b'VP8X' and len(data) >= 10:
        w = 1 + int.from_bytes(data[4:7], 'little')
        h = 1 + int.from_bytes(data[7:10], 'little')
    elif codec == b'VP8L' and len(data) >= 5 and data[0] == 0x2f:
        bits = int.from_bytes(data[1:5], 'little')
        w, h = 1 + (bits & 0x3fff), 1 + ((bits >> 14) & 0x3fff)
    elif codec == b'VP8 ' and len(data) >= 10 and data[3:6] == b'\x9d\x01\x2a':
        w = int.from_bytes(data[6:8], 'little') & 0x3fff
        h = int.from_bytes(data[8:10], 'little') & 0x3fff
    else:
        return None
    return (w, h) if w and h else None


def prepare_images(markup, src, prefix, title):
    """Set loading policy and dimensions for just this post's mp-media stills."""
    directory = Path(src).resolve() / 'mp-media'
    base = escape(prefix.rstrip('/') + '/mp-media/', quote=True)
    number = 0

    def decorate(match):
        nonlocal number
        image = directory / match[1]
        if image.resolve().parent != directory:
            return match[0]
        number += 1
        attrs = ' decoding="async"'
        attrs += ' loading="eager" fetchpriority="high"' if number == 1 else ' loading="lazy"'
        size = _webp_size(image)
        if size:
            attrs += f' width="{size[0]}" height="{size[1]}"'
        tag = match[0].replace('src="/mp-media/', 'src="' + base, 1)
        if ' decoding="' in tag:
            return tag
        label = escape(f'《{title}》图 {number}', quote=True)
        tag = _PLACEHOLDER.sub(lambda _: f' alt="{label}"', tag, count=1)
        return tag.replace('<img ', '<img' + attrs + ' ', 1)

    return _IMAGE.sub(decorate, markup)
