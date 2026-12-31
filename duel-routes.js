/* Checkpoints and starting positions for the practice routes. */
const practiceRoutes = (() => {
  const {OcgLocation:L,OcgMessageType:M} = PuppetCore;
  const blood = 63825486;
  const soldiers = 36436372;
  const arms = 29216967;
  const knight = 4145915;
  const cow = 99229085;
  const chimera = 97520532;
  const fanta = 76290637;
  const fanatix = 3685372;
  const mansion = 36890111;
  const strings = 75433814;
  const darkStrings = 69170557;
  const leo = 48995978;
  const disaster = 6165656;
  const upgrade = 94220427;
  const numeron = 48333324;
  const rankFour = 7593748;
  const fixtureSkill = 199000001;
  const baby = 43598843;
  const bisque = 79086452;
  const lockBird = 94145021;
  const skullMeister = 67750322;
  const giantGrinder = 88120966;
  const giantHunter = 33776843;
  const requiem = 1621413;
  const rebellion = 16195942;
  const ophion = 91279700;
  const tachyon = 88177324;
  const transmigration = 8038143;
  const mirrorjade = 44146295;
  const retribution = 17751597;

  // Card list from the opening deck view and card explanations in BV1yLs66DEhW.
  const deck = {
    main:[
      [10000080,1],[blood,3],[arms,3],[baby,1],[lockBird,1],[bisque,1],[soldiers,3],
      [cow,1],[knight,1],[66236707,1],[numeron,1],[upgrade,1],[57093995,2],[5556668,2],
    ],
    extra:[[giantGrinder,2],[strings,2],[fanta,2],[rankFour,1],[chimera,2]],
    skillExtra:[[giantHunter,1],[darkStrings,1],[disaster,1],[fanatix,1],[leo,1]],
  };

  const on = (s,code,zone = L.MZONE) => s[0][zone].find(card => card?.code === code);
  const field = code => s => on(s,code);
  const hand = code => s => on(s,code,L.HAND);
  const grave = code => s => on(s,code,L.GRAVE);
  const opponentGrave = (s,code) => s[1][L.GRAVE].some(card => card.code === code);
  const banished = (s,code) => on(s,code,L.REMOVED);
  const levelEight = (s,code) => on(s,code)?.level === 8;
  const over = (s,host,code) => on(s,host)?.overlayCards?.includes(code);
  const gifted = (s,code) => s[1][L.MZONE].some(card => card?.code === code);
  const checkpoint = (title,hint,done) => [title,hint,done];
  const search = (detach,label) => checkpoint('拔素材，迷魅检索升阶',
    `点迷魅发动，去掉素材里的${label}，从牌组拿紧急混沌之力。`,
    s => hand(upgrade)(s) && grave(detach)(s));
  const firstRankUp = checkpoint('第一次升阶成迷狂',
    '发动紧急混沌之力，选迷魅，叠出原攻 3100 的迷狂机械神。',
    s => over(s,fanatix,fanta));
  const cowReturns = checkpoint('牛啸拔迷魅，自己起跳',
    '发动墓地牛啸，明确选迷狂下面的迷魅作代价。迷魅要进墓，稍后拿回升阶。',
    s => field(cow)(s) && grave(fanta)(s));
  const summonStrings = (partner,label) => checkpoint('第二组八星叠 No.40',
    `用牛啸和${label}做 No.40 天堂之弦。`,
    s => over(s,strings,cow) && over(s,strings,partner));
  const recoverFirst = checkpoint('升阶自回，暂时不跳迷魅',
    '选紧急混沌之力自身的墓效。迷魅的复活先不连锁，留给下一次升阶。',
    s => hand(upgrade)(s));
  const mark = checkpoint('No.40 拔素材，给迷狂上弦',
    '发动天堂之弦，去掉一个素材。检查迷狂有弦指示物，再继续升阶。',
    s => Object.values(on(s,fanatix)?.counters || {}).includes(0x1024));
  const summonDarkStrings = checkpoint('第二次升阶成 CNo.40',
    '从手牌发动紧急混沌之力，选 No.40，升成 CNo.40 魔鬼之弦，进入炸场连锁。',
    field(darkStrings));
  const recoverSecond = checkpoint('连锁墓地迷魅，第二次回收升阶',
    '这一次连锁迷魅复活到己方，再选紧急混沌之力回手。CNo.40 炸带弦的迷狂并抽卡，对手剩 2450。',
    (s,lp) => field(fanta)(s) && hand(upgrade)(s) && lp[1] === 2450);
  const makeChimeraForSkill = checkpoint('用 CNo.40 和迷魅连接奇美拉',
    '确认 1550 伤害已结算。选择 CNo.40 和复活的迷魅作机械族素材，把奇美拉放到额外怪兽区。',field(chimera));
  const findBlood = checkpoint('奇美拉拿第二张血腥',
    '发动奇美拉，选牌组中的血腥娃娃并加入手牌。拒绝后续特召，血腥留给技能。',
    (s,lp,m) => hand(blood)(s) && m?.type === M.SELECT_IDLECMD);
  const finish = [
    checkpoint('技能③送血腥，派出 No.88',
      '发动地狱人偶的冥动③，送手牌的血腥娃娃，选择 No.88 命运之狮。',field(leo)),
    checkpoint('第三次升阶成 CNo.88',
      '对 No.88 发动紧急混沌之力。CNo.88 灾厄之狮此时只有 No.88 这一张素材。',
      s => over(s,disaster,leo)),
    checkpoint('取除唯一素材，烧 500',
      '发动 CNo.88，点图取除 No.88。确认对手剩 1950 LP，CNo.88 零素材。',
      (s,lp) => lp[1] === 1950 && on(s,disaster)?.overlayCards?.length === 0),
    checkpoint('结束回合，结算特殊胜利',
      '点「结束回合」，由引擎检查零素材和对手 LP≤2000，结算 CNo.88 特殊胜利。'),
  ];
  const finishWithNumeron = [
    finish[0],
    checkpoint('用源数之力把 No.88 升成 CNo.88',
      '对 No.88 发动源数之力，选择 CNo.88。此时 CNo.40 的伤害已经结算。出现迷魅复活提示时可以跳过。',
      s => over(s,disaster,leo)),
    finish[2],finish[3],
  ];

  const bloodSteps = [
    checkpoint('血腥展示 R4，拉小兵队',
      '发动手中唯一的血腥娃娃，展示 R4 癸干忒斯娃娃，从牌组拉小兵队。',
      s => field(blood)(s) && field(soldiers)(s)),
    checkpoint('小兵队送墓牛啸',
      '同意发动小兵队的登场效果，选牛啸送墓，小兵队成为八星。',
      s => levelEight(s,soldiers) && grave(cow)(s)),
    checkpoint('用血腥和小兵连接奇美拉',
      '从额外卡组选奇美拉娃娃，选择场上的血腥和小兵队，放到亮起的额外怪兽区。',field(chimera)),
    checkpoint('血腥回手，奇美拉拿剪刀臂',
      '让血腥发动墓效回手。再发动奇美拉，把剪刀臂加入手牌。拒绝附带的特召，留给下一步通召。',
      (s,lp,m) => hand(blood)(s) && hand(arms)(s) && m?.type === M.SELECT_IDLECMD),
    checkpoint('通召剪刀臂，堆杀手骑士',
      '通召剪刀臂并发动效果，从牌组选杀手骑士送墓。',s => field(arms)(s) && grave(knight)(s)),
    checkpoint('发动杀手骑士的墓效回手',
      '杀手骑士从牌组进墓，点击它的墓地触发，把它拿回手。',hand(knight)),
    checkpoint('骑士复活牛啸，再下自己',
      '点手里的骑士，选墓地牛啸，留出两个主怪兽格。由骑士把牛啸救回，牛啸自己的起跳仍可用。',
      s => field(knight)(s) && field(cow)(s)),
    checkpoint('墓地小兵让两只四星一起升八',
      '除外墓地小兵队，选剪刀臂和骑士两张，再确认。牛啸本来就是八星。',
      s => banished(s,soldiers) && levelEight(s,arms) && levelEight(s,knight)),
    checkpoint('牛啸＋任一八星叠迷魅',
      '牛啸必须当素材。另一个素材选八星骑士或八星剪刀臂，留下另一只做下一组超量。',
      s => over(s,fanta,cow)),
    search(cow,'牛啸'),firstRankUp,cowReturns,
    checkpoint('牛啸＋留下的八星叠 No.40，升阶自回',
      '用复活的牛啸和第一组留下的八星叠天堂之弦。只发动升阶自己的墓效，跳过迷魅的复活。',
      s => field(strings)(s) && hand(upgrade)(s)),
    mark,
    checkpoint('升 CNo.40 炸场，迷魅捞升阶',
      '升成魔鬼之弦，让迷魅连锁复活到我方场并捞升阶。炸带弦的迷狂和奇美拉，抽一张并烧 1550。',
      (s,lp) => field(darkStrings)(s) && field(fanta)(s) && hand(upgrade)(s) && lp[1] === 2450),
    ...finish,
  ];

  const armsSteps = [
    checkpoint('通召剪刀臂，送墓血腥',
      '用唯一的起手通召剪刀臂，发动它的堆墓效果，从牌组选血腥娃娃。',s => field(arms)(s) && grave(blood)(s)),
    checkpoint('血腥在新连锁回手',
      '发动墓地血腥的回手。这回合已用过一次，斩杀前要靠奇美拉拿另一张。',hand(blood)),
    checkpoint('血腥展示 R4 拉小兵队',
      '发动手里的血腥，展示 R4 癸干忒斯娃娃，把小兵队从牌组拉到场上。',
      s => field(blood)(s) && field(soldiers)(s)),
    checkpoint('小兵队堆牛啸并变八星',
      '小兵队登场后选牛啸送墓。剪刀臂暂时保持四星。',
      s => grave(cow)(s) && levelEight(s,soldiers)),
    checkpoint('血腥＋小兵叠迷魅',
      '用场上两只八星叠迷魅。牛啸已在墓地，留剪刀臂做下一组素材。',
      s => over(s,fanta,blood) && over(s,fanta,soldiers)),
    search(soldiers,'小兵队'),firstRankUp,cowReturns,
    checkpoint('墓地小兵把剪刀臂升八星',
      '除外先前拔下的小兵队，给场上的剪刀臂升四星。',
      s => banished(s,soldiers) && levelEight(s,arms)),
    summonStrings(arms,'剪刀臂'),recoverFirst,mark,summonDarkStrings,recoverSecond,
    checkpoint('连接奇美拉，拿第二张血腥',
      '用 CNo.40 和迷魅连奇美拉。发动奇美拉，拿另一张血腥并跳过附带的特召。',
      (s,lp,m) => field(chimera)(s) && findBlood[2](s,lp,m)),
    ...finish,
  ];

  const soldierSteps = [
    checkpoint('通常召唤小兵队',
      '从仅有一张小兵队的手牌起手，点它并选通常召唤，放到任一可用主怪兽格。',field(soldiers)),
    checkpoint('小兵队送墓血腥，自己变八星',
      '同意发动小兵队效果，用牌组里的血腥作送墓代价，再结算改星。',
      s => grave(blood)(s) && levelEight(s,soldiers)),
    checkpoint('血腥发动墓效回手',
      '小兵队效果结算后，在新连锁发动血腥回手。',hand(blood)),
    checkpoint('血腥展示 R8 拉牛啸',
      '展示额外卡组里的 R8 迷魅机械神，特召血腥和牌组里的牛啸。',
      s => field(blood)(s) && field(cow)(s)),
    checkpoint('血腥＋牛啸叠迷魅',
      '用血腥和牛啸做迷魅，留下场上的八星小兵队。',
      s => over(s,fanta,blood) && over(s,fanta,cow)),
    search(cow,'牛啸'),firstRankUp,cowReturns,summonStrings(soldiers,'小兵队'),
    recoverFirst,mark,summonDarkStrings,recoverSecond,makeChimeraForSkill,findBlood,...finish,
  ];

  const skipSearch = (a,b,hint,reason = '两张升阶都在手里，牌组没有检索对象。迷魅这步只负责成为升阶底座。') => checkpoint('两只八星叠迷魅，跳过①',
    `${hint} ${reason}`,
    s => over(s,fanta,a) && over(s,fanta,b));

  const sendCowWithSoldiers = checkpoint('通召小兵队，直接把牛啸送墓',
    '手里已有血腥娃娃，小兵队①改为送牛啸。结算后小兵队八星，牛啸在墓地。',
    s => grave(cow)(s) && levelEight(s,soldiers));
  const bloodWithBisque = checkpoint('血腥展示 R8，拉素瓷娃娃',
    '发动手牌血腥，展示迷魅，从牌组拉八星素瓷。这时场上有血腥、素瓷和八星小兵。',
    s => field(blood)(s) && field(bisque)(s));
  const returnBloodForSkill = checkpoint('迷狂被炸后，让血腥回手',
    '迷狂被 CNo.40 炸掉时，下面的血腥也会进墓。发动此前还没用过的血腥墓效，把它拿回作技能代价。',
    hand(blood));

  const bothSoldiers = [
    sendCowWithSoldiers,bloodWithBisque,
    skipSearch(blood,bisque,'用血腥和素瓷叠迷魅，留小兵队在场。'),
    firstRankUp,cowReturns,summonStrings(soldiers,'小兵队'),recoverFirst,mark,summonDarkStrings,recoverSecond,
    returnBloodForSkill,...finish,
  ];

  const bothBlood = [
    bloodSteps[0],bloodSteps[1],
    checkpoint('连接奇美拉，先不回手血腥',
      '用血腥和小兵队连接。血腥进墓后跳过回手，这张留给杀手骑士复活。',
      (s,lp,m) => field(chimera)(s) && grave(blood)(s) && m?.type === M.SELECT_IDLECMD),
    checkpoint('奇美拉检索剪刀臂',
      '用奇美拉把剪刀臂加手，拒绝附带特召。血腥和牛啸此时都留在墓地。',
      (s,lp,m) => hand(arms)(s) && grave(blood)(s) && m?.type === M.SELECT_IDLECMD),
    bloodSteps[4],bloodSteps[5],
    checkpoint('骑士复活血腥，把牛啸留在墓地',
      '发动骑士，选墓地的血腥。牛啸要等迷魅升阶后自己起跳。',
      s => field(knight)(s) && field(blood)(s) && grave(cow)(s)),
    bloodSteps[7],
    skipSearch(arms,knight,'用升到八星的剪刀臂和骑士叠迷魅，留血腥在场。'),
    firstRankUp,cowReturns,summonStrings(blood,'血腥娃娃'),recoverFirst,
    checkpoint('No.40 拔血腥上弦，血腥回手',
      '从 No.40 下面去除血腥，给迷狂放弦。另起连锁让血腥回手，供技能③使用。',
      s => mark[2](s) && hand(blood)(s)),
    summonDarkStrings,recoverSecond,...finish,
  ];

  const bothScissors = [
    checkpoint('通召剪刀臂，先把牛啸送墓',
      '血腥已在手里。剪刀臂的效果改堆牛啸，留剪刀臂在场。',
      s => field(arms)(s) && grave(cow)(s)),
    armsSteps[2],
    checkpoint('小兵堆第二张血腥，再让它回手',
      '小兵队用第二张血腥作送墓代价升八星。让它另起连锁回手，先留做技能代价。',
      s => levelEight(s,soldiers) && hand(blood)(s)),
    skipSearch(blood,soldiers,'用场上的血腥和小兵队叠迷魅，留四星剪刀臂。'),
    firstRankUp,
    checkpoint('牛啸拔小兵队，自己起跳',
      '这里改拔迷狂下面的小兵队，让小兵进墓改星。最后一次升阶交给源数之力。',
      s => field(cow)(s) && grave(soldiers)(s)),
    armsSteps[8],summonStrings(arms,'剪刀臂'),
    checkpoint('No.40 登场，紧急混沌之力自回',
      '用紧急混沌之力的墓地自回拿回它，手里的源数之力留到最后。',hand(upgrade)),
    mark,
    checkpoint('紧急混沌升 CNo.40，结算 1550',
      '上弦后升 CNo.40。迷狂被炸时迷魅素材才进墓，这次收尾直接用手里现成的源数之力。',
      (s,lp) => field(darkStrings)(s) && lp[1] === 2450),
    ...finishWithNumeron,
  ];

  const skipForDroll = '保留素材，直接用手里的紧急混沌之力。检索源数之力会让对手提前发动锁鸟。';
  const drollFinish = [
    recoverFirst,mark,summonDarkStrings,recoverSecond,
    checkpoint('对手交锁鸟，血腥从墓地回手',
      'CNo.40 抽牌并烧 1550 后，对手会发动封锁鸟。在墓地发动迷狂素材里的血腥回手，留给技能③。可在决斗记录核对顺序。',
      s => hand(blood)(s) && opponentGrave(s,lockBird)),
    ...finish,
  ];
  const drollSoldiers = [
    sendCowWithSoldiers,bloodWithBisque,
    skipSearch(blood,bisque,'用血腥和素瓷叠迷魅，留八星小兵队在场。',skipForDroll),
    firstRankUp,cowReturns,summonStrings(soldiers,'小兵队'),
    ...drollFinish,
  ];
  const drollScissors = [
    checkpoint('通召剪刀臂，堆第一张小兵队',
      '通召剪刀臂，发动效果从牌组选小兵队送墓。留它的墓效给剪刀臂升八星。',
      s => field(arms)(s) && grave(soldiers)(s)),
    armsSteps[2],armsSteps[3],
    skipSearch(blood,soldiers,'用场上的血腥和小兵队叠迷魅，留四星剪刀臂。',skipForDroll),
    firstRankUp,cowReturns,
    checkpoint('墓地小兵让剪刀臂升八星',
      '除外剪刀臂最先堆下去的那张小兵队，选剪刀臂并确认。迷狂下面的血腥留到烧血后回手。',
      s => banished(s,soldiers) && levelEight(s,arms)),
    summonStrings(arms,'剪刀臂'),
    ...drollFinish,
  ];

  const skullUsed = s => opponentGrave(s,skullMeister);
  const searchNumeron = (detach,label) => checkpoint('迷魅拔素材，检索源数之力',
    `点场上的迷魅发动①，去除${label}，从牌组拿源数之力。第一次升阶仍用手里的紧急混沌之力。`,
    s => hand(numeron)(s) && grave(detach)(s));
  const stackAndSaveBlood = checkpoint('血腥＋素瓷叠迷魅',
    '用两只八星叠迷魅，留八星小兵队在场。保留迷魅下面的血腥，供烧血后回手。',
    s => over(s,fanta,blood) && over(s,fanta,bisque));
  const skullRankUps = [
    sendCowWithSoldiers,bloodWithBisque,stackAndSaveBlood,searchNumeron(bisque,'素瓷娃娃'),
    firstRankUp,cowReturns,summonStrings(soldiers,'小兵队'),
  ];

  const skullEarlyBlood = [
    checkpoint('小兵堆血腥，回手被骷髅大王无效',
      '通召小兵队，从牌组堆一张血腥。发动这张血腥的墓效引出骷髅大王，起手的血腥继续留在手里。',
      (s,lp,m) => skullUsed(s) && levelEight(s,soldiers) && grave(blood)(s) && m?.type === M.SELECT_IDLECMD),
    soldierSteps[3],soldierSteps[4],searchNumeron(cow,'牛啸'),
    firstRankUp,cowReturns,summonStrings(soldiers,'小兵队'),recoverFirst,mark,summonDarkStrings,recoverSecond,
    makeChimeraForSkill,findBlood,...finish,
  ];
  const skullCow = [
    sendCowWithSoldiers,bloodWithBisque,
    skipSearch(blood,bisque,'用血腥和素瓷叠迷魅，留八星小兵队在场。','紧急混沌之力已经在手，先把迷魅升阶。'),
    checkpoint('升迷狂，放在额外怪兽区',
      '用紧急混沌之力把迷魅升成迷狂。放在额外怪兽位，给杀手骑士和它要复活的牛啸留两个主怪兽位。',
      s => s[0][L.MZONE].slice(5).some(card => card?.code === fanatix && card.overlayCards?.includes(fanta))),
    checkpoint('牛啸拔下迷魅，起跳被无效',
      '发动墓地牛啸，选择迷狂下的迷魅作代价。骷髅大王康掉起跳，牛啸和迷魅都留在墓地。',
      (s,lp,m) => skullUsed(s) && grave(cow)(s) && grave(fanta)(s) && m?.type === M.SELECT_IDLECMD),
    checkpoint('杀手骑士从手牌复活牛啸',
      '发动手里的杀手骑士，点墓地牛啸。牛啸会先回来，骑士随后特召。用牛啸和八星小兵做下一组超量。',
      s => field(cow)(s) && field(knight)(s)),
    summonStrings(soldiers,'小兵队'),recoverFirst,mark,summonDarkStrings,recoverSecond,returnBloodForSkill,...finish,
  ];
  const skullArgent = [
    ...skullRankUps,
    checkpoint('紧急混沌自回被无效',
      'No.40 出场后只选紧急混沌之力的墓效。对手会交骷髅大王，迷魅先选不连锁，留到 CNo.40 出场。',
      (s,lp,m) => skullUsed(s) && grave(upgrade)(s) && m?.type === M.SELECT_IDLECMD),
    mark,
    checkpoint('改用源数之力升 CNo.40',
      '给迷狂放弦后，对 No.40 发动手里的源数之力，升成 CNo.40 魔鬼之弦。',
      field(darkStrings)),
    checkpoint('迷魅复活，捞回紧急混沌',
      '连锁墓地迷魅，复活到我方场，再从墓地选紧急混沌之力。CNo.40 抽牌并烧 1550。',
      recoverSecond[2]),
    returnBloodForSkill,...finish,
  ];
  const skullFanta = [
    ...skullRankUps,recoverFirst,mark,summonDarkStrings,
    checkpoint('迷魅被无效，CNo.40 照常烧血',
      '选墓地迷魅连锁 CNo.40。骷髅大王康掉迷魅，CNo.40 结算抽牌并烧 1550。源数之力留到最后一次升阶。',
      (s,lp) => skullUsed(s) && lp[1] === 2450),
    returnBloodForSkill,...finishWithNumeron,
  ];
  const skullLateBlood = [
    sendCowWithSoldiers,bloodWithBisque,
    skipSearch(blood,bisque,'用血腥和素瓷叠迷魅，留八星小兵队在场。','直接用手里的紧急混沌之力升阶，保留下面的血腥。'),
    firstRankUp,cowReturns,summonStrings(soldiers,'小兵队'),recoverFirst,mark,summonDarkStrings,recoverSecond,
    checkpoint('烧血后，血腥回手被无效',
      'CNo.40 烧完 1550 后，发动墓地血腥的回手效果。骷髅大王无效它，接下来改用奇美拉从牌组拿另一张。',
      (s,lp,m) => skullUsed(s) && !hand(blood)(s) && m?.type === M.SELECT_IDLECMD),
    makeChimeraForSkill,findBlood,...finish,
  ];

  const clean = (title,intro,seconds,steps) => ({title,tag:title,intro,steps,lp:4000,seconds,winReason:24});
  const double = (title,intro,steps) => ({title,tag:title,intro,steps,lp:4000,winReason:24});
  const rankAndBurnLeo = (lifePoints,recover = false) => [
    checkpoint('紧急混沌升成 CNo.88',
      recover ? '用迷魅捞回的紧急混沌之力，把 No.88 升成灾厄之狮。' : '对我方的 No.88 发动紧急混沌之力，选择灾厄之狮。',
      s => over(s,disaster,leo)),
    checkpoint('拔唯一素材，烧 500',
      `取除 No.88。对手剩 ${lifePoints} LP，灾厄之狮下面没有素材。`,
      (s,lp) => lp[1] === lifePoints && on(s,disaster)?.overlayCards?.length === 0),
  ];
  const finishAt = (lifePoints,recover = false) => [
    checkpoint('技能③送血腥，派无素材的 No.88',
      '发动技能③，送手牌血腥，选择命运之狮。如果对手还有怪兽，技能会问是否补素材，直接确认零张。',
      s => field(leo)(s) && !on(s,leo)?.overlayCards?.length),
    ...rankAndBurnLeo(lifePoints,recover),finish[3],
  ];

  const replayPK = {
    title:'PK 对局 · 用源数压住暗镇魂',tag:'实战 · 源数压暗镇魂',seconds:1635,lp:4000,
    intro:'从第一轮拆场碰壁后开始。手里各有一张升阶魔法，试着让 CNo.15 拆掉入魔龙祖。',
    goal:(s,lp) => field(giantHunter)(s) && opponentGrave(s,ophion) && lp[1] <= 2725,
    opponentFieldResponse:requiem,
    steps:[
      checkpoint('用源数之力把 No.15 升成 CNo.15',
        '选手里的源数之力，对 No.15 发动。暗镇魂只能康怪兽效果，源数结算后还会无效场上其他表侧卡。',
        s => over(s,giantHunter,giantGrinder) && grave(numeron)(s)),
      checkpoint('拔素材拆入魔龙祖，烧 1275',
        '发动 CNo.15，选择入魔龙祖。暗镇魂即使连锁，已被源数之力无效。拆掉原攻 2550 的龙祖，结算一半伤害。'),
    ],
    review:[
      '原版先放地狱人偶之馆，再用技能派 No.15。第一轮拆场受阻后，用源数之力升 CNo.15，随后拆掉入魔龙祖，把 4000 压到 2725。',
      '对手在源数结算后还用暗镇魂康 CNo.15，这一康会被无效。更好的窗口是源数还没结算、暗镇魂效果仍有效时，比如之前 No.15 发效果的那个连锁。',
      '在确定要用场上怪兽效果拆龙祖的这个局面，源数比紧急混沌稳。视频后段还口述了迷魅检索受阻后转奇美拉和 R4 的打法，本关练的是前半段的升阶选择。',
    ],
  };
  const replayTachyon = {
    ...clean('时空龙对局 · 先逼反击再出狮子',
      '从对手剩 1250 LP 的收尾点开始。用 No.15 的致命伤害逼掉手里的快子时空转生。',1898,[
        checkpoint('No.15 威胁炸掉 3000 攻时空龙',
          '发动 No.15，拔一张素材，选银河眼时空龙。若结算会烧 1500，足够取胜，所以对手会从手牌交快子时空转生。',
          s => opponentGrave(s,transmigration)),
        ...finishAt(750),
      ]),
    tag:'实战 · 逼时空转生',lp:1250,
    opponentHandTrap:transmigration,
    review:[
      '原版在对手剩 1250 LP 时，用巨人杀手威胁炸掉 3000 攻的怪兽。对手若放行会吃 1500 伤害，因此必须交康。反击用掉后，才用技能派命运之狮、升阶并结束回合。',
      '对手此时交反击合理。可以讨论此前要不要拦迷魅检索或升阶，但回放没有展示全部手牌，不能认定更早交一定能断。',
      '我方先用致命效果逼康，比直接把升阶交给对手拆稳。快子时空转生会无效同一连锁之前的多段发动，别靠把迷魅排成连锁 2 来保障 CNo.40。',
    ],
  };
  const replayBranded = {
    ...clean('烙印对局 · 升阶被康后的补救',
      '从对手剩 3375 LP、准备上弦时开始。对手盖着烙印断罪，你手里有两张升阶魔法。',2068,[
        mark,
        checkpoint('用紧急混沌试升，吃烙印断罪',
          '对 No.40 发动紧急混沌之力。对手会用盖着的烙印断罪无效这次发动，No.40 留在场上，紧急混沌进墓。',
          s => opponentGrave(s,retribution) && field(strings)(s)),
        checkpoint('改用源数之力升成 CNo.40',
          '继续选择场上的 No.40，用源数之力升阶。墓地迷魅可连锁登场。',
          field(darkStrings)),
        checkpoint('迷魅捞紧急混沌，结算 1550',
          '让迷魅回到自己场，捞回被无效的紧急混沌。CNo.40 炸己方带弦迷狂，抽牌并烧 1550，把对手压到 1825。',
          (s,lp) => field(fanta)(s) && hand(upgrade)(s) && lp[1] === 1825),
        ...finishAt(1325,true),
      ]),
    tag:'实战 · 烙印断罪补救',lp:3375,
    opponentFieldResponse:retribution,
    review:[
      '原版在 34:37 吃烙印断罪，随后用手里的源数之力再升 CNo.40，迷魅捞回紧急混沌，最后接灾厄之狮。练习从上弦前开始，保留了这段的反击和双升阶。',
      '断罪交在升阶上是合理的，能阻止 CNo.40 登场。可是场上已少了一次怪兽无效，并不代表盖卡也没有康；原版自己也说漏算了断罪。',
      '我方保留第二张升阶是正确的。断罪只响应含特召的效果，有补点时可以先用可替代的特召逼盖卡。练习用己方带弦迷狂作为伤害来源，断罪退回对手的融合怪兽后，仍有可炸的目标。',
    ],
  };

  const replaySoldierBurn = {
    title:'后手小兵队 · 单卡烧血斩杀',tag:'实战 · 小兵单卡烧血',lp:4000,myLP:3400,
    video:'BV1kTWq6iEFP',author:'firtck',seconds:452,
    intro:'对手还有一只里侧怪兽。手里只有小兵队，发动技能补件，在对手场上造两个超量炸点，从 4000 LP 烧到 0。',
    steps:[
      checkpoint('技能②放场地，检索血腥',
        '先使用技能②，把地狱人偶之馆放到场上，再从牌组选血腥娃娃。',
        s => Boolean(on(s,mansion,L.SZONE) && hand(blood)(s))),
      checkpoint('通召小兵队，堆第二张血腥',
        '点手里的小兵队通召。它登场后堆血腥娃娃，小兵队变成八星，再让进墓的血腥回手。',
        s => levelEight(s,soldiers) && s[0][L.HAND].filter(card => card.code === blood).length === 2),
      checkpoint('技能③派迷魅，塞杀手骑士',
        '送手里的其中一张血腥，派出迷魅机械神。选牌组的杀手骑士作为素材，再点确定。',
        s => over(s,fanta,knight)),
      checkpoint('迷魅拔骑士，检索紧急混沌',
        '迷魅取除骑士并检索紧急混沌之力。允许骑士回手，保留它即可。',
        s => hand(upgrade)(s) && hand(knight)(s)),
      checkpoint('升阶成迷狂，放到额外怪兽区',
        '用紧急混沌之力把迷魅升成迷狂。选上方亮着的额外怪兽区，给血腥的双特召让出两个主怪兽位。',
        s => over(s,fanatix,fanta)),
      checkpoint('血腥展示 R8，拉牛啸',
        '发动剩下的血腥，展示八阶本家超量，例如 No.15，从牌组同时拉出血腥和牛啸。',
        s => field(blood)(s) && field(cow)(s)),
      checkpoint('小兵＋牛啸叠 No.40，升阶自回',
        '用八星小兵队和牛啸叠 No.40，留血腥在场上。发动紧急混沌之力的墓效回手。',
        s => over(s,strings,cow) && over(s,strings,soldiers) && hand(upgrade)(s)),
      checkpoint('No.40 拔牛啸，给迷狂上弦',
        '点 No.40，明确拔牛啸进墓。确认迷狂有弦指示物，No.40 下面还剩小兵队。',
        s => grave(cow)(s) && Object.values(on(s,fanatix)?.counters || {}).includes(0x1024)),
      checkpoint('迷狂送牛到对面，炸 500',
        '点迷狂的复活效果，取除迷魅，把墓地牛啸放到对面。发动迷狂的破坏效果，炸掉牛啸，对手剩 3500。',
        (s,lp) => lp[1] === 3500 && grave(cow)(s) && grave(fanta)(s)),
      checkpoint('牛啸拔小兵队，自己起跳',
        '点墓地牛啸，取除 No.40 下剩余的小兵队，让牛啸回我方主怪兽区。',
        s => field(cow)(s) && grave(soldiers)(s)),
      checkpoint('牛啸＋场上血腥叠 No.15，暂不复活迷魅',
        '用场上的牛啸和血腥叠 No.15。跳过迷魅的墓效，等 CNo.40 登场时再把它复活到对面。',
        (s,lp,m) => over(s,giantGrinder,cow) && over(s,giantGrinder,blood) && m?.type === M.SELECT_IDLECMD),
      checkpoint('升 CNo.40，迷魅复活到对方场',
        '紧急混沌升 No.40 成魔鬼之弦。发动墓地迷魅，选择「复活到对方场」。CNo.40 炸带弦的迷狂，烧 1550，对手剩 1950。',
        (s,lp) => field(darkStrings)(s) && gifted(s,fanta) && lp[1] === 1950),
      checkpoint('场地拔 No.40，把迷狂也送到对面',
        '点地狱人偶之馆，取除 CNo.40 下的 No.40，从墓地选择原攻 3100 的迷狂机械神，放到对面空格。',
        s => gifted(s,fanatix)),
      checkpoint('No.15 第一次炸迷狂，烧 1550',
        '点 No.15，取一张素材，选择对方场上的迷狂机械神。对手从 1950 降到 400。',
        (s,lp) => lp[1] === 400 && !gifted(s,fanatix)),
      checkpoint('No.15 第二次炸迷魅，烧到零',
        '再次发动 No.15，拔掉最后一张素材，炸对面原攻 1500 的迷魅机械神，结算 750 伤害。'),
    ],
    review:[
      '视频用技能派迷魅并塞杀手骑士。接着迷狂炸牛啸烧 500，CNo.40 炸迷狂烧 1550，再用 No.15 拆送到对面的迷狂、迷魅，分别烧 1550 和 750。',
      '训练从清过阻抗的场面开始，保留一只里侧怪兽作为技能条件。用牌组第二张血腥补技能代价，训练起手只放小兵队。',
      '要给对手留两个怪兽格。叠 No.15 时先不复活迷魅；想打满 4000，最后两次都必须炸超量怪兽。',
    ],
  };

  const replayTwoLions = {
    ...clean('双狮收尾 · 跳过 CNo.40',
      '对面已经有一只命运之狮。我方的另一只命运之狮没有素材，手里留着紧急混沌。',144,[
        ...rankAndBurnLeo(3500),
        checkpoint('CNo.15 炸对面的 No.88，烧 1600',
          '点 CNo.15 连环杀手，拔一张素材，选对面原攻 3200 的 No.88。对手从 3500 降到 1900。',
          (s,lp) => lp[1] === 1900 && !gifted(s,leo)),
        finish[3],
      ]),
    video:'BV1F8sh6nE1U',author:'我也很觉旺',tag:'实战 · 双狮收尾',
    review:[
      '从原片 02:24 的收尾开始。紧急混沌把自己的 No.88 升成 CNo.88，拔唯一素材烧 500；CNo.15 再炸对面的另一只 No.88，烧 1600。',
      '对手剩 1900 LP 时结束回合，零素材的 CNo.88 就能判定特殊胜利。',
    ],
  };

  const againstDroll = (starter,steps) => ({
    ...clean(`${starter}＋血腥＋紧急混沌`,
      '对手手里有封锁鸟。把第一次从主卡组加手留到 CNo.40 抽牌，再用血腥回手和迷魅捞升阶完成特殊胜利。',
      750,steps),
    tag:`防锁鸟 · ${starter}＋血腥`,
    opponentHandTrap:lockBird,
  });
  const againstSkull = (label,intro,steps,opponentChainTarget,opponentChainLP) => ({
    ...clean(`骷髅大王打断${label}`,intro,0,steps),
    tag:`骷髅大王 · ${label}`,
    opponentHandTrap:skullMeister,opponentChainTarget,opponentChainLP,
  });
  const stages = {
    blood: clean('血腥娃娃单卡','展示 R4 拉小兵，奇美拉找剪刀臂。保留回手的血腥给最后的技能。',1105,bloodSteps),
    scissors: clean('剪刀臂单卡','剪刀臂堆血腥。用小兵队墓效补八星，烧血后再用奇美拉找第二张血腥。',1320,armsSteps),
    soldiers: clean('小兵队单卡','小兵队堆血腥变八星，血腥拉牛啸。用奇美拉补出最后的技能代价。',1478,soldierSteps),
    bothSoldiers: double('双升阶 · 小兵＋血腥',
      '两张升阶、小兵队和血腥同上手。先让牛啸在墓，再把迷魅升阶。',bothSoldiers),
    bothBlood: double('双升阶 · 血腥启动',
      '两张升阶、血腥和手牌交换起手。只用血腥启动，手牌交换可保留。',bothBlood),
    bothScissors: double('双升阶 · 剪刀＋血腥',
      '两张升阶、剪刀臂和血腥同上手。用小兵队补八星，最后交源数之力。',bothScissors),
    drollSoldiers: againstDroll('小兵',drollSoldiers),
    drollScissors: againstDroll('剪刀臂',drollScissors),
    skullEarlyBlood: againstSkull('开局血腥',
      '小兵队、血腥和紧急混沌之力起手。墓地的血腥回手被康，改用起手那张展开。',skullEarlyBlood,blood,4000),
    skullCow: againstSkull('牛啸起跳',
      '小兵队、血腥、紧急混沌之力和杀手骑士起手。牛啸被康后用杀手骑士把它拉回来。',skullCow,cow),
    skullArgent: againstSkull('紧急混沌自回',
      '小兵队、血腥和紧急混沌之力起手。先用迷魅检索源数之力，为第一次回收升阶留备份。',skullArgent,upgrade),
    skullFanta: againstSkull('迷魅墓效',
      '小兵队、血腥和紧急混沌之力起手。迷魅复活被康后，用提前检索的源数之力完成最后一次升阶。',skullFanta,fanta),
    skullLateBlood: againstSkull('收尾血腥',
      '小兵队、血腥和紧急混沌之力起手。CNo.40 烧完血后，血腥回手被康，改走奇美拉。',skullLateBlood,blood,2450),
    replayPK,replayTachyon,replayBranded,replaySoldierBurn,replayTwoLions,
  };

  function setup(id) {
    const preset = {
      blood:{hand:[blood]},
      scissors:{hand:[arms]},
      soldiers:{hand:[soldiers]},
      bothSoldiers:{hand:[soldiers,blood,upgrade,numeron]},
      bothBlood:{hand:[blood,upgrade,numeron,5556668]},
      bothScissors:{hand:[arms,blood,upgrade,numeron]},
      drollSoldiers:{hand:[soldiers,blood,upgrade]},
      drollScissors:{hand:[arms,blood,upgrade]},
      skullEarlyBlood:{hand:[soldiers,blood,upgrade]},
      skullCow:{hand:[soldiers,blood,upgrade,knight]},
      skullArgent:{hand:[soldiers,blood,upgrade]},
      skullFanta:{hand:[soldiers,blood,upgrade]},
      skullLateBlood:{hand:[soldiers,blood,upgrade]},
      replayPK:{
        hand:[upgrade,numeron],second:true,
        monsters:[
          {code:giantGrinder,player:0,slot:2,materials:[cow]},
          {code:ophion,player:1,slot:1},
          {code:requiem,player:1,slot:2,materials:[rebellion]},
        ],
      },
      replayTachyon:{
        hand:[blood,upgrade],second:true,
        monsters:[
          {code:giantGrinder,player:0,slot:2,materials:[soldiers]},
          {code:tachyon,player:1,slot:2},
        ],
      },
      replayBranded:{
        hand:[blood,upgrade,numeron],second:true,grave:[fanta],opponentSet:[retribution],
        monsters:[
          {code:strings,player:0,slot:1,materials:[cow]},
          {code:fanatix,player:0,slot:2},
          {code:mirrorjade,player:1,slot:2,method:'FUSION'},
        ],
      },
      replaySoldierBurn:{
        hand:[soldiers],second:true,
        monsters:[{code:89631139,player:1,slot:2,method:null,position:'POS_FACEDOWN_DEFENSE'}],
      },
      replayTwoLions:{
        hand:[upgrade],second:true,
        monsters:[
          {code:giantHunter,player:0,slot:1,materials:[giantGrinder]},
          {code:leo,player:0,slot:2,method:null},
          {code:leo,player:1,slot:1,position:'POS_FACEUP_DEFENSE'},
          {code:89631139,player:1,slot:2,method:null,position:'POS_FACEDOWN_DEFENSE'},
        ],
      },
    }[id];
    if (!preset) throw Error(`未知残局 ${id}`);

    const add = (code,location,player=0,seq=0,pos='POS_FACEDOWN',properlySummoned=false) =>
      `Debug.AddCard(${code},${player},${player},LOCATION_${location},${seq},${pos},${properlySummoned})`;
    const expand = pairs => pairs.flatMap(([code,count]) => Array(count).fill(code));
    const main = expand(deck.main);
    const extra = expand([...deck.extra,...deck.skillExtra]);
    const monsters = preset.monsters ?? [];
    const graveyard = preset.grave ?? [];
    const startingCards = [...preset.hand,...graveyard,...monsters.filter(card => card.player === 0)
      .flatMap(({code,materials = []}) => [code,...materials])];
    for (const code of startingCards) {
      const pool = main.includes(code) ? main : extra;
      const index = pool.indexOf(code);
      if (index < 0) throw Error(`残局牌组缺少 ${code}`);
      pool.splice(index,1);
    }
    const flags = 'DUEL_MODE_SPEED | DUEL_EMZONE | DUEL_FSX_MMZONE | DUEL_PSEUDO_SHUFFLE';
    const {lp,myLP=4000,opponentHandTrap} = stages[id];
    return [
      `PUPPET_SIMULATED_SECOND=${preset.second ? 'true' : 'false'}`,
      `Debug.ReloadFieldBegin(${flags}${preset.second ? ' | DUEL_ATTACK_FIRST_TURN' : ''},0,true)`,
      `Debug.SetPlayerInfo(0,${myLP},0,1)`,
      `Debug.SetPlayerInfo(1,${lp},0,1)`,
      add(fixtureSkill,'DECK'),
      ...(opponentHandTrap ? [add(opponentHandTrap,'HAND',1)] : []),
      ...preset.hand.map(code => add(code,'HAND')),
      ...main.map(code => add(code,'DECK')),
      ...extra.map(code => add(code,'EXTRA')),
      ...graveyard.map(code => add(code,'GRAVE',0,0,'POS_FACEUP',true)),
      ...monsters.flatMap(({code,player,slot,method='XYZ',position='POS_FACEUP_ATTACK',materials=[]}) => {
        const monster = add(code,'MZONE',player,slot,position,Boolean(method));
        return [method ? `Debug.PreSummon(${monster},SUMMON_TYPE_${method},LOCATION_EXTRA)` : monster,
          ...materials.map(material => add(material,'MZONE',player,slot))];
      }),
      ...(preset.opponentSet ?? []).map((code,index) => add(code,'SZONE',1,index+1)),
      'Debug.ReloadFieldEnd()',
    ].join('\n');
  }

  return {stages,setup,deck};
})();
