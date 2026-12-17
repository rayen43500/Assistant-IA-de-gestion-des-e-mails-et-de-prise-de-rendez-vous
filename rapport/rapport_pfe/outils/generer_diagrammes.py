"""Génère les 29 diagrammes de conception du cahier de prompts.

Pour chaque diagramme : diagrammes/<nom>.tex (TikZ), diagrammes/<nom>.puml (PlantUML),
images/conception/<nom>.png et images/conception/<nom>.pdf.

Usage : python outils/generer_diagrammes.py [numéro ...]
"""
import re, shutil, subprocess, sys, tempfile
from pathlib import Path

RAPPORT = Path(__file__).resolve().parent.parent
TEXDIR, IMGDIR = RAPPORT / "diagrammes", RAPPORT / "images" / "conception"
DIAGS = {}

STYLE = r"""%% Styles communs des diagrammes de conception (fond blanc, traits noirs, gris clair)
\tikzset{
  dboite/.style={draw,thick,rounded corners=4pt,align=center,text width=3.6cm,minimum height=1.15cm,inner sep=3pt,fill=black!4},
  ddec/.style={draw,thick,diamond,aspect=1.8,align=center,inner sep=1pt,fill=white,font=\scriptsize},
  dfus/.style={draw,thick,diamond,minimum size=0.5cm,inner sep=0pt,fill=white},
  dbarre/.style={fill=black,inner sep=0pt,minimum width=1.3mm},
  dini/.style={circle,fill=black,minimum size=3.4mm,inner sep=0pt},
  dfin/.style={circle,draw,thick,fill=black,minimum size=3.6mm,inner sep=0pt,double=white,double distance=0.8mm},
  dfl/.style={-{Stealth[length=2mm]},thick},
  dlab/.style={font=\scriptsize,fill=white,inner sep=1.5pt,align=center},
  duc/.style={draw,ellipse,thick,align=center,minimum width=4.6cm,minimum height=0.95cm,inner sep=1pt,fill=black!4},
  dsys/.style={draw,rectangle,thick,align=center,minimum width=2.5cm,minimum height=1.2cm,inner sep=3pt,fill=white},
  dinc/.style={-{Stealth[length=2mm]},dashed},
  dcls/.style={draw,thick,rectangle split,rectangle split parts=2,text width=5.3cm,align=left,inner sep=3pt,fill=white,anchor=north,font=\scriptsize},
  dmult/.style={font=\scriptsize,inner sep=2pt},
  dpart/.style={draw,thick,align=center,minimum height=0.75cm,inner xsep=5pt,fill=black!4},
  dbar/.style={draw,fill=white},
  dsync/.style={-{Triangle[length=2mm,width=1.8mm]}},
  dasync/.style={-{Straight Barb[length=1.6mm,width=1.8mm]}},
  dret/.style={-{Straight Barb[length=1.6mm,width=1.8mm]},dashed},
  dmsg/.style={font=\footnotesize,fill=white,inner sep=1pt,anchor=south}}
"""

PUML_STYLE = """skinparam backgroundColor white
skinparam shadowing false
skinparam defaultFontName Arial
skinparam defaultFontColor black
skinparam ArrowColor black
"""


def tex(s):
    for a, b in (("&", r"\&"), ("%", r"\%"), ("#", r"\#"), ("_", r"\_"), ("{", r"\{"), ("}", r"\}"), ("…", r"\ldots{}")):
        s = s.replace(a, b)
    s = re.sub(r"(?<! ):(?=\S)", lambda m: r"\string:", s)   # pas d'espace ajoutée par babel
    return s.replace("\n", r"\\")


def add(num, slug, tikz, puml):
    DIAGS[num] = (f"{num:02d}_{slug}", tikz.strip("\n"), puml.strip("\n") + "\n")


