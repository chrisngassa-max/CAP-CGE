from pathlib import Path
import base64,csv
d=Path(__file__).parent
for log in ['pc5','mobile5']:
 rows=(d/(log+'.log')).read_text(encoding='utf-8-sig').splitlines()
 assert sorted(int(x.split()[-1]) for x in rows if x.startswith('Lecture et avance OK'))==list(range(1,45))
assert (d/'Controle-PC.csv').read_bytes()==(d/'Controle-R2.csv').read_bytes()
assert 'PARCOURS OK' in (d/'parcours5.log').read_text(encoding='utf-8-sig')
shots={'03-video':'Téléphone plié · 344 × 882','04-paysage':'Indices en paysage · 882 × 344','05-erreur':'Choix bloqué en rouge · 768 × 883','06-correction':'Corrigé et mémo · 768 × 883','07-ordinateur':'Reprise à 45 min · 1 440 × 900','08-compact':'Association · 720 × 450','02-avatars':'Figurines · 344 × 882'}
out="""<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CAP CGE · Essais sur écran</title>
<style>body{margin:0;background:#f6f5ee;color:#153a34;font:17px/1.5 system-ui}main{width:min(1050px,92%);margin:auto;padding:28px 0}header{background:#123d36;color:white}h1{font:600 clamp(32px,5vw,54px)/1.1 Georgia;margin:15px 0}h2{font:600 28px Georgia}section,aside{background:white;border-radius:14px;padding:20px;margin:18px 0}aside{background:#fff1cf;color:#654314}small{letter-spacing:.08em}nav{display:flex;flex-wrap:wrap;gap:6px}button{padding:9px 14px;border:1px solid #146d5b;color:#155746;background:white;border-radius:22px;font:inherit;cursor:pointer}button[aria-pressed=true]{background:#125a4a;color:white}figure{margin:20px 0;background:#e6ebe7;text-align:center;padding:12px;border-radius:12px}img{max-width:100%;height:auto;box-shadow:0 6px 16px #16312c21}p{margin:10px 0}a{color:inherit}li{margin:9px 0}</style>
<header><main><small>CAP CGE　/　CHANTIER 5　·　27 DÉCEMBRE 2026</small><h1>Du téléphone à l’ordinateur</h1>Chrome sur PC et simulation tactile de plusieurs formats pliés et dépliés. Aucun appareil physique testé.</main></header><main>
<section><h2>Résultats du pilote privé</h2><ul>
<li><b>88 essais de lecture réussis.</b> Démarrage et saut à la 45ᵉ minute sur les 44 cours en affichage PC et mobile simulé. Contrôle du chargement des images, sans écoute du son ni visionnage intégral.</li>
<li><b>44 PDF et 44 fichiers de sous-titres</b> téléchargés et comparés octet par octet aux fichiers de référence. Sur la séance 15, Chrome charge les sous-titres, la pause automatique et la recherche dans le support fonctionnent.</li>
<li><b>Reprise sur un autre appareil.</b> Le même étudiant retrouve sa position à 45 min et ses 2,5 points sur ordinateur. Après un premier relevé effectué trop tôt, le test attend la confirmation de sauvegarde du serveur.</li>
<li><b>Exercices.</b> Deux aides, première erreur bloquée, correction verte après réussite, association et mémo. La question est restée en place à l’écran lors de l’erreur mesurée. Les trois modes de jeu, les 18 figurines affichées et les trois fiches de la boutique simulée ont été vérifiés.</li>
<li><b>Contrôle local du moteur.</b> 2 159 exercices × 3 nombres d’indices × 3 modes × 3 issues, soit 58 293 scénarios. Vérification des demi-points et de l’absence de double gain.</li>
<li><b>Contrôle local du rendu.</b> Indices et corrigé de chaque exercice sur 344, 768, 882 et 1 440 pixels. Aucun débordement horizontal détecté sur 17 272 rendus.</li></ul></section>
<aside><b>À améliorer en cas de coupure</b><p>Le site affiche « Failed to fetch ». La réponse envoyée hors ligne ne consomme aucun essai et doit être saisie à nouveau. Message testé en aperçu uniquement, « Connexion interrompue. Vérifie ta connexion puis réessaie. »</p></aside>
<h2>Captures des essais</h2><nav>"""
for i,label in enumerate(shots.values()):out+=f'<button aria-pressed="{str(i==0).lower()}">{label}</button>'
out+='</nav>'
for i,(k,label) in enumerate(shots.items()):
 b=base64.b64encode((d/'output/playwright'/(k+'.png')).read_bytes()).decode()
 out+=f'<figure {"" if i==0 else "hidden"}><img alt="{label}" src="data:image/png;base64,{b}"></figure>'
out+="""<section><b>Limites</b><p>Les captures proviennent de comptes fictifs supprimés après les essais. Les simulations ne mesurent ni la charnière d’un Fold, ni le réseau mobile réel. Aucun test de charge d’une classe entière. La vérification technique ne valide pas le contenu pédagogique de chaque réponse.</p></section></main>
<script>const tabs=[...document.querySelectorAll('button')],figs=document.querySelectorAll('figure');tabs.forEach((b,i)=>b.onclick=()=>tabs.forEach((x,j)=>{x.setAttribute('aria-pressed',String(i===j));figs[j].hidden=i!==j}))</script></html>"""
(d/'Rapport-tests-5.html').write_text(out,encoding='utf8')
print('OK',len(out))
