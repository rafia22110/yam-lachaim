#!/usr/bin/env python3
"""ממיר קובץ ייצוא של וורדפרס (WXR) לקבצי תוכן של האתר החדש.
שימוש:  python3 scripts/migrate-wordpress.py WordPress.xml
יוצר:  src/content/blog/*.md  ,  src/data/legacy.json
"""
import sys, re, json, os, urllib.parse, collections
from xml.etree import ElementTree as ET
from bs4 import BeautifulSoup, Comment
from markdownify import markdownify as md

SRC = sys.argv[1]
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ns = {'wp':'http://wordpress.org/export/1.2/','content':'http://purl.org/rss/1.0/modules/content/'}
ch = ET.parse(SRC).getroot().find('channel')
items = ch.findall('item')
T = lambda i,k: i.findtext(k, namespaces=ns) or ''

# --- מפת תמונות מובלטות ---
att = {T(i,'wp:post_id'): T(i,'wp:attachment_url') for i in items if T(i,'wp:post_type')=='attachment'}
def upath(url):
    """כתובת מלאה -> נתיב יחסי תחת /wp-content/uploads, בלי סיומת גודל (-724x1024)"""
    m = re.search(r'/wp-content/uploads/(.+)$', urllib.parse.unquote(url.split('?')[0]))
    if not m: return None
    return '/wp-content/uploads/' + re.sub(r'-\d+x\d+(?=\.\w+$)', '', m.group(1))
IMG_EXT = ('.png','.jpg','.jpeg','.webp','.gif')

PARASHOT = ['בראשית','נח','לך לך','וירא','חיי שרה','תולדות','ויצא','וישלח','וישב','מקץ','ויגש','ויחי','שמות','וארא','בא','בשלח','יתרו','משפטים','תרומה','תצוה','כי תשא','ויקהל','פקודי','ויקרא','צו','שמיני','שמני','תזריע','מצורע','אחרי','קדושים','אמור','בהר','בחקתי','במדבר','נשא','בהעלותך','שלח','קורח','חוקת','בלק','פינחס','פנחס','מטות','מוטות','מסעי','דברים','ואתחנן','עקב','ראה','שופטים','כי תצא','כי -תצא','כי תבוא','כי - תבוא','ניצבים','וילך','האזינו','וזאת הברכה']
HOLIDAYS = ['סוכות','ראש השנה','פסח','שבועות','חנוכה','פורים','יום כיפור','שמחת תורה','שבת הגדול','מגילת רות']

def clean_title(t):
    t = (t or '').strip().strip('"״“”\'').strip()
    return re.sub(r'\s+',' ',t)

def categorize(title, words, body):
    if 'פרשת' in title or any(title.strip(' "-') == p for p in PARASHOT): return 'פרשת השבוע'
    if any(h in title or h in body[:400] for h in HOLIDAYS): return 'חגים ומועדים'
    if words > 200: return 'הגות ומאמרים'
    return 'כללי'

def parse_content(html):
    html = re.sub(r'<!--.*?-->', '', html, flags=re.S)
    soup = BeautifulSoup(html, 'html.parser')
    imgs, yts, pdfs, media = [], [], [], []
    for t in soup.find_all('img'):
        p = upath(t.get('src','') or '')
        if p and p.lower().endswith(IMG_EXT) and p not in imgs: imgs.append(p)
    raw = str(soup)
    for m in re.finditer(r'(?:youtu\.be/|youtube\.com/(?:watch\?v=|embed/|shorts/))([\w-]{11})', raw):
        if m.group(1) not in yts: yts.append(m.group(1))
    for m in re.finditer(r'https?://[^\s"\'<>]+\.(pdf|mp4|mp3|wav|zip)\b', raw, flags=re.I):
        p = upath(m.group(0))
        if not p: continue
        (pdfs if m.group(1).lower()=='pdf' else media).append(p) if p not in pdfs+media else None
    for t in soup(['img','figure','script','style','iframe','svg','noscript','form','nav','button']): t.decompose()
    for t in soup.find_all(string=lambda s: s and re.fullmatch(r'\s*https?://\S+\s*', s)): t.extract()
    text = md(str(soup), heading_style='ATX', strip=['a'] if False else None)
    text = re.sub(r'\n{3,}', '\n\n', text).strip()
    text = re.sub(r'^\s*\[wpforms[^\]]*\]\s*$', '', text, flags=re.M).strip()
    return text, imgs, yts, pdfs, media

blog_dir = os.path.join(ROOT,'src','content','blog'); os.makedirs(blog_dir, exist_ok=True)
for f in os.listdir(blog_dir):
    if f.endswith('.md'): os.remove(os.path.join(blog_dir,f))
