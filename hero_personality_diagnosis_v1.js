/* HERO/VILLAIN PERSONALITY TEST - Motivation-aware calibrated engine v4 */
(function (global) {
  "use strict";
  const AXES = ["行動力", "協調性", "正義感", "知性", "社交性", "感情性", "創造性", "責任感"];
  const FIELDS = ["values", "aversion", "aspiration"];
  function qs(data) { return data && Array.isArray(data.questions) ? data.questions : []; }
  function normalize(answers, questions) {
    if (Array.isArray(answers)) {
      if (answers.length !== questions.length) throw new Error("15問すべて回答してください。");
      return Object.fromEntries(questions.map((q,i)=>[q.id,answers[i]]));
    }
    if (!answers || typeof answers !== "object") throw new Error("回答データの形式が正しくありません。");
    return answers;
  }
  function validate(answers, questions) {
    const a=normalize(answers,questions);
    questions.forEach(q=>{const i=a[q.id];if(!Number.isInteger(i)||i<0||i>=q.options.length)throw new Error(q.id+"の回答が未入力、または不正です。");});
    return a;
  }
  function calculateUserProfile(answers, data) {
    const all=qs(data), a=validate(answers,all), personality=all.filter(q=>q.type==="personality");
    const total=Object.fromEntries(AXES.map(x=>[x,0])), count=Object.fromEntries(AXES.map(x=>[x,0]));
    personality.forEach(q=>{const o=q.options[a[q.id]];(q.axes||[]).forEach(axis=>{if(!AXES.includes(axis)||!Number.isFinite(o.scores?.[axis]))throw new Error(q.id+"の採点データが不正です。");total[axis]+=o.scores[axis];count[axis]++;});});
    const out={}; AXES.forEach(x=>{if(!count[x])throw new Error(x+"を測定する質問がありません。");out[x]=Math.round(total[x]/count[x]);}); return out;
  }
  function calculateFaction(answers,data) {
    const all=qs(data), a=validate(answers,all), fs=all.filter(q=>q.type==="faction");
    if(fs.length!==2)throw new Error("陣営判定は2問に設定してください。");
    let sum=0;fs.forEach(q=>{const o=q.options[a[q.id]];sum+=(Number(o.villainScore)-Number(o.heroScore));});
    const factionScore=Math.round(50+sum/(fs.length*2));
    return {faction:factionScore>=50?"villain":"hero",factionScore,alignment:factionScore>=60?"VILLAIN":factionScore<=40?"HERO":"DARK HERO"};
  }
  function calculateMotivation(answers,data) {
    const all=qs(data),a=validate(answers,all),out={};
    all.filter(q=>q.type==="motivation").forEach(q=>{out[q.motivationField]=q.options[a[q.id]].motivation;});
    if(FIELDS.some(f=>!out[f]))throw new Error("価値観質問データが不足しています。"); return out;
  }
  function distance(user,scores) {let sum=0;AXES.forEach(a=>{if(!Number.isFinite(scores?.[a]))throw new Error("キャラクターの"+a+"スコアが不正です。");sum+=(user[a]-scores[a])**2;});return Math.sqrt(sum/AXES.length);}
  function rankCharacters(user, faction, motivation, data, topN) {
    const chars=Array.isArray(data)?data:data?.characters;if(!Array.isArray(chars)||!chars.length)throw new Error("キャラクターデータがありません。");
    const n=Number.isInteger(topN)&&topN>0?topN:3;
    return chars.map((ch,index)=>{
      const d=distance(user,ch.scores), mc=ch.motivation_classification||{};
      let motivePenalty=0; FIELDS.forEach(f=>{if(mc[f]!==motivation[f])motivePenalty+=1;});
      const factionPenalty=ch.faction===faction.faction?0:5;
      const bias=Number.isFinite(ch.matchingBias)?ch.matchingBias:0;
      const exposure=Number.isFinite(ch.exposureBias)?ch.exposureBias:0;
      const adjusted=d+(motivePenalty*7)+factionPenalty-bias-exposure;
      return {rank:0,characterId:ch.id,name:ch.name,category:ch.category,description:ch.description,faction:ch.faction,main_works:ch.main_works,
        motivation_classification:mc,
        matchRate:Math.max(0,Math.min(100,Math.round(100-d))),distance:Number(d.toFixed(2)),motivationPenalty:motivePenalty,factionPenalty,adjustedDistance:Number(adjusted.toFixed(2)),scores:ch.scores,originalIndex:index};
    }).sort((a,b)=>a.adjustedDistance-b.adjustedDistance||a.originalIndex-b.originalIndex).slice(0,Math.min(n,chars.length)).map((x,i)=>{delete x.originalIndex;x.rank=i+1;return x;});
  }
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
  function calculateHeroProfile(p) {
    return {"突破力":Math.round((p["行動力"]+p["創造性"])/2),"知略":Math.round((p["知性"]+p["責任感"])/2),"共感力":Math.round((p["協調性"]+p["感情性"])/2),"カリスマ性":Math.round((p["社交性"]+p["行動力"])/2),"信念":Math.round((p["正義感"]+p["責任感"])/2)};
  }
  function calculateHeroType(profile, faction) {
    const hp=calculateHeroProfile(profile), types=TYPE_SETS[faction.faction];
    const selected=types.reduce((best,t)=>hp[t.axis]>hp[best.axis]?t:best,types[0]);
    return {...selected,faction:faction.faction,score:hp[selected.axis],profile:hp};
  }
  function calculateAlignment(faction) {
    const position=Math.max(0,Math.min(100,faction.factionScore));
    const leaning=position<40?"hero":position>60?"villain":"darkHero";
    const comments={
      hero:{label:"HERO LEANING",title:"あなたの傾向はヒーロー寄り",quote:"誰かを守るという意志が、あなたを突き動かす。",description:"自分が信じる正義を貫き、誰かのために行動することを大切にする傾向があります。"},
      darkHero:{label:"ANTI-HERO LEANING",title:"あなたの傾向はアンチヒーロー寄り",quote:"正義を貫くために、正攻法を選ぶとは限らない。",description:"守るためなら、時にルールを破ることも厭わない。光と闇、その狭間で自分なりの信念を貫こうとする傾向があります。"},
      villain:{label:"VILLAIN LEANING",title:"あなたの傾向はヴィラン寄り",quote:"正義は、立場によってその姿を変える。",description:"自分が信じる理想を実現しようとする意志が、世界の常識や秩序と対立することもあります。"}
    };
    return {...comments[leaning],leaning,position:Number(position.toFixed(1)),heroPercent:Number((100-position).toFixed(1)),villainPercent:Number(position.toFixed(1))};
  }
  function getDiagnosisResult(answers,questionsData,charactersData,topN) {
    const userProfile=calculateUserProfile(answers,questionsData), faction=calculateFaction(answers,questionsData), motivation=calculateMotivation(answers,questionsData);
    const topMatches=rankCharacters(userProfile,faction,motivation,charactersData,topN||3), heroType=calculateHeroType(userProfile,faction), heroProfile=calculateHeroProfile(userProfile), alignment=calculateAlignment(faction);
    return {testTitle:"HERO/VILLAIN PERSONALITY TEST",answeredCount:qs(questionsData).length,userProfile,faction:faction.faction,factionScore:faction.factionScore,alignment,motivation,heroType,heroProfile,topMatches,note:"8軸の性格類似度に、陣営と3つの価値観の一致度を加えたエンタメ診断です。"};
  }
  async function loadData(){const r=await Promise.all([fetch("./hero_personality_questions_v4_15q.json"),fetch("./hero_personality_characters_motivation_v3_218_calibrated.json")]);if(r.some(x=>!x.ok))throw new Error("診断データJSONを読み込めません。ファイル名と配置場所を確認してください。");const d=await Promise.all(r.map(x=>x.json()));return {questions:d[0],characters:d[1]};}
  global.HeroPersonalityDiagnosis={axes:AXES,loadData,calculateUserProfile,calculateFaction,calculateMotivation,calculateHeroProfile,calculateHeroType,rankCharacters,getDiagnosisResult};
})(window);
