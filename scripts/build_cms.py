#!/usr/bin/env python3
"""Zero-dependency CMS builder for Dr. Ruxandra Constantina's static site.

Reads:
  - content/posts/*.md        (new articles authored in Decap CMS)
  - content/legacy-index.json (the 281 imported Blogspot posts)
  - content/settings.json     (editable clinic/cabinet settings from Decap CMS)

Outputs:
  - articol/cms-*.html        (generated styled HTML page per published CMS post)
  - articles-index.js         (merged newest-first index for articole.html)
  - sitemap.xml               (updated sitemap with all pages)
  - settings-override.js      (live settings loaded right after data.js)
"""

import html as html_lib
import json
import os
import re
import unicodedata
from datetime import datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT_DIR = os.path.join(ROOT, "content")
POSTS_DIR = os.path.join(CONTENT_DIR, "posts")
LEGACY_INDEX = os.path.join(CONTENT_DIR, "legacy-index.json")
SETTINGS_JSON = os.path.join(CONTENT_DIR, "settings.json")
ARTICOL_DIR = os.path.join(ROOT, "articol")

RO_MONTHS = {
    1: "ianuarie", 2: "februarie", 3: "martie", 4: "aprilie",
    5: "mai", 6: "iunie", 7: "iulie", 8: "august",
    9: "septembrie", 10: "octombrie", 11: "noiembrie", 12: "decembrie",
}

CAT_LABELS = {
    "sanatate-verde": "Sănătate verde",
    "farmacia-verde": "Farmacia verde",
    "preventie": "Prevenție & Imunitate",
    "noutati": "Noutăți",
}


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFD", text or "")
    text = "".join(ch for ch in text if unicodedata.category(ch) != "Mn")
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", "-", text).strip("-")
    return text[:70].strip("-") or "articol"


def parse_frontmatter(raw: str):
    """Minimal YAML frontmatter parser (zero external dependencies)."""
    raw = raw.replace("\r\n", "\n")
    if not raw.startswith("---\n"):
        return {}, raw
    end = raw.find("\n---", 4)
    if end == -1:
        return {}, raw
    fm_text = raw[4:end]
    body = raw[end + 4:].lstrip("\n")

    meta = {}
    current_list_key = None
    for line in fm_text.splitlines():
        if not line.strip() or line.strip().startswith("#"):
            continue
        list_match = re.match(r"^\s*-\s+(.*)$", line)
        if list_match and current_list_key:
            val = list_match.group(1).strip().strip('"').strip("'")
            if val:
                meta.setdefault(current_list_key, []).append(val)
            continue
        kv = re.match(r"^([A-Za-z0-9_-]+):\s*(.*)$", line)
        if not kv:
            current_list_key = None
            continue
        key, val = kv.group(1), kv.group(2).strip()
        if val == "":
            meta[key] = []
            current_list_key = key
        elif val.startswith("[") and val.endswith("]"):
            inner = val[1:-1].strip()
            meta[key] = (
                [x.strip().strip('"').strip("'") for x in inner.split(",") if x.strip()]
                if inner else []
            )
            current_list_key = None
        elif val.lower() in ("true", "false"):
            meta[key] = val.lower() == "true"
            current_list_key = None
        else:
            meta[key] = val.strip('"').strip("'")
            current_list_key = None
    return meta, body


def inline_md(text: str) -> str:
    """Convert inline Markdown syntax safely to HTML."""
    # Escape raw HTML first to prevent XSS
    s = html_lib.escape(text, quote=False)
    # Images ![alt](url)
    def img_repl(m):
        alt = m.group(1)
        url = normalize_rel_asset(m.group(2).strip(), for_article=True)
        return f'<img src="{html_lib.escape(url, quote=True)}" alt="{html_lib.escape(alt, quote=True)}" loading="lazy" />'
    s = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", img_repl, s)
    # Links [label](url)
    def link_repl(m):
        label = m.group(1)
        url = m.group(2).strip()
        if url.lower().startswith("javascript:"):
            return label
        ext = ' target="_blank" rel="noopener noreferrer"' if url.startswith("http") else ""
        return f'<a href="{html_lib.escape(url, quote=True)}"{ext}>{label}</a>'
    s = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", link_repl, s)
    # Bold + Italic / Bold / Italic / Code
    s = re.sub(r"\*\*\*([^*]+)\*\*\*", r"<strong><em>\1</em></strong>", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"(?<!\*)\*([^*]+)\*(?!\*)", r"<em>\1</em>", s)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    return s


