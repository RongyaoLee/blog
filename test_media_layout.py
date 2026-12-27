"""Run from the source root with python -m unittest test_media_layout."""
from io import BytesIO
import unittest
from unittest.mock import patch
from pathlib import Path
from markdown_it import MarkdownIt
from media_layout import prepare_images


def chunk(codec, payload):
    body = b'WEBP' + codec + len(payload).to_bytes(4, 'little') + payload
    return b'RIFF' + len(body).to_bytes(4, 'little') + body


class LayoutTests(unittest.TestCase):
    def test_dimensions_order_caption_and_prefix(self):
        headers = {
            'a.webp': chunk(b'VP8 ', b'\0\0\0\x9d\x01\x2a\x80\x42\x70\x81'),
            'b.webp': chunk(b'VP8L', b'\x2f' + (999 | (1999 << 14)).to_bytes(4, 'little')),
            'c.webp': chunk(b'VP8X', b'\0\0\0\0\xff\x01\0\xff\x07\0'),
        }
        tmp = Path.cwd()
        with patch.object(Path, 'open', lambda path, mode: BytesIO(headers[path.name])):
            source = MarkdownIt('commonmark', {'html': False}).render(
                '![插图](/mp-media/a.webp)\n![图片 2](/mp-media/b.webp)\n![手绘星系](/mp-media/c.webp)')
            result = prepare_images(source, tmp, '/blog/', 'Q&A "1"')
            self.assertIn('width="640" height="368"', result)
            self.assertIn('width="1000" height="2000"', result)
            self.assertIn('width="512" height="2048"', result)
            self.assertEqual(result.count('loading="eager"'), 1)
            self.assertEqual(result.count('fetchpriority="high"'), 1)
            self.assertEqual(result.count('loading="lazy"'), 2)
            self.assertEqual(result.count('decoding="async"'), 3)
            self.assertEqual(result.count('src="/blog/mp-media/'), 3)
            self.assertIn('alt="《Q&amp;A &quot;1&quot;》图 2"', result)
            self.assertIn('alt="手绘星系"', result)

    def test_scope_and_missing_file(self):
        tmp = Path.cwd()
        with patch.object(Path, 'open', side_effect=FileNotFoundError):
            for src in ('/mp-media/../b.webp', '/mp-media/%2e%2e/b.webp', '/b.webp',
                        'https://example.org/mp-media/b.webp', '/mp-media/b.jpg'):
                original = f'<img src="{src}" alt="插图" />'
                self.assertEqual(prepare_images(original, tmp, '/', 'A'), original)
            tag = '<img src="/mp-media/missing.webp" alt="插图" />'
            preview = prepare_images(tag, tmp, '/', 'A')
            self.assertIn('src="/mp-media/missing.webp"', preview)
            self.assertNotIn('width=', preview)
            self.assertIn('alt="《A》图 1"', preview)
            self.assertEqual(prepare_images(preview, tmp, '/', 'A'), preview)


if __name__ == '__main__':
    unittest.main()
