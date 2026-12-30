from pathlib import Path
import subprocess as sp,json,time,concurrent.futures as cf,os
D=Path(__file__).resolve().parent
M=D/'media-prive';M.mkdir(exist_ok=True)
E=Path('D:/SITES/CAP CGE/EC/maquette-cap-cge/edition-etudiante')
courses=json.loads((E/'cours.json').read_text(encoding='utf-8-sig'))['courses']
order=[15,36]+[i for i in range(2,45) if i not in (15,36)]
def probe(f):
 return json.loads(sp.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,r_frame_rate,duration,codec_type:format=duration','-of','json',str(f)]))
def encode(n):
 c=courses[n-1];assert c['number']==n
 src=E/'media'/(c['id']+'.mp4')
 out=M/f'{n:02}.mp4';tmp=M/f'{n:02}.partial.mp4'
 if out.exists():return
 orig=probe(src);v=next(x for x in orig['streams'] if x['codec_type']=='video')
 dur=float(orig['format']['duration'])
 start=time.time()
 gpu=['-hwaccel','cuda','-hwaccel_output_format','cuda','-c:v','h264_cuvid','-resize','1280x720'] if v['codec_name']=='h264' and v['width']*9==v['height']*16 else []
 for mode in ([True,False] if gpu else [False]):
  cmd=['ffmpeg','-nostdin','-v','error','-y']+(gpu if mode else [])+['-i',str(src),'-map','0:v:0','-map','0:a:0','-map_metadata','-1','-vf','fps=15' if mode else 'fps=15,scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2','-c:v','h264_nvenc','-preset','p4','-tune','hq','-rc','vbr','-b:v','330k','-maxrate','2200k','-bufsize','4400k','-g','60','-c:a','aac','-ac','1','-b:a','80k','-movflags','+faststart',str(tmp)]
  with (M/f'{n:02}.log').open('w') as err:r=sp.run(cmd,stderr=err)
  if r.returncode==0:break
 if r.returncode:raise RuntimeError('ffmpeg')
 info=probe(tmp);streams=info['streams']
 assert [x['codec_name'] for x in streams]==['h264','aac']
 assert (streams[0]['width'],streams[0]['height'])==(1280,720)
 assert abs(float(info['format']['duration'])-dur)<0.6
 for s in streams:
  assert abs(float(s['duration'])-dur)<1.5
 with tmp.open('rb') as f:assert b'moov' in f.read(2048)
 (M/f'{n:02}.json').write_text(json.dumps(dict(source=orig,mobile=info,fin=c['chapters'][-1]['end'],bytes=tmp.stat().st_size)))
 tmp.replace(out)
 print(n,out.stat().st_size,round(time.time()-start,1),flush=True)
if __name__=='__main__':
 with cf.ThreadPoolExecutor(max_workers=3) as pool:
  tasks={pool.submit(encode,n):n for n in order}
  for f in cf.as_completed(tasks):
   if f.exception():print('ERREUR',tasks[f],str(f.exception())[:100],flush=True)
