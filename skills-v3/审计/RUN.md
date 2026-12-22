# 审计脚本 audit.v2.1.js 怎么跑

来源：上线那条线 2026-12-22 实测后转述，由维护规范的线程记录，并对照脚本原文改过。脚本在用户的 Mac 上，审计一直在 Mac 上跑，不在开发机上。原件副本是 `orig/audit.v2.1.js`，sha256 5081f7447b254151565e22cc329e94471cf6a53322cf55f35cb790e8a2ad2008，80 行，9,752 字节。三个输入文件含资料库原始条目，只留在 Mac 上，这里没有，所以真数据上的结果都是 Mac 上跑出来的。

- 命令：`node audit.v2.1.js <根目录> <结果 JSON 的路径>`。两个参数都要给：第一个是含 `web/` 的目录，第二个是写结果的文件。没有外部依赖，node 自带模块即可。
- 必须在 `audit/` 的父目录里跑。它会往 `audit/qb.json`、`audit/deriv.json`、`audit/off.json` 写中间结果。
- 在根目录下固定读三个文件：`web/data/signal-v3.js`、`web/data/obs-v2.js`、`web/signal-v3.js`。
- 不读 `signals-visible.js`。它审全部 key，不管上没上线。

## 改动前的基线（2026-12-22）

样本是线上 35 条，加两条算力，加 rsi。判定：pass 38，HIDE 1（rsi，被内部编号那条正则拦下），其余是旧编号条目。
改动后的要求：原来 pass 的 38 条一条都不许变成不 pass。

## 已知的两处口径问题

1. 内部编号正则只豁免了「DeepSeek R1」（空格），没有豁免「DeepSeek-R1」（连字符）。`checkid.v2.1.py` 第 36 行豁免的是 `DeepSeek[ -]R1`，两个检查对同一个豁免的定义不一致。修法见 `internal-codes.js`。
2. 第 62 行在计数前把材料表的出处格 `v3-by` 整格剥掉，于是材料表的行标题 `v3-mt` 被计成「没有来源的句子」。三条待上线信号实测：行标题 25 行带角标 0，出处格 24 行带角标 24。这一条是口径判断，还没有人拍板，脚本里没有改。12-22 这一批信号在行标题上补的角标，是在这个已知会误判的检查下补的，不等于那些行标题原先没有来源。

## 新旧对比怎么跑

```
cd <这个文件夹在 Mac 上的副本>
node internal-codes.test.js                 # 判别规则的 55 条测试，应全过
node compare.js <含 web/ 的根目录>            # v2.1 对 v2.2，只差内部编号这一条
node compare.js <含 web/ 的根目录> audit.v2.3.js   # v2.1 对 v2.3，再加长度上限的报数
```

`compare.js` 在系统临时目录里跑两版，不写根目录，也不写真正的 `audit/` 文件夹。它先打印三个文件的 sha256，再逐页打印新旧两版的判定、a 到 j 十项的通过情况、旧正则命中的词、新规则命中的词、按简称放行的词，各带前后 20 个字；最后是汇总和两版的原始输出全文。「原来 pass、现在不 pass」的页数不为零时退出码是 1。

## checkid 的新旧对比怎么跑

`checkid.v2.1.py` 的原件副本是 `orig/checkid.v2.1.py`，sha256 8e4b3832ed79f44861d2249949887f8aea9cd15943eece59449b4a9cd60cada2。它的用法是 `python3 checkid.v2.1.py <web 目录> <信号的 key> <截图目录>`，要 playwright 和本机的 Chrome。

```
python3 raw_md_test.py                                   # 链接残留规则的 16 条测试，应全过
python3 compare_checkid.py <web 目录> <key> [<key> ...]    # 或者 @keys.txt，一行一个 key
```

`compare_checkid.py` 对每个 key 先跑 v2.1 再跑 v2.2，把两版的输出原样逐行打印，截图写到临时目录、跑完删掉。「v2.1 通过、v2.2 不通过」的页数不为零时退出码是 1。这个脚本没有在这里端到端跑过，因为这里没有那套浏览器和页面数据；链接残留规则本身有测试。
