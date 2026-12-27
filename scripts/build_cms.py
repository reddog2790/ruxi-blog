#!/usr/bin/env python3
"""Zero-dependency CMS builder for Dr. Ruxandra Constantina's static site.

Single source of truth:
  - content/posts/*.md      (all posts: new CMS + all 281 migrated Blogspot posts)
  - content/episodes/*.md   (all TV/YouTube/Facebook Reel episodes)
  - content/settings.json   (editable cabinet/clinic contact details)

Outputs:
  - articol/*.html          (generated static HTML page per published post; preserves legacy_file URLs)
  - articles-index.js       (merged newest-first index for Home pagination & articole.html)
  - episodes-data.js        (all episodes for Home & emisiuni.html)
  - sitemap.xml             (updated XML sitemap)
  - settings-override.js    (live contact settings loaded after data.js)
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
EPISODES_DIR = os.path.join(CONTENT_DIR, "episodes")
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
            val = list_match.group(1).strip()
            if (val.startswith('"') and val.endswith('"')) or (val.startswith("'") and val.endswith("'")):
                try:
                    val = json.loads(val) if val.startswith('"') else val[1:-1]
                except Exception:
                    val = val[1:-1]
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
        elif val.startswith('"') and val.endswith('"'):
            try:
                meta[key] = json.loads(val)
            except Exception:
                meta[key] = val[1:-1]
            current_list_key = None
        elif val.startswith("'") and val.endswith("'"):
            meta[key] = val[1:-1].replace("''", "'")
            current_list_key = None
        else:
            meta[key] = val
            current_list_key = None
    return meta, body


def normalize_rel_asset(url: str, for_article: bool = False) -> str:
    if not url:
        return ""
    url = str(url).strip()
    if url.startswith(("http://", "https://", "data:")):
        if url.startswith("http://") and any(d in url for d in ("blogspot.com", "googleusercontent.com", "bp.blogspot.com")):
            return "https://" + url[7:]
        return url
    clean = url.lstrip("/")
    return f"../{clean}" if for_article else clean


def inline_md(text: str) -> str:
    s = html_lib.escape(text, quote=False)

    def img_repl(m):
        alt = m.group(1)
        url = normalize_rel_asset(html_lib.unescape(m.group(2)).strip(), for_article=True)
        if not url:
            return ""
        return f'<img src="{html_lib.escape(url, quote=True)}" alt="{html_lib.escape(alt, quote=True)}" loading="lazy" />'

    s = re.sub(r"!\[([^\]]*)\]\(([^)\s]+)\)", img_repl, s)

    def link_repl(m):
        label = m.group(1)
        url = html_lib.unescape(m.group(2)).strip()
        if url.lower().startswith("javascript:"):
            return label
        ext = ' target="_blank" rel="noopener noreferrer"' if url.startswith("http") else ""
        return f'<a href="{html_lib.escape(url, quote=True)}"{ext}>{label}</a>'

    s = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link_repl, s)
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
        # Standalone image line
        img_only = re.match(r"^!\[([^\]]*)\]\(([^)\s]+)\)$", stripped)
        if img_only:
            flush_para()
            close_list()
            url = normalize_rel_asset(img_only.group(2).strip(), for_article=True)
            alt = img_only.group(1).strip()
            out.append(
                f'<p><img src="{html_lib.escape(url, quote=True)}" alt="{html_lib.escape(alt, quote=True)}" loading="lazy" /></p>'
            )
            continue
        # Standalone YouTube link from migrated embeds -> nice responsive video player
        yt_only = re.match(r"^\[Vezi video pe YouTube\]\(https?://(?:www\.)?youtube\.com/watch\?v=([a-zA-Z0-9_-]{11})\)$", stripped)
        if yt_only:
            flush_para()
            close_list()
            vid = yt_only.group(1)
            out.append(
                f'<div class="article-video-embed"><iframe src="https://www.youtube.com/embed/{vid}" '
                f'title="Video Dr. Ruxandra Constantina" loading="lazy" allowfullscreen></iframe></div>'
            )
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


def extract_youtube_id(url: str) -> str:
    if not url:
        return ""
    m = re.search(r"(?:youtube\.com/(?:watch\?v=|embed/|shorts/)|youtu\.be/)([a-zA-Z0-9_-]{11})", url)
    return m.group(1) if m else ""


def render_article_html(post, total_count, prev_post, next_post):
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

    prev_href = prev_post["filename"] if prev_post else ""
    next_href = next_post["filename"] if next_post else ""
    prev_html = (
        f'<a href="{html_lib.escape(prev_href, quote=True)}" class="article-pager__link">'
        f'<span class="article-pager__label">← Articol anterior</span>'
        f'<span class="article-pager__title">{html_lib.escape(prev_post["title"])}</span></a>'
        if prev_post else "<span></span>"
    )
    next_html = (
        f'<a href="{html_lib.escape(next_href, quote=True)}" class="article-pager__link article-pager__link--next">'
        f'<span class="article-pager__label">Articol următor →</span>'
        f'<span class="article-pager__title">{html_lib.escape(next_post["title"])}</span></a>'
        if next_post else "<span></span>"
    )

    canonical_url = post["legacyUrl"] or f"https://www.ruxandraconstantina.ro/{post['url']}"
    source_link = (
        f'<a href="{html_lib.escape(post["legacyUrl"], quote=True)}" target="_blank" rel="noopener noreferrer" class="link-arrow">'
        f'<span>Vezi sursa originală</span>'
        f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
        f'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg></a>'
        if post["legacyUrl"]
        else '<a href="../index.html#consultatii-online" class="link-arrow">Programează consultație →</a>'
    )

    schema_obj = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": post["title"],
        "datePublished": post["sortKey"][:19] if post["sortKey"] else post["isoDate"],
        "description": post["excerpt"],
        "inLanguage": "ro",
        "author": {"@type": "Person", "name": "Dr. Ruxandra Constantina", "url": "https://www.ruxandraconstantina.ro/"},
        "mainEntityOfPage": canonical_url,
    }
    if post["thumb"]:
        schema_obj["image"] = post["thumb"]
    schema_json = json.dumps(schema_obj, ensure_ascii=False).replace("</", "<\\/")

    return f"""<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{html_lib.escape(post["title"])} — Dr. Ruxandra Constantina</title>
  <meta name="description" content="{html_lib.escape(post["excerpt"], quote=True)}" />
  <link rel="canonical" href="{html_lib.escape(canonical_url, quote=True)}" />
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
        <a href="../emisiuni.html" class="nav__link">Emisiuni</a>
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
          {source_link}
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


