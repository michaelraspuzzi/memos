"""Builds index.html from llms.md.   Run:  python3 build.py

> text        a quote box. Wrap the key line in ==double equals== to highlight it.
source: ...   the small line under a box
~ text        a box for a summary in our own words (labeled so nobody mistakes it for a quote)
!video ID 3:00 5:25 Title      a YouTube clip that starts and stops at those times
!image file.png description    a picture from img/
@[Name](photo.jpg https://link)   a person, with their photo from img/
!demo writer {options}        a working model from widgets.js
```python ... ```              code
+ text        the one thing to remember, then a check that points somewhere next:
? question
- [x] right option | why it's right
- [ ] wrong option | why not, and what to try again
deeper: [link](https://...), where to go for more
? question | answer            a click-to-reveal question
!!! text      the green box
"""
import html, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sec = lambda t: sum(int(x) * 60**i for i, x in enumerate(reversed(t.split(':'))))

def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'@\[(.+?)\]\((\S+) (\S+?)\)', r'<span class="profile"><img src="img/\2" alt=""><a href="\3">\1</a></span>', s)
    s = re.sub(r'\[([^\]]+)\]\(((?:https?:|#)(?:[^()\s]|\([^)]*\))*)\)', r'<a href="\2">\1</a>', s)
    s = re.sub(r'==(.+?)==', r'<mark>\1</mark>', s)
    s = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', s)
    s = re.sub(r'(?<!\*)\*([^*\s][^*]*?)\*', r'<em>\1</em>', s)
    return re.sub(r'`(.+?)`', r'<span class="timeframe">\1</span>', s)

def code(src):
    out = html.escape(src, quote=False)
    return re.sub(r'(#.*)|("""[^"]*"""|"[^"\n]*")|\b(import|from|for|in|def|return)\b|(@\w+)',
        lambda m: f'<span class="{"c" if m[1] else "s" if m[2] else "k"}">{m[0]}</span>', out)

def video(arg):
    vid, a, b, title = arg.split(' ', 3)
    src = f'https://www.youtube.com/embed/{vid}?start={sec(a)}&amp;end={sec(b)}&amp;rel=0'
    return (f'<a class="video" href="https://www.youtube.com/watch?v={vid}&amp;t={sec(a)}s" data-src="{src}" data-title="{html.escape(title)}">'
            f'<img src="img/yt-{vid}.jpg" alt=""><i></i><span>{html.escape(title)}<br>Watch {a} to {b} on YouTube</span></a>'), sec(b) - sec(a)

def render(path):
    name = os.path.basename(path)
    lines = open(f'{HERE}/{path}.md').read().split('\n')
    out, i, n, watch, demos = [], 0, 0, 0, 0
    def take(p):
        nonlocal i
        got = []
        while i < len(lines) and lines[i].startswith(p): got.append(lines[i][len(p):].strip()); i += 1
        return got
    def image(l):
        f, alt = l[7:].split(' ', 1)
        return f'<figure{" class=wide" if f == "agg.png" else ""}><img src="img/{f}" alt="{html.escape(alt)}"></figure>'
    while i < len(lines):
        l = lines[i]
        if l.startswith('>'):
            box = []
            while i < len(lines) and lines[i].startswith(('>', '!image')):
                if lines[i].startswith('>'):
                    paras = '\n'.join(take('>')).split('\n\n')
                    box.append('<blockquote>' + ''.join('<p>' + inline(p).replace('\n', '<br>') + '</p>' for p in paras) + '</blockquote>')
                else: box.append(image(lines[i])); i += 1
            out.append('<div class="article">' + ''.join(box) + '</div>'); continue
        if l.startswith('```'):
            j = lines.index('```', i + 1); out.append('<pre class="code"><code>' + code('\n'.join(lines[i+1:j])) + '</code></pre>'); i = j + 1; continue
        if l.startswith('+ '):
            q, i = lines[i+1][2:], i + 2; opts = []
            for o in take('- ['): why = o[2:].strip().split(' | '); opts.append((o[0] == 'x', *why))
            more = lines[i][8:]; i += 1
            out.append(f'<div class="check"><p>👉&nbsp; Remember: {inline(l[2:])}</p><p>🤔&nbsp; Check yourself: {inline(q)}</p><div class="opts">'
                + ''.join(f'<button type="button" data-ok="{int(ok)}" data-why="{html.escape(why)}">{inline(t)}</button>' for ok, t, why in opts)
                + f'</div><div class="then" aria-live="polite" hidden><p class="why"></p><p class="path"><a class="next"></a><span>Go deeper: {inline(more)}</span></p></div></div>'); continue
        if l.startswith('- '): out.append('<ul>' + ''.join(f'<li>{inline(x)}</li>' for x in take('- ')) + '</ul>'); continue
        if re.match(r'\d\. ', l):
            items = []
            while re.match(r'\d\. ', lines[i]): items.append(lines[i][3:]); i += 1
            out.append('<ol>' + ''.join(f'<li>{inline(x)}</li>' for x in items) + '</ol>'); continue
        if l.startswith('|'):
            rows = [[inline(c.strip()) for c in r.rstrip('| ').split('|')] for r in take('|')]
            out.append('<table><tr>' + ''.join(f'<th>{c}</th>' for c in rows[0]) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows[1:]) + '</table>'); continue
        i += 1
        if not l.strip(): continue
        if l.startswith('# '): out.append(f'<h1>{inline(l[2:])}</h1>')
        elif l.startswith('## '): n += 1; out.append(f'<h2 id="{name}-{n}">{n}. {inline(l[3:])}</h2>')
        elif l.startswith('source: '): out.append(f'<p class="citation">{inline(l)}</p>')
        elif l.startswith('~ '): out.append(f'<div class="article short"><p><span>In short (our words)</span>{inline(l[2:])}</p></div>')
        elif l.startswith('!video '): v, s = video(l[7:]); watch += s; out.append(v)
        elif l.startswith('!demo '):
            w, _, o = l[6:].partition(' '); demos += 1
            out.append(f'<div class="demo" data-w="{w}" data-o="{html.escape(o or "{}")}"></div>')
        elif l.startswith('!image '): out.append(image(l))
        elif l.startswith('!!! '): out.append(f'<div class="congratulations-message"><p>{inline(l[4:])}</p></div>')
        elif l.startswith('? '): q, a = l[2:].split(' | '); out.append(f'<details><summary>🤔 {inline(q)}</summary><p>{inline(a)}</p></details>')
        else: out.append(f'<p>{inline(l)}</p>')
    body = '\n'.join(out)
    words = len(re.sub('<[^>]+>', ' ', re.sub('(?s)<pre.*?</pre>', '', body)).split())
    print(f'{name}: {watch/60:.1f} min of video + {words} words + {demos} demos = about {watch/60 + words/230 + demos*.75:.0f} min')
    return body

