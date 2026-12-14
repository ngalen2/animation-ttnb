import json
S=json.load(open('full/shots.json')); D=json.load(open('full/tl.json'))['dur']
T=[1.0,6.0,11.5]
for i,(t,n) in enumerate(S):
    e=S[i+1][0] if i+1<len(S) else D
    T.append(round(t+(e-t)*0.72,2))
json.dump(T,open('full/stimes.json','w'))