# ---------------------------------------------------------------- séquences
def sequence(num, slug, participants, corps):
    """participants : noms (préfixe 'actor ' pour un humain) ; corps : syntaxe du cahier."""
    noms = [(p[6:] if p.startswith("actor ") else p) for p in participants]
    acteur = [p.startswith("actor ") for p in participants]
    alias = [re.sub(r" \(.*\)$", "", n) for n in noms]
    ev = []
    for l in (x.strip() for x in corps.strip().splitlines()):
        m = re.match(r"(.+?) (-->|->>|->) (.+?) : (.+)$", l)
        if m and m[1] in alias and m[3] in alias:
            ev.append(("msg", alias.index(m[1]), m[2], alias.index(m[3]), m[4]))
        else:
            mot, _, reste = l.partition(" ")
            assert mot in ("alt", "loop", "else", "end"), l
            ev.append((mot, reste))
    # activations : de l'appel reçu jusqu'au dernier envoi précédant l'appel suivant
    act = []
    msgs = [(i, e) for i, e in enumerate(ev) if e[0] == "msg"]
    for p in range(len(noms)):
        if acteur[p]:
            continue
        ouvre = [i for i, e in msgs if e[3] == p and e[1] != p and e[2] != "-->"]
        if msgs[0][1][1] == p:
            ouvre.insert(0, msgs[0][0])
        for k, i in enumerate(ouvre):
            borne = ouvre[k + 1] if k + 1 < len(ouvre) else len(ev)
            if msgs[0][1][1] == p:          # participant initiateur : une seule barre
                if k: break
                envois = [j for j, e in msgs if p in (e[1], e[3])]
            else:
                envois = [j for j, e in msgs if i < j < borne and e[1] == p]
            act.append((p, i, max(envois) if envois else None))
    # abscisses : plus long chemin sous les contraintes de largeur des libellés
    lg = lambda s: 0.162 * len(s) + 0.07 * sum(c.isupper() or c == '_' for c in s)
    x = [0.0] * len(noms)
    cont = [(a, a + 1, (lg(noms[a]) + lg(noms[a + 1])) / 2 + 0.9) for a in range(len(noms) - 1)]
    for _, e in msgs:
        a, b = sorted((e[1], e[3]))
        cont.append((a, b, lg(e[4]) + 0.75) if a != b else (a, a + 1, lg(e[4]) + 1.0))
    for b in range(1, len(noms)):
        x[b] = max([x[a] + w for a, c, w in cont if c == b])
    # ordonnées
    y, Y, frag, pile = -0.35, {}, [], []
    for i, e in enumerate(ev):
        if e[0] == "msg":
            y -= 0.62; Y[i] = y
            for f in pile: f["p"] |= {e[1], e[3]}; f["self"] |= {(e[1], lg(e[4]))} if e[1] == e[3] else set()
            if e[1] == e[3]: y -= 0.3
        elif e[0] in ("alt", "loop"):
            y -= 0.4
            f = dict(t=e[0], g=e[1], y0=y, p=set(), self=set(), sep=[], n=len(pile)); pile.append(f); frag.append(f)
            y -= 0.5
        elif e[0] == "else":
            y -= 0.3; pile[-1]["sep"].append((y, e[1])); y -= 0.42
        else:
            y -= 0.3; pile.pop()["y1"] = y
    bas = y - 0.5
    o = [r"\begin{tikzpicture}[font=\footnotesize]"]
    for k, n in enumerate(noms):
        o.append(rf"  \draw[dashed,gray] ({x[k]:.2f},0) -- ({x[k]:.2f},{bas:.2f});")
        if acteur[k]:
            o.append(rf"  \pic at ({x[k]:.2f},1.05) {{acteur}}; \node[below,fill=white,inner sep=1.5pt] at ({x[k]:.2f},0.45) {{{tex(n)}}};")
        else:
            o.append(rf"  \node[dpart] at ({x[k]:.2f},0.38) {{{tex(n)}}};")
    prof = max((f["n"] for f in frag), default=0)
    # marge gauche : les gardes ne doivent pas masquer la première barre d'activation
    libre = x[1] if acteur[0] else 0
    base = max([0.75] + [0.145 * len(t) + 0.28 * f["n"] + ((1.35 if f["t"] == "loop" else 0.95) if k == 0 else 0.4) - libre
                         for f in frag for k, t in enumerate([f["g"]] + [s[1] for s in f["sep"]])])
    def stub(i): return Y[i] - 0.32
    for p, i, j in act:
        fin = stub(i) if j is None else Y[j] - (0.32 if ev[j][1] == ev[j][3] else 0.08)
        o.append(rf"  \draw[dbar] ({x[p]-0.11:.2f},{Y[i]+0.08:.2f}) rectangle ({x[p]+0.11:.2f},{fin:.2f});")
    for f in frag:
        m = 0.75 + 0.28 * (prof - f["n"])
        pg = min(f["p"])
        g = x[pg] - (base + 0.28 * (prof - f["n"]) if pg == 0 else m)
        d = max([x[p] for p in f["p"]] + [x[p] + w + 0.1 for p, w in f["self"]]) + m - 0.2
        o.append(rf"  \draw[thick] ({g:.2f},{f['y0']:.2f}) rectangle ({d:.2f},{f['y1']:.2f});")
        o.append(rf"  \node[draw,thick,anchor=north west,fill=black!8,font=\scriptsize\bfseries,inner sep=2.5pt] (t) at ({g:.2f},{f['y0']:.2f}) {{{f['t']}}};")
        o.append(rf"  \node[anchor=west,fill=white,font=\scriptsize,inner sep=1.5pt] at ([xshift=3pt]t.east) {{[{tex(f['g'])}]}};")
        for ys, t in f["sep"]:
            o.append(rf"  \draw[thick,dashed] ({g:.2f},{ys:.2f}) -- ({d:.2f},{ys:.2f});")
            o.append(rf"  \node[anchor=north west,fill=white,font=\scriptsize,inner sep=1.5pt] at ({g+0.1:.2f},{ys-0.05:.2f}) {{[{tex(t)}]}};")
    actif = lambda p, i: any(q == p and a <= i and (i <= (b if b is not None else a)) for q, a, b in act)
    for i, (_, a, fl, b, t) in msgs:
        yy = Y[i]
        if a == b:
            x0 = x[a] + (0.11 if actif(a, i) else 0)
            o.append(rf"  \draw[dsync] ({x0:.2f},{yy:.2f}) -- ++(0.45,0) -- ++(0,-0.26) -- ({x0:.2f},{yy-0.26:.2f});")
            o.append(rf"  \node[font=\footnotesize,fill=white,inner sep=1pt,anchor=west] at ({x0+0.52:.2f},{yy-0.13:.2f}) {{{tex(t)}}};")
            continue
        s = 1 if b > a else -1
        x0 = x[a] + s * (0.11 if actif(a, i) else 0); x1 = x[b] - s * (0.11 if actif(b, i) else 0)
        st = {"->": "dsync", "->>": "dasync", "-->": "dret"}[fl]
        # flèche longue : libellé dans le premier intervalle libre, pour ne pas couvrir une barre
        pos = 0.5
        if abs(b - a) > 1:
            v = x[a + s]
            if lg(t) + 0.3 < abs(v - x0): pos = abs(v - x0) / 2 / abs(x1 - x0)
        o.append(rf"  \draw[{st}] ({x0:.2f},{yy:.2f}) -- node[dmsg,yshift=1pt,pos={pos:.2f}] {{{tex(t)}}} ({x1:.2f},{yy:.2f});")
    o.append(r"\end{tikzpicture}%")
    # PlantUML
    ids = [f"P{k}" for k in range(len(noms))]
    q = ["@startuml", PUML_STYLE.strip(), "skinparam sequenceMessageAlign center", "hide footbox", ""]
    q += [f'{"actor" if acteur[k] else "participant"} "{n}" as {ids[k]}' for k, n in enumerate(noms)] + [""]
    if msgs[0][1][1] in [p for p, _, _ in act]:
        pass
    for i, e in enumerate(ev):
        if e[0] == "msg":
            av = [f"activate {ids[p]}" for p, a, _ in act if a == i and p == e[1]]
            q += av + [f"{ids[e[1]]} {e[2]} {ids[e[3]]} : {e[4]}"]
            q += [f"activate {ids[p]}" for p, a, _ in act if a == i and p != e[1]]
            q += [f"deactivate {ids[p]}" for p, a, b in act if (b if b is not None else a) == i]
        else:
            q.append(" ".join(x for x in e if x))
    add(num, slug, "\n".join(o), "\n".join(q + ["@enduml"]))


