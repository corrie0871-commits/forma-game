# 玩法与平台研究

## 第十二轮 · 2026-12-18

**已核实的公开机制**　[Forza Motorsport 7 的天气设置](https://support.forza.net/hc/en-us/articles/360005423073-FM7-Tracks-Weather-and-Lighting)允许符合条件的赛道分开设置开局、中段和结束天气。[Forza Horizon 5 更新说明](https://support.forza.net/hc/en-us/articles/16788092475539-FH5-Release-Notes-May-23rd-2023)讨论了长赛程中天气不同步的竞赛问题。[GT7 在线手册](https://www.gran-turismo.com/us/gt7/manual/race/04)区分单段和整圈的对照成绩。这些资料说明机制，不能证明本项目的市场表现。

**本作取舍**　跑速由关卡决定，比用时会让同一段大多打平，因此记录该段实际新增得分。只保留单次真实跑法作幽灵。冒险每局只变天一次，玩家可以提前预判。统一赛道保持无天气加成，避免不同跑次判定不一致。首领专装必得，隐藏商店按本局种子配货，风险来自搭配和操作。

**待证假设**　只刷新一段是否足以促成再跑、购物是否打断连续闯关、玩家能否在雨中主动推迟滑铲，需要试玩观察。此次无法读取[微信小游戏官方入口](https://developers.weixin.qq.com/minigame/)的完整内容，未新增任何需要账号授权的微信能力，未推定正式审核结果。

## 第十一轮 · 2026-12-18

**公开资料**　[任天堂计时赛介绍](https://www.nintendo.com/en-ca/gaming-systems/switch-2/featured-games/mario-kart-world/modes/)描述了个人纪录及幽灵对照。[暴雪炼狱大军机制](https://news.blizzard.com/en-us/article/24119591/slay-endless-demons-in-season-of-the-infernal-hordes)将收益与代价放在波次选择中。[Supercell 2026 年 2 月更新](https://supercell.com/brawlstars/en/blog/release-notes/release-notes-february-2026/)介绍了逐阶段强化的首领。这些资料能核对玩法，未提供可直接套用到本作的留存或营收数据。

**设计推断**　跑速由赛程决定，因此用同一时刻的得分和动作回放比较表现。将风险奖励限制为一层，保留无代价补给，减少失误后连续多层被压制的情况。终极首领让手动反击和穿环分别发挥作用，避免高伤技能直接跳过机制。

**待验证**　能否根据残影学会跳跃、是否愿意用护盾换高风险路线、漏环后即时重试是否减少挫败，都需要真实玩家反馈。此次检索无法读取[微信小游戏文档](https://developers.weixin.qq.com/minigame/)和[本地存储页](https://developers.weixin.qq.com/minigame/dev/api/storage/wx.setStorageSync.html)，沿用已有本机存储和游客配置。未据此确认新接口权限或正式上线资格。

## 第十轮 · 2026-12-18

**已核实的公开机制。** [暴雪的装备库说明](https://news.blizzard.com/en-us/article/24167111/master-the-occult-in-season-of-witchcraft)介绍了保存和加载不同装备、技能配置的方式。[Supercell 2026 年 4 月更新](https://supercell.com/brawlstars/en/blog/release-notes/release-notes-april-2026/)介绍了分阶段首领和会改变战斗条件的场地对象。两者是机制参考，未提供适用于本游戏的留存提升或商业回报证据。

**本轮取舍。** 用三个槽保存整队配置，首件自动穿戴，后续收集不替换正在使用的词条。让既有跳跃、滑铲和穿环参与首领反击，复用大招按键，避免再占一个手机触控区。独立生成掉落，不改变赛道随机数。视觉、音效与路线为本项目自制。

**待验证。** 把合体留给破甲窗口是否比满能量就释放更有吸引力，穿环能否成为玩家愿意练习的技巧，以及不重复掉落是否提升再战意愿，都需要玩家测试。微信继续依照[本地存储接口](https://developers.weixin.qq.com/minigame/dev/api/storage/wx.setStorageSync.html)保存进度，无新增账号或付费接口。

## 第九轮 · 2026-12-18

**公开规则。** Supercell 的 [Buffies 说明](https://support.supercell.com/brawl-stars/en/articles/buffies-2.html)将伙伴与角色技能关联，并单列纯外观收藏。[任务说明](https://support.supercell.com/brawl-stars/en/articles/quests-3.html)区分赛季任务与特定活动任务，赛季任务可以跨日累计。这些资料说明具体机制，未披露这些机制单独引起的留存或收入变化。

**设计判断。** 跑酷中已有跳、滑、开大三个主动输入。把伙伴绑定在成功操作上可以减少额外触控。选用固定解锁条件、免费退点和外观奖励。深渊采用隔层奇遇，同组不重复，避免额外弹窗。角色、像素形象和事件均为本项目原创。

**待验证。** 小关是否足以教会玩家使用绒团，开放新伙伴是否带动再战，五秒冷却是否使星鳐仍有连击感，都需要实际玩家。自动回放仅能发现数值异常，不能验证玩家偏好。

**平台。** 核对微信小游戏 [wx.setStorageSync](https://developers.weixin.qq.com/minigame/dev/api/storage/wx.setStorageSync.html)，继续用本地单键存档。没有新增登录、社交关系、广告、支付或网络传输。游客工具中的 API 模拟提示不能用作正式账号权限的证据。

## 第八轮 · 2026-12-18

| 公开资料 | 设计判断 | 验证问题 |
| --- | --- | --- |
| [Supercell 模式说明](https://support.supercell.com/brawl-stars/en/articles/game-modes-14.html)列出轮换规则和逐段提高难度的首领挑战。[事件修饰规则](https://support.supercell.com/brawl-stars/en/articles/event-modifiers-13.html)说明活动可改变战斗条件。 | 同周固定招式，跨周改护甲分布与招式顺序，分半血、首胜和无碰撞三档。 | 同一周的第二次开局是否发生在首胜后？ |
| [Dead Cells 官方开发日志](https://store.steampowered.com/news/posts/?appids=588650&enddate=1668508475&feed=steam_community_announcements)记录了 Boss Rush 对前置解锁和入口的调整。 | 让深渊和周战开局即玩，秘岛提供明确的主线条件，避免玩家反复点锁。 | 不看说明的玩家能否自己找到两条支线？ |
| 微信官方[本机读取](https://developers.weixin.qq.com/minigame/dev/api/storage/wx.getStorageSync.html)与[本机写入](https://developers.weixin.qq.com/minigame/dev/api/storage/wx.setStorageSync.html)页面已复核。 | 游客端沿用存储接口。每层写入已获得的资源，营地结束整局时再结算经验。 | 后台中断、存储失败和不同真机性能待验证。 |

公开设计和开发日志只能说明机制存在。没有取得同期微信、抖音、Poki 或 CrazyGames 可比的付费、获客及留存数据。现有跨平台对照见早期记录。本轮的角色、星鲸、群岛、套装和节奏表均用项目原有绘制体系和独立规则实现。

## 第七轮 · 2026-12-17

| 公开可核对的机制 | 设计推断与本轮选择 | 需要试玩确认 |
| --- | --- | --- |
| [Poki 上的 Roper](https://poki.com/en/g/roper) 用简单输入和关卡收集目标组织跑酷。 | 将收集、无碰撞拆成可选星，降低第一次通过的门槛。 | 只拿一星后是前进还是立即补星？ |
| [Run 3](https://poki.com/en/g/run-3) 通过不同路面改变跳跃节奏，并提供可解锁角色。 | 每章先练一种动作，再穿插旧动作。隐藏角色奖励熟练度，技能依赖玩家自己闪避。 | 3-3 的断连是否容易理解？朔月是否挤掉原有角色？ |
| [Supercell 任务说明](https://support.supercell.com/brawl-stars/en/articles/quests-3.html) 介绍每日任务、进度奖励与任务更换。 | 三个不同难度的任务指向可玩关卡，长期奖励按领取总数累计。暂不做换任务和付费进度。 | 哪种任务跳过率高？领到沙漏后是否还会回来？ |
| 复核了[微信小游戏指引](https://developers.weixin.qq.com/minigame/)和本地存储的[读取](https://developers.weixin.qq.com/minigame/dev/api/storage/wx.getStorageSync.html)、[写入](https://developers.weixin.qq.com/minigame/dev/api/storage/wx.setStorageSync.html)。 | 复用现有读写接口，游客也可离线游玩。 | 换机、清除存储和本地时钟变动会影响进度，正式服若做可交易奖励须另行验证。 |

本轮参考的是公开玩法说明。没有获得可比的当期微信、抖音或海外用户数据，无法据此判断近期排名、留存提升或营收。既有跨平台调研见前几轮。地图、角色、装备和关卡由本项目自行绘制和编排。

## 第六轮 · 2026-12-17

| 可核对的公开设计 | 本轮推断与应用 | 待验证 |
| --- | --- | --- |
| [Rogue Runner 的 Steam 页面](https://store.steampowered.com/app/3332790/Rogue_Runner/)描述跑酷、区域、武器与多技能组合。[Void Runner](https://store.steampowered.com/app/4714640/Void_Runner/)介绍不同模式和重复尝试中的能力搭配。 | 将每局变化放在独立的短远征里，保留每日统一规则。三次选牌后重开即可尝试另一种组合。 | 玩家是否会为下一组强化重玩？选牌是否打断节奏？ |
| [Supercell 2026 年 11 月更新](https://supercell.com/brawlstars/en/blog/game-updates/release-notes-november-2026/)列出同一技能的不同强化效果及协同特性。 | 以同系进化和三色加分形成能看懂的取舍，并为龙王保留必需的手动反击。 | 攻击型角色是否仍会压过防御型角色？ |
| 复核微信官方[触摸事件](https://developers.weixin.qq.com/minigame/dev/api/device/touch-event/wx.onTouchStart.html)与[本地写入](https://developers.weixin.qq.com/minigame/dev/api/storage/wx.setStorageSync.html)。 | 沿用游客触控、本地存档和已接入的音效，避免新增平台权限。 | 低端真机触摸、系统中断、存档异常和正式账号权限待验证。 |

页面描述只能证明相关机制，不能证明其对本作的收益。暂无同口径的小团队成本、玩家评价样本、微信及抖音当期转化数据。Poki、CrazyGames、微信和抖音的既有对照见前几轮。本轮场景、龙王、图标及组合代码均在现有像素绘制系统内创作。

## 第五轮 · 2026-12-17

| 可核对的公开信息 | 设计推断 | 本作需要验证 |
| --- | --- | --- |
| [Rhythm Quest 的 Steam 介绍](https://store.steampowered.com/app/1635640/Rhythm_Quest/)展示双键操作、不同敌人对应不同动作组合，以及额外关卡。 | 将已有操作重新组合成短挑战，避免为新关卡再添加按键。 | 看到倒计时后，玩家是否理解要在过门前开大？ |
| [Poki 上的 Run 3](https://poki.com/en/g/run-3)介绍角色移动差异及可选挑战。[Sonic Dash 的发行方更新记录](https://apps.apple.com/cy/app/sonic-dash-run/id582654048)有新增角色和奖励调整。 | 让玩家先试用再决定练谁。破障、吸星、恢复和直击分别适配不同局面。 | 试用会增加主动换人和再战吗？高等级角色会压缩挑战空间吗？ |
| 重新读取了[微信小游戏指引](https://developers.weixin.qq.com/minigame/)、[音频上下文](https://developers.weixin.qq.com/minigame/dev/api/media/audio/wx.createInnerAudioContext.html)和[短震动](https://developers.weixin.qq.com/minigame/dev/api/device/vibrate/wx.vibrateShort.html)。 | 沿用本地音源、失效降级及切后台释放。震动只辅助强调，不承担判定。 | 真机静音、短震动、后台恢复与音量混合仍待实测。 |

本轮补查角色和隐藏挑战，微信、抖音、CrazyGames 的既有对照见前几轮。上述页面不提供本作的转化、留存、差评比例或收入。所有角色、图案、曲调和参数为本项目原创。未开通任何新增平台服务。

## 第四轮 · 2026-12-17

| 公开资料 | 设计推断与本轮决策 | 待验证问题 |
| --- | --- | --- |
| [Poki 的 Run 3](https://poki.com/en/g/run-3)介绍探索与无尽模式、解锁角色和移动差异。 | 主赛之外保留短目标。三名可解锁队友各有不同的触发条件，仍然只需跳跃和滑铲。 | 玩家会为不同赛道换人吗？ |
| [Steam 上的 Rhythm Quest](https://store.steampowered.com/app/1635640/Rhythm_Quest/)展示随节奏跳跃、攻击与飞行。 | 保留清晰的出招间隔，把闪避同时作为反击输入。半血后给反击更高分值。 | 玩家能否从血量和反击光效理解胜负？ |
| [Halfbrick 的 Jetpack Joyride 2](https://www.halfbrick.com/games/jetpack-joyride-2)介绍装备和敌人变化。[周年活动](https://www.halfbrick.com/blog/jetpack-joyride-2-turns-four-claim-anniversary-rewards-this-september)使用头像和游戏内货币。[CookieRun 的商店更新](https://apps.apple.com/bb/app/cookierun-ovenbreak/id963067330)持续加入角色、服饰和主题活动。 | 采用永久首胜与透明累计门槛。让一次星环首胜足够换第一名队友。 | 首胜之后是否愿意换人再战，后续目标是否太远？ |

资料只支持上列机制和活动，不证明本作留存或收入。没有取得同口径的转化、开发成本和负评样本。角色、战斗图案、像素绘制和参数均为本作设计。参考[抖音小游戏自审标准](https://developer.open-douyin.com/docs/resource/zh-CN/mini-game/operation1/norms/standards)记录后续平台检查。微信官方入口本轮未能在线重新读取，复查了前次留存的[触摸](https://developers.weixin.qq.com/minigame/dev/api/device/touch-event/wx.onTouchStart.html)与[本地存档](https://developers.weixin.qq.com/minigame/dev/api/storage/wx.setStorageSync.html)文档及游客工具表现。未引入新的账号权限或平台接口。

## 第三轮 · 2026-12-17

| 可查证的机制或报道 | 设计判断与本轮实现 | 需要真人验证的问题 |
| --- | --- | --- |
| [Apple 的 Alto’s Odyssey 专题](https://apps.apple.com/ca/iphone/story/id1343913400)与[商店介绍](https://apps.apple.com/by/app/altos-odyssey-remastered/id1538650027)展示不同地貌、探索和挑战。 | 转场可以预告操作变化。海湾练二跳，山谷练滑铲，港湾练限高，雪境练混合。 | 玩家是否会因为看见下一段风景而重开？ |
| [Halfbrick 的玩家访谈](https://www.halfbrick.com/blog/community-spotlight-john-haasl)记录 Jetpack Joyride 玩家追逐个人纪录、任务与徽章。[近期的操控更新](https://www.halfbrick.com/blog/a-whole-new-way-to-race-in-jetpack-joyride-racing)来自独立的竞速作品。 | 给短局和长线各一个目标。分局收集解锁外观，高手可单圈全收。单个访谈不代表玩家总体。 | 玩家更关心四章、升级，还是超过上局？ |
| [Steam 的 BIT.TRIP RERUNNER](https://store.steampowered.com/app/2222540/BITTRIP_RERUNNER/)将动作与障碍节奏结合。[Poki 的 Subway Surfers](https://poki.com/en/g/subway-surfers)列出日常收集和角色解锁。 | 障碍用不同形状和箭头区分。首遇单独展示，再混排。日赛按同一种子比较，永久跑服不提供能力优势。 | 窄屏是否来得及读懂红门和蓝门？ |
| [CrazyGames 的 Electron Dash](https://www.crazygames.com/game/electron-dash)展示高速跑跳与避障。[抖音小游戏信息规范](https://developer.open-douyin.com/docs/resource/zh-CN/mini-game/operation1/norms/game-info-audit)涉及题材、画风和玩法描述。 | 保留清楚的跑者轮廓，使用实际运行截图。微信沿用[官方小游戏入口](https://developers.weixin.qq.com/minigame/)所列平台能力，本轮在游客工具里仅验证离线玩法。 | 最后 20 秒是否因为提示遮挡而误判？ |

仅借鉴玩法模式。没有使用参考作品的角色、地图、美术、音效或代码。上述材料没有提供可比较的开发成本、留存、付费或负面评价样本。本轮难度证据见 [测试](TEST.md)，不从脚本推算玩家通过率。

## 第二轮复查 · 0.2.0

- [Poki 对 Web 游戏的评估重点](https://developers.poki.com/guide/what-we-look-for)涉及操作感和玩法循环，[平台试测流程](https://developers.poki.com/guide/how-testing-works)区分试玩时长和点击进入等阶段。[抖音小游戏运营指引](https://developer.open-douyin.com/docs/resource/zh-CN/mini-game/guide/minigame/operationalguidelines)介绍了内容展示和复访入口。上述资料没有提供本作的重玩率。
- 本地证据来自同样 100 条赛道。原版以极短间隔输入第二跳时，高栏通过有困难。失败后普通经典模式切换路线，难以复练。假设是玩家看到可跨过的上次失误点时会更愿意主动再开局。验证时把自动拾取与主动起跳区分开。
- 复核[微信工具下载](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)、[短音频及资源释放](https://developers.weixin.qq.com/minigame/dev/api/media/audio/wx.createInnerAudioContext.html)、[短震动](https://developers.weixin.qq.com/minigame/dev/api/device/vibrate/wx.vibrateShort.html)和[窗口变化](https://developers.weixin.qq.com/minigame/dev/api/ui/window/wx.onWindowResize.html)。游客模式用于本地验证，不推定具备正式账号权限。

以下链接为本轮查阅记录。平台自述、榜单快照与本游戏数据分别处理。未核实的研发成本、净利润和买量归因均留空。

| 可核实信息 | 设计推断 | 本游戏待验证 |
| --- | --- | --- |
| [微信官方入口](https://developers.weixin.qq.com/minigame/)收录《星途》和《腾讯桌球》的历史案例。[11 月 27 日第三方畅玩榜](https://ai.xianjianwendao.com/kb/rank?date=2026-11-27&period=day&platform=wx_minigame&rank_type=most_played)列出《抓大鹅》等休闲游戏。榜单不能证明留存或利润。 | 目标应能从单个画面读懂。 | 不看帮助能否在第一处障碍前跳起？ |
| [抖音开放平台 2026 年第 1 期](https://developer.open-douyin.com/forum/bulletin/post/698d9852a9441abeb0d4c8e0)拆解了《我来掌勺》等题材如何进入短视频场景。 | 一个有动作结果的片段更适合展示。 | 高栏二段跳与连续收星哪种片段更愿意发给朋友？ |
| [Steam《A Game About Digging A Hole》](https://store.steampowered.com/app/3244220/A_Game_About_Digging_A_Hole/)开发者自述利用业余时间制作，围绕挖掘、出售、升级和结局展开。抓取时近期评价与整体英语评价有差距，口径不同，不能由此归因。 | 小团队可用单一动作配合短目标。 | 一分钟完成目标是否比无尽跑更容易促成第二局？ |
| [CrazyGames 的 Space Waves](https://www.crazygames.com/game/space-waves)以一键操作穿越障碍，并提供不同难度。 | 失败时要让玩家知道下一次该如何改进。 | 用明确的双箭头提示高栏，记录碰撞位置。 |
| [Poki 对 Blumgi 的访谈](https://poki.com/blog/developer-spotlight-blumgi-games-part-2)强调小窗口可读性和简洁操作。[Mibbon 的访谈](https://poki.com/blog/developer-spotlight-mibbon)介绍其团队转向小型 Web 作品和测试的过程。 | 首版优先在手机上看清角色和交互对象，避免制作大地图。 | 用窄屏、横屏和真人首测验证。 |

小团队自述并非独立审计。平台分发、广告结算和玩家地区不同，不能外推收入。没有取得本游戏的负评样本，优先访谈失败是否突兀、星星是否遮挡、关卡是否重复。每轮先复查有变化的榜单、政策与新增反馈，再决定是否换玩法。

## 微信核验清单

本轮从[官方文档指引](https://developers.weixin.qq.com/minigame/)直接读取[开发指南](https://developers.weixin.qq.com/minigame/dev/guide/)、[画布](https://developers.weixin.qq.com/minigame/dev/api/render/canvas/wx.createCanvas.html)、[触摸](https://developers.weixin.qq.com/minigame/dev/api/device/touch-event/wx.onTouchStart.html)、[窗口](https://developers.weixin.qq.com/minigame/dev/api/base/system/wx.getWindowInfo.html)、[前台](https://developers.weixin.qq.com/minigame/dev/api/base/app/life-cycle/wx.onShow.html)和[本地缓存](https://developers.weixin.qq.com/minigame/dev/api/storage/wx.setStorageSync.html)。基础离线入口采用一次创建屏幕画布、触摸和前后台暂停。未取得账号专属后台权限证据。

- [注册](https://developers.weixin.qq.com/minigame/introduction/guide/register.html)、[IAA 流程](https://developers.weixin.qq.com/minigame/introduction/guide/iaa.html)、[资质](https://developers.weixin.qq.com/minigame/introduction/guide/zzsh-iaa.html)、[版本审核](https://developers.weixin.qq.com/minigame/introduction/guide/bbsh.html)、[隐私](https://developers.weixin.qq.com/minigame/introduction/guide/privacy.html)。按实际主体和类目核对认证、名称、品牌授权、适龄、实名认证及防沉迷、隐私、小游戏和小程序备案。IAA 指引中英文名称、品牌合作可能涉及额外材料，虚拟支付路线要另核。当前未选择商业类别或提交审核。
- [原生转发](https://developers.weixin.qq.com/minigame/dev/api/share/wx.shareAppMessage.html)支持 query 和 5:4 画面。Web 分享卡用 1000 × 800。原生能力待核实后只传关卡种子和目标分，朋友主动进入并开局，分享不发奖。
- [开放数据域](https://developers.weixin.qq.com/minigame/dev/guide/open-ability/open-data.html)约束好友与群数据读取。[社交能力](https://developers.weixin.qq.com/minigame/introduction/commercialization/social-contact/capacity.html)包含有开通条件的聊天工具等。群赛、好友榜、擂台、协作、游戏圈均未启用。搜一搜、公众号、视频号、节日内容先核对实际可见入口及关联资格，再评估转化。禁止以外链替代原生审核或强制导流。