def build_episodes():
    os.makedirs(EPISODES_DIR, exist_ok=True)
    episodes = []
    for fn in sorted(os.listdir(EPISODES_DIR)):
        if not fn.endswith(".md"):
            continue
        with open(os.path.join(EPISODES_DIR, fn), "r", encoding="utf-8") as f:
            meta, _ = parse_frontmatter(f.read())
        title = str(meta.get("title") or "").strip()
        url = str(meta.get("url") or "").strip()
        if not title or not url:
            continue
        date_label, year, _, iso_date = format_date(meta.get("date"))
        platform = str(meta.get("platform") or "").strip().lower()
        if not platform:
            if "facebook.com/reel" in url:
                platform = "facebook-reel"
            elif "facebook.com" in url:
                platform = "facebook-video"
            elif extract_youtube_id(url):
                platform = "youtube"
            else:
                platform = "other"

        yt_id = extract_youtube_id(url) if platform == "youtube" else ""
        thumb = normalize_rel_asset(str(meta.get("thumbnail") or "").strip(), for_article=False)
        if not thumb and yt_id:
            thumb = f"https://i.ytimg.com/vi/{yt_id}/hqdefault.jpg"

        episodes.append({
            "t": title,
            "d": date_label,
            "iso": iso_date,
            "y": year,
            "c": str(meta.get("category") or "Emisiune TV").strip(),
            "p": platform,
            "u": url,
            "yt": yt_id,
            "desc": str(meta.get("description") or "").strip(),
            "thumb": thumb,
            "f": bool(meta.get("featured")),
        })

    episodes.sort(key=lambda x: (1 if x["f"] else 0, x["iso"]), reverse=True)
    out_path = os.path.join(ROOT, "episodes-data.js")
    with open(out_path, "w", encoding="utf-8") as f:
        f.write("// Auto-generated from content/episodes/*.md by scripts/build_cms.py\n")
        f.write("window.SITE_EPISODES = ")
        json.dump(episodes, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print(f"Built {len(episodes)} episodes into episodes-data.js")
    return episodes


def main():
    os.makedirs(ARTICOL_DIR, exist_ok=True)
    os.makedirs(POSTS_DIR, exist_ok=True)

    build_settings_override()
    episodes = build_episodes()

    posts = []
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
        published_raw = str(meta.get("published") or "").strip()
        sort_key = published_raw if len(published_raw) >= 10 else f"{iso_date}T12:00:00+02:00"

        is_legacy = bool(meta.get("legacy"))
        cat_id = str(meta.get("category") or ("sanatate-verde" if is_legacy else "noutati")).strip()
        if cat_id not in CAT_LABELS:
            cat_id = "sanatate-verde"

        tags = meta.get("tags") if isinstance(meta.get("tags"), list) else []
        excerpt = str(meta.get("excerpt") or "").strip() or plain_excerpt(body_md)
        body_html = markdown_to_html(body_md)
        words = max(1, len(body_md.split()))
        read_minutes = max(1, round(words / 210))

        # Preserve exact legacy HTML filename if present so zero old links break!
        legacy_file = str(meta.get("legacy_file") or "").strip()
        if legacy_file and legacy_file.endswith(".html") and "/" not in legacy_file:
            filename = legacy_file
        else:
            base_slug = slugify(os.path.splitext(fn)[0] or title)
            filename = f"cms-{ym}-{base_slug}.html" if not base_slug.startswith(ym) else f"cms-{base_slug}.html"
        c = 2
        stem, ext = os.path.splitext(filename)
        while filename in used:
            filename = f"{stem}-{c}{ext}"
            c += 1
        used.add(filename)

        raw_img = str(meta.get("image") or "").strip()
        # Show top cover hero only for local curated covers or new CMS posts (avoids double image with inline legacy body)
        show_cover = (raw_img.startswith("/assets/") or raw_img.startswith("assets/") or (raw_img and not is_legacy))
        article_cover = normalize_rel_asset(raw_img, for_article=True) if show_cover else ""
        thumb = normalize_rel_asset(raw_img, for_article=False)

        posts.append({
            "title": title,
            "filename": filename,
            "url": f"articol/{filename}",
            "isoDate": iso_date,
            "sortKey": sort_key,
            "dateLabel": date_label,
            "year": year,
            "category": cat_id,
            "categoryLabel": CAT_LABELS[cat_id],
            "tags": tags,
            "excerpt": excerpt,
            "readMinutes": read_minutes,
            "bodyHtml": body_html,
            "articleCover": article_cover,
            "thumb": thumb,
            "isLegacy": is_legacy,
            "legacyUrl": str(meta.get("legacy_url") or "").strip(),
        })

    posts.sort(key=lambda p: (p["sortKey"], p["filename"]), reverse=True)
    total_count = len(posts)

    # Clear stale generated HTML pages not in current active set
    active_files = {p["filename"] for p in posts}
    for fn in os.listdir(ARTICOL_DIR):
        if fn.endswith(".html") and fn not in active_files:
            os.remove(os.path.join(ARTICOL_DIR, fn))

    # Write all HTML pages
    for i, post in enumerate(posts):
        prev_post = posts[i + 1] if i + 1 < total_count else None
        next_post = posts[i - 1] if i > 0 else None
        html_out = render_article_html(post, total_count, prev_post, next_post)
        with open(os.path.join(ARTICOL_DIR, post["filename"]), "w", encoding="utf-8") as f:
            f.write(html_out)

    index_items = [
        {
            "t": p["title"],
            "u": p["url"],
            "o": p["legacyUrl"] or f"https://www.ruxandraconstantina.ro/{p['url']}",
            "d": p["dateLabel"],
            "y": p["year"],
            "c": p["category"],
            "cl": p["categoryLabel"],
            "e": p["excerpt"],
            "r": p["readMinutes"],
            "i": p["thumb"],
            "g": p["tags"][:5],
            "l": 1 if p["isLegacy"] else 0,
        }
        for p in posts
    ]

    year_counts = {}
    for item in index_items:
        y = int(item.get("y", 2026))
        year_counts[y] = year_counts.get(y, 0) + 1

    with open(os.path.join(ROOT, "articles-index.js"), "w", encoding="utf-8") as f:
        f.write("// Auto-generated index from content/posts/*.md\n")
        f.write("window.ARCHIVE_POSTS = ")
        json.dump(index_items, f, ensure_ascii=False, separators=(",", ":"))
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
        "https://www.ruxandraconstantina.ro/emisiuni.html",
    ] + [f"https://www.ruxandraconstantina.ro/{item['u']}" for item in index_items]
    sitemap = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(f"  <url><loc>{html_lib.escape(u)}</loc></url>" for u in urls)
        + "\n</urlset>\n"
    )
    with open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8") as f:
        f.write(sitemap)

    legacy_n = sum(1 for p in posts if p["isLegacy"])
    new_n = total_count - legacy_n
    noutati_n = sum(1 for p in posts if p["category"] == "noutati")
    print(f"CMS build complete: {new_n} new + {legacy_n} legacy = {total_count} posts ({noutati_n} Noutăți), {len(episodes)} episodes")


if __name__ == "__main__":
    main()
