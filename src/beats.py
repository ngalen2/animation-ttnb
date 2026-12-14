import json,re
# (mã cảnh, lời đọc, giây lặng chèn sau câu)
B=[
('o1','Bạn là HR.',0),('o2','Hôm nay bạn phỏng vấn bốn người.',0),('o3','Một người bị bắt cóc nhiều hơn số lần bạn đi làm đúng giờ.',0),
('o4','Một người từng đại náo công ty cũ, đập luôn tiệc của sếp tổng.',0),('o5','Một người ăn buffet đến khi quán đổi nghề.',0),
('o6','Một người làm vỡ cái cốc rồi bị đuổi xuống trần gian.',0),('o7','Và một con ngựa.',0),
('sach','Con ngựa là ứng viên duy nhất có lý lịch sạch.',0.5),('sau','Công ty bạn tuyển theo sáu giá trị.',0.4),('nhin','Bạn nhìn bốn người.',0),
('xin','Bạn xin sếp trốn phỏng vấn 4 con người này.',0),('khong','Sếp không duyệt.',1.0),
('c1','Bạn bảo Bát Giới tư vấn thử một chiếc nhẫn.',0),('c2','Anh nói trơn tru.',0),('c3','Nhẫn này đeo êm, tháo dễ, em đeo suốt!',0),('c4','Bạn bảo anh đeo thử.',2.6),
('c5','Bạn thấy đấy, Chân không phải là chân cẳng.',0.3),('c6','Chân là nói điều mình đã thật sự trải qua.',0),('c7','Muốn giới thiệu một chiếc nhẫn, tôi đeo nó trước.',0),
('c8','Muốn nói một việc dễ hay khó, tôi tự tay làm thử.',0),('c9','Chưa thử, tôi nói thẳng là "tôi chưa thử nhưng sẽ cố gắng thử".',0),('c10','Khi bạn và tôi đều nói từ trải nghiệm thật, chúng ta mới tin nhau và hiểu đúng công việc.',0.4),
('t1','Bạn hỏi: "Đồng nghiệp nhờ giúp thì em làm gì?"',0),('t2','Ngộ Không đặt lên bàn một bảng giá.',2.4),('t3','Cả phòng không ai đủ đào để hỏi.',0),('t4','Thế là cả phòng cùng làm sai.',0.4),
('t5','Ngộ Không là người duy nhất làm đúng, nên được giao làm lại cho tất cả.',0.7),('t6','Bạn thấy đấy, Thiện không phải là anh này đâu,',0.6),('t7','mà Thiện là cho đi trước, nhận lại sau.',0),
('t8','Đồng nghiệp chưa biết, tôi chỉ.',0),('t9','Thấy việc giúp được, tôi chủ động giúp bạn và không ra giá.',0),('t10','Khi bạn và tôi chịu chia sẻ điều mình biết, cả đội cùng giỏi lên, và cái mình nhận lại sẽ đến sau.',0.4),
('m1','Sếp bảo Sa Tăng đi lấy chân kinh về đây.',0),('m2','Sa Tăng lao đi rất nhanh,',0.7),('m3','10 phút đã thấy về.',1.2),('m4','Sếp bảo mang kinh về.',0),('m5','Đâu có bảo kinh phải khô.',0.5),
('m6','Sếp cầm một cuốn lên.',0),('m7','Nó nhão ra, rớt tõm vào ly trà của sếp.',1.1),('m8','Bạn thấy đấy, Mỹ không chỉ là đẹp.',0),('m9','Mà còn là làm hơn mức được giao.',0),('m10','Đúng yêu cầu mới chỉ là bắt đầu.',0),
('m11','Trước khi nộp, tôi tự hỏi: còn chỗ nào đẹp hơn, kỹ hơn được không?',0),('m12','Bạn nhận một việc được chăm chút từ trong ra ngoài, bạn sẽ thấy mình được tôn trọng.',0.4),
('i1','Máy tính của bạn không lên.',0.3),('i2','Chuyện nhỏ!',3.8),('i3','Tổng thiệt hại: hai cái máy tính.',0),('i4','Số lần anh nhìn ổ điện: không.',0.7),
('i5','Bạn thấy đấy, Trí không chỉ là trí tuệ, mà còn là hiểu rõ gốc vấn đề rồi mới làm.',0),('i6','Tôi nhìn vào bằng chứng, không chỉ làm theo thói quen.',0),('i7','Sai một lần, tôi ghi lại và chia sẻ để bạn không phải sai giống tôi.',0),('i8','Chúng ta cùng học cái mới và làm tốt hơn lần trước.',0.4),
('n1','Một cô dâu đặt nhẫn cưới.',0),('n2','Đường Tăng cam kết.',0),('n3','Thứ Bảy này giao, A Di Đà Phật.',2.8),('n4','Chú rể đã đeo tạm cái khoen lon nước ngọt suốt tám năm.',0.7),
('n5','Bạn thấy đấy, Tín là đã hứa thì làm đúng: đúng việc, đúng hạn, đúng chất lượng.',0),('n6','Nghĩ kỹ rồi nhận việc.',0),('n7','Nếu có nguy cơ trễ, tôi báo bạn sớm và đưa cách giải quyết.',0),('n8','Tôi không trả lời "sắp" khi chưa biết là bao giờ.',0.4),
('s1','Cả đoàn đi gặp khách ký hợp đồng.',0),('s2','Ngộ Không cân đẩu vân tới trước ba tiếng.',1.2),('s3','Hợp đồng đâu?',1.7),('s4','Khách ký rồi.',0),('s5','Với công ty bên cạnh.',0.8),
('s6','Bạn thấy đấy, Tốc là học nhanh, quyết nhanh, làm nhanh và sửa nhanh.',0),('s7','Tôi thử nhỏ trước, thấy đúng thì làm lớn.',0),('s8','Nhưng tôi tới trước mà hợp đồng vẫn ở chỗ bạn thì chưa phải là Tốc.',0),('s9','Cả đội phải cùng đi.',0.5),
('k1','Bạn chấm điểm.',0),('k2','Bốn người cộng lại vẫn chưa đủ một nhân viên.',0),('k3','Bạn định đóng dấu "Trượt".',0.7),('k4','Rồi bạn thấy Bát Giới đang tập nói thật.',0),('k5','Ngộ Không xé bảng giá.',0.4),
('k6','Sa Tăng đang sấy kinh.',0.4),('k7','Đường Tăng viết lên lịch một ngày cụ thể.',0.3),('k8','Bạn thấy đấy, chẳng ai bước vào công ty đã đủ sáu.',0),('k9','Cái cần là chịu sửa, ngay từ hôm nay.',2.6),
('k10','Thử việc có bao cơm không chị?',0.8),('k11','Còn bạn, bạn có mấy trên sáu?',0.4),('k12','Chân, Thiện, Mỹ, Trí, Tín, Tốc.',0.5),('k13','Có đủ thì tuyệt vời.',0),('k14','Chưa đủ cũng đừng lo, nhìn bốn người này đi, chúng mình vẫn nhận thử việc đấy.',4.0),
]
j=json.load(open('full/tts.json')); W=j['original_words']
norm=lambda s: re.sub(r'[^\w]','',s).lower()
i=0; beats=[]
for bid,text,gap in B:
    toks=text.split(); n=len(toks)
    ws=W[i:i+n]
    assert norm(ws[0]['text'])==norm(toks[0]) and norm(ws[-1]['text'])==norm(toks[-1]),(bid,i,[w['text'] for w in ws],toks)
    beats.append(dict(id=bid,gap=gap,words=[(t,w['start_time'],w['end_time']) for t,w in zip(toks,ws)])); i+=n
