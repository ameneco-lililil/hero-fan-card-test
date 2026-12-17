
/*
 * HERO PERSONALITY TEST - Diagnosis Engine
 * HERO FAN CARD用
 */
(function (global) {
    "use strict";
  
    const AXES = [
      "行動力", "協調性", "正義感", "知性",
      "社交性", "感情性", "創造性", "責任感"
    ];
  
    function normalizeAnswers(answers, questions) {
      if (Array.isArray(answers)) {
        if (answers.length !== questions.length) {
          throw new Error("20問すべて回答してください。");
        }
        return Object.fromEntries(
          questions.map((question, index) => [question.id, answers[index]])
        );
      }
  
      if (!answers || typeof answers !== "object") {
        throw new Error("回答データの形式が正しくありません。");
      }
      return answers;
    }
  
    function calculateUserProfile(answers, questionsData) {
      const questions = questionsData && questionsData.questions;
      if (!Array.isArray(questions) || questions.length === 0) {
        throw new Error("質問データを読み込めません。");
      }
  
      const normalized = normalizeAnswers(answers, questions);
      const totals = {};
      const counts = {};
  
      AXES.forEach(function (axis) {
        totals[axis] = 0;
        counts[axis] = 0;
      });
  
      questions.forEach(function (question) {
        const selectedIndex = normalized[question.id];
  
        if (!Number.isInteger(selectedIndex) ||
            selectedIndex < 0 ||
            selectedIndex >= question.options.length) {
          throw new Error(question.id + "の回答が未入力、または不正です。");
        }
  
        const selectedOption = question.options[selectedIndex];
  
        question.axes.forEach(function (axis) {
          const score = selectedOption && selectedOption.scores
            ? selectedOption.scores[axis]
            : undefined;
  
          if (AXES.indexOf(axis) === -1 || !Number.isFinite(score)) {
            throw new Error(question.id + "の採点データ（" + axis + "）が不正です。");
          }
  
          totals[axis] += score;
          counts[axis] += 1;
        });
      });
  
      const profile = {};
  
      AXES.forEach(function (axis) {
        if (counts[axis] === 0) {
          throw new Error(axis + "を測定する質問がありません。");
        }
  
        profile[axis] = Math.round(totals[axis] / counts[axis]);
      });
  
      return profile;
    }
  
    function calculateDistance(userProfile, characterScores) {
      let sum = 0;
  
      AXES.forEach(function (axis) {
        const characterScore = characterScores && characterScores[axis];
  
        if (!Number.isFinite(characterScore)) {
          throw new Error("キャラクターの" + axis + "スコアが不正です。");
        }
  
        sum += Math.pow(userProfile[axis] - characterScore, 2);
      });
  
      return Math.sqrt(sum / AXES.length);
    }
  
    function rankCharacters(userProfile, charactersData, topN) {
      const characters = Array.isArray(charactersData)
        ? charactersData
        : charactersData && charactersData.characters;
  
      if (!Array.isArray(characters) || characters.length === 0) {
        throw new Error("キャラクターデータを読み込めません。");
      }
  
      const count = Number.isInteger(topN) && topN > 0 ? topN : 3;
  
      return characters
        .map(function (character, index) {
          const distance = calculateDistance(userProfile, character.scores);
  
          const matchRate = Math.max(
            0,
            Math.min(100, Math.round(100 - distance))
          );
  
          return {
            rank: 0,
            characterId: character.id,
            name: character.name,
            category: character.category,
            description: character.description,
            matchRate: matchRate,
            distance: Number(distance.toFixed(2)),
            scores: character.scores,
            originalIndex: index
          };
        })
        .sort(function (a, b) {
          return a.distance - b.distance ||
            a.originalIndex - b.originalIndex;
        })
        .slice(0, Math.min(count, characters.length))
        .map(function (match, index) {
          delete match.originalIndex;
          match.rank = index + 1;
          return match;
        });
    }
  
    function getDiagnosisResult(
      answers,
      questionsData,
      charactersData,
      topN
    ) {
      const userProfile = calculateUserProfile(
        answers,
        questionsData
      );
  
      const topMatches = rankCharacters(
        userProfile,
        charactersData,
        topN || 3
      );
  
      return {
        testTitle: "HERO PERSONALITY TEST",
        answeredCount: questionsData.questions.length,
        userProfile: userProfile,
        topMatches: topMatches,
        note: "マッチ率は性格スコアの類似度を示すエンタメ上の指標です。"
      };
    }
  
    async function loadData() {
      const results = await Promise.all([
        fetch("./hero_personality_questions_v1.json"),
        fetch("./hero_personality_characters_v1.json")
      ]);
  
      if (!results[0].ok || !results[1].ok) {
        throw new Error(
          "診断データJSONを読み込めません。ファイル名と配置場所を確認してください。"
        );
      }
  
      const data = await Promise.all([
        results[0].json(),
        results[1].json()
      ]);
  
      return {
        questions: data[0],
        characters: data[1]
      };
    }
  
    global.HeroPersonalityDiagnosis = {
      axes: AXES,
      loadData: loadData,
      calculateUserProfile: calculateUserProfile,
      rankCharacters: rankCharacters,
      getDiagnosisResult: getDiagnosisResult
    };
  
  })(window);
  