from pathlib import Path
import sys,json,shutil,re
D=Path(__file__).resolve().parent
P=D.parent/'Pilote-Express';S=Path('D:/SITES/CAP CGE/EC/maquette-cap-cge')
E=S/'edition-etudiante'
sys.path.insert(0,str(P))
from v01.essais import prepare
A=D/'assets'
def load(p):return json.loads(p.read_text(encoding='utf-8-sig'))
def write(path,data):
 f=A/path;f.parent.mkdir(exist_ok=True,parents=True)
 f.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')),encoding='utf8')
def cp(path,out): 
 f=A/out;f.parent.mkdir(exist_ok=True,parents=True);shutil.copyfile(path,f)
pack=load(P/'questions-44.json');bank=load(P/'v01/questions.json');prepare(bank);bank.update(pack['questions'])
courses=load(E/'cours.json')['courses'];source=load(S/'student/compagnon-sources.json')
assert len(courses)==44 and len(bank)==2159
catalog=[]
for c in courses:
 original=c['id'];n=c['number'];cid='seance-'+str(n)
 data={};rows=[]
 for part in c['chapters']:
  questions=[]
  for old in part['questions']:
   k=old['id'];q=bank[k];q['points']=10*q['niveau']
   data[k]=q
   questions.append({a:q[a] for a in ('id','modele','points','choix','niveau','support','consigne','role','si_erreur','elements','etiquettes','page') if a in q})
  rows.append(dict(id=part['id'],title=part['title'],start=part['start'],end=part['end'],questions=questions))
 catalog.append(dict(id=cid,number=n,title=c['title'],video='/media/'+cid+'.mp4',pdf='/media/'+cid+'.pdf',chapters=rows))
 write('private/answers-'+str(n)+'.json',data)
 write('private/pages-'+str(n)+'.json',source[original]['pages'])
 for suf in ('pdf','fr.vtt'):cp(E/'media'/(original+'.'+suf),'media/'+cid+'.'+suf)
 cp(E/'images/accueil'/('video-%02d.jpg'%n),cid+'.jpg')
write('private/catalog.json',catalog)
for name in ['index.html','style.css','quiz.css']:cp(P/name,name)
for name in ['manga','kawaii','comics','equipement']:cp(P.parent/'Figurines-CGE'/(name+'.png'),name+'.png')
for name in ['lora','source-sans-3']:cp(S/'node_modules/@fontsource-variable'/name/'files'/(name+'-latin-wght-normal.woff2'),name+'.woff2')
for i in range(1,4):cp(next((P.parent/'Pilotes-BTS-20261227').glob(f'0{i}-*.pdf')),f'fiche{i}.pdf')
js=(P/'app.js').read_text(encoding='utf-8-sig')
def edit(old,new):
 global js
 assert old in js,old
 js=js.replace(old,new)
edit('Enregistré sur le PC','Enregistré en ligne')
edit('Les réponses sont enregistrées sur le PC du pilote.','Ta progression est enregistrée en ligne.')
edit('Profil de démonstration','Espace personnel')
edit('Accès expiré. Demande une nouvelle association sur le PC.','Ouvre ton lien personnel ou scanne ton QR code pour te connecter.')
edit('Sur le PC, ouvre « Appareils » pour générer un nouveau code.','Garde ton lien personnel confidentiel.')
edit("video=$('video');let v=video;v.lastSent=saved","""video=$('video')
 if(!c.video){
  video.replaceWith(Object.assign(document.createElement('p'),{className:'panel',textContent:'Le PDF et les questions sont disponibles. La vidéo reste à transférer.'}))
  video=null
  document.querySelector('[data-act=watch]').remove()
  $('#stop').parentElement.remove()
  practice();return
 }
 let v=video;v.lastSent=saved""")
edit('src="\'+c.video+\'"','\'+(c.video?\'src="\'+c.video+\'"\':\'\')+\'')
edit("video.currentTime=c.chapters[chapter].start;practice();video.scrollIntoView({block:'center'});await video.play()","if(video){video.currentTime=c.chapters[chapter].start;practice();video.scrollIntoView({block:'center'});await video.play()}else{practice();$('#practice').scrollIntoView()}")
edit("video.pause();help(","video?.pause();help(")
edit("+btn('replay','↺ Revoir ce passage','light')","+(video?btn('replay','↺ Revoir ce passage','light'):'')")
edit("clock(x.chapters.at(-1).end)","(x.video?clock(x.chapters.at(-1).end):'PDF et questions')")
edit("await queue;db=await api('state');state=db.state","await queue;const library=db?.courses||await api('catalog');db=await api('state');db.courses=library;state=db.state")
edit("history.replaceState(null,'','/');await api('join',{token})","history.replaceState(null,'','/');await api('join',{token})")
js=re.sub(r'async function phoneScreen\(\)\{.*?(?=async function render\(\))','',js,flags=re.S) if 'async function phoneScreen(){' in js and js.index('async function phoneScreen(){')<js.index('async function render()') and js[js.index('async function phoneScreen(){'):js.index('async function render()')].count('function ')==1 else js
edit("if(db.pc&&location.hash==='#telephone')await phoneScreen();else if(c)","if(c)")
edit("headers:{'Content-Type':'application/json'}","headers:{'Content-Type':'application/json',...(db?.account?{'X-Cap-Account':db.account}:{})}")
edit("if(c)lesson();else if(location.hash", "if(db.owner&&location.hash==='#etudiants')await showStudents();else if(c)lesson();else if(location.hash")
edit("function home(){", """function home(){
 const accountBlock='<div class="classTools"><b>'+E(db.name)+'</b>'+(db.owner?'<a class="btn" href="#etudiants">Comptes étudiants</a>':'')+'</div>'""")