def markdown_to_html(md: str) -> str:
    lines = md.replace("\r\n", "\n").splitlines()
    out = []
    para = []
    list_type = None

    def flush_para():
        if para:
            out.append("<p>" + "<br />".join(inline_md(l) for l in para) + "</p>")
            para.clear()

    def close_list():
        nonlocal list_type
        if list_type:
            out.append(f"</{list_type}>")
            list_type = None

    for line in lines:
        stripped = line.strip()
        if not stripped:
            flush_para()
            close_list()
            continue
        if re.match(r"^-{3,}$|^\*{3,}$", stripped):
            flush_para()
            close_list()
            out.append("<hr />")
            continue
        h = re.match(r"^(#{1,4})\s+(.*)$", stripped)
        if h:
            flush_para()
            close_list()
            lvl = min(4, max(2, len(h.group(1))))
            out.append(f"<h{lvl}>{inline_md(h.group(2))}</h{lvl}>")
            continue
        if stripped.startswith("> "):
            flush_para()
            close_list()
            out.append(f"<blockquote><p>{inline_md(stripped[2:])}</p></blockquote>")
            continue
        ul = re.match(r"^[-*]\s+(.*)$", stripped)
        if ul:
            flush_para()
            if list_type != "ul":
                close_list()
                out.append("<ul>")
                list_type = "ul"
            out.append(f"<li>{inline_md(ul.group(1))}</li>")
            continue
        ol = re.match(r"^\d+\.\s+(.*)$", stripped)
        if ol:
            flush_para()
            if list_type != "ol":
                close_list()
                out.append("<ol>")
                list_type = "ol"
            out.append(f"<li>{inline_md(ol.group(1))}</li>")
            continue
        close_list()
        para.append(stripped)

    flush_para()
    close_list()
    return "\n".join(out)


def normalize_rel_asset(url: str, for_article: bool = False) -> str:
    if not url:
        return ""
    if url.startswith(("http://", "https://", "data:")):
        return url
    clean = url.lstrip("/")
    return f"../{clean}" if for_article else clean


def format_date(date_str: str):
    date_str = str(date_str or "").strip()
    try:
        dt = datetime.fromisoformat(date_str[:10])
        return f"{dt.day} {RO_MONTHS[dt.month]} {dt.year}", dt.year, f"{dt.year:04d}-{dt.month:02d}", dt.strftime("%Y-%m-%d")
    except Exception:
        now = datetime.now()
        return f"{now.day} {RO_MONTHS[now.month]} {now.year}", now.year, now.strftime("%Y-%m"), now.strftime("%Y-%m-%d")


def plain_excerpt(md: str, max_len: int = 175) -> str:
    txt = re.sub(r"!\[[^\]]*\]\([^)]+\)", " ", md)
    txt = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", txt)
    txt = re.sub(r"[#>*_`~]", " ", txt)
    txt = re.sub(r"\s+", " ", txt).strip()
    if len(txt) <= max_len:
        return txt
    return txt[:max_len].rsplit(" ", 1)[0].strip() + "…"