# ---------------------------------------------------------------- cas d'utilisation
def cas(num, slug, systeme, cadre, acteurs, ucs, liens, includes, herite=()):
    """acteurs : id -> (nom, x, y, 'h'|'s') ; ucs : id -> (texte, x, y) ; includes : (a, ancreA, b, ancreB) ;
    herite : (acteur spécialisé, acteur général), l'un au-dessus de l'autre."""
    o = [r"\begin{tikzpicture}[font=\footnotesize]"]
    x0, y0, x1, y1 = cadre
    o.append(rf"  \draw[thick] ({x0},{y0}) rectangle ({x1},{y1});")
    o.append(rf"  \node[anchor=north,font=\small\bfseries] at ({(x0+x1)/2:.2f},{y0-0.12:.2f}) {{{tex(systeme)}}};")
    for k, (n, x, y, t) in acteurs.items():
        if t == "h":
            o.append(rf"  \pic at ({x},{y}) {{acteur}}; \node[below] at ({x},{y-0.55:.2f}) {{{tex(n)}}};")
        else:
            o.append(rf"  \node[dsys] ({k}) at ({x},{y}) {{«système»\\\textbf{{{tex(n)}}}}};")
    for k, (t, x, y) in ucs.items():
        o.append(rf"  \node[duc] ({k}) at ({x},{y}) {{{tex(t)}}};")
    for a, us in liens.items():
        _, x, y, t = acteurs[a]
        for u in us:
            g = x < ucs[u][1]
            dep = f"({a}.{'east' if g else 'west'})" if t == "s" else f"({x + (0.35 if g else -0.35):.2f},{y})"
            o.append(rf"  \draw {dep} -- ({u}.{'west' if g else 'east'});")
    for a, b in herite:
        (_, xa, ya, _), (_, xb, yb, _) = acteurs[a], acteurs[b]
        ya, yb = (ya - 1.05, yb + 0.72) if ya > yb else (ya + 0.72, yb - 1.05)
        o.append(rf"  \draw[-{{Triangle[open,length=3mm,width=3mm]}},thick] ({xa},{ya:.2f}) -- ({xb},{yb:.2f});")
    for a, aa, b, ab in includes:
        o.append(rf"  \draw[dinc] ({a}{aa}) -- node[dlab]{{«include»}} ({b}{ab});")
    o.append(r"\end{tikzpicture}%")
    milieu = (x0 + x1) / 2
    q = ["@startuml", "left to right direction", PUML_STYLE.strip(),
         "skinparam usecase {\n  BackgroundColor #F5F5F5\n  BorderColor black\n}",
         "skinparam rectangle {\n  BackgroundColor white\n  BorderColor black\n}", ""]
    decl = lambda k, v: (f'actor "{v[0]}" as {k}' if v[3] == "h" else f'rectangle "{v[0]}" as {k} <<système>>')
    q += [decl(k, v) for k, v in acteurs.items() if v[1] < milieu] + ["", f'rectangle "{systeme}" {{']
    q += ['  usecase "%s" as %s' % (t.replace("\n", "\\n"), k) for k, (t, _, _) in ucs.items()] + ["}", ""]
    q += [decl(k, v) for k, v in acteurs.items() if v[1] >= milieu] + [""]
    for a, us in liens.items():
        q += [f"{a} -- {u}" if acteurs[a][1] < milieu else f"{u} -- {a}" for u in us]
    q += [f"{a} --|> {b}" for a, b in herite]
    q += [""] + [f"{a} ..> {b} : <<include>>" for a, _, b, _ in includes] + ["@enduml"]
    add(num, slug, "\n".join(o), "\n".join(q))