posts = [i for i in items if T(i,'wp:post_type')=='post' and T(i,'wp:status')=='publish']
posts.sort(key=lambda i: T(i,'wp:post_date'))
report = collections.Counter()
for n, i in enumerate(posts, 1):
    title = clean_title(i.findtext('title'))
    text, imgs, yts, pdfs, media = parse_content(T(i,'content:encoded'))
    if text.startswith('# '):                       # כותרת שנייה בתוך הגוף
        first, _, rest = text.partition('\n')
        if not re.search(r'[א-ת]', title): title = first[2:].strip(); text = rest.strip()
    if not re.search(r'[א-ת]', title): title = 'פוסט מ-' + T(i,'wp:post_date')[:10]
    words = len(text.split())
    thumb = None
    for m in i.findall('wp:postmeta', ns):
        if m.findtext('wp:meta_key', namespaces=ns)=='_thumbnail_id':
            thumb = upath(att.get(m.findtext('wp:meta_value', namespaces=ns), '') or '')
    cat = categorize(title, words, text)
    slug = urllib.parse.unquote(T(i,'wp:post_name'))
    fm = {'title': title, 'date': T(i,'wp:post_date')[:10], 'slug': slug, 'category': cat,
          'cover': thumb, 'pages': imgs, 'youtube': yts, 'pdf': pdfs, 'media': media,
          'wpId': int(T(i,'wp:post_id'))}
    lines = ['---'] + [f'{k}: {json.dumps(v, ensure_ascii=False)}' for k,v in fm.items()] + ['---', '', text, '']
    open(os.path.join(blog_dir, f'{n:03d}.md'), 'w', encoding='utf-8').write('\n'.join(lines))
    report[cat] += 1
print('posts:', len(posts), dict(report))

# --- עמודים ישנים (ארון הספרים, היסטוריה יהודית, היום) ---
pages = {urllib.parse.unquote(T(i,'wp:post_name')): i for i in items if T(i,'wp:post_type')=='page' and T(i,'wp:status')=='publish'}
def anchors(slug, keep=lambda h,t: True):
    soup = BeautifulSoup(T(pages[slug],'content:encoded'), 'html.parser'); out=[]
    for a in soup.find_all('a'):
        h, t = a.get('href',''), re.sub(r'\s+',' ',a.get_text()).strip()
        if h.startswith('http') and t and keep(h,t) and (t,h) not in [(x['title'],x['href']) for x in out]: out.append({'title':t,'href':h})
    return out

def tanakh():
    """ספרי התנ"ך מתוך אריחי הכריכות, מקובצים לתורה / נביאים / כתובים. מתקן קישורים שבורים בעמוד הישן."""
    FIX = {'ישעיהו':'t1001','עמוס':'t1501','נחום':'t1901','זכריה':'t2301','מלאכי':'t2401'}   # בעמוד הישן הצביעו על ספר אחר או חסרו
    RENAME = {"דיברי הימים א'":"דברי הימים א'"}
    soup = BeautifulSoup(T(pages['תנך-מלא'],'content:encoded'), 'html.parser')
    groups = [{'title':'תורה','items':[]}]
    for f in soup.find_all('figure'):
        name = re.sub(r'\s+',' ',f.get_text()).strip(); a = f.find('a'); href = a.get('href') if a else None
        if name in ('נבאים','נביאים'): groups.append({'title':'נביאים','items':[]}); continue
        if name == 'כתובים': groups.append({'title':'כתובים','items':[]}); continue
        if name in FIX: href = f'https://mechon-mamre.org/i/t/{FIX[name]}.htm'
        if href: groups[-1]['items'].append({'title':RENAME.get(name,name),'href':href})
    return groups
legacy = {
  'tanakh': tanakh(),
  'bavli': anchors('תלמוד-בבלי', lambda h,t: 'mechon-mamre' in h),
  'yerushalmi': anchors('תלמוד-ירושלמי', lambda h,t: 'mechon-mamre' in h) if 'תלמוד-ירושלמי' in pages else [],
  'mishna': anchors('שישה-סדרי-משנה', lambda h,t: 'mechon-mamre' in h),
  'rambam': anchors('משנה-תורה-הרמבם', lambda h,t: 'mechon-mamre' in h and '#' not in h),
}
if not legacy['yerushalmi']:
    for s,i in pages.items():
        if i.findtext('title')=='תלמוד ירושלמי': legacy['yerushalmi']=anchors(s, lambda h,t: 'mechon-mamre' in h)
hist = T(pages['services-2-3'],'content:encoded')
legacy['history_videos'] = list(dict.fromkeys(re.findall(r'youtu\.be/([\w-]{11})', hist)))
m = re.search(r'src="(https://lookerstudio[^"]+)"', T(pages['היום'],'content:encoded'))
legacy['today_embed'] = m.group(1) if m else None
os.makedirs(os.path.join(ROOT,'src','data'), exist_ok=True)
json.dump(legacy, open(os.path.join(ROOT,'src','data','legacy.json'),'w',encoding='utf-8'), ensure_ascii=False, indent=1)
print({k:(len(v) if isinstance(v,list) else v) for k,v in legacy.items()}, [len(g['items']) for g in legacy['tanakh']])