def render_cms_article_html(post, total_count, prev_post, next_post):
    cover_html = ""
    if post["articleCover"]:
        cover_html = (
            f'<figure class="article-page__cover">'
            f'<img src="{html_lib.escape(post["articleCover"], quote=True)}" alt="{html_lib.escape(post["title"], quote=True)}" />'
            f'</figure>'
        )
    tags_html = ""
    if post["tags"]:
        tags_html = (
            '<div class="tag-row" aria-label="Etichete articol">'
            + "".join(f'<span class="tag-chip">#{html_lib.escape(t)}</span>' for t in post["tags"][:8])
            + "</div>"
        )

    prev_href = prev_post["u"].replace("articol/", "") if prev_post else ""
    next_href = next_post["u"].replace("articol/", "") if next_post else ""
    prev_html = (
        f'<a href="{html_lib.escape(prev_href, quote=True)}" class="article-pager__link">'
        f'<span class="article-pager__label">← Articol anterior</span>'
        f'<span class="article-pager__title">{html_lib.escape(prev_post["t"])}</span></a>'
        if prev_post else "<span></span>"
    )
    next_html = (
        f'<a href="{html_lib.escape(next_href, quote=True)}" class="article-pager__link article-pager__link--next">'
        f'<span class="article-pager__label">Articol următor →</span>'
        f'<span class="article-pager__title">{html_lib.escape(next_post["t"])}</span></a>'
        if next_post else "<span></span>"
    )

    schema_obj = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": post["title"],
        "datePublished": post["isoDate"],
        "description": post["excerpt"],
        "inLanguage": "ro",
        "author": {"@type": "Person", "name": "Dr. Ruxandra Constantina", "url": "https://www.ruxandraconstantina.ro/"},
    }
    schema_json = json.dumps(schema_obj, ensure_ascii=False).replace("</", "<\\/")

    return f"""<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{html_lib.escape(post["title"])} — Dr. Ruxandra Constantina</title>
  <meta name="description" content="{html_lib.escape(post["excerpt"], quote=True)}" />
  <meta name="theme-color" content="#1F4A38" />
  <script>try{{var t=localStorage.getItem("rc-site-theme");if(t&&t!=="light")document.documentElement.setAttribute("data-theme",t);}}catch(e){{}}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="../styles.css" />
  <script type="application/ld+json">{schema_json}</script>
</head>
<body>
  <a href="#articol-continut" class="sr-only">Sari la conținutul articolului</a>
  <header class="site-header is-scrolled">
    <div class="container header__inner">
      <a href="../index.html" class="brand" aria-label="Dr. Ruxandra Constantina — Acasă">
        <span class="brand__mark" aria-hidden="true">RC</span>
        <span class="brand__text">
          <span class="brand__name">Dr. Ruxandra Constantina</span>
          <span class="brand__role">Medicină de Familie &amp; Apifitoterapie</span>
        </span>
      </a>
      <nav class="nav" aria-label="Navigație">
        <a href="../index.html" class="nav__link">Acasă</a>
        <a href="../index.html#servicii" class="nav__link">Servicii</a>
        <a href="../articole.html" class="nav__link is-active">Arhivă ({total_count})</a>
        <a href="../index.html#contact" class="nav__link">Contact</a>
      </nav>
      <div class="header__actions">
        <button type="button" class="theme-btn" data-theme-cycle aria-label="Schimbă tema"></button>
        <a href="../index.html#consultatii-online" class="btn btn--primary btn--sm">Consultație online</a>
      </div>
    </div>
  </header>

  <main id="articol-continut" class="article-page">
    <div class="container article-page__wrap">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="../index.html">Acasă</a>
        <span aria-hidden="true">/</span>
        <a href="../articole.html">Articole</a>
        <span aria-hidden="true">/</span>
        <a href="../articole.html?cat={html_lib.escape(post["category"], quote=True)}">{html_lib.escape(post["categoryLabel"])}</a>
      </nav>

      <article class="article-sheet">
        <header class="article-sheet__header">
          <div class="article-meta">
            <span class="cat-badge">{html_lib.escape(post["categoryLabel"])}</span>
            <span>{html_lib.escape(post["dateLabel"])}</span>
            <span>· {post["readMinutes"]} min citire</span>
            <span>· Dr. Ruxandra Constantina</span>
          </div>
          <h1 class="article-sheet__title">{html_lib.escape(post["title"])}</h1>
        </header>

        {cover_html}

        <div class="article-sheet__body">
          {post["bodyHtml"]}
        </div>

        {tags_html}

        <div class="article-sheet__disclaimer">
          <strong>Notă medicală:</strong> Informațiile prezentate au scop educativ și informativ și nu înlocuiesc consultul medical de specialitate. Pentru recomandări personalizate, <a href="../index.html#consultatii-online">programează o consultație</a> sau sună la <a href="tel:+40734410417"><strong>0734 410 417</strong></a>.
        </div>

        <footer class="article-sheet__footer">
          <a href="../articole.html" class="btn btn--secondary btn--sm">← Înapoi la arhiva de articole</a>
          <a href="../index.html#consultatii-online" class="link-arrow">Programează consultație →</a>
        </footer>
      </article>

      <nav class="article-pager" aria-label="Navigare între articole">
        {prev_html}
        {next_html}
      </nav>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-bottom">
        <span>© 2026 Dr. Ruxandra Constantina. Toate drepturile rezervate.</span>
        <span>Cabinet: <a href="tel:+40734410417">0734 410 417</a> · Clinică: <a href="tel:0219637">021 9637</a></span>
      </div>
    </div>
  </footer>
  <script src="../theme.js"></script>
</body>
</html>
"""


def build_settings_override():
    if not os.path.exists(SETTINGS_JSON):
        return
    with open(SETTINGS_JSON, "r", encoding="utf-8") as f:
        settings = json.load(f)
    clean = {k: str(v).strip() for k, v in settings.items() if isinstance(v, (str, int, float))}
    out_path = os.path.join(ROOT, "settings-override.js")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated from content/settings.json by scripts/build_cms.py\n")
        f.write("window.SITE_SETTINGS = ")
        json.dump(clean, f, ensure_ascii=False, indent=2)
        f.write(";\n")
    print("Updated settings-override.js")


