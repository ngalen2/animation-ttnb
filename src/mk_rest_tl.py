import json,re,cutter
j=json.load(open('full/tts.json')); W=j['original_words']
F=json.load(open('full/tl.json'))
norm=lambda s: re.sub(r'[^\w]','',s).lower()
# mỗi từ của giọng đọc -> (beat cũ, giây cũ)
old=[]
for b in F['beats']:
    for tok,t in F['words'][b['id']]: old.append((b['id'],tok,t))
assert len(old)==len(W),(len(old),len(W))
rows=json.load(open('shotlist_v3.json'))
def tc(s): m,r=s.split(':'); return int(m)*60+float(r)
R=[r for r in rows[1:] if r and r[0]]
# đoạn cảnh cũ (giây của bản full 3'42) dùng cho từng shot 3D
SEG={'S029':(53.6,56.1),'S030':(56.2,57.65),'S031':(57.7,59.5),'S032':(59.56,60.45),'S033':(60.5,62.45),'S034':(62.5,64.7),'S035':(64.75,66.8),'S036':(66.85,68.9),
'S044':(84.2,86.28),'S045':(86.35,88.3),'S046':(88.36,89.5),'S047':(89.55,90.82),'S048':(90.86,92.05),'S049':(92.1,93.9),'S050':(93.95,95.25),'S051':(95.3,98.9),
'S058':(113.6,115.12),'S059':(115.17,115.7),'S060':(115.73,116.65),'S061':(116.68,117.55),'S062':(117.58,118.35),'S063':(118.38,119.8),'S064':(119.83,121.73),'S065':(121.77,124.4),
'S071':(137.9,139.35),'S072':(139.38,140.53),'S073':(140.56,142.35),'S074':(142.38,143.5),'S075':(143.53,145.28),'S076':(145.32,148.6),
'S093':(182.45,183.5),'S094':(183.55,185.86),'S095':(185.9,187.82),'S096':(187.86,189.84),'S097':(189.88,191.66),'S098':(191.69,193.62),'S099':(193.65,195.98),
'S100':(196.02,198.6),'S101':(198.65,200.3),'S102':(200.3,201.62),'S103':(201.67,203.53),'S104':(203.57,205.78),'S105':(205.82,208.12),'S106':(208.16,211.78),'S107':(211.82,213.26),
'S108':(214.22,216.95),'S109':(217.0,220.6)}
i=202; spoken={}
for r in R:
    code=r[0]; ch=r[1][:3]
    if ch in('C01','C02') or not r[14]: continue
    toks=r[14].split(); n=len(toks)
    ws=W[i:i+n]
    assert norm(ws[0]['text'])==norm(toks[0]) and norm(ws[-1]['text'])==norm(toks[-1]),(code,toks,[w['text'] for w in ws])
    spoken[code]=(i,toks); i+=n
print('từ đã dùng tới',i,'/',len(W))
def build(chs,path):
    S=[r for r in R if r[1][:3] in chs]
    OFF=tc(S[0][19]); shots={}; beats={}; words={}; cuts=[]; caps=[]; maps={}; shift=0
    for r in S:
        code=r[0]; a,b=round(tc(r[19])-OFF+shift,3),round(tc(r[20])-OFF+shift,3)
        anchors=[]
        if code in spoken:
            i0,toks=spoken[code]; n=len(toks); ws=W[i0:i0+n]
            s0,s1=ws[0]['start_time'],ws[-1]['end_time']
            off=a+0.12-max(0,s0-0.03)
            src0,src1=cutter.edges(s0,s1,W[i0-1]['end_time'],W[i0+n]['start_time'] if i0+n<len(W) else None)
            dst=src0+off
            if dst+(src1-src0)>b+0.05: need=round(dst+src1-src0-b+0.1,3); b=round(b+need,3); shift+=need; print('nới',code,need)
            cuts.append(dict(id=code,src0=src0,src1=src1,dst=dst))
            for k,(t,w) in enumerate(zip(toks,ws)):
                bid=old[i0+k][0]; nt=w['start_time']+off
                words.setdefault(bid,[]).append([t,nt]); anchors.append((nt,old[i0+k][2]))
                B=beats.setdefault(bid,dict(id=bid,v0=nt,s0=w['start_time'],gap=0))
                B['v1']=B['s1']=w['end_time']+off
            k=0
            while k<n:
                left=n-k; m=3 if left==3 else 2 if left>=2 else 1
                st=ws[k]['start_time']+off; en=(ws[k+m]['start_time']+off) if k+m<n else s1+off+0.12
                caps.append(dict(w=' '.join(toks[k:k+m]).rstrip('.,!:').replace('"',''),s=st,e=en)); k+=m
        shots[code]=[a,b]
        if code in SEG:
            oa,ob=SEG[code]; pts=[(a,oa)]
            for nt,ot in anchors:
                if oa<ot<ob and a<nt<b and nt>pts[-1][0]+0.02 and ot>pts[-1][1]: pts.append((round(nt,3),ot))
            pts.append((b,ob)); maps[code]=pts
    dur=max(v[1] for v in shots.values())
    json.dump(dict(beats=list(beats.values()),words=words,caps=caps,dur=dur,pairs=[[0,0],[dur,dur]],segs=[],shots=shots,cuts=cuts,maps=maps),open(path,'w'),ensure_ascii=False)
    print(path,'dur',dur,'frames',round(dur*24),'shots',len(shots))
import sys
B_={'a':(('C03','C04','C05','C06'),'rest/a.json'),'toc':(('C07',),'toc/tl.json'),'b':(('C08',),'rest/b.json')}
for k in sys.argv[1:] or B_: build(*B_[k])