assert i==len(W),(i,len(W))
# chèn khoảng lặng: giờ video = giờ giọng + tổng lặng trước đó
off=0; segs=[[0.0,0.0,0.0]]   # [giọng từ, giọng đến, cộng thêm]
for k,b in enumerate(beats):
    b['off']=off
    b['s0']=b['words'][0][1]+off; b['s1']=b['words'][-1][2]+off
    if b['gap'] and k<len(beats)-1:
        a=b['words'][-1][2]; z=beats[k+1]['words'][0][1]; cut=a+min(0.12,(z-a)/2)
        segs[-1][1]=cut; off+=b['gap']; segs.append([cut,0.0,off])
segs[-1][1]=j['duration']
for k,b in enumerate(beats): b['v0']=0.0 if k==0 else max(beats[k-1]['s1'],b['s0']-0.12)
for k,b in enumerate(beats): b['v1']=beats[k+1]['v0'] if k<len(beats)-1 else b['s1']+beats[-1]['gap']
DUR=beats[-1]['v1']
# phụ đề 1–3 chữ, ngắt theo dấu câu
caps=[]
for b in beats:
    cur=[]
    for idx,(t,s,e) in enumerate(b['words']):
        cur.append((t,s+b['off'],e+b['off']))
        txt=' '.join(x[0] for x in cur)
        punct=bool(re.search(r'[,.:?!]["”]?$',t))
        nxt=b['words'][idx+1][0] if idx+1<len(b['words']) else ''
        if punct or len(cur)>=3 or len(txt)+len(nxt)>13 or not nxt:
            show=re.sub(r'["“”,.:]','',txt)
            caps.append(dict(w=show,s=round(cur[0][1],3),e=round(cur[-1][2],3),b=b['id'])); cur=[]
for a,c in zip(caps,caps[1:]):
    if c['s']-a['e']<0.45: a['e']=c['s']
    else: a['e']+=0.35
caps[-1]['e']+=0.4
# đoạn mở đầu: đổi giờ giọng mới sang giờ của bản dựng cũ
old=json.loads(re.search(r'const CAPS = (\[.*?\]);',open('scene3.js').read()).group(1))
OW=[]; 
allw=[w for b in beats[:7] for w in b['words']]
m=0; pairs=[(0.0,0.0)]
for c in old:
    n=len(c['w'].split()); pairs.append((round(allw[m][1],3),c['s'])); m+=n
assert m==len(allw),(m,len(allw))
pairs.append((round(beats[6]['s1']+0.35,3),16.2))
json.dump(dict(beats=[{k:b[k] for k in ('id','v0','v1','s0','s1','gap')} for b in beats],caps=caps,segs=segs,pairs=pairs,dur=DUR,
   words={b['id']:[(t,round(s+b['off'],3)) for t,s,e in b['words']] for b in beats}),open('full/tl.json','w'),ensure_ascii=False)
print('dur',DUR,'beats',len(beats),'caps',len(caps)); print(pairs)
print([ (b['id'],round(b['v0'],1)) for b in beats][::6])