PLAY = "if(location.protocol.startsWith('http'))document.querySelectorAll('a.video').forEach(a=>{const f=document.createElement('iframe');f.className='video';f.src=a.dataset.src;f.title=a.dataset.title;f.loading='lazy';f.allow='encrypted-media; gyroscope; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';a.replaceWith(f)});"
CHECK = """document.querySelectorAll('.check').forEach(c=>{
  const then=c.querySelector('.then'),why=c.querySelector('.why'),next=c.querySelector('.next');
  let h=c.nextElementSibling;while(h&&h.tagName!=='H2')h=h.nextElementSibling;
  let d=c.previousElementSibling;while(d&&d.tagName!=='H2'&&!d.matches('.demo,.video'))d=d.previousElementSibling;
  if(d&&!d.id)d.id='try-'+Math.random().toString(36).slice(2,7);
  c.querySelectorAll('button').forEach(b=>b.onclick=()=>{
    const ok=b.dataset.ok==='1';c.querySelectorAll('button').forEach(x=>x.className=x===b?(ok?'right':'wrong'):'');
    why.innerHTML='<span></span> <span></span>';why.firstChild.textContent=ok?'Yes.':'Not quite.';why.lastChild.textContent=b.dataset.why;
    next.href='#'+(ok?h.id:d.id);next.textContent=ok?'Next: '+h.textContent.replace(/^\\d+\\. /,'')+' ↓':'Go back and look again ↑';then.hidden=false})});"""

def page(title, about, body, foot, root='', embed=True, scripts=''):
    up = '../' if embed else 'https://michaelraspuzzi.github.io/memos/syllabi/'
    if root: body = body.replace('src="img/', f'src="{root}img/')
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Syllabus 2.0 - Internet Playlist</title>
<meta name="claude:search" content="{about}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
{open(HERE + "/style.css").read()}</style></head><body>
<nav class="tabs" aria-label="Syllabi"><a href="{up}1.0/">1.0<i> - </i><span>Trad Text</span></a><a href="{up}2.0/" aria-current="page">2.0<i> - </i><span>Internet Playlist</span></a><a href="{up}3.0/">3.0<i> - </i><span>Generated Visuals</span></a></nav>
<main>{body}</main>
<footer>{foot}</footer>
<script>{{{PLAY if embed else ""}
{scripts}}}</script></body></html>'''

USV = '<a href="https://www.usv.com/writing/2018/11/looking-for-syllabus-2-0/">Looking For Syllabus 2.0</a>'
FOOT = f'Microsyllabi, inspired by USV’s {USV} by Dani Grant (2018). Yellow highlights are ours. Facts and links checked December 21, 2026.'
write = lambda p, t: open(p, 'w').write(t)
W = open(HERE + '/widgets.js').read()
llms = render('llms')
ABOUT = 'A 20-minute self-study guide to large language models (LLMs). A plain white page of numbered sections with short video clips, highlighted quotes, code, and small working demos: a tiny language model you can run, an agent loop, a context window, a price chart and a cost-of-electricity calculator. Each section ends with a question that points to what to do next. Also known as a microsyllabus, crash course or explainer.'
llm = lambda embed: page('How to think about LLMs', ABOUT, llms, FOOT, '', embed, W + '\nmount(document);\n' + CHECK)
write(f'{HERE}/index.html', llm(True))
if len(sys.argv) > 1: write(sys.argv[1], llm(False))  # claude.ai blocks YouTube players, so this copy keeps the clickable cards
