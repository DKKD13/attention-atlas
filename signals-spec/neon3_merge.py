import re,sys
s=open(sys.argv[1],encoding='utf8').read()
a=s.index('## 材料'); b=s.index('## 推导过程')
out=[]
for l in s[a:b].split('\n'):
    if l.startswith('| ') and l.count(' | ')>=4 and not l.startswith('| ---'):
        c=[x.strip() for x in l.strip().strip('|').split(' | ')]
        if len(c)==5:
            if c[0]=='日期': l='| 日期 | 谁做了什么 | 原文怎么写 | 这说明什么 |'
            else:
                q=c[3] if c[3] not in ('—','') else '这一条没有摘到原句'
                q='<br>'.join(('<span class="orig">%s</span>'%x if x.startswith('「') else '<span class="by">%s</span>'%x[2:] if x.startswith('— ') else x) for x in q.split('<br>'))
                who,_,paren=c[1].partition('（')
                who='**%s**'%who+('（'+paren if paren else '')
                l='| %s | %s<br>%s | %s | %s |'%(c[0],who,c[2],q,c[4].replace('<br>','<br><br>'))
    elif l.startswith('| ---'): l='|---|---|---|---|'
    out.append(l)
s=s[:a]+'\n'.join(out)+s[b:]
H={'全身跟踪器是什么，在哪一层':'全身跟踪器是最底层的控制程序，上面所有东西都要经过它','原来的做法为什么要上万 GPU 小时':'老方法靠试错，每次该往哪边改是估出来的','新做法改了哪一步':'新方法把「估方向」换成了「算方向」','按这个原理，它应该在哪里不行':'新方法应该在接触地面多的动作上不行，数据显示确实如此','还能走多远':'能走多远，取决于两件还没有人量过的事'}
for k,v in H.items():
    m=re.search(r'### %s\n\n\*\*[^\n]*\*\*\n'%re.escape(k),s)
    assert m,k
    s=s[:m.start()]+'### %s\n\n**%s。**\n'%(k,v)+s[m.end():]
open(sys.argv[2],'w',encoding='utf8').write(s)
