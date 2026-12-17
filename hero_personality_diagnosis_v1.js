
/*
 * HERO PERSONALITY TEST - Calibrated Diagnosis Engine v2
 * Uses 10 personality questions + 5 faction questions.
 */
(function (global) {
    "use strict";
  
    const AXES = ["行動力", "協調性", "正義感", "知性", "社交性", "感情性", "創造性", "責任感"];
  
    function getQuestions(data) {
      return data && Array.isArray(data.questions) ? data.questions : [];
    }
  
    function normalizeAnswers(answers, questions) {
      if (Array.isArray(answers)) {
        if (answers.length !== questions.length) {
          throw new Error("15問すべて回答してください。");
        }
        return Object.fromEntries(questions.map((q, i) => [q.id, answers[i]]));
      }
      if (!answers || typeof answers !== "object") {
        throw new Error("回答データの形式が正しくありません。");
      }
      return answers;
    }
  
    function calculateUserProfile(answers, questionsData) {
      const questions = getQuestions(questionsData).filter(q => q.type !== "faction");
      if (!questions.length) throw new Error("性格質問データを読み込めません。");
  
      const normalized = normalizeAnswers(answers, getQuestions(questionsData));
      const totals = Object.fromEntries(AXES.map(a => [a, 0]));
      const counts = Object.fromEntries(AXES.map(a => [a, 0]));
  
      questions.forEach(q => {
        const selectedIndex = normalized[q.id];
        if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= q.options.length) {
          throw new Error(q.id + "の回答が未入力、または不正です。");
        }
  
        const option = q.options[selectedIndex];
  
        (q.axes || []).forEach(axis => {
          const score = option && option.scores ? option.scores[axis] : undefined;
  
          if (!AXES.includes(axis) || !Number.isFinite(score)) {
            throw new Error(q.id + "の採点データ（" + axis + "）が不正です。");
          }
  
          totals[axis] += score;
          counts[axis] += 1;
        });
      });
  
      const profile = {};
  
      AXES.forEach(axis => {
        if (!counts[axis]) throw new Error(axis + "を測定する質問がありません。");
        profile[axis] = Math.round(totals[axis] / counts[axis]);
      });
  
      return profile;
    }
  
    function calculateFaction(answers, questionsData) {
      const allQuestions = getQuestions(questionsData);
      const questions = allQuestions.filter(q => q.type === "faction");
      const normalized = normalizeAnswers(answers, allQuestions);
  
      if (!questions.length) throw new Error("陣営判定の質問データがありません。");
  
      let total = 0;
  
      questions.forEach(q => {
        const selectedIndex = normalized[q.id];
  
        if (!Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= q.options.length) {
          throw new Error(q.id + "の回答が未入力、または不正です。");
        }
  
        const option = q.options[selectedIndex];
        const delta = Number(option.villainScore) - Number(option.heroScore);
  
        if (!Number.isFinite(delta)) {
          throw new Error(q.id + "の陣営スコアが不正です。");
        }
  
        total += delta - Number(q.questionOffset || 0);
      });
  
      return {
        faction: total > 0 ? "villain" : "hero",
        factionScore: Number(total.toFixed(2))
      };
    }
  
    // 5つのヒーロータイプ
    const HERO_TYPES = {
      trailblazer: {
        id: "trailblazer",
        name: "THE VANGUARD",
        japaneseName: "道を切り拓く開拓者",
        description: "未知へ挑み、新たな可能性を切り拓く。",
        axis: "突破力"
      },
      strategist: {
        id: "strategist",
        name: "THE STRATEGIST",
        japaneseName: "戦局を操る策士",
        description: "知略と洞察で、勝利への道筋を描く。",
        axis: "知略"
      },
      guardian: {
        id: "guardian",
        name: "THE GUARDIAN",
        japaneseName: "仲間を守り抜く守護者",
        description: "大切なものを守るため、最後まで立ち向かう。",
        axis: "共感力"
      },
      leader: {
        id: "leader",
        name: "THE LEADER",
        japaneseName: "仲間を導く指揮官",
        description: "人々を結束させ、困難を乗り越える。",
        axis: "カリスマ性"
      },
      avenger: {
        id: "avenger",
        name: "THE AVENGER",
        japaneseName: "信念を貫く理想家",
        description: "揺るがぬ信念を胸に、自らの正義を貫く。",
        axis: "信念"
      }
    };
  
    // 8つの性格軸から5つのヒーロー指標を算出
    function calculateHeroProfile(userProfile) {
      return {
        "突破力": Math.round((userProfile["行動力"] + userProfile["創造性"]) / 2),
        "知略": Math.round((userProfile["知性"] + userProfile["責任感"]) / 2),
        "共感力": Math.round((userProfile["協調性"] + userProfile["感情性"]) / 2),
        "カリスマ性": Math.round((userProfile["社交性"] + userProfile["行動力"]) / 2),
        "信念": Math.round((userProfile["正義感"] + userProfile["責任感"]) / 2)
      };
    }
  
    // 最も高い指標に対応するヒーロータイプを選択
    function calculateHeroType(userProfile) {
      const heroProfile = calculateHeroProfile(userProfile);
      const typeOrder = ["trailblazer", "strategist", "guardian", "leader", "avenger"];
  
      const selectedId = typeOrder.reduce((bestId, currentId) => {
        const bestScore = heroProfile[HERO_TYPES[bestId].axis];
        const currentScore = heroProfile[HERO_TYPES[currentId].axis];
  
        return currentScore > bestScore ? currentId : bestId;
      }, typeOrder[0]);
  
      return {
        ...HERO_TYPES[selectedId],
        score: heroProfile[HERO_TYPES[selectedId].axis],
        profile: heroProfile
      };
    }
  
    function calculateDistance(userProfile, characterScores) {
      let sum = 0;
  
      AXES.forEach(axis => {
        const score = characterScores && characterScores[axis];
  
        if (!Number.isFinite(score)) {
          throw new Error("キャラクターの" + axis + "スコアが不正です。");
        }
  
        sum += Math.pow(userProfile[axis] - score, 2);
      });
  
      return Math.sqrt(sum / AXES.length);
    }
  
    function rankCharacters(userProfile, charactersData, topN, faction) {
      const characters = Array.isArray(charactersData)
        ? charactersData
        : charactersData && charactersData.characters;
  
      if (!Array.isArray(characters) || !characters.length) {
        throw new Error("キャラクターデータを読み込めません。");
      }
  
      const candidates = faction
        ? characters.filter(c => c.faction === faction)
        : characters;
  
      if (!candidates.length) {
        throw new Error("該当する陣営のキャラクターがいません。");
      }
  
      const count = Number.isInteger(topN) && topN > 0 ? topN : 3;
  
      return candidates.map((character, index) => {
        const distance = calculateDistance(userProfile, character.scores);
        const bias = Number.isFinite(character.matchingBias) ? character.matchingBias : 0;
        const adjustedDistance = distance - bias;
  
        return {
            rank: 0,
            characterId: character.id,
            name: character.name,
            category: character.category,
            workTitle: character.workTitle,
            description: character.description,
            faction: character.faction,
          matchRate: Math.max(0, Math.min(100, Math.round(100 - distance))),
          distance: Number(distance.toFixed(2)),
          adjustedDistance: Number(adjustedDistance.toFixed(2)),
          scores: character.scores,
          originalIndex: index
        };
      })
        .sort((a, b) => a.adjustedDistance - b.adjustedDistance || a.originalIndex - b.originalIndex)
        .slice(0, Math.min(count, candidates.length))
        .map((item, index) => {
          delete item.originalIndex;
          item.rank = index + 1;
          return item;
        });
    }
  
    function getDiagnosisResult(answers, questionsData, charactersData, topN) {
      const userProfile = calculateUserProfile(answers, questionsData);
      const factionResult = calculateFaction(answers, questionsData);
  
      const topMatches = rankCharacters(
        userProfile,
        charactersData,
        topN || 3,
        factionResult.faction
      );
  
      const heroType = calculateHeroType(userProfile);
  
      return {
        testTitle: "HERO PERSONALITY TEST",
        heroType,
        heroProfile: heroType.profile,
        answeredCount: getQuestions(questionsData).length,
        userProfile,
        faction: factionResult.faction,
        factionScore: factionResult.factionScore,
        topMatches,
        note: "マッチ率は性格スコアの類似度を示すエンタメ上の指標です。登場機会の偏りを抑える補正をランキングに適用しています。"
      };
    }
  
    async function loadData() {
      const responses = await Promise.all([
        fetch("./hero_personality_questions_v3.json"),
        fetch("./hero_personality_characters_faction_calibrated_v2.json")
      ]);
  
      if (!responses[0].ok || !responses[1].ok) {
        throw new Error("診断データJSONを読み込めません。ファイル名と配置場所を確認してください。");
      }
  
      const data = await Promise.all(responses.map(r => r.json()));
  
      return {
        questions: data[0],
        characters: data[1]
      };
    }
  
    global.HeroPersonalityDiagnosis = {
      axes: AXES,
      loadData,
      calculateUserProfile,
      calculateFaction,
      calculateHeroProfile,
      calculateHeroType,
      rankCharacters,
      getDiagnosisResult
    };
  
  })(window);
  