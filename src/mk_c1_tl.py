import json,re,cutter
j=json.load(open('full/tts.json')); W=j['original_words']
norm=lambda s: re.sub(r'[^\w]','',s).lower()
# (id, shot, text)
B=[('o1','S002','Bạn là HR.'),('o2','S003','Hôm nay bạn phỏng vấn bốn người.'),('o3','S004','Một người bị bắt cóc nhiều hơn số lần bạn đi làm đúng giờ.'),
('o4a','S005','Một người từng đại náo công ty cũ,'),('o4b','S006','đập luôn tiệc của sếp tổng.'),('o5','S007','Một người ăn buffet đến khi quán đổi nghề.'),
('o6a','S008','Một người làm vỡ cái cốc'),('o6b','S009','rồi bị đuổi xuống trần gian.'),('o7','S010','Và một con ngựa.'),
('sach','S011','Con ngựa là ứng viên duy nhất có lý lịch sạch.'),('sau','S012','Công ty bạn tuyển theo sáu giá trị.'),('nhin','S013','Bạn nhìn bốn người.'),
('xin','S014','Bạn xin sếp trốn phỏng vấn 4 con người này.'),('khong','S015','Sếp không duyệt.')]
SH={}
rows=json.load(open('/home/claude/shotlist_v3.json'))
def tc(s): m,r=s.split(':'); return int(m)*60+float(r)
for r in rows[1:]:
    if r[1].startswith('C01'): SH[r[0].split()[0]]=[round(tc(r[19]),3),round(tc(r[20]),3)]
i=0; beats=[]; words={}; cuts=[]; caps=[]
LEAD={'S002':0.18}
for bid,shot,text in B:
    toks=text.split(); n=len(toks); ws=W[i:i+n]; i+=n
    assert norm(ws[0]['text'])==norm(toks[0]) and norm(ws[-1]['text'])==norm(toks[-1]),(bid,[w['text'] for w in ws])
    a,b=SH[shot]; s0=ws[0]['start_time']; s1=ws[-1]['end_time']
    lead=LEAD.get(shot,0.12); off=a+lead-max(0,s0-0.03)      # mốc phụ đề giữ nguyên
    prv=W[i-n-1]['end_time'] if i-n-1>=0 else None; nxt=W[i]['start_time'] if i<len(W) else None
    src0,src1=cutter.edges(s0,s1,prv,nxt); dst=src0+off
    assert dst+(src1-src0)<=b+0.25,(bid,dst+(src1-src0),b)
    beats.append(dict(id=bid,v0=s0+off,v1=s1+off,s0=s0,s1=s1,gap=0,shot=shot))
    words[bid]=[[t,w['start_time']+off] for t,w in zip(toks,ws)]
    cuts.append(dict(id=bid,src0=src0,src1=src1,dst=dst))
    # phụ đề: nhóm 2 từ (đệm 3 nếu lẻ)
    g=[];k=0
    while k<n:
        r=n-k; m=3 if r in (3,) else 2 if r>=2 else 1
        g.append((k,k+m)); k+=m
    for (x,y) in g:
        st=ws[x]['start_time']+off; en=(ws[y]['start_time']+off) if y<n else ws[-1]['end_time']+off+0.12
        caps.append(dict(w=' '.join(toks[x:y]).rstrip('.,'),s=st,e=en))
print(i,len(W))
tl=dict(beats=beats,words=words,caps=caps,dur=SH['S015'][1],pairs=[[0,0],[SH['S015'][1]]*2],segs=[],shots=SH,cuts=cuts)
json.dump(tl,open('c1/tl.json','w'),ensure_ascii=False)
for b in beats: print(b['id'],b['shot'],round(b['v0'],2),round(b['v1'],2),SH[b['shot']])
