/* Draw the shared duel mat and bind its controls to the waiting EDOPro command. */
window.puppetPractice = (() => {
  const {
    OcgMessageType: M, OcgResponseType: R, OcgProcessResult: Process,
    SelectIdleCMDAction: Idle, SelectBattleCMDAction: Battle, OcgLocation: L,
    OcgPosition: P, OcgQueryFlags: Q, OcgHintType: H,
    OcgDuelMode: Mode, cardDb, scriptReader: readCoreScript, loadCore,
  } = PuppetCore;
  const {cards: additionalCards, scripts: additionalScripts} = puppetCardSupport;
  for (const card of Object.values(additionalCards)) card.race = BigInt(card.race);
  const scriptReader = name => additionalScripts[name] ?? readCoreScript(name);

  const skill = 199000001;
  const slots = [1, 2, 3];
  const flags = Q.CODE | Q.POSITION | Q.LEVEL | Q.RANK | Q.ATTACK | Q.DEFENSE | Q.OVERLAY_CARD | Q.COUNTERS | Q.STATUS;
  const names = {
    36436372: '小兵队', 63825486: '血腥娃娃', 99229085: '牛啸', 29216967: '剪刀臂',
    4145915: '杀手骑士', 79086452: '素瓷娃娃', 43598843: '恐怖婴', 10045474: '无限泡影',
    94220427: '紧急混沌之力', 48333324: '源数之力', 36890111: '地狱人偶之馆',
    76290637: '迷魅机械神', 3685372: '迷狂机械神', 75433814: 'No.40 天堂之弦',
    69170557: 'CNo.40 魔鬼之弦', 48995978: 'No.88 命运之狮', 6165656: 'CNo.88 灾厄之狮',
    88120966: 'No.15 巨人杀手', 33776843: 'CNo.15 连环杀手', 97520532: '奇美拉娃娃',
    7593748: '癸干忒斯娃娃', 89631139: '青眼白龙', [skill]: '地狱人偶的冥动',
    10000080: '太阳神之翼神龙－球形体', 94145021: '封锁鸟', 66236707: '械刀婪魔皇断',
    57093995: '哀悼傀儡', 5556668: '手牌交换', 67750322: '骷髅大王',
    1621413: '暗镇魂超量龙', 16195942: '暗叛逆超量龙', 91279700: '入魔龙祖 俄菲翁',
    88177324: 'No.107 银河眼时空龙', 8038143: '快子时空转生',
    44146295: '冰剑龙 镜翠幻种', 17751597: '烙印断罪',
  };
  const name = code => names[code] ?? (code ? `卡片 ${code}` : '盖放卡');
  const phaseNames = { 1:'抽卡阶段', 2:'准备阶段', 4:'主要阶段', 8:'战斗阶段', 16:'战斗阶段', 32:'伤害步骤', 64:'伤害计算', 128:'战斗阶段', 256:'主要阶段 2', 512:'结束阶段' };
  const hints = { 500:'选择解放', 501:'选择舍弃', 502:'选择破坏对象', 503:'选择除外', 504:'选择送墓', 506:'选择加入手牌', 509:'选择特殊召唤', 512:'选择同调素材', 513:'选择超量素材', 519:'选择取除的超量素材', 526:'选择要展示的卡', 533:'选择连接素材', 551:'选择效果对象', 575:'选择要无效的怪兽' };
  const spell = 94220427;
  const soldiers = 36436372;
  const rouge = 63825486;
  const fanta = 76290637;
  const fanatix = 3685372;
  const strings = 75433814;
  const darkStrings = 69170557;
  const leo = 48995978;
  const disaster = 6165656;
  const {stages,setup,deck} = practiceRoutes;
  const lion = 48995978;
  const disasterLion = 6165656;
  const extraPriority = new Map([[lion,0],[disasterLion,1]]);
  const skillAdded = new Set(deck.skillExtra.map(([code]) => code));
  const compareExtra = (left,right) => (extraPriority.get(left) ?? 2) - (extraPriority.get(right) ?? 2);

  let corePromise;
  let core;
  let duel;
  let stageId = 'blood';
  let generation = 0;
  let state = null;
  const stage = () => stages[stageId];
  const pane = id => byId(`live-${id}`);
  const labelPlayer = player => player === 0 ? '我方' : '对手';
  const leftStep = () => state?.guideIndex ?? 0;
  const piles = {[L.HAND]:'手牌',[L.DECK]:'牌组',[L.EXTRA]:'额外卡组',[L.GRAVE]:'墓地',[L.REMOVED]:'除外'};
  const positionKey = 'puppet-practice-positions';

  function readPositions() {
    try {
      const value = JSON.parse(window.localStorage.getItem(positionKey));
      return {ask:value?.ask !== false, fallback:value?.fallback === 'defense' ? 'defense' : 'attack'};
    } catch {
      return {ask:true,fallback:'attack'};
    }
  }

  let positions = readPositions();

  function drawPositionSettings() {
    pane('ask-position').checked = positions.ask;
    pane('default-position').value = positions.fallback;
    pane('default-position-field').hidden = positions.ask;
  }

  function automaticPosition(m) {
    if (positions.ask || m?.type !== M.SELECT_POSITION || m.player !== 0) return null;
    const attack = m.positions & P.ATTACK;
    const defense = m.positions & P.DEFENSE;
    const preferred = positions.fallback === 'defense' ? defense : attack;
    const allowed = preferred || attack || defense;
    const legal = allowed & -allowed;
    return legal ? {type:R.SELECT_POSITION,position:legal} : null;
  }

  function savePositionSettings() {
    positions = {ask:pane('ask-position').checked,fallback:pane('default-position').value === 'defense' ? 'defense' : 'attack'};
    try { window.localStorage.setItem(positionKey,JSON.stringify(positions)); } catch { /* Session setting remains available. */ }
    drawPositionSettings();
  }

  function drawNavigation() {
    const { steps, title, intro, seconds, review, video='BV1yLs66DEhW', author } = stage();
    pane('title').textContent = title;
    pane('desc').textContent = intro;
    const source = pane('source');
    source.hidden = !seconds;
    if (seconds) {
      source.href = `https://www.bilibili.com/video/${video}/?t=${seconds}`;
      source.textContent = `${author ?? '原版教学'} ${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
    }
    pane('review').hidden = !review;
    pane('review').open = false;
    pane('review-text').replaceChildren(...(review ?? []).map(paragraph => element('p','',paragraph)));
    pane('variants').replaceChildren(...Object.keys(stages).map(key => {
      const item = stages[key];
      const node = button(item.tag, 'variant', () => { if (key !== stageId) start(key); });
      node.setAttribute('aria-pressed', key === stageId);
      return node;
    }));
    drawSteps(steps);
  }

  function drawSteps(steps = stage().steps) {
    const active = leftStep();
    const winTarget = stage().winReason;
    const complete = state?.goal || state?.winner?.player === 0 && (winTarget === undefined || state.winner.reason === winTarget);
    const count = Math.min((state?.step ?? 0) + 1,steps.length);
    byId('side-caption').textContent = `${complete ? steps.length : count} / ${steps.length} · ${complete ? '已完成' : '点步骤看提示'}`;
    const list = byId('steps');
    list.replaceChildren(...steps.map(([title], i) => {
      const link = button('', `step-link${complete || i < (state?.step ?? 0) ? ' is-past' : ''}`, () => {
        if (!state) return;
        state.guideIndex = i;
        drawSteps();
        pane('hint').open = true;
        byId('steps').querySelector('[aria-current="step"]')?.focus({preventScroll:true});
      });
      link.append(element('span','step-index',String(i+1).padStart(2,'0')),element('span','',title));
      if (i === active) link.setAttribute('aria-current','step');
      const item = element('li');
      item.append(link);
      return item;
    }));
    pane('hint-title').textContent = steps[active][0];
    pane('hint-body').textContent = steps[active][1];
    const selected = list.querySelector('[aria-current="step"]');
    if (selected && matchMedia('(max-width:680px)').matches) {
      const offset = selected.getBoundingClientRect().left - list.getBoundingClientRect().left;
      if (offset < 0 || offset + selected.offsetWidth > list.clientWidth) list.scrollLeft += offset - 5;
    }
  }

  function query(controller, location, sequence) {
    const result = core.duelQuery(duel,{ controller, location, sequence, overlaySequence:0, flags });
    return result?.code ? result : null;
  }

  function readField() {
    return [0,1].map(controller => ({
      [L.MZONE]: Array.from({length:7}, (_, i) => query(controller,L.MZONE,i)),
      [L.SZONE]: Array.from({length:6}, (_, i) => query(controller,L.SZONE,i)),
      ...Object.fromEntries([L.HAND,L.GRAVE,L.REMOVED,L.EXTRA].map(location => [location,
        core.duelQueryLocation(duel,{ controller, location, flags })])),
    }));
  }

  function addLog(text) {
    state.log.push(text);
    if (state.log.length > 80) state.log.shift();
  }

  function consume(messages) {
    for (const m of messages) {
      if (state.winner) break;
      switch (m.type) {
        case M.NEW_TURN: state.player = m.player; break;
        case M.NEW_PHASE: state.phase = m.phase; break;
        case M.HINT: if (m.player === 0 && m.hint_type === H.SELECTMSG) state.hint = Number(m.hint); break;
        case M.CHAINING:
          state.chain.push(name(m.code));
          state.chainSource = m.code;
          addLog(`连锁 ${m.chain_size} · ${labelPlayer(m.controller)}发动 ${name(m.code)}`);
          break;
        case M.CHAIN_END: state.chain = []; state.chainSource = null; state.activation = null; break;
        case M.CHAIN_DISABLED: addLog(`连锁 ${m.chain_size} 的效果被无效`); break;
        case M.CHAIN_NEGATED: addLog(`连锁 ${m.chain_size} 的发动被无效`); break;
        case M.SUMMONING: addLog(`${labelPlayer(m.controller)}通常召唤 ${name(m.code)}`); break;
        case M.SPSUMMONING: addLog(`${labelPlayer(m.controller)}特殊召唤 ${name(m.code)}`); break;
        case M.DRAW: addLog(`${labelPlayer(m.player)}抽卡`); break;
        case M.DAMAGE:
        case M.PAY_LPCOST:
          state.lp[m.player] = Math.max(0,state.lp[m.player] - m.amount);
          addLog(`${labelPlayer(m.player)} ${m.type === M.DAMAGE ? '受到' : '支付'} ${m.amount} LP`);
          break;
        case M.RECOVER: state.lp[m.player] += m.amount; break;
        case M.LPUPDATE: state.lp[m.player] = m.lp; break;
        case M.MOVE:
          if (m.card === 36890111 && m.to.location === L.SZONE) addLog('技能放置 地狱人偶之馆');
          if (m.from.location === L.EXTRA && m.to.location === L.MZONE && !state.chain.length && (m.card === leo || m.card === 88120966)) addLog(`派出 ${name(m.card)}`);
          break;
        case M.WIN:
          state.winner = m;
          addLog(m.player === 0 ? m.reason === 24 ? 'CNo.88 达成特殊胜利' : '我方胜利' : '本局结束');
          break;
        case M.RETRY:
          throw Error('引擎拒绝了该操作，重开本局后可继续。');
      }
    }
  }

  const allowedPlaces = m => [m.player, 1-m.player].flatMap((player, side) =>
    [[L.MZONE,0,[1,2,3,5,6]],[L.SZONE,8,[1,2,3,5]]].flatMap(([location, offset, seqs]) =>
      seqs.filter(i => !(m.field_mask & (1 << (side*16+offset+i))))
        .map(sequence => ({player,location,sequence}))));

  function autoResponse(m) {
    const position = automaticPosition(m);
    if (position) return position;
    if (m.type === M.SELECT_CHAIN) {
      if (!m.selects.length && !m.forced) return { type:R.SELECT_CHAIN,index:null };
      if (m.player === 1) {
        const {opponentHandTrap,opponentFieldResponse,opponentChainTarget,opponentChainLP} = stage();
        const opponentResponse = opponentHandTrap ?? opponentFieldResponse;
        const responseLocation = opponentHandTrap === undefined ? L.MZONE | L.SZONE : L.HAND;
        const matchingEffect = opponentChainTarget === undefined || state.chainSource === opponentChainTarget;
        const matchingLP = opponentChainLP === undefined || state.lp[1] === opponentChainLP;
        const index = opponentResponse && matchingEffect && matchingLP
          ? m.selects.findIndex(card => (card.location & responseLocation) && card.code === opponentResponse)
          : -1;
        return { type:R.SELECT_CHAIN,index:index >= 0 ? index : m.forced ? 0 : null };
      }
    }
    if (m.player !== 1) return null;
    if (m.type === M.SELECT_CARD) {
      const target = m.selects.findIndex(c => c.code === soldiers);
      const indicies = m.selects.map((_,i) => i);
      if (target >= 0) indicies.unshift(...indicies.splice(target,1));
      return { type:R.SELECT_CARD,indicies:indicies.slice(0,m.min) };
    }
    if (m.type === M.SELECT_UNSELECT_CARD) {
      if (m.can_finish) return {type:R.SELECT_UNSELECT_CARD,index:null};
      if (m.select_cards.length) return {type:R.SELECT_UNSELECT_CARD,index:0};
      if (m.can_cancel) return {type:R.SELECT_UNSELECT_CARD,index:null};
    }
    if (m.type === M.SELECT_PLACE) return { type:R.SELECT_PLACE, places:allowedPlaces(m).slice(0,m.count) };
    if (m.type === M.SELECT_POSITION) return { type:R.SELECT_POSITION, position:m.positions & -m.positions };
    if (m.type === M.SELECT_EFFECTYN) return { type:R.SELECT_EFFECTYN,yes:false };
    return null;
  }

  function updateProgress() {
    const flow = stage().steps;
    while (state.step < flow.length-1 && flow[state.step][2]?.(state.snapshot,state.lp,state.message)) state.step++;
    if (stage().goal?.(state.snapshot,state.lp)) state.goal = true;
    state.guideIndex = state.step;
  }

  function nextPrompt() {
    for (let i = 0; i < 150; i++) {
      const result = core.duelProcess(duel);
      const messages = core.duelGetMessage(duel);
      consume(messages);
      if (state.winner || result === Process.END) return null;
      if (result === Process.WAITING && messages.length) return messages.at(-1);
    }
    throw Error('规则核心未能推进到下一条操作。');
  }

  function showPrompt(message) {
    state.message = message;
    state.selected = new Set();
    state.hoverKey = '';
    if (!message || message.type === M.SELECT_IDLECMD || message.type === M.SELECT_BATTLECMD) state.activation = null;
    state.snapshot = readField();
    updateProgress();
  }

  function sendResponse(message,response,automatic = false) {
    if (!automatic) state.hint = 0;
    state.history.push({type:message.type,player:message.player,response,automatic});
    core.duelSetResponse(duel,response);
  }

  function process() {
    for (let i = 0; i < 150; i++) {
      const message = nextPrompt();
      const automatic = message && autoResponse(message);
      if (automatic) sendResponse(message,automatic,true);
      else {
        showPrompt(message);
        draw();
        return;
      }
    }
    throw Error('自动操作超出本局处理上限。');
  }

  function startsEffect(response) {
    return response.type === R.SELECT_IDLECMD && response.action === Idle.SELECT_ACTIVATE ||
      response.type === R.SELECT_BATTLECMD && response.action === Battle.SELECT_CHAIN ||
      response.type === R.SELECT_CHAIN && response.index !== null ||
      response.type === R.SELECT_EFFECTYN && response.yes;
  }

  function reply(response) {
    if (!state?.message || state.winner) return;
    try {
      state.info = '';
      state.drawer = null;
      if (startsEffect(response)) state.activation = state.history.length;
      sendResponse(state.message,response);
      process();
      pane('choices').querySelector('.choice-focus')?.focus({preventScroll:true});
    } catch (error) {
      showError(error);
    }
  }

  function cancelActivation() {
    if (state?.activation == null) return;
    const oldState = state;
    const oldDuel = duel;
    let restored;
    try {
      const {handle,errors} = createPractice();
      restored = handle;
      duel = restored;
      state = initialState();
      core.startDuel(duel);
      // Replay the recorded responses, including automatic ones, up to the pre-effect prompt.
      let message = nextPrompt();
      for (const entry of oldState.history.slice(0,oldState.activation)) {
        if (message?.type !== entry.type || message?.player !== entry.player) throw Error('本局的操作记录不匹配。');
        if (!entry.automatic) showPrompt(message);
        sendResponse(message,entry.response,entry.automatic);
        message = nextPrompt();
      }
      const original = oldState.history[oldState.activation];
      if (!message || message.type !== original.type || message.player !== original.player || errors.length) {
        throw Error(errors[0] || '无法回到发动前的操作。');
      }
      showPrompt(message);
      state.info = '已取消本次发动。';
      draw();
      core.destroyDuel(oldDuel);
    } catch (error) {
      if (restored) core.destroyDuel(restored);
      state = oldState;
      duel = oldDuel;
      console.error(error);
      state.info = '本次未能撤回，可以继续当前操作。';
      draw();
    }
  }

  function effectText(card) {
    const description = card.description ?? 0n;
    const effectSource = Number(description >> 20n) || card.code;
    const index = Number(description & 0xfffffn);
    const effects = {
      [skill]: ['② 放场地并检索', '③ 派出超量'],
      [soldiers]: ['送墓并改星','除外小兵队并加星'],
      [rouge]: ['展示超量，特召两只','血腥娃娃回手'],
      [fanta]: ['取除素材，检索升阶','复活迷魅并回收升阶'],
      [fanatix]: ['检索陷阱','复活墓地怪兽','破坏并造成伤害'],
      36890111: ['发动 地狱人偶之馆','把墓地的本家送到对方场'],
      [spell]: ['紧急混沌之力升阶','紧急混沌之力回手'],
      [strings]: ['取除素材，放弦指示物'],
      [disaster]: ['取除素材，烧 500'],
      97520532:['从牌组检索或堆墓'],
      29216967:['送一张机关傀儡进墓'],
      4145915:['复活墓地怪兽并特召骑士','杀手骑士回手'],
      99229085:['取除素材，特召牛啸','复活对方怪兽'],
      79086452:['舍弃本家，特召素瓷','除外素瓷，保护场上本家'],
      43598843:['复活一只机关傀儡','除外恐怖婴，阻止直接连锁'],
      88120966:['破坏对方特召怪兽'],
      33776843:['取除素材，破坏对方一张卡'],
    };
    if (card.code === skill && description >> 20n !== BigInt(skill)) return '使用国服技能';
    return effects[effectSource]?.[index] || `发动 ${name(card.code)}`;
  }

  // The WASM adapter puts the overlay index in its own field and strips the location bit.
  const isMaterial = card => !!card && (card.overlay_sequence !== undefined || !!(card.location & L.OVERLAY));

  function key(card) {
    if (!card) return '';
    const base = `${card.controller ?? card.player}/${card.location & ~L.OVERLAY}/${card.sequence}`;
    return isMaterial(card) ? `${base}/${card.overlay_sequence ?? 0}` : base;
  }

  function choiceName(card) {
    if (card.controller === 1 && card.location === L.HAND) return '对手手牌';
    if (card.controller === 1 && (card.location & (L.SZONE|L.MZONE)) && (card.position & P.FACEDOWN)) return '盖放卡';
    return name(card.code);
  }

  function makeChoices(m) {
    const list = [];
    const add = (label, response, card, options) => list.push({label, response, card, ...options});
    const append = (cards, handler) => (cards ?? []).forEach(handler);
    const toggle = index => {
      if (state.selected.has(index)) state.selected.delete(index);
      else if (state.selected.size < m.max) state.selected.add(index);
      draw();
    };
    let title;
    switch (m.type) {
      case M.SELECT_IDLECMD: {
        title = '选择操作';
        const move = (name, action, card, index) => add(name,{type:R.SELECT_IDLECMD,action,index},card);
        append(m.summons,(c,i) => move(`通常召唤 ${name(c.code)}`,Idle.SELECT_SUMMON,c,i));
        append(m.special_summons,(c,i) => move(`特殊召唤 ${name(c.code)}`,Idle.SELECT_SPECIAL_SUMMON,c,i));
        append(m.activates,(c,i) => move(effectText(c),Idle.SELECT_ACTIVATE,c,i));
        append(m.pos_changes,(c,i) => move(`改变表示 ${name(c.code)}`,Idle.SELECT_POS_CHANGE,c,i));
        append(m.monster_sets,(c,i) => move(`盖放 ${name(c.code)}`,Idle.SELECT_MONSTER_SET,c,i));
        append(m.spell_sets,(c,i) => move(`盖放 ${name(c.code)}`,Idle.SELECT_SPELL_SET,c,i));
        if (m.to_bp) move('进入战斗阶段',Idle.TO_BP,null,null);
        if (m.to_ep) move('结束回合',Idle.TO_EP,null,null);
        break;
      }
      case M.SELECT_CHAIN:
        title = '选择连锁';
        append(m.selects,(c,i) => add(effectText(c),{type:R.SELECT_CHAIN,index:i},c));
        if (!m.forced) add('不连锁',{type:R.SELECT_CHAIN,index:null});
        break;
      case M.SELECT_EFFECTYN:
        title = `是否发动 ${name(m.code)}？`;
        add(effectText(m),{type:R.SELECT_EFFECTYN,yes:true},m);
        add('不发动',{type:R.SELECT_EFFECTYN,yes:false});
        break;
      case M.SELECT_YESNO:
        title = m.description >> 20n === BigInt(fanta) ? '用迷魅回收墓地的升阶？' :
          m.description >> 20n === 97520532n ? '用奇美拉特召手牌的本家？' : '是否继续这个效果？';
        add('是',{type:R.SELECT_YESNO,yes:true});
        add('否',{type:R.SELECT_YESNO,yes:false});
        break;
      case M.SELECT_OPTION:
        title = '选择效果';
        for (const [i, description] of m.options.entries()) {
          const code = Number(description >> 20n);
          const index = Number(description & 0xfffffn);
          const text = description === 573n ? '加入手牌' : description === 574n ? '送去墓地' :
            code === fanta && [4,5].includes(index) ? ['复活到我方场','复活到对方场'][index-4] :
            code === skill ? ['② 放场地并检索','③ 派出超量'][index] : '';
          add(text || `选项 ${i+1}`,{type:R.SELECT_OPTION,index:i});
        }
        break;
      case M.SELECT_CARD:
      case M.SELECT_TRIBUTE: {
        const tribute = m.type === M.SELECT_TRIBUTE;
        const responseType = tribute ? R.SELECT_TRIBUTE : R.SELECT_CARD;
        title = tribute ? '选择解放的怪兽' : `${hints[state.hint] || '选择卡片'} · ${m.min === m.max ? `${m.min} 张` : `${m.min}–${m.max} 张`}`;
        append(m.selects,(c,i) => {
          const single = !tribute && m.min === 1 && m.max === 1;
          const label = choiceName(c) + (isMaterial(c) ? ' · 素材' : '');
          const response = {type:responseType,indicies:[i]};
          add(label,single ? response : null,c,single ? {target:true} : {target:true,picked:state.selected.has(i),run:() => toggle(i)});
        });
        const selectedTotal = tribute ? [...state.selected].reduce((sum,i) => sum+m.selects[i].release_param,0) : state.selected.size;
        if (tribute || m.min !== 1 || m.max !== 1) add('确定',{type:responseType,indicies:[...state.selected]},null,{disabled:selectedTotal < m.min});
        if (m.can_cancel) add('取消',{type:responseType,indicies:null});
        break;
      }
      case M.SELECT_UNSELECT_CARD:
        title = hints[state.hint] || '选择素材';
        append(m.select_cards,(c,i) => add(choiceName(c),{type:R.SELECT_UNSELECT_CARD,index:i},c,{target:true}));
        append(m.unselect_cards,(c,i) => add(choiceName(c),{type:R.SELECT_UNSELECT_CARD,index:i+m.select_cards.length},c,{target:true,picked:true}));
        if (m.can_finish || m.can_cancel) add(m.can_finish ? '确定素材' : '取消',{type:R.SELECT_UNSELECT_CARD,index:null});
        break;
      case M.SELECT_PLACE:
      case M.SELECT_DISFIELD: {
        title = '选择区域';
        const places = allowedPlaces(m);
        const response = m.type === M.SELECT_PLACE ? R.SELECT_PLACE : R.SELECT_DISFIELD;
        for (const [i, place] of places.entries()) {
          const zone = place.location === L.MZONE ? place.sequence > 4 ? '额外怪兽位' : '怪兽位' : place.sequence === 5 ? '场地区' : '魔陷位';
          add(`${labelPlayer(place.player)}${zone} ${place.sequence > 4 ? place.sequence - 4 : place.sequence}`,{
            type:response, places:[place],
          },place,{place:true, run:m.count === 1 ? null : () => {
            if (state.selected.has(i)) state.selected.delete(i);
            else state.selected.add(i);
            if (state.selected.size === m.count) reply({type:response,places:[...state.selected].map(j => places[j])});
            else draw();
          }, picked:state.selected.has(i)});
        }
        break;
      }
      case M.SELECT_POSITION:
        title = `选择 ${name(m.code)} 的表示形式`;
        for (const [label,position] of [['攻击表示',P.FACEUP_ATTACK],['守备表示',P.FACEUP_DEFENSE],['盖放守备',P.FACEDOWN_DEFENSE],['盖放攻击',P.FACEDOWN_ATTACK]]) {
          if (m.positions & position) add(label,{type:R.SELECT_POSITION,position});
        }
        break;
      case M.SELECT_BATTLECMD:
        title = '战斗阶段';
        append(m.attacks,(c,i) => add(`${name(c.code)} 攻击`,{type:R.SELECT_BATTLECMD,action:Battle.SELECT_BATTLE,index:i},c));
        append(m.chains,(c,i) => add(effectText(c),{type:R.SELECT_BATTLECMD,action:Battle.SELECT_CHAIN,index:i},c));
        if (m.to_ep) add('结束回合',{type:R.SELECT_BATTLECMD,action:Battle.TO_EP,index:null});
        break;
      default:
        title = '这个残局出现了未接入的操作';
        state.info = `引擎请求 ${M[m.type] ?? m.type}。可以重开本局。`;
    }
    return {title,list};
  }

  function runChoice(choice) {
    if (choice.disabled) return;
    if (choice.run) choice.run();
    else reply(choice.response);
  }

  function face(code, covered = false) {
    const source = !covered && puppetCardArt[code];
    const frame = element('span', `card-face${source ? '' : ' printed-back'}`);
    if (source) {
      const image = element('img');
      image.src = source;
      image.alt = '';
      image.decoding = 'async';
      image.draggable = false;
      frame.append(image);
    }
    return frame;
  }

  function inspect(card) {
    const box = pane('inspect');
    box.replaceChildren(face(card.code), element('strong','',name(card.code)));
    const rank = card.rank ?? cardDb[card.code]?.level;
    if (card.attack !== undefined) box.append(element('span','inspect-stat',`${rank ? `${rank} ★ · ` : ''}ATK ${card.attack} · DEF ${card.defense}`));
    if (card.overlayCards?.length) box.append(element('span','inspect-stat',`素材 ${card.overlayCards.map(name).join('、')}`));
    box.append(button('关闭','plain',() => box.close()));
    box.showModal?.();
  }

  function duelCard(card, related, { onField = false } = {}) {
    const faceDown = onField && !!(card.position & P.FACEDOWN);
    const privateCard = choiceName(card) !== name(card.code);
    const display = choiceName(card);
    const selected = related.some(choice => choice.picked);
    const active = related.length > 0;
    const classes = ['duel-card',onField ? 'field-card' : 'rail-card',active ? 'legal-card' : '',selected ? 'selected-card' : '',state.hoverKey === key(card) ? 'focused-card' : '',onField && card.position & P.DEFENSE ? 'defense-card' : ''].join(' ');
    const node = button('',classes,() => {
      const confirmEffect = related.length === 1 && related[0].response &&
        (state.message?.type === M.SELECT_IDLECMD || state.message?.type === M.SELECT_BATTLECMD) && startsEffect(related[0].response);
      if (related.length === 1 && !confirmEffect) runChoice(related[0]);
      else if (active) {
        state.hoverKey = key(card);
        draw();
        pane('choices').querySelector('.choice-focus')?.focus({preventScroll:true});
      } else if (!privateCard) inspect(card);
    });
    node.append(face(card.code,faceDown || privateCard));
    if (!onField) node.append(element('span','card-label',display));
    const stats = [];
    let tier = '';
    if (onField && card.location === L.MZONE && !privateCard) {
      tier = card.rank ? `R${card.rank}` : card.level ? `Lv ${card.level}` : '';
      if (tier) node.append(element('span','card-tier',tier));
      const def = card.position & P.DEFENSE;
      const power = def ? card.defense : card.attack;
      if (Number.isInteger(power)) stats.push(`${def ? 'DEF' : 'ATK'} ${power}`);
      if (card.status & 1) stats.push('无效');
      // The pinned wrapper maps counter amount to counter type.
      const counters = Object.keys(card.counters || {}).find(count => card.counters[count] === 0x1024);
      if (counters) stats.push(`${counters} 弦`);
    }
    if (stats.length) node.append(element('span','field-stat',stats.join(' · ')));
    node.dataset.code = privateCard ? '0' : String(card.code);
    node.dataset.zone = String(isMaterial(card) ? card.location | L.OVERLAY : card.location);
    node.dataset.position = String(card.sequence);
    node.dataset.player = String(card.controller);
    node.setAttribute('aria-label',[display,tier,...stats,selected ? '已选' : active ? '可操作' : ''].filter(Boolean).join('，'));
    if (related.some(choice => choice.target)) node.setAttribute('aria-pressed',String(selected));
    return node;
  }

  function selectDrawer(player, zone, sequence) {
    const current = state.drawer;
    state.drawer = current?.player === player && current.zone === zone && current.sequence === sequence ? null : {player,zone,sequence};
    draw();
  }

  function drawBoard(snapshot, options) {
    const byCard = new Map();
    for (const choice of options) {
      const id = key(choice.card);
      if (id) byCard.set(id,[...(byCard.get(id) || []),choice]);
    }
    const represented = new Set();
    const forCard = card => byCard.get(key(card)) || [];
    const field = core.duelQueryField(duel).players;

    function fieldSlot(player, location, sequence, label, otherPlayer) {
      const covering = otherPlayer === undefined ? [] : [
        {controller:otherPlayer,location,sequence:11-sequence},
      ];
      const candidates = [{controller:player,location,sequence},...covering];
      const occupied = candidates.find(at => snapshot[at.controller][location][at.sequence]);
      const cell = element('div','field-zone');
      cell.classList.toggle('extra-zone',otherPlayer !== undefined);
      if (!occupied) {
        const spots = candidates.flatMap(at => forCard(at)).filter(choice => choice.place);
        if (spots.length) {
          for (const choice of spots) {
            const target = button('',`place-target${choice.picked ? ' selected-card' : ''}`,() => runChoice(choice));
            target.setAttribute('aria-label',choice.label);
            target.dataset.place = 'true';
            target.append(element('span','placement-dot','+'),element('span','zone-label',label));
            cell.append(target);
            represented.add(choice);
          }
        } else cell.append(element('span','zone-label',label));
        return cell;
      }
      const {controller,sequence:rowIndex} = occupied;
      const card = {...snapshot[controller][location][rowIndex],...occupied};
      const related = forCard(card);
      for (const choice of related) represented.add(choice);
      cell.append(duelCard(card,related,{onField:true}));
      if (card.overlayCards?.length && (controller === 0 || !(card.position & P.FACEDOWN))) {
        const selectable = options.some(choice => choice.card?.controller === controller && isMaterial(choice.card) &&
          choice.card.sequence === rowIndex);
        const materials = button(String(card.overlayCards.length),`material-stack${selectable ? ' legal-card' : ''}`,() => selectDrawer(controller,L.OVERLAY,rowIndex));
        materials.setAttribute('aria-label',`${name(card.code)}的 ${card.overlayCards.length} 张超量素材`);
        materials.title = materials.getAttribute('aria-label');
        cell.append(materials);
      }
      return cell;
    }

    function stack(player, zone) {
      const count = field[player][{[L.GRAVE]:'grave_size',[L.REMOVED]:'banish_size',[L.EXTRA]:'extra_size',[L.DECK]:'deck_size'}[zone]];
      const ready = options.some(choice => (choice.card?.controller === player) && choice.card.location === zone);
      const canView = ready || count && (zone === L.GRAVE || zone === L.REMOVED || zone === L.EXTRA && player === 0);
      const type = `pile-stack${ready ? ' legal-card' : ''}${count ? ' has-cards' : ''}`;
      const node = canView ? button('',type,() => selectDrawer(player,zone)) : element('div',type);
      if (count) {
        const top = (zone === L.GRAVE || zone === L.REMOVED) ? snapshot[player][zone].at(-1) : null;
        node.append(face(top?.code,!top || zone === L.REMOVED && !!(top.position & P.FACEDOWN)));
      }
      node.append(element('span','pile-label',`${piles[zone]} ${count}`));
      node.dataset.pile = String(zone);
      node.dataset.player = String(player);
      return node;
    }

    const row = (player, location, left, right) => {
      const lane = element('div',`mat-row ${player ? 'opponent-row' : 'player-row'}`);
      lane.append(left,...(player ? [...slots].reverse() : slots).map(i =>
        fieldSlot(player,location,i,`${location === L.MZONE ? '怪兽' : '魔陷'} ${i}`)),right);
      return lane;
    };
    const upperHand = element('div','opponent-hand');
    upperHand.append(element('span','rail-title',`对手手牌 ${field[1].hand_size}`));
    for (let i = 0; i < field[1].hand_size; i++) upperHand.append(face(0,true));
    const center = element('div','mat-row extra-row');
    const status = element('div','mat-phase');
    status.append(element('span','',phaseNames[state.phase] || '开始决斗'));
    if (state.chain.length) status.append(element('small','',state.chain.map((c,i) => `CL${i+1} ${c}`).join(' → ')));
    center.append(stack(1,L.REMOVED),fieldSlot(0,L.MZONE,5,'额外区',1),status,fieldSlot(0,L.MZONE,6,'额外区',1),stack(0,L.REMOVED));
    const mat = element('div','duel-mat');
    mat.append(
      upperHand,
      row(1,L.SZONE,stack(1,L.DECK),stack(1,L.EXTRA)),
      row(1,L.MZONE,fieldSlot(1,L.SZONE,5,'场地'),stack(1,L.GRAVE)),
      center,
      row(0,L.MZONE,fieldSlot(0,L.SZONE,5,'场地'),stack(0,L.GRAVE)),
      row(0,L.SZONE,stack(0,L.EXTRA),stack(0,L.DECK)),
    );

    const hand = element('div','hand-shelf');
    hand.append(element('span','rail-title',`我方手牌 ${field[0].hand_size}`));
    const handCards = element('div','card-rail');
    snapshot[0][L.HAND].forEach((entry,sequence) => {
      if (!entry) return;
      const card = {...entry,controller:0,location:L.HAND,sequence};
      const related = forCard(card);
      for (const choice of related) represented.add(choice);
      handCards.append(duelCard(card,related));
    });
    if (!handCards.childNodes.length) handCards.append(element('span','empty','手牌用完'));
    hand.append(handCards);
    const handScroll = pane('board').querySelector('.hand-shelf .card-rail')?.scrollLeft || 0;
    pane('board').replaceChildren(mat,hand);
    handCards.scrollLeft = handScroll;
    return {represented,forCard};
  }

  function drawPicker(options, board, message) {
    const m = message?.type;
    const missing = options.filter(choice => choice.card?.code !== skill && choice.card?.code !== undefined && !board.represented.has(choice));
    const automatic = missing.filter(choice => choice.target || m === M.SELECT_CHAIN || m === M.SELECT_EFFECTYN);
    const drawer = state.drawer;
    const picker = pane('picker');
    const choosingExtra = automatic.length > 0 && automatic.every(({card}) => card.controller === 0 && card.location === L.EXTRA);
    const browsingExtra = !automatic.length && drawer?.zone === L.EXTRA && drawer.player === 0;
    const showExtra = choosingExtra || browsingExtra;
    const rail = element('div',showExtra ? 'card-rail extra-card-grid' : 'card-rail');
    let label = automatic.some(choice => isMaterial(choice.card)) ? '取除素材' : '可选卡片';
    let detail = '';

    if (showExtra) {
      // Keep core sequence numbers even when the two finisher cards are pinned first on screen.
      const cards = state.snapshot[0][L.EXTRA].flatMap((entry,sequence) => entry?.code
        ? [{...entry,controller:0,location:L.EXTRA,sequence}] : []);
      cards.sort((a,b) => compareExtra(a.code,b.code));
      label = `我方额外卡组 · ${cards.length} 张`;
      for (const card of cards) {
        const related = board.forCard(card);
        for (const choice of related) board.represented.add(choice);
        const tile = duelCard(card,related);
        if (skillAdded.has(card.code)) tile.append(element('small','extra-origin','技能加入'));
        rail.append(tile);
      }
      if (choosingExtra) {
        detail = '亮框表示当前可选。';
        if (state.hint === 509 && automatic.some(choice => choice.card.code === lion) &&
            !automatic.some(choice => choice.card.code === disasterLion)) {
          detail += ' CNo.88 由 No.88 用紧急混沌之力升阶出场。';
        }
      }
    } else if (automatic.length) {
      for (const choice of automatic) {
        rail.append(duelCard(choice.card,[choice]));
        board.represented.add(choice);
      }
    } else if (drawer) {
      const { player, zone, sequence } = drawer;
      const holder = state.snapshot[player][L.MZONE][sequence];
      const cards = zone === L.OVERLAY ? holder?.overlayCards?.map(code => ({code})) || [] : state.snapshot[player][zone] || [];
      label = zone === L.OVERLAY ? `${name(holder?.code)}的素材` : `${labelPlayer(player)}${piles[zone]}`;
      cards.forEach((entry,i) => {
        if (!entry?.code) return;
        const card = zone === L.OVERLAY ? {...entry,controller:player,location:L.MZONE,sequence,overlay_sequence:i}
          : {...entry,controller:player,location:zone,sequence:i};
        const related = board.forCard(card);
        for (const choice of related) board.represented.add(choice);
        rail.append(duelCard(card,related));
      });
      if (!rail.childNodes.length) rail.append(element('span','empty','当前没有卡片'));
    }

    picker.hidden = !rail.childNodes.length;
    if (picker.hidden) {
      picker.replaceChildren();
      return;
    }
    const head = element('div','picker-head');
    head.append(element('strong','',label));
    if (drawer && !automatic.length) head.append(button('收起','plain',() => { state.drawer = null; draw(); }));
    const previous = picker.querySelector('strong')?.textContent === label ? picker.querySelector('.card-rail') : null;
    const scroll = showExtra ? previous?.scrollTop || 0 : previous?.scrollLeft || 0;
    picker.replaceChildren(head,...(detail ? [element('p','extra-picker-detail',detail)] : []),rail);
    if (showExtra) rail.scrollTop = scroll;
    else rail.scrollLeft = scroll;
  }

  function draw() {
    drawSteps();
    pane('opp-lp').textContent = state.lp[1].toLocaleString('zh-CN');
    pane('my-lp').textContent = state.lp[0].toLocaleString('zh-CN');
    pane('phase').textContent = `${labelPlayer(state.player)} · ${phaseNames[state.phase] || '准备开始'}`;
    const m = state.message;
    const {title,list} = m ? makeChoices(m) : {title:'残局结束',list:[]};
    const result = state.winner ? (state.winner.player === 0 ? state.winner.reason === 24 ? '特殊胜利 · CNo.88' : '决斗胜利' : '本局结束') : state.goal ? '练习目标达成' : '';
    pane('prompt').textContent = result || title;
    pane('prompt').classList.toggle('result',!!result);
    const options = result && state.goal ? [] : list;
    const board = drawBoard(state.snapshot,options);
    drawPicker(options,board,m);
    const commands = options.filter(choice => !board.represented.has(choice) && !choice.card?.code ||
      choice.card?.code === skill || state.hoverKey && state.hoverKey === key(choice.card) && !choice.target);
    const nodes = commands.map(choice => {
      const c = choice.card;
      const matched = state.hoverKey && state.hoverKey === key(c);
      const node = button(choice.label,`action${choice.picked ? ' picked' : ''}${matched ? ' choice-focus' : ''}`,() => runChoice(choice));
      node.disabled = !!choice.disabled;
      if (c?.code && choiceName(c) === name(c.code)) node.dataset.code = String(c.code);
      if (choice.place) node.dataset.place = 'true';
      if (choice.picked) node.setAttribute('aria-pressed','true');
      return node;
    });
    if (!result && state.activation !== null) {
      nodes.push(button('取消发动','action',cancelActivation));
    } else if (!result && state.hoverKey && (m?.type === M.SELECT_IDLECMD || m?.type === M.SELECT_BATTLECMD)) {
      nodes.push(button('取消','action',() => { state.hoverKey = ''; draw(); }));
    }
    pane('choices').replaceChildren(...nodes);
    pane('info').textContent = result ? state.goal ? '可以重开本局重新选择。' : '' : state.info ||
      (m?.type === M.SELECT_PLACE ? '点发亮的格子放置卡片。' : m?.type === M.SELECT_IDLECMD && !state.hoverKey ? '点手牌、场上的卡或发亮的牌堆。' : '');
    pane('log').replaceChildren(...state.log.slice().reverse().map(text => element('li','',text)));
  }

  function showError(error) {
    console.error(error);
    pane('prompt').textContent = '此局暂停';
    pane('info').textContent = error.message || String(error);
    pane('choices').replaceChildren();
    pane('reset').disabled = false;
  }

  function initialState() {
    return {lp:[stage().myLP ?? 4000,stage().lp],phase:0,player:0,step:0,guideIndex:0,log:[],chain:[],hint:0,info:'',drawer:null,
      chainSource:null,history:[],activation:null};
  }

  function createPractice() {
    const team = {startingLP:4000,startingDrawCount:0,drawCountPerTurn:1};
    const errors = [];
    const handle = core.createDuel({
      flags:Mode.MODE_SPEED|Mode.EMZONE|Mode.FSX_MMZONE,seed:[1n,2n,3n,4n],team1:team,team2:team,
      cardReader:code => cardDb[code] ?? additionalCards[code] ?? null, scriptReader,
      errorHandler:(type,text) => { if (type !== 2) errors.push(text); },
    });
    if (!handle) throw Error('规则核心未能建立决斗。');
    try {
      for (const [name, lua] of [['constant.lua',scriptReader('constant.lua')],['utility.lua',scriptReader('utility.lua')],['practice.lua',setup(stageId)]]) {
        if (!core.loadScript(handle,name,lua)) throw Error(`残局加载失败。${errors.at(-1) ?? ''}`);
      }
    } catch (error) {
      core.destroyDuel(handle);
      throw error;
    }
    return {handle,errors};
  }

  async function start(nextStage = stageId) {
    stageId = nextStage;
    const loadId = ++generation;
    state = null;
    drawNavigation();
    pane('hint').open = false;
    pane('prompt').textContent = '正在准备残局…';
    for (const id of ['board','picker','choices','info','log','phase','my-lp','opp-lp']) pane(id).replaceChildren();
    pane('picker').hidden = true;
    pane('reset').disabled = true;
    try {
      corePromise ??= loadCore().catch(error => { corePromise = null; throw error; });
      core = await corePromise;
      if (loadId !== generation) return;
      if (duel) { core.destroyDuel(duel); duel = null; }
      const {handle,errors} = createPractice();
      duel = handle;
      state = initialState();
      core.startDuel(duel);
      process();
      if (errors.length) throw Error(errors[0]);
    } catch (error) {
      if (loadId === generation) showError(error);
    } finally {
      if (loadId === generation) pane('reset').disabled = false;
    }
  }

  pane('reset').addEventListener('click',() => start());
  pane('ask-position').addEventListener('change',savePositionSettings);
  pane('default-position').addEventListener('change',savePositionSettings);
  drawPositionSettings();
  const extraEntries = [...deck.extra,...deck.skillExtra].sort((a,b) => compareExtra(a[0],b[0]));
  for (const [title,entries,showOrigin] of [['主卡组',deck.main,false],['额外卡组',extraEntries,true]]) {
    const total = entries.reduce((sum,[,count]) => sum+count,0);
    const list = element('ul');
    list.append(...entries.map(([code,count]) => {
      const entry = element('li','',`${name(code)} ×${count}`);
      if (showOrigin && skillAdded.has(code)) entry.append(element('small','recipe-origin','技能加入'));
      return entry;
    }));
    pane('deck-list').append(element('h3','',`${title} · ${total} 张`),list);
  }
  return {show:() => { if (state) drawNavigation(); else start(); }};
})();

window.puppetPractice.show();
