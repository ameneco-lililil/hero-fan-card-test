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
    const sorted=scored.sort((a,b)=>b.matchCount-a.matchCount);
    const chosen=[];
    let i=0;
    while(i<sorted.length && chosen.length<(topN||3)){
      let j=i+1;
      while(j<sorted.length && sorted[j].matchCount===sorted[i].matchCount) j++;
      const tieGroup=shuffle(sorted.slice(i,j));
      chosen.push(...tieGroup.slice(0,(topN||3)-chosen.length));
      i=j;
    }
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