# ---------------------------------------------------------------- classes
def classes(num, slug, cl, assoc):
    """cl : nom -> (x, y, 'a : T|b : T', méthodes) ; assoc : (A, mA, mB, B, libellé, tracé, options)."""
    o = [r"\begin{tikzpicture}[font=\scriptsize]"]
    for n, (x, y, at, me) in cl.items():
        x = round(x * 1.04, 2)
        corps = r"\\ ".join(tex(a) for a in at.split("|"))
        parts = 3 if me else 2
        o.append(rf"  \node[dcls,rectangle split parts={parts}] ({n}) at ({x},{y}) {{\centering\textbf{{{n}}}\nodepart{{second}} {corps}"
                 + (rf"\nodepart{{third}} {tex(me)}" if me else "") + "};")
    for A, ma, mb, B, lib, tr, op in assoc:
        comp = ma == "comp"
        st = "{Diamond[length=3mm,width=2mm,fill=black]}-" if comp else ""
        ma_ = "" if comp else ma
        l = rf"\textit{{{tex(lib)}}}" if lib else ""
        if tr == "h":       # A à gauche de B
            dy = op.get("dy", 1.0); sens = op.get("ref", A)
            a, b = rf"([yshift=-{dy}cm]{sens}.north -| {A}.east)", rf"([yshift=-{dy}cm]{sens}.north -| {B}.west)"
            o.append(rf"  \draw[{st}] {a} -- node[dmult,below]{{{l}}} {b};")
            o.append(rf"  \node[dmult,anchor=south west] at {a} {{{ma_}}}; \node[dmult,anchor=south east] at {b} {{{mb}}};")
        elif tr == "v":     # A au-dessus de B
            dx = op.get("dx", 0)
            a, b = f"([xshift={dx}cm]{A}.south)", f"([xshift={dx}cm]{B}.north)"
            o.append(rf"  \draw[{st}] {a} -- node[dmult,right]{{{l}}} {b};")
            o.append(rf"  \node[dmult,anchor=north west] at {a} {{{ma_}}}; \node[dmult,anchor=south west] at {b} {{{mb}}};")
        elif tr == "z":     # A au-dessus, tracé coudé vers B
            a, b = f"([xshift={op['da']}cm]{A}.south)", f"([xshift={op['db']}cm]{B}.north)"
            o.append(rf"  \draw[{st}] {a} -- ([xshift={op['da']}cm]{A}.south |- 0,{op['y']}) -| {b};")
            o.append(rf"  \node[dmult,anchor=north west] at {a} {{{ma_}}}; \node[dmult,anchor=south west] at {b} {{{mb}}};")
        elif tr == "u":     # tracé en U par le dessous
            a, b = f"({A}.south)", f"({B}.south)"
            o.append(rf"  \draw {a} -- ({A}.south |- 0,{op['y']}) -- node[dmult,above]{{{l}}} ({B}.south |- 0,{op['y']}) -- {b};")
            o.append(rf"  \node[dmult,anchor=north west] at {a} {{{ma_}}}; \node[dmult,anchor=north west] at {b} {{{mb}}};")
    o.append(r"\end{tikzpicture}%")
    q = ["@startuml", PUML_STYLE.strip(), "hide circle", "skinparam classAttributeIconSize 0",
         "skinparam class {\n  BackgroundColor white\n  BorderColor black\n}", ""]
    for n, (_, _, at, me) in cl.items():
        q += [f"class {n} {{"] + [f"  {{field}} {a}" for a in at.split("|")] + ([f"  {{method}} {me}"] if me else []) + ["}"]
    if not any(c[3] for c in cl.values()):
        q.append("hide methods")
    q.append("")
    for A, ma, mb, B, lib, _, _ in assoc:
        q.append((f'{A} *-- "{mb}" {B}' if ma == "comp" else f'{A} "{ma}" -- "{mb}" {B}') + (f" : {lib}" if lib else ""))
    add(num, slug, "\n".join(o), "\n".join(q + ["@enduml"]))