edit("root.innerHTML='<div class=\"tag\">Culture générale", "root.innerHTML=accountBlock+'<div class=\"tag\">Culture générale")
edit("db.owner?'Espace personnel':'Profil invité'","db.owner?'Espace professeur':'Espace étudiant'")
edit("history.replaceState(null,'','/');await api('join',{token})","""history.replaceState(null,'','/')
 const active=await api('state').catch(e=>{if(e.network)throw e;return null})
 if(!active||confirm('Compte déjà connecté. Utiliser cette invitation sur ce navigateur à la place du compte actuel ?'))await api('join',{token})""")
edit("start().catch(e=>", (D/'eleves.js').read_text(encoding='utf8')+"\nstart().catch(e=>")
edit("Garde ton lien personnel confidentiel.","Pour une nouvelle invitation, contacte ton professeur. Ne partage jamais un lien de connexion.")
edit("Ouvre ton lien personnel ou scanne ton QR code pour te connecter.","Scanne ton QR code ou ouvre une invitation valide.")
import subprocess
subprocess.run(['node',str(D/'planches.cjs')],check=True)
F=P.parent/'Figurines-CGE'
template=(F/'index.html').read_text(encoding='utf8')
art=template[template.index('const names='):template.index('const pilot =')]+(F/'kits.js').read_text(encoding='utf8')+'\n'+template[template.index('function group('):template.index('function btn(')]
art=art.replace('state.equipment','draft').replace('.png','.webp')
js=art+(D/'vestiaire.js').read_text(encoding='utf8')+'\n'+js[js.index('const $=s=>'):]
edit("sprite(state.avatar)+names[state.avatar]", "portraitClub()+names[state.avatar]")
edit("playing()?'Mon profil':'Découvrir le jeu'", "playing()?'Mon vestiaire':'Découvrir le jeu'")
edit("if(act==='game')game()", "if(act==='game')game();if(act==='wear')return wear(b);if(act==='saveLook')return await saveLook(b)")
js=js.replace("else if(location.hash!=='#boutique')home()", "else if(location.hash!=='#boutique'&&location.hash!=='#etudiants')home()")
js=js[:js.index('const shopNames=')]+(D/'boutique.js').read_text(encoding='utf8')+'\n'+js[js.index('async function render()'):]
js=js[:js.index(" if(act==='buy')")]+""" if(act==='buy')return askFilm(i)
 if(act==='confirm')return await buyFilm(b)
"""+js[js.index(" if(act==='devices')"):]
edit("else if(location.hash==='#boutique')shop()", "else if(location.hash==='#boutique')await loadShop()")
edit("else if(location.hash!=='#boutique'&&location.hash!=='#etudiants')home()", "else if(location.hash==='#boutique')shop();else if(location.hash!=='#etudiants')home()")
edit("state.credits+' crédits gagnés'", "state.balance+' crédits disponibles'")
edit("location.hash!=='#boutique'?'active'", "!['#boutique','#classements'].includes(location.hash)?'active'")
edit('>Boutique</a>', """>Boutique</a><a href="#classements" class="'+(location.hash==='#classements'?'active':'')+'">Classements</a>""")
edit("if(db.owner&&location.hash==='#etudiants')await showStudents()", "if(location.hash==='#classements')await showRanks();else if(db.owner&&location.hash==='#etudiants')await showStudents()")
edit("else if(location.hash!=='#etudiants')home()", "else if(location.hash==='#classements')await showRanks();else if(location.hash!=='#etudiants')home()")
edit("if(act==='game')game()", "if(['rankTab','visibility','refreshRank'].includes(act))return await rankClick(b);if(act==='game')game()")
js=(D/'palmares.js').read_text(encoding='utf8')+'\n'+js
js=js[:js.index('async function api(url,data)')]+(D/'connexion.js').read_text(encoding='utf8')+'\n'+js[js.index('function mutate(path,data)'):]
js=(D/'beta.js').read_text(encoding='utf8')+'\n'+js
edit("start().catch(e=>{root.innerHTML=", """start().catch(e=>{
 if(e.network){root.innerHTML='<h1>Connexion interrompue</h1><p>Vérifie ton réseau puis recharge la page. Si tu utilisais une invitation, rouvre le lien personnel une fois connecté.</p>'+betaBtn('reload','Recharger');return}
 root.innerHTML=""")
