/* HERO/VILLAIN PERSONALITY TEST - 20-question simple answer-pattern matching engine */
(function (global) {
  "use strict";

  const AXES = ["行動力","協調性","正義感","知性","社交性","感情性","創造性","責任感","野心","支配欲","利己性","衝動性"];
  const CORE_AXES = AXES.slice(0, 8);
  const ABILITY_AXES = ["科学・研究","技術・工学","魔術・神秘","身体能力","戦闘能力","戦略・戦術","特殊能力","指導・統率"];

  const TYPE_SETS = {
    hero: [
      {id:"trailblazer",name:"THE VANGUARD",japaneseName:"道を切り拓く開拓者",description:"未知へ挑み、新たな可能性を切り拓く。",axis:"突破力"},
      {id:"strategist",name:"THE STRATEGIST",japaneseName:"戦局を操る策士",description:"知略と洞察で、勝利への道筋を描く。",axis:"知略"},
      {id:"guardian",name:"THE GUARDIAN",japaneseName:"仲間を守り抜く守護者",description:"大切なものを守るため、最後まで立ち向かう。",axis:"共感力"},
      {id:"leader",name:"THE LEADER",japaneseName:"仲間を導く指揮官",description:"人々を結束させ、困難を乗り越える。",axis:"カリスマ性"},
      {id:"avenger",name:"THE AVENGER",japaneseName:"信念を貫く理想家",description:"揺るがぬ信念を胸に、自らの正義を貫く。",axis:"信念"}
    ],
    villain: [
      {id:"conqueror",name:"THE CONQUEROR",japaneseName:"世界を支配する征服者",description:"大きな野心を胸に、自らが信じる理想の実現を目指す。",axis:"突破力"},
      {id:"mastermind",name:"THE MASTER MIND",japaneseName:"裏で糸を引く黒幕",description:"緻密な計算と知略で、状況を自分の思惑へと導く。",axis:"知略"},
      {id:"trickster",name:"THE TRICKSTER",japaneseName:"混沌を操る策略家",description:"既成概念に縛られず、予測不能な発想で局面を揺さぶる。",axis:"共感力"},
      {id:"tyrant",name:"THE TYRANT",japaneseName:"力で君臨する支配者",description:"圧倒的な存在感と意志で、周囲を自らのもとへ従わせる。",axis:"カリスマ性"},
      {id:"destroyer",name:"THE DESTROYER",japaneseName:"すべてを破壊する破壊者",description:"揺るがぬ信念を掲げ、既存の秩序を根底から覆そうとする。",axis:"信念"}
    ]
  };

  const qs = data => data && Array.isArray(data.questions) ? data.questions : [];
  const shuffle = items => {
    const out = items.slice();
    for (let i=out.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [out[i],out[j]]=[out[j],out[i]];
    }
    return out;
  };

  function validateQuestionBank(data) {
    const all=qs(data);
    if (all.length!==20) throw new Error("質問データは20問必要です。");
    const ids=new Set();
    all.forEach((q,i)=>{
      if (!q.id || ids.has(q.id)) throw new Error("質問IDが重複、または未設定です。");
      ids.add(q.id);
      if (i<18 && (q.type!=="personality" || q.options.length!==6)) throw new Error(q.id+"は6択の性格質問である必要があります。");
      if (i===18 && (q.type!=="faction" || q.options.length!==6)) throw new Error("Q19は6択の陣営判定質問である必要があります。");
      if (i===19 && (q.type!=="ability" || q.options.length!==8 || q.rankCount!==2)) throw new Error("Q20は特性8軸から第1・第2希望を選ぶ質問である必要があります。");
      if (q.type==="ability") {
        const abilityNames=q.options.map(o=>o.abilityAxis);
        if (ABILITY_AXES.some(axis=>!abilityNames.includes(axis))) throw new Error("Q20の特性8軸が不足しています。");
      }
      if (q.type==="personality") {
        if (!Array.isArray(q.axes) || !q.axes.length) throw new Error(q.id+"の測定軸がありません。");
        q.options.forEach(o=>{
          if (!Array.isArray(o.measuredAxes) || !o.measuredAxes.length) throw new Error(q.id+"の選択肢に測定軸がありません。");
          o.measuredAxes.forEach(a=>{if(!AXES.includes(a)) throw new Error(q.id+"の測定軸「"+a+"」が不正です。");});
        });
      }
    });
    const coverage=new Set(all.slice(0,18).flatMap(q=>q.axes));
    AXES.forEach(a=>{if(!coverage.has(a)) throw new Error("性格軸「"+a+"」を測定する選択肢がありません。");});
    const factions=all[18].options.map(o=>o.alignment);
    if (["HERO","DARK HERO","VILLAIN"].some(f=>factions.filter(x=>x===f).length!==2)) {
      throw new Error("陣営の選択肢はHERO・DARK HERO・VILLAIN各2つ必要です。");
    }
    return true;
  }

  function selectQuestions(data) {
    validateQuestionBank(data);
    return {...data, mode:"20", questions:data.questions.slice()};
  }

  function normalize(answers, questions) {
    if (Array.isArray(answers)) {
      if (answers.length!==questions.length) throw new Error("20問すべて回答してください。");
      return Object.fromEntries(questions.map((q,i)=>[q.id,answers[i]]));
    }
    if (!answers || typeof answers!=="object") throw new Error("回答データの形式が正しくありません。");
    return answers;
  }

  function validate(answers, questions) {
    const a=normalize(answers,questions);
    questions.forEach(q=>{
      const v=a[q.id];
      if (q.type==="ability") {
        if (!Array.isArray(v) || v.length!==2 || v.some(x=>!Number.isInteger(x)||x<0||x>=q.options.length) || new Set(v).size!==2) {
          throw new Error("Q20は異なる特性を第1希望・第2希望まで選択してください。");
        }
      } else if (!Number.isInteger(v)||v<0||v>=q.options.length) {
        throw new Error(q.id+"の回答が未入力、または不正です。");
      }
    });
    return a;
  }

  function calculateAllProfiles(answers,data) {
    const questions=qs(data), a=validate(answers,questions);
    const total=Object.fromEntries(AXES.map(x=>[x,0]));
    const count=Object.fromEntries(AXES.map(x=>[x,0]));
    questions.filter(q=>q.type==="personality").forEach(q=>{
      const selected=q.options[a[q.id]];
      q.axes.forEach(axis=>{
        total[axis]+=selected.measuredAxes.includes(axis)?90:35;
        count[axis]++;
      });
    });
    const profile={};
    AXES.forEach(axis=>{profile[axis]=count[axis]?Math.round(total[axis]/count[axis]):50;});
    return {
      personalityProfile:Object.fromEntries(CORE_AXES.map(a=>[a,profile[a]])),
      extendedProfile:profile,
      axisQuestionCounts:count
    };
  }

  function calculateFaction(answers,data) {
    const questions=qs(data), a=validate(answers,questions);
    const q=questions.find(x=>x.type==="faction");
    if(!q) throw new Error("陣営判定の質問がありません。");
    const option=q.options[a[q.id]];
    const score=Number(option.factionScore);
    const faction=option.alignment==="VILLAIN"?"villain":"hero";
    return {faction,factionScore:score,alignment:option.alignment,answerIndex:a[q.id]};
  }

  function calculateAbilityPreferences(answers,data) {
    const questions=qs(data), a=validate(answers,questions);
    const q=questions.find(x=>x.type==="ability");
    const ranks=a[q.id], values=[100,60];
    const profile=Object.fromEntries(ABILITY_AXES.map(axis=>[axis,0]));
    ranks.forEach((idx,rank)=>{profile[q.options[idx].abilityAxis]=values[rank];});
    return {
      profile,
      ranked:ranks.map((idx,rank)=>({rank:rank+1,axis:q.options[idx].abilityAxis,score:values[rank]}))
    };
  }

  function characterAxisProfile(character) {
    const s=character.scores||{}, v=character.value_axes||{};
    return {
      ...Object.fromEntries(CORE_AXES.map(a=>[a,Number(s[a])||50])),
      "野心":Number(v["野心"])||50,
      "支配欲":Number(v["支配欲"])||50,
      "利己性":Number(v["自己利益優先度"])||50,
      "衝動性":Math.round((Number(s["行動力"]||50)*0.4)+(Number(s["感情性"]||50)*0.35)+(Number(v["手段の許容度"]||50)*0.25))
    };
  }

  function calculateHeroProfile(profile) {
    return {
      "突破力":Math.round(((profile["行動力"]||0)+(profile["創造性"]||0))/2),
      "知略":Math.round(((profile["知性"]||0)+(profile["責任感"]||0))/2),
      "共感力":Math.round(((profile["協調性"]||0)+(profile["感情性"]||0))/2),
      "カリスマ性":Math.round(((profile["社交性"]||0)+(profile["行動力"]||0))/2),
      "信念":Math.round(((profile["正義感"]||0)+(profile["責任感"]||0))/2)
    };
  }
  function calculateHeroType(profile,faction) {
    const hp=calculateHeroProfile(profile), types=TYPE_SETS[faction.faction]||TYPE_SETS.hero;
    const selected=types.reduce((best,t)=>hp[t.axis]>hp[best.axis]?t:best,types[0]);
    return {...selected,faction:faction.faction,score:hp[selected.axis],profile:hp};
  }
  function calculateAlignment(faction) {
    const p=Math.max(0,Math.min(100,Number(faction.factionScore)||0));
    const leaning=p<40?"hero":p>60?"villain":"darkHero";
    const comments={
      hero:{label:"HERO LEANING",title:"あなたの傾向はヒーロー寄り",quote:"誰かを守るという意志が、あなたを突き動かす。",description:"誰かを守り、より良い世界をつくることを大切にする傾向があります。"},
      darkHero:{label:"ANTI-HERO LEANING",title:"あなたの傾向はダークヒーロー寄り",quote:"正義を貫くために、正攻法を選ぶとは限らない。",description:"自分の信念や目的のためなら、時にルールや常識にとらわれない選択をする傾向があります。"},
      villain:{label:"VILLAIN LEANING",title:"あなたの傾向はヴィラン寄り",quote:"正義は、立場によってその姿を変える。",description:"自分の理想や目的を優先し、世界を自分の望む形へ変えようとする傾向があります。"}
    };
    return {...comments[leaning],leaning,position:p,heroPercent:100-p,villainPercent:p};
  }

  // v133 exposure calibration. Candidates more than one match behind the maximum are never considered.
  // Exact-match candidates retain a strong preference; calibrated weights correct persistent exposure skew.
  const EXPOSURE_WEIGHTS = {"001":5.7169379161723315,"002":19.35079354748498,"003":5.022314868115164,"004":13.637810950270303,"005":0.6433557198862313,"006":6.531264008789057,"007":0.23718424282541806,"008":5.451722256659789,"009":0.9714105231332755,"010":22.05438269766117,"011":0.18871902491774425,"012":7.2759404024500025,"013":1.8601920990660785,"014":3.88446884727977,"015":2.312267300977304,"016":1.382574898723335,"017":0.42433469076634306,"018":1.8360922816823722,"019":0.9596728655189292,"020":18.99724128259189,"021":8.199951367069502,"022":0.6079412767933937,"023":2.802804860724285,"024":0.6663000215592912,"025":0.3868305681886091,"026":1.2184736206829982,"027":0.9254585264867401,"028":0.5601390873164871,"029":0.3626160632621888,"030":1.8372601530946984,"031":1.6509087878891953,"032":4.848217608335114,"033":8.829969183692633,"034":0.25135652846708867,"035":8.025479666980633,"036":1.4482750473039683,"037":0.17664880382778414,"038":12.973334167307753,"039":25.828733468623913,"040":0.9176400841640373,"041":0.9195690947993389,"042":0.5534476462922215,"043":0.16087511097078244,"044":2.085974145851553,"045":2.3512004118601957,"046":5.427613997264736,"047":1.7616545217972943,"048":6.090841791371619,"049":0.19936521354244488,"050":8.404608500474497,"051":0.7866294777260879,"052":0.7970150513904255,"053":0.8074407042528864,"054":17.624643179880962,"055":6.638638179059485,"056":0.6927201141448173,"057":0.8183082352921869,"058":0.34921303179639185,"059":12.731564606052169,"060":1.4301959902827222,"061":1.4825568218134262,"062":1.6110696585023065,"063":0.9191001847827011,"064":3.738150320313991,"065":0.7149829486715993,"066":0.4251640804598582,"067":0.5638762827048296,"068":0.39069174526787337,"069":1.1412044612666667,"070":1.143389253942952,"071":4.37576085811509,"072":9.900883020013218,"073":5.503356017658665,"074":2.7039263363670507,"075":2.0359552740926805,"076":12.93822495779165,"077":3.650947861181303,"078":8.169190104844692,"079":2.668200193940944,"080":3.5006623574881335,"081":9.525402573554388,"082":1.3630966225046912,"083":31.89331842212868,"084":1.4366509405111691,"085":3.836348723361444,"086":8.373875542134481,"087":1.24396376743588,"088":9.395137368340619,"089":9.104238484894053,"090":9.342132252586675,"091":19.09490255026164,"092":0.7329121911565104,"093":0.4019749727770037,"094":1.6039915360973753,"095":0.6492478397077098,"096":0.8686118792894709,"097":0.8660017151524728,"098":0.1625839978585609,"099":0.3655690137102714,"100":1.28086688157951,"101":0.8259670884240119,"102":1.4699278276958265,"103":1.4085890171784103,"104":0.4002852205130901,"105":0.27528905418750027,"106":1.8897596177595009,"107":2.8377259960880425,"108":0.25251042355511555,"109":2.6839488522235957,"110":0.5822411861794271,"111":0.46042677449760316,"112":22.587073630129805,"113":12.719261464675961,"114":1.0961936761428186,"115":0.40837296100817405,"116":0.6651950480526743,"117":4.475847943909028,"118":0.21881416117276797,"119":0.918518912934423,"120":0.41096600450112897,"121":0.23815449011439882,"122":25.290776330285848,"123":0.5907735590158051,"124":4.8077297701133475,"125":9.970292359250447,"126":0.9181596351965116,"127":0.4499211761936797,"128":0.25211771760561463,"129":0.5805792771595315,"130":1.7728687968241055,"131":0.7340859864156903,"132":0.5724266635918144,"133":0.9344941713796301,"134":1.4869875520331939,"135":0.4873840393338807,"136":2.363046555262027,"137":0.2324119812812297,"138":0.47427232550519743,"139":0.4200837963839097,"140":0.46692748652705773,"141":2.6832865652082014,"142":1.1821624629265237,"143":4.647635962460227,"144":0.3432391419816092,"145":5.777989332172946,"146":2.839051145894331,"147":0.3136792197700009,"148":0.6727280320510759,"149":1.2713371312437027,"150":0.5041720437587199,"151":0.23719816247552591,"152":35.82222677876001,"153":2.478087727303429,"154":0.523878825742644,"155":1.6754213759565486,"156":0.2457017813651246,"157":0.3581711080400864,"158":10.81828214158352,"159":0.9041980819476252,"162":11.978626539384074,"163":9.950904347130628,"164":0.5027783385954212,"165":0.6377761883508337,"166":0.4050887910792489,"168":2.0530001309180577,"169":15.203455760187694,"170":0.13711150375453057,"171":0.7495195307481314,"172":0.30454826663593026,"173":6.165669854869197,"174":0.7934703305019993,"175":1.7052333213571351,"176":1.695012628185132,"177":0.21623816401708662,"178":0.29312084628792334,"179":0.5435718790789001,"180":0.08864870049963644,"181":8.973150400765634,"182":7.122720873630955,"183":3.845357540580527,"184":14.297757028035628,"185":1.1357528871737443,"186":3.9655267067504725,"187":11.59506124782735,"188":19.645456455548462,"189":0.3095446013006409,"190":0.6095148239517336,"191":4.288731185608071,"192":1.6153081241450329,"193":1.310075728631489,"194":0.17441238673658285,"195":0.31369865339934,"196":0.5165963422175952,"197":0.31549445831548223,"198":2.5611765817858303,"199":0.48927391700161504,"200":2.210841397907245,"201":1.713029021924829,"202":1.1279285805714345,"203":0.6996444518970832,"204":2.9467374481166577,"205":0.4750473730705673,"206":0.7969494567079631,"207":0.3388340397753179,"208":1.0748064987532298,"209":0.2504802910185354,"210":0.24752490226962218,"211":0.07952976601444142,"212":0.5939220914330962,"213":3.5329749712408374,"214":0.24571468439279764,"215":0.9566389368430778,"216":1.0265564392154187,"217":5.37569013552055,"218":8.561860481224759,"219":18.24781831922171,"220":0.9927842946977782,"221":1.5039791254540111,"222":15.964570696854624,"223":3.694974184538618,"224":1.2626029489072617,"225":0.3939480839947468,"226":0.5237507649684932,"227":14.580847398115196,"228":1.3561536595488624,"229":0.2691542051492336,"230":0.2135772796626388,"231":0.08859653053073434,"232":0.38703773711749007,"233":0.6487550261551545,"234":0.3253243075335661,"235":0.26833204991796267,"236":0.18021583307125802,"237":2.330804494880307,"238":0.18577809370038187,"239":2.1058145180792063,"240":2.3508638756164246,"241":1.0930243536441093,"242":1.9944162981095563,"243":1.1233224226705363,"244":9.182977212328842,"245":0.2941212671869223,"246":3.299844942095905,"247":0.9435829541575737,"248":2.2384995699386674,"249":6.3118932919805815,"250":0.8565130969255318,"251":3.0792017327223484,"252":15.57346566409812,"253":10.992393453483025,"254":2.237008896728534,"255":14.061430767835015,"256":1.2209040797470323,"257":0.2911242565613529,"258":0.12286116263543732,"259":0.10487350098761233};

  function weightedOrder(items, maxMatch) {
    const pool = items.slice();
    const ordered = [];
    while (pool.length) {
      const weights = pool.map(item => (EXPOSURE_WEIGHTS[String(item.id).padStart(3, "0")] || 1) * Math.exp((item.matchCount - maxMatch) * 3));
      const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
      let roll = Math.random() * totalWeight;
      let selectedIndex = 0;
      for (let i = 0; i < weights.length; i++) { roll -= weights[i]; if (roll < 0) { selectedIndex = i; break; } }
      ordered.push(pool.splice(selectedIndex, 1)[0]);
    }
    return ordered;
  }

  function rankCharacters(answers,ability,charactersData,topN) {
    const chars=charactersData.characters||[];
    const patterns=charactersData.answerPatterns||[];
    if(chars.length!==256 || patterns.length!==256) throw new Error("キャラクター256人分の回答パターンが必要です。");
    const patternMap=new Map(patterns.map(p=>[String(p.characterId),p]));
    const scored=chars.map(character=>{
      const p=patternMap.get(String(character.id));
      if(!p) throw new Error("キャラクター「"+character.name+"」の回答パターンがありません。");
      let matched=0, matchedQuestions=[];
      for(let i=1;i<=18;i++){
        if(answers["Q"+i]===p.answers[i-1]) {matched++;matchedQuestions.push("Q"+i);}
      }
      if(answers.Q19===p.factionAnswer){matched++;matchedQuestions.push("Q19");}
      const userRanks=answers.Q20;
      const abilityMatches=[];
      userRanks.forEach((idx,rank)=>{
        if(idx===p.abilityPreferences[rank]) {matched++;abilityMatches.push(rank+1);}
      });
      const total=21;
      return {
        ...character,rank:0,matchCount:matched,matchRate:Math.round(matched/total*100),
        matchedQuestions,matchedAbilityRanks:abilityMatches,
        pattern:p
      };
    });
    const maxMatch = Math.max(...scored.map(c => c.matchCount));
    // Never select a character more than one answer behind the best match.
    const eligible = scored.filter(c => c.matchCount >= maxMatch - 1);
    const chosen = weightedOrder(eligible, maxMatch).slice(0, topN || 3);
    return chosen.map((c,i)=>{const out={...c,rank:i+1};delete out.pattern;return out;});
  }

  function getDiagnosisResult(answers,questionsData,charactersData,topN) {
    const questions=qs(questionsData), a=validate(answers,questions);
    const profiles=calculateAllProfiles(a,questionsData);
    const faction=calculateFaction(a,questionsData);
    const ability=calculateAbilityPreferences(a,questionsData);
    const topMatches=rankCharacters(a,ability,charactersData,topN||3);
    const heroType=calculateHeroType(profiles.personalityProfile,faction);
    const heroProfile=calculateHeroProfile(profiles.personalityProfile);
    const alignment=calculateAlignment(faction);
    return {
      testTitle:"HERO/VILLAIN PERSONALITY TEST",
      mode:"20",answeredCount:20,personalityQuestionCount:18,valueQuestionCount:0,factionQuestionCount:1,
      userProfile:profiles.personalityProfile,extendedProfile:profiles.extendedProfile,
      valueAxes:{},combinedProfile:profiles.extendedProfile,axisQuestionCounts:profiles.axisQuestionCounts,
      faction:faction.faction,factionScore:faction.factionScore,alignment,motivation:{},
      abilityPreferences:ability,heroType,heroProfile,topMatches,
      note:"18問の性格回答・1問の陣営回答・特性の第1希望／第2希望を、キャラクター別回答パターンとの一致数で照合する診断です。"
    };
  }

  async function loadData() {
    const responses=await Promise.all([
      fetch("./hero_personality_questions_v7_20q.json"),
      fetch("./hero_personality_characters_motivation_v4_ability_256.json"),
      fetch("./hero_personality_answer_patterns_v1.json")
    ]);
    if(responses.some(r=>!r.ok)) throw new Error("20問診断データまたはキャラクター回答パターンを読み込めません。");
    const [questions,characterData,patternData]=await Promise.all(responses.map(r=>r.json()));
    validateQuestionBank(questions);
    if(!characterData||!Array.isArray(characterData.characters)||characterData.characters.length!==256) throw new Error("キャラクターデータは256人必要です。");
    if(!patternData||!Array.isArray(patternData.patterns)||patternData.patterns.length!==256) throw new Error("回答パターンは256人分必要です。");
    const patterns=patternData.patterns;
    const ids=new Set(characterData.characters.map(c=>String(c.id)));
    if(patterns.some(p=>!ids.has(String(p.characterId))||!Array.isArray(p.answers)||p.answers.length!==18||p.answers.some(x=>!Number.isInteger(x)||x<0||x>5)||!Number.isInteger(p.factionAnswer)||p.factionAnswer<0||p.factionAnswer>5||!Array.isArray(p.abilityPreferences)||p.abilityPreferences.length!==2||p.abilityPreferences.some(x=>!Number.isInteger(x)||x<0||x>7)||new Set(p.abilityPreferences).size!==2)) {
      throw new Error("キャラクター回答パターンの形式が正しくありません。");
    }
    return {questions,characters:{...characterData,answerPatterns:patterns}};
  }

  global.HeroPersonalityDiagnosis={
    axes:AXES,coreAxes:CORE_AXES,valueAxes:[],allAxes:AXES,abilityAxes:ABILITY_AXES,
    loadData,selectQuestions,validateQuestionBank,
    calculateUserProfile:(a,d)=>calculateAllProfiles(a,d).personalityProfile,
    calculateAllProfiles,calculateFaction,calculateAbilityPreferences,
    calculateHeroProfile,calculateHeroType,rankCharacters,getDiagnosisResult
  };
})(window);