exec((Path(__file__).resolve().parent / "diagrammes_contenu.py").read_text(encoding="utf-8"))


# ---------------------------------------------------------------- compilation
WRAP = r"""\documentclass[11pt,border=4pt]{standalone}
\usepackage[utf8]{inputenc}\usepackage[T1]{fontenc}\usepackage[french]{babel}\frenchsetup{og=«, fg=»}
\usepackage{tikz}
\usetikzlibrary{arrows.meta,positioning,shapes.geometric,shapes.multipart,fit,calc,backgrounds}
\tikzset{acteur/.pic={\draw[thick] (0,0.5) circle (0.17);\draw[thick] (0,0.33) -- (0,-0.12);\draw[thick] (-0.3,0.18) -- (0.3,0.18);\draw[thick] (0,-0.12) -- (-0.22,-0.5);\draw[thick] (0,-0.12) -- (0.22,-0.5);}}
\input{style_diagrammes}
\begin{document}\input{corps}\end{document}
"""


def main():
    nums = [int(a) for a in sys.argv[1:]] or sorted(DIAGS)
    TEXDIR.mkdir(exist_ok=True); IMGDIR.mkdir(parents=True, exist_ok=True)
    (TEXDIR / "style_diagrammes.tex").write_text(STYLE, encoding="utf-8")
    for n in nums:
        nom, tikz, puml = DIAGS[n]
        (TEXDIR / f"{nom}.tex").write_text(tikz + "\n", encoding="utf-8")
        (TEXDIR / f"{nom}.puml").write_text(puml, encoding="utf-8")
        with tempfile.TemporaryDirectory() as t:
            t = Path(t)
            (t / "style_diagrammes.tex").write_text(STYLE, encoding="utf-8")
            (t / "corps.tex").write_text(tikz + "\n", encoding="utf-8")
            (t / "d.tex").write_text(WRAP, encoding="utf-8")
            r = subprocess.run(["pdflatex", "-interaction=nonstopmode", "-halt-on-error", "d.tex"], cwd=t, capture_output=True)
            if r.returncode:
                print(nom, "ÉCHEC\n", "\n".join(l for l in r.stdout.decode("latin-1").splitlines() if l.startswith(("!", "l.")))); continue
            subprocess.run(["pdftoppm", "-r", "220", "-png", "-singlefile", "d.pdf", "d"], cwd=t, check=True)
            shutil.copy(t / "d.pdf", IMGDIR / f"{nom}.pdf"); shutil.copy(t / "d.png", IMGDIR / f"{nom}.png")
            print("ok", nom)


main()
