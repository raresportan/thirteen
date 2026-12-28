from itertools import permutations,combinations
import random,json
random.seed(87)
cast=['Nell','Otto','Pearl','Felix','Mabel','Dev','Kit','Vera','Cole','Lin','Reed','Iris']
groups=['081','1243','2657','3549','41706','53289','679a2','7a580','849a16','93607a','a51842','b028a6']
out=[]
for k,g in enumerate(groups):
 ids=[int(a,16) for a in g]
 n=len(g)
 perms=list(permutations(ids))
 ans=random.choice(perms)
 rules=[]
 def add(s,fn):
  if fn(ans):rules.append([s,[int(fn(p)) for p in perms]])
 for a in ids:
  A=cast[a]
  if k<5:add(f'{A} was not first or last.',lambda p:p.index(a) not in [0,n-1])
  if k>2:add(f'{A} was at one end.',lambda p:p.index(a) in [0,n-1])
  if k>4:add(f'{A} held an even position.',lambda p:p.index(a)%2)
  for b in ids:
   if a==b:continue
   B=cast[b]
   add(f'{A} came before {B}.',lambda p:p.index(a)<p.index(b))
   add(f'{A} came just after {B}.',lambda p:p.index(a)==p.index(b)+1)
   if a<b:
    add(f'{A} and {B} were consecutive.',lambda p:abs(p.index(a)-p.index(b))==1)
    if k>0:add(f'One person separated {A} and {B}.',lambda p:abs(p.index(a)-p.index(b))==2)
    if k>3:add(f'{A} and {B} were not consecutive.',lambda p:abs(p.index(a)-p.index(b))>1)
    if k>5:add(f'Two people separated {A} and {B}.',lambda p:abs(p.index(a)-p.index(b))==3)
    if k>6:
     for d in ids:
      if d not in (a,b):add(f'{cast[d]} came somewhere between {A} and {B}.',lambda p:min(p.index(a),p.index(b))<p.index(d)<max(p.index(a),p.index(b)))
 def count(rs):return sum(map(all,zip(*(r[1] for r in rs)))) if rs else len(perms)
 for trial in range(500):
  random.shuffle(rules);rs=[];num=len(perms)
  for r in rules:
   new=count(rs+[r])
   if new<num:rs.append(r);num=new
   if num==1:break
  for r in rs[:]:
   if count([v for v in rs if v!=r])==1:rs.remove(r)
  if n-1<=len(rs)<=6 and (k<7 or any('somewhere' in r[0] for r in rs)):break
 assert count(rs)==1
 random.shuffle(ids)
 while sum(a==b for a,b in zip(ids,ans))>0:random.shuffle(ids)
 out.append([ids,ans,[s for s,_ in rs]])
 print(k,ans,out[-1][-1])
open('src/puzzles.js','w').write('const names='+json.dumps(cast)+', puzzles='+json.dumps(out))
