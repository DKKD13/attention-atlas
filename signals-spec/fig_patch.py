import sys
p=sys.argv[1]; s=open(p,encoding='utf8').read()
a=s.index('## 主图'); b=s.index('```bars')
intro='''## 主图

把榜单上的各家和亚马逊的两个版本按训练算力排在一起（图 1）。最费算力的是英伟达的 SONIC，**21,000 GPU 小时**；最省的 PartyMimic 只用 **0.52**。行走类动作的误差却挤在一起，大多在 25 到 33 毫米。[·](https://github.com/EGalahad/sim2real/blob/main/docs/src/data/gpu_hours_provenance.json)[·](https://arxiv.org/html/2611.40248v1)

'''
s=s[:a]+intro+s[b:]
s=s.replace('```bars\n# log\n','```bars\n# log\ntitle: 图 1　算力差了四个数量级，误差在同一档\nsub: 横条：训练用的 GPU 小时（对数刻度）。右侧数字：GPU 小时 · 行走类动作的全身位置误差（毫米）\nsrc: sim2real 榜单的算力出处文件与榜单数据；Holosoma-Tracker 论文。橙色两行是亚马逊的旗舰和实验版\n',1)
import re
s=re.sub(r'cap: 横条是训练用的 GPU 小时（对数刻度），右边是行走类动作的全身位置误差。算力差了四个数量级，误差大多在 25 到 33 毫米。','cap: ',s)
s=s.replace('SONIC（英伟达） | 21000 | 21,000 GPU 小时 · 28.73 毫米','SONIC（英伟达） | 21000 | 21,000 · 28.73')
open(p,'w',encoding='utf8').write(s)
s=open(p,encoding='utf8').read()
for a,b in [('**它是人形机器人最底层的控制程序，上面所有东西都要经过它。**','**全身跟踪器是最底层的控制程序，上面所有东西都要经过它。**'),
            ('**它把「估方向」换成了「算方向」。**','**新方法把「估方向」换成了「算方向」。**'),
            ('**因为它靠试错。每次该往哪边改，是从大量试的结果里估出来的。**','**老方法靠试错，每次该往哪边改是估出来的。**'),
            ('**应该在身体和地面接触多的动作上不行。数据显示确实如此。**','**新方法应该在接触地面多的动作上不行，数据显示确实如此。**'),
            ('**上限取决于两件没有人量过的事：动作数据变多以后还快不快，真机上行不行。**','**能走多远，取决于两件还没有人量过的事。**')]:
    print(a in s); s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s)
