import json,re,cutter
j=json.load(open('full/tts.json')); W=j['original_words']
norm=lambda s: re.sub(r'[^\w]','',s).lower()
OFF=33.0   # C02 bắt đầu sau C01 (T1 slide 0–2.5 giây đầu clip)
B=[('r1','S016','Bạn bảo Bát Giới tư vấn thử một chiếc nhẫn.'),('r2','S017','Anh nói trơn tru.'),('r3','S018','Nhẫn này đeo êm, tháo dễ, em đeo suốt!'),
('r4','S019','Bạn bảo anh đeo thử.'),('c1','S022','Bạn thấy đấy, Chân không phải là chân cẳng.'),('c2','S023','Chân là nói điều mình đã thật sự trải qua.'),
('c3','S024','Muốn giới thiệu một chiếc nhẫn, tôi đeo nó trước.'),('c4','S025','Muốn nói một việc dễ hay khó, tôi tự tay làm thử.'),
('c5','S026','Chưa thử, tôi nói thẳng là "tôi chưa thử nhưng sẽ cố gắng thử".'),('c6','S027','Khi bạn và tôi đều nói từ trải nghiệm thật,'),('c7','S028','chúng ta mới tin nhau và hiểu đúng công việc.')]
def tc(s): m,r=s.split(':'); return int(m)*60+float(r)
rows=json.load(open('/home/claude/shotlist_v3.json'))
SH={}
for r in rows[1:]:
    if r[1].startswith('C02'): SH[r[0].split()[0]]=[round(tc(r[19])-OFF,3),round(tc(r[20])-OFF,3)]
i=99; beats=[]; words={}; cuts=[]; caps=[]
for bid,shot,text in B:
    toks=text.split(); n=len(toks); ws=W[i:i+n]; i0=i; i+=n
    assert norm(ws[0]['text'])==norm(toks[0]) and norm(ws[-1]['text'])==norm(toks[-1].replace('"','')),(bid,[w['text'] for w in ws])
    a,b=SH[shot]; s0=ws[0]['start_time']; s1=ws[-1]['end_time']
    lead=0.12; off=a+lead-max(0,s0-0.03)
    prv=W[i0-1]['end_time']; nxt=W[i]['start_time'] if i<len(W) else None
    src0,src1=cutter.edges(s0,s1,prv,nxt); dst=src0+off
    over=dst+(src1-src0)-b
    if over>0.0: print('!! tràn',bid,shot,round(over,3))
    beats.append(dict(id=bid,v0=s0+off,v1=s1+off,s0=s0,s1=s1,gap=0,shot=shot))
    words[bid]=[[t,w['start_time']+off] for t,w in zip(toks,ws)]
    cuts.append(dict(id=bid,src0=src0,src1=src1,dst=dst))
    g=[];k=0
    while k<n:
        r=n-k; m=3 if r==3 else 2 if r>=2 else 1
        g.append((k,k+m)); k+=m
    for (x,y) in g:
        st=ws[x]['start_time']+off; en=(ws[y]['start_time']+off) if y<n else ws[-1]['end_time']+off+0.12
        caps.append(dict(w=' '.join(toks[x:y]).rstrip('.,!').replace('"',''),s=st,e=en))
dur=SH['S028'][1]
tl=dict(beats=beats,words=words,caps=caps,dur=dur,pairs=[[0,0],[dur,dur]],segs=[],shots=SH,cuts=cuts)
json.dump(tl,open('c2/tl.json','w'),ensure_ascii=False)
print('words used',i-99,'dur',dur); print(SH)
for b in beats: print(b['id'],b['shot'],round(b['v0'],2),round(b['v1'],2),SH[b['shot']])