edit("if(!el||!q?.modele||el.hasAttribute('aria-busy'))return","""if(!el||!q?.modele||el.hasAttribute('aria-busy'))return
 if(pendingQuiz){await recoverQuiz();return}""")
edit(" }finally{el.removeAttribute('aria-busy')}",""" }catch(err){
  if(err.network){
   pendingQuiz={id,account:db.account,hint,step:seen+1,attempt:(a?.tries.length||0)+1}
   showNetwork()
  }
  throw err
 }finally{el.removeAttribute('aria-busy')}""")
edit("function practice(){", "function practice(){\n queueMicrotask(showNetwork)")
edit("state=db.state;bar();c=", "state=db.state;pendingQuiz=null;bar();c=")
edit("if(location.hash==='#classements')await showRanks();else if(db.owner", "if(location.hash==='#suivi'&&db.owner)await betaBoard();else if(location.hash==='#classements')await showRanks();else if(db.owner")
edit("else if(location.hash!=='#etudiants')home()", "else if(location.hash==='#suivi'&&db.owner)await betaBoard();else if(location.hash!=='#etudiants')home()")
edit('>Comptes étudiants</a>', '>Comptes étudiants</a><a class="btn" href="#suivi">Suivi bêta</a>')
edit("root.innerHTML=accountBlock+", "root.innerHTML=accountBlock+feedback('accueil','acces')+")
edit("$('#exercise').onclick=", """$('#save').insertAdjacentHTML('afterend',feedback(c.id,'cours'))
 $('#exercise').onclick=""")
edit("+result+'</section>'", "+result+(done?feedback(q.id,'corrige'):flag(q.id,'','Signaler cette question'))+'</section>'")
edit("$('.citems').scrollTop=scroll","""if(!db.owner)modal.querySelector('.cfoot').insertAdjacentHTML('beforeend',feedback('vestiaire','jeu'))
 $('.citems').scrollTop=scroll""")
edit("<h1>Boutique pédagogique</h1>'+","<h1>Boutique pédagogique</h1>'+feedback('boutique','boutique')+")
edit("const out=$('#ranking')", "const out=$('#ranking');out.insertAdjacentHTML('beforebegin',feedback('classements','classement'))")
edit("'<a class=\"navback\" href=\"#accueil\">← Mes séances</a><div class=\"tag\">Espace professeur", """'<a class="navback" href="#accueil">← Mes séances</a> · <a href="#suivi">Suivi bêta</a><div class="tag">Espace professeur""")
edit("if(saved&&saved<v.duration)v.currentTime=saved","if(seek50?.hash===location.hash&&db.owner){v.currentTime=Math.max(0,seek50.time-4);seek50=null}else if(saved&&saved<v.duration)v.currentTime=saved")
edit("let v=video;v.lastSent=saved","let v=video;v.lastSent=saved;attachPulse(v)")
edit("bar();el.outerHTML=question(q,idx)", "bar();el.outerHTML=question(q,idx);quizMilestone(id,hint)")
edit("pendingQuiz=null;bar();c=db.courses", "pendingQuiz=null;if(db.askConsent){consentHome();return}bar();c=db.courses")
edit("window.scrollTo(0,0)", "window.scrollTo(0,0);pulsePageReady()")
edit("notify(names[avatar]+' · Équipement enregistré')","notify(names[avatar]+' · Équipement enregistré');pulseLater('avatar',null,1800)")
js='\n'.join([(D/'grille50.mjs').read_text(encoding='utf8').replace('export const ','const '),(D/'avis50.js').read_text(encoding='utf8'),(D/'rapport50.js').read_text(encoding='utf8'),(D/'progressif.js').read_text(encoding='utf8'),js])
qr=(D/'node_modules/qrcode-generator/dist/qrcode.js').read_text(encoding='utf8')
(A/'app.js').write_text(qr+'\n;\n'+js,encoding='utf8')
with (A/'style.css').open('a',encoding='utf8') as f:f.write('\n'+(D/'eleves.css').read_text(encoding='utf8'))
with (A/'style.css').open('a',encoding='utf8') as f:f.write('\n'+(D/'vestiaire.css').read_text(encoding='utf8')+'\n'+(F/'kits.css').read_text(encoding='utf8'))
with (A/'style.css').open('a',encoding='utf8') as f:f.write('\n'+(D/'boutique.css').read_text(encoding='utf8'))
with (A/'style.css').open('a',encoding='utf8') as f:f.write('\n'+(D/'palmares.css').read_text(encoding='utf8'))
with (A/'style.css').open('a',encoding='utf8') as f:f.write('\n'+(D/'beta.css').read_text(encoding='utf8'))
with (A/'style.css').open('a',encoding='utf8') as f:f.write('\n'+(D/'progressif.css').read_text(encoding='utf8')+'\n'+(D/'avis50.css').read_text(encoding='utf8'))
print(len(catalog),sum(len(p['questions']) for c in catalog for p in c['chapters']),max(f.stat().st_size for f in A.rglob('*') if f.is_file()))