def main():
    os.makedirs(ARTICOL_DIR, exist_ok=True)
    os.makedirs(POSTS_DIR, exist_ok=True)

    build_settings_override()

    # Load immutable legacy Blogspot snapshot
    with open(LEGACY_INDEX, "r", encoding="utf-8") as f:
        legacy_posts = json.load(f)

    # Remove previously generated cms-*.html files so deleted/draft posts vanish cleanly
    for fn in os.listdir(ARTICOL_DIR):
        if fn.startswith("cms-") and fn.endswith(".html"):
            os.remove(os.path.join(ARTICOL_DIR, fn))

    cms_posts = []
    used = set()
    for fn in sorted(os.listdir(POSTS_DIR)):
        if not fn.endswith(".md"):
            continue
        with open(os.path.join(POSTS_DIR, fn), "r", encoding="utf-8") as f:
            raw = f.read()
        meta, body_md = parse_frontmatter(raw)
        if meta.get("draft") is True:
            continue
        title = str(meta.get("title") or "").strip()
        if not title:
            continue
        date_label, year, ym, iso_date = format_date(meta.get("date"))
        cat_id = str(meta.get("category") or "sanatate-verde").strip()
        if cat_id not in CAT_LABELS:
            cat_id = "sanatate-verde"
        tags = meta.get("tags") if isinstance(meta.get("tags"), list) else []
        excerpt = str(meta.get("excerpt") or "").strip() or plain_excerpt(body_md)
        body_html = markdown_to_html(body_md)
        words = max(1, len(body_md.split()))
        read_minutes = max(1, round(words / 210))

        base_slug = slugify(os.path.splitext(fn)[0] or title)
        filename = f"cms-{ym}-{base_slug}.html" if not base_slug.startswith(ym) else f"cms-{base_slug}.html"
        c = 2
        while filename in used:
            filename = f"cms-{base_slug}-{c}.html"
            c += 1
        used.add(filename)

        raw_img = str(meta.get("image") or "").strip()
        cms_posts.append({
            "title": title,
            "filename": filename,
            "url": f"articol/{filename}",
            "isoDate": iso_date,
            "dateLabel": date_label,
            "year": year,
            "category": cat_id,
            "categoryLabel": CAT_LABELS[cat_id],
            "tags": tags,
            "excerpt": excerpt,
            "readMinutes": read_minutes,
            "bodyHtml": body_html,
            "articleCover": normalize_rel_asset(raw_img, for_article=True),
            "thumb": normalize_rel_asset(raw_img, for_article=False),
        })

    # Sort CMS posts newest first
    cms_posts.sort(key=lambda p: (p["isoDate"], p["filename"]), reverse=True)

    cms_index_items = [
        {
            "t": p["title"],
            "u": p["url"],
            "o": f"https://www.ruxandraconstantina.ro/{p['url']}",
            "d": p["dateLabel"],
            "y": p["year"],
            "c": p["category"],
            "cl": p["categoryLabel"],
            "e": p["excerpt"],
            "r": p["readMinutes"],
            "i": p["thumb"],
            "g": p["tags"][:5],
        }
        for p in cms_posts
    ]

    merged = cms_index_items + legacy_posts
    total_count = len(merged)

    # Render HTML pages for CMS posts with valid prev/next linking into merged list
    for i, post in enumerate(cms_posts):
        prev_post = merged[i + 1] if i + 1 < total_count else None
        next_post = merged[i - 1] if i > 0 else None
        html_out = render_cms_article_html(post, total_count, prev_post, next_post)
        with open(os.path.join(ARTICOL_DIR, post["filename"]), "w", encoding="utf-8") as f:
            f.write(html_out)

    # Compute year counts
    year_counts = {}
    for item in merged:
        y = int(item.get("y", 2026))
        year_counts[y] = year_counts.get(y, 0) + 1

    with open(os.path.join(ROOT, "articles-index.js"), "w", encoding="utf-8") as f:
        f.write("// Auto-generated index (Decap CMS + imported Blogspot archive)\n")
        f.write("window.ARCHIVE_POSTS = ")
        json.dump(merged, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
        f.write("window.ARCHIVE_YEARS = ")
        json.dump(
            [{"year": str(y), "count": cnt} for y, cnt in sorted(year_counts.items(), reverse=True)],
            f,
            ensure_ascii=False,
            separators=(",", ":"),
        )
        f.write(";\n")

    # Rebuild sitemap.xml
    urls = [
        "https://www.ruxandraconstantina.ro/",
        "https://www.ruxandraconstantina.ro/articole.html",
    ] + [f"https://www.ruxandraconstantina.ro/{item['u']}" for item in merged]
    sitemap = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(f"  <url><loc>{html_lib.escape(u)}</loc></url>" for u in urls)
        + "\n</urlset>\n"
    )
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(sitemap)

    print(f"CMS build complete: {len(cms_posts)} CMS posts + {len(legacy_posts)} legacy posts = {total_count} total")


if __name__ == "__main__":
    main()
