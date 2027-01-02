
/* =========================
   MARVEL PERSONALITY TEST
========================= */

document.addEventListener("DOMContentLoaded", function () {
    const startScreen = document.getElementById("personality-start");
    const questionScreen = document.getElementById("personality-question-screen");
    const resultScreen = document.getElementById("personality-result-screen");
  
    const startButton = document.getElementById("personality-start-button");
    const backButton = document.getElementById("personality-back-button");
    const retryButton = document.getElementById("personality-retry-button");
    const modeSelect = null;
  
    const questionNumber = document.getElementById("personality-question-number");
    const progressPercent = document.getElementById("personality-progress-percent");
    const progressBar = document.getElementById("personality-progress-bar");
    const questionTitle = document.getElementById("personality-question-title");
    const optionsContainer = document.getElementById("personality-options");
  
    const resultList = document.getElementById("personality-result-list");
    const heroTypeContainer = document.getElementById("personality-hero-type");
    const radarChart = document.getElementById("personality-radar-chart");
    const axisChart = document.getElementById("personality-axis-chart");
    const errorMessage = document.getElementById("personality-error");
    const compatibilityContainer = document.getElementById("personality-compatibility-results");
    const userGenderSelect = document.getElementById("personality-user-gender");
    const partnerPreferenceSelect = document.getElementById("personality-partner-preference");
    const userAgeSelect = document.getElementById("personality-user-age");
    const userOccupationSelect = document.getElementById("personality-user-occupation");
  
    let questionsData = null;
    let activeQuestionsData = null;
    let charactersData = null;
    let currentQuestionIndex = 0;
    let answers = {};
  
    // エラー表示
    function showError(message) {
      errorMessage.textContent = message;
      errorMessage.hidden = false;
    }
  
    function clearError() {
      errorMessage.textContent = "";
      errorMessage.hidden = true;
    }
  
    // 画面切り替え
    function showScreen(screen) {
      startScreen.hidden = screen !== "start";
      questionScreen.hidden = screen !== "question";
      resultScreen.hidden = screen !== "result";
    }
  
    // 診断データ読み込み
    async function loadDiagnosisData() {
      if (questionsData && charactersData) {
        return;
      }
  
      if (!window.HeroPersonalityDiagnosis) {
        throw new Error("診断エンジンが読み込まれていません。");
      }
  
      const data = await window.HeroPersonalityDiagnosis.loadData();
  
      questionsData = data.questions;
      charactersData = data.characters;
  
      if (
        !questionsData || questionsData.questions.length !== 20 ||
        !charactersData || charactersData.characters.length !== 256
      ) {
        throw new Error("診断データの内容を確認してください（質問20問・256キャラクター）。");
      }
    }
  
    // 診断開始
    startButton.addEventListener("click", async function () {
      clearError();
      startButton.disabled = true;
      startButton.textContent = "LOADING...";
  
      try {
        await loadDiagnosisData();
  
        currentQuestionIndex = 0;
        answers = {};
        activeQuestionsData = window.HeroPersonalityDiagnosis.selectQuestions(questionsData);
  
        showScreen("question");
        renderQuestion();
  
      } catch (error) {
        console.error(error);
        showError(error.message);
  
      } finally {
        startButton.disabled = false;
        startButton.textContent = "START";
      }
    });
  
    // 質問を表示
    function renderQuestion() {
      const questions = activeQuestionsData.questions;
      const question = questions[currentQuestionIndex];

      const currentNumber = currentQuestionIndex + 1;
      const percentage = Math.round((currentNumber / questions.length) * 100);

      questionNumber.textContent =
        "QUESTION " + String(currentNumber).padStart(2, "0") + " / " + questions.length;
      progressPercent.textContent = percentage + "%";
      progressBar.style.width = percentage + "%";
      questionTitle.textContent = question.prompt;
      optionsContainer.replaceChildren();
      backButton.disabled = currentQuestionIndex === 0;

      const navigationHint = document.getElementById("personality-navigation-hint");

      // Q20: choose two different abilities and rank them.
      if (question.type === "ability") {
        if (navigationHint) navigationHint.textContent = "第1希望・第2希望を選択してください";
        const intro = document.createElement("p");
        intro.className = "personality-ability-instruction";
        intro.textContent = "8つの特性から異なるものを2つ選び、希望する順番を指定してください。";
        optionsContainer.appendChild(intro);

        const previous = Array.isArray(answers[question.id]) ? answers[question.id] : [];
        const selects = [];

        for (let rank = 0; rank < (question.rankCount || 2); rank++) {
          const field = document.createElement("label");
          field.className = "personality-ability-rank-field";

          const caption = document.createElement("span");
          caption.className = "personality-ability-rank-label";
          caption.textContent = "第" + (rank + 1) + "希望";

          const select = document.createElement("select");
          select.className = "personality-ability-rank-select personality-ability-rank-native";
          select.setAttribute("aria-label", "第" + (rank + 1) + "希望");

          const placeholder = document.createElement("option");
          placeholder.value = "";
          placeholder.textContent = "能力・専門性を選択";
          select.appendChild(placeholder);

          question.options.forEach(function (option, index) {
            const item = document.createElement("option");
            item.value = String(index);
            item.textContent = option.label;
            select.appendChild(item);
          });

          if (Number.isInteger(previous[rank])) select.value = String(previous[rank]);

          // Custom dropdown allows a clear title + smaller explanatory text,
          // which native <option> rendering cannot reliably style across browsers.
          const picker = document.createElement("div");
          picker.className = "personality-ability-picker";

          const trigger = document.createElement("button");
          trigger.type = "button";
          trigger.className = "personality-ability-picker-trigger";
          trigger.setAttribute("aria-haspopup", "listbox");
          trigger.setAttribute("aria-expanded", "false");

          const triggerText = document.createElement("span");
          triggerText.className = "personality-ability-picker-trigger-text";
          trigger.appendChild(triggerText);

          const chevron = document.createElement("span");
          chevron.className = "personality-ability-picker-chevron";
          chevron.setAttribute("aria-hidden", "true");
          chevron.textContent = "⌄";
          trigger.appendChild(chevron);

          const menu = document.createElement("div");
          menu.className = "personality-ability-picker-menu";
          menu.setAttribute("role", "listbox");
          menu.hidden = true;

          const optionButtons = [];
          question.options.forEach(function (option, index) {
            const itemButton = document.createElement("button");
            itemButton.type = "button";
            itemButton.className = "personality-ability-picker-option";
            itemButton.setAttribute("role", "option");
            itemButton.dataset.value = String(index);

            const itemTitle = document.createElement("span");
            itemTitle.className = "personality-ability-picker-option-title";
            itemTitle.textContent = option.label;

            const itemDescription = document.createElement("span");
            itemDescription.className = "personality-ability-picker-option-description";
            itemDescription.textContent = option.description || "";

            itemButton.append(itemTitle, itemDescription);
            itemButton.addEventListener("click", function () {
              select.value = String(index);
              select.dispatchEvent(new Event("change", { bubbles: true }));
              menu.hidden = true;
              trigger.setAttribute("aria-expanded", "false");
              trigger.focus();
            });
            menu.appendChild(itemButton);
            optionButtons.push(itemButton);
          });

          const updatePickerDisplay = function () {
            const selectedIndex = select.value === "" ? -1 : Number(select.value);
            triggerText.replaceChildren();
            if (selectedIndex < 0 || !question.options[selectedIndex]) {
              const placeholderText = document.createElement("span");
              placeholderText.className = "personality-ability-picker-placeholder";
              placeholderText.textContent = "能力・専門性を選択";
              triggerText.appendChild(placeholderText);
            } else {
              const selectedOption = question.options[selectedIndex];
              const title = document.createElement("span");
              title.className = "personality-ability-picker-selected-title";
              title.textContent = selectedOption.label;
              const description = document.createElement("span");
              description.className = "personality-ability-picker-selected-description";
              description.textContent = selectedOption.description || "";
              triggerText.append(title, description);
            }
            optionButtons.forEach(function (button, index) {
              const isSelected = index === selectedIndex;
              button.classList.toggle("is-selected", isSelected);
              button.setAttribute("aria-selected", isSelected ? "true" : "false");
            });
          };

          trigger.addEventListener("click", function () {
            const willOpen = menu.hidden;
            menu.hidden = !willOpen;
            trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
          });

          picker.append(trigger, menu);
          field.append(caption, select, picker);
          optionsContainer.appendChild(field);
          selects.push(select);
          updatePickerDisplay();
          select.addEventListener("change", updatePickerDisplay);
        }

        const validationMessage = document.createElement("p");
        validationMessage.className = "personality-ability-validation";
        validationMessage.textContent = "同じ特性は重複して選べません。";
        optionsContainer.appendChild(validationMessage);

        const submit = document.createElement("button");
        submit.type = "button";
        submit.className = "personality-option personality-ability-submit";
        submit.textContent = "この順位で回答する";
        submit.disabled = true;
        optionsContainer.appendChild(submit);

        function updateAbilityForm() {
          const values = selects.map(select => select.value);
          const chosen = values.filter(value => value !== "");
          const unique = new Set(chosen).size === chosen.length;
          const complete = values.length === 2 && values.every(value => value !== "") && unique;

          selects.forEach((select, selectIndex) => {
            const others = new Set(values.filter((value, index) => index !== selectIndex && value !== ""));
            Array.from(select.options).forEach(option => {
              if (option.value !== "") option.disabled = others.has(option.value);
            });
            const picker = select.parentElement.querySelector(".personality-ability-picker");
            if (picker) {
              picker.querySelectorAll(".personality-ability-picker-option").forEach(button => {
                const unavailable = others.has(button.dataset.value);
                button.disabled = unavailable;
                button.classList.toggle("is-unavailable", unavailable);
              });
            }
          });

          submit.disabled = !complete;
          validationMessage.textContent = complete
            ? "順位を確認して回答してください。"
            : "第1希望・第2希望を選択してください。同じ特性は重複できません。";
        }

        selects.forEach(select => select.addEventListener("change", updateAbilityForm));
        submit.addEventListener("click", function () {
          const values = selects.map(select => select.value);
          if (values.some(value => value === "") || new Set(values).size !== 2) return;
          submit.blur();
          selectAnswer(values.map(Number));
        });
        updateAbilityForm();
        return;
      }

      if (navigationHint) navigationHint.textContent = "選択肢を選ぶと次の質問に進みます";
      question.options.forEach(function (option, index) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "personality-option";
        button.textContent = String.fromCharCode(65 + index) + ". " + option.label;
        button.addEventListener("click", function () {
          button.blur();
          selectAnswer(index);
        });
        optionsContainer.appendChild(button);
      });
    }
    // 回答選択
    function selectAnswer(optionIndex) {
      const question = activeQuestionsData.questions[currentQuestionIndex];
  
      answers[question.id] = optionIndex;
  
      if (currentQuestionIndex < activeQuestionsData.questions.length - 1) {
        currentQuestionIndex++;
        renderQuestion();
      } else {
        showResult();
      }
    }
  
    // 前の質問に戻る
    backButton.addEventListener("click", function () {
      if (currentQuestionIndex <= 0) {
        return;
      }
  
      currentQuestionIndex--;
      renderQuestion();
    });
  
    // 診断結果表示
    function showResult() {
      clearError();
  
      try {
        const result =
          window.HeroPersonalityDiagnosis.getDiagnosisResult(
            answers,
            activeQuestionsData,
            charactersData,
            3
          );
  
        renderResults(result);
        showScreen("result");
  
      } catch (error) {
        console.error(error);
        showError(error.message);
      }
    }
  
    // 結果ランキングを作成
    function renderResults(result) {
      resultList.replaceChildren();

      const axisTagLabels = {
        "行動力": "行動力",
        "協調性": "協調性",
        "正義感": "正義感",
        "知性": "知性",
        "社交性": "社交性",
        "感情性": "感情性",
        "創造性": "創造性",
        "責任感": "責任感",
        "野心": "野心",
        "支配欲": "支配欲",
        "利己性": "利己性",
        "衝動性": "衝動性"
      };

      result.topMatches.forEach(function (character, index) {
        const card = document.createElement("div");
        card.className = "personality-result-card rank-" + (index + 1);

        const rank = document.createElement("div");
        rank.className = "personality-result-rank";
        rank.textContent = "似ているキャラクター No." + (index + 1);

        const name = document.createElement("h3");
        name.className = "personality-result-name";
        name.textContent = character.name;

        const category = document.createElement("div");
        category.className = "personality-result-category";
        const works = Array.isArray(character.main_works) ? character.main_works : [];
        category.textContent = works.length
          ? "主な登場作品：" + works.map(work => `『${work}』`).join("／")
          : "";

        const description = document.createElement("p");
        description.className = "personality-result-description";
        description.textContent = character.description || "";

        card.append(rank, name, category, description);

        // 1位のみ、性格12軸のうち共通度が高い特徴を表示する。
        if (index === 0) {
          const featureSection = document.createElement("section");
          featureSection.className = "personality-common-section";

          const featureHeading = document.createElement("h4");
          featureHeading.className = "personality-common-heading";
          featureHeading.textContent = "あなたと共通する特徴";

          const featureTags = document.createElement("div");
          featureTags.className = "personality-common-tags";

          // TOP1キャラクターに設定された性格軸スコアTOP3を共通表示する。
          const commonAxesForCard = getConfiguredCharacterTopAxes(character, 3)
            .map(item => item.axis);

          commonAxesForCard.forEach(axis => {
            const tag = document.createElement("span");
            tag.className = "personality-common-tag personality-common-tag-feature";
            tag.textContent = axisTagLabels[axis];
            featureTags.appendChild(tag);
          });

          featureSection.append(featureHeading, featureTags);
          card.append(featureSection);
        }

        resultList.appendChild(card);
      });

      renderPersonalizedReport(result);
      renderHeroType(result.heroType);
      renderRadarChart(result.extendedProfile || result.userProfile);
      renderAlignmentChart(result.alignment);
      renderAxisChart(result.extendedProfile || result.userProfile);
      const legacyValueSection = document.querySelector(".personality-value-details-section");
      if (legacyValueSection) { legacyValueSection.hidden = true; legacyValueSection.style.display = "none"; }
      renderAssembleTeam(result);
      renderCompatibilityResults(result.userProfile, charactersData.characters, {
        userGender: userGenderSelect ? userGenderSelect.value : "unspecified",
        partnerPreference: partnerPreferenceSelect ? partnerPreferenceSelect.value : "any",
        userAge: userAgeSelect ? userAgeSelect.value : "unknown",
        userOccupation: userOccupationSelect ? userOccupationSelect.value : "unknown"
      }, result.topMatches[0], result);

      // 結果画面の全セクションを、PC・スマホ共通の指定順にDOM上でも並べる。
      const resultGrid = document.querySelector("#personality-result-screen .personality-result-grid");
      const matchesSection = resultGrid?.querySelector(".personality-result-matches");
      const reportSection = document.querySelector("#personality-result-screen .personality-report");
      const compatibilitySection = document.querySelector("#personality-result-screen .personality-compatibility-section");
      const assembleSection = document.getElementById("personality-assemble-team");
      const typeBalanceRow = document.querySelector("#personality-result-screen .personality-type-balance-row");
      const radarSection = document.querySelector("#personality-result-screen .personality-radar-section");
      const detailsSection = document.querySelector("#personality-result-screen .personality-details-section");
      if (resultGrid && matchesSection && reportSection && compatibilitySection && assembleSection && typeBalanceRow && radarSection && detailsSection) {
        [matchesSection, reportSection, compatibilitySection, assembleSection, typeBalanceRow, radarSection, detailsSection].forEach(section => resultGrid.appendChild(section));
      }
    }

    // Character metadata lives in the character JSON (not in a separate hard-coded ID list).
    const AGE_ORDER = ["0-10","10-20","20-30","30-40","40-50","50-60","60-70","70-80","80-90","90-100","100+"];
    const OCCUPATION_ALIASES = {
      "学生":"学生", "会社員":"会社員", "経営者・管理職":"経営者・管理職", "公務員":"公務員",
      "医療・福祉":"医療・福祉", "教育・研究":"教育・研究", "科学・研究":"教育・研究",
      "IT・エンジニア":"IT・エンジニア", "技術・エンジニア":"IT・エンジニア",
      "クリエイティブ・芸術":"クリエイティブ・芸術", "営業・販売":"営業・販売", "サービス":"接客・サービス",
      "接客・サービス":"接客・サービス", "製造・建設":"製造・建設", "運輸・物流":"運輸・物流",
      "軍事・警察":"軍事・警察", "諜報・スパイ":"自営業・専門職", "王族・政治":"経営者・管理職",
      "法律・司法":"自営業・専門職", "犯罪・裏社会":"その他", "自営業・専門職":"自営業・専門職",
      "その他":"その他", "不明":"その他"
    };
    const OCCUPATION_GROUPS = {
      "学生":"study", "教育・研究":"study", "会社員":"business", "経営者・管理職":"business",
      "営業・販売":"business", "公務員":"public", "軍事・警察":"public", "医療・福祉":"care",
      "IT・エンジニア":"tech", "クリエイティブ・芸術":"creative", "接客・サービス":"service",
      "製造・建設":"technical", "運輸・物流":"technical", "自営業・専門職":"professional", "その他":"other"
    };
    function normalizeOccupation(value) {
      return OCCUPATION_ALIASES[value] || value || "その他";
    }
    function chooseRandomFromTop(items, scoreKey, excludedIds, limit = 8) {
      const available = items.filter(item => !excludedIds.has(String(item.character.id)));
      if (!available.length) return null;
      const sorted = [...available].sort((a,b) => b[scoreKey]-a[scoreKey]);
      const topScore = sorted[0][scoreKey];
      const pool = sorted.filter(item => item[scoreKey] >= topScore - 9).slice(0, limit);
      return pool[Math.floor(Math.random() * pool.length)];
    }


    function ageCompatibility(userAge, characterAge) {
      if (!userAge || userAge === "unknown" || !characterAge || characterAge === "unknown") return 50;
      const a = AGE_ORDER.indexOf(userAge), b = AGE_ORDER.indexOf(characterAge);
      if (a < 0 || b < 0) return 50;
      const distance = Math.abs(a-b);
      return [100,82,64,46,30,18][Math.min(distance,5)];
    }

    function occupationCompatibility(userOccupation, characterOccupation) {
      if (!userOccupation || userOccupation === "unknown" || !characterOccupation || characterOccupation === "不明") return 45;
      const user = normalizeOccupation(userOccupation);
      const character = normalizeOccupation(characterOccupation);
      if (user === character) return 100;
      const userGroup = OCCUPATION_GROUPS[user] || "other";
      const characterGroup = OCCUPATION_GROUPS[character] || "other";
      return userGroup === characterGroup ? 72 : 38;
    }

    function isRomanticallyCompatible(character, userGender) {
      const rawPreference = String(character.romanticPreference || "unknown").trim();
      const preference = ({
        "男性": "male",
        "女性": "female",
        "男性・女性": "both",
        "男女": "both",
        "不明": "unknown",
        "該当なし": "unknown",
        "unknown": "unknown",
        "all": "all",
        "both": "both",
        "male": "male",
        "female": "female"
      })[rawPreference] || "unknown";
      if (!userGender || userGender === "unspecified") return true;
      if (preference === "unknown" || preference === "all" || preference === "both") return true;
      if (userGender === "other") return false;
      return preference === userGender;
    }

    function getCompatibilityGaps(profile, character, weights) {
      // 相性判定はユーザー本人の性格8軸と候補キャラクターの性格8軸だけで行う。
      // MATCH No.1の性格スコアは相性計算に混ぜない。
      return Object.keys(profile).map(axis => {
        const userScore = Number(profile[axis]) || 0;
        const characterScore = Number(character.scores && character.scores[axis]) || 0;
        const userGap = Math.abs(userScore - characterScore);
        return {
          axis,
          gap: userGap,
          user: userScore,
          other: characterScore,
          weight: weights[axis] || 1
        };
      });
    }

    function renderCompatibilityResults(profile, allCharacters, preferences, topCharacter, diagnosisResult) {
      if (!compatibilityContainer || !Array.isArray(allCharacters)) return;
      const preference = preferences.partnerPreference === "other" ? "any" : (preferences.partnerPreference || "any");
      const userOccupation = preferences.userOccupation || "unknown";
      const candidates = allCharacters.filter(c => c && c.scores && c.id);
      if (!candidates.length) return;

      const buddyWeights = {"行動力":1.15,"協調性":1.35,"正義感":1.1,"知性":1.15,"社交性":0.8,"感情性":0.9,"創造性":0.9,"責任感":1.25};
      const enemyWeights = {"行動力":1.0,"協調性":1.15,"正義感":1.4,"知性":0.9,"社交性":0.7,"感情性":0.85,"創造性":0.8,"責任感":1.2};
      const loveWeights = {"行動力":0.65,"協調性":1.2,"正義感":0.9,"知性":0.75,"社交性":0.85,"感情性":1.4,"創造性":0.55,"責任感":1.1};
      const workWeights = {"行動力":0.9,"協調性":1.35,"正義感":0.75,"知性":1.3,"社交性":0.9,"感情性":0.55,"創造性":1.1,"責任感":1.5};
      const mean = items => items.reduce((sum,item) => sum + item.gap * item.weight, 0) / Math.max(1, items.reduce((sum,item) => sum + item.weight, 0));
      const scored = candidates.map(character => {
        const buddyGaps = getCompatibilityGaps(profile, character, buddyWeights);
        const enemyGaps = getCompatibilityGaps(profile, character, enemyWeights);
        const loveGaps = getCompatibilityGaps(profile, character, loveWeights);
        const workGaps = getCompatibilityGaps(profile, character, workWeights);
        const personalityBuddy = 100 - mean(buddyGaps);
        const personalityEnemy = mean(enemyGaps);
        const personalityLove = 100 - mean(loveGaps);
        const personalityWork = 100 - mean(workGaps);
        const ageScore = ageCompatibility(preferences.userAge, character.ageRange);
        const occupationScore = occupationCompatibility(userOccupation, character.occupationCategory || character.occupation);
        const profileScore = ageScore * 0.5 + occupationScore * 0.5;
        return {
          character,
          buddy: Math.max(0, Math.min(100, personalityBuddy * 0.78 + profileScore * 0.22)),
          enemy: Math.max(0, Math.min(100, personalityEnemy)),
          love: Math.max(0, Math.min(100, personalityLove)),
          work: Math.max(0, Math.min(100, personalityWork * 0.48 + occupationScore * 0.52)),
          buddyGaps, enemyGaps, loveGaps, workGaps, ageScore, occupationScore,
          userProfile: profile,
          userMotivation: diagnosisResult && diagnosisResult.motivation ? diagnosisResult.motivation : {},
          userOccupation: userOccupation,
          characterOccupation: character.occupationCategory || character.occupation || "その他"
        };
      });

      // 候補を段階的に絞り、上位の幅を持たせて抽選する。単純な最高点固定を避ける。
      const usedIds = new Set();
      function pickFromPool(pool, key, tolerance, limit) {
        const available = pool.filter(x => !usedIds.has(String(x.character.id)));
        if (!available.length) return null;
        const sorted = [...available].sort((a,b) => b[key] - a[key]);
        const cutoff = sorted[0][key] - tolerance;
        const shortlist = sorted.filter(x => x[key] >= cutoff).slice(0, limit);
        // 上位候補内でスコアに応じた重み付き抽選。差を残しつつ結果に変化を出す。
        const min = Math.min(...shortlist.map(x => x[key]));
        const weights = shortlist.map(x => Math.max(1, Math.exp((x[key] - min) / 12)));
        const total = weights.reduce((a,b) => a+b, 0);
        let roll = Math.random() * total;
        for (let i=0; i<shortlist.length; i++) {
          roll -= weights[i];
          if (roll <= 0) { usedIds.add(String(shortlist[i].character.id)); return shortlist[i]; }
        }
        const chosen = shortlist[shortlist.length-1]; usedIds.add(String(chosen.character.id)); return chosen;
      }

      const normalizedUserJob = normalizeOccupation(userOccupation);
      const sameJob = scored.filter(x => normalizedUserJob !== "その他" && normalizeOccupation(x.character.occupationCategory || x.character.occupation) === normalizedUserJob);
      const userGroup = OCCUPATION_GROUPS[normalizedUserJob] || "other";
      const relatedJob = scored.filter(x => (OCCUPATION_GROUPS[normalizeOccupation(x.character.occupationCategory || x.character.occupation)] || "other") === userGroup);
      let workPool = sameJob.length >= 4 ? sameJob : relatedJob.length >= 4 ? relatedJob : scored;
      // 候補母集団が広がっても職業一致の加点は残す
      const workPartner = (!userOccupation || userOccupation === "unknown") ? null : pickFromPool(workPool, "work", 22, 18);
      const bestBuddy = pickFromPool(scored, "buddy", 20, 22);
      const archEnemy = pickFromPool(scored, "enemy", 22, 22);
      const soulmateGenderPool = scored.filter(item => {
        const c = item.character;
        const gender = c.gender || "unknown";
        const genderMatches = preference === "any" || gender === preference;
        return genderMatches && isRomanticallyCompatible(c, preferences.userGender);
      });

      // SOULMATEは「恋愛対象条件」→「性格8軸の近さ」→「共通価値観2項目以上」の順で選出。
      // 年代スコアは一切使わない。価値観は段落②・タグと同じ3項目を照合する。
      const soulmateValueMatches = item => {
        const userValues = item.userMotivation || (diagnosisResult && diagnosisResult.motivation) || {};
        const characterValues = item.character.motivation_classification || {};
        return ["values", "aspiration", "aversion"].filter(field => {
          const userValue = String(userValues[field] || "").trim();
          const characterValue = String(characterValues[field] || "").trim();
          return userValue && characterValue && userValue === characterValue;
        });
      };

      // 先に恋愛対象条件内の全候補から共通価値観2項目以上を満たすキャラを抽出する。
      // その後で性格8軸スコア順に上位候補を絞る。先に22名へ切ると、
      // 条件を満たすキャラが23位以下にいる場合に誤って「候補なし」になるため。
      const match1CharacterId = topCharacter && (topCharacter.id || topCharacter.characterId);
      const soulmateGenderEligiblePool = soulmateGenderPool.filter(item => {
        const candidateId = item.character && (item.character.id || item.character.characterId);
        // MATCH No.1と同じキャラクターは運命のパートナー候補から除外する。
        return !(match1CharacterId != null && candidateId != null && String(candidateId) === String(match1CharacterId));
      });
      let soulmateValueQualifiedPool = soulmateGenderEligiblePool.filter(item => soulmateValueMatches(item).length >= 2);
      // 「その他・性別不明を含む」は該当キャラクターが少ないため、
      // 2項目一致が存在しない場合に限り1項目一致、さらに該当者がいなければ
      // 性別条件内の全候補へ段階的に広げ、診断結果が空欄になるのを防ぐ。
      if (!soulmateValueQualifiedPool.length) {
        soulmateValueQualifiedPool = soulmateGenderEligiblePool.filter(item => soulmateValueMatches(item).length >= 1);
      }
      if (!soulmateValueQualifiedPool.length) {
        soulmateValueQualifiedPool = soulmateGenderEligiblePool;
      }
      const soulmatePersonalitySorted = [...soulmateValueQualifiedPool].sort((a, b) => b.love - a.love);
      const soulmateTopScore = soulmatePersonalitySorted.length ? soulmatePersonalitySorted[0].love : 0;
      const soulmateEligiblePool = soulmatePersonalitySorted
        .filter(item => item.love >= soulmateTopScore - 20)
        .slice(0, 22);
      const soulmate = soulmateEligiblePool.length
        ? soulmateEligiblePool[Math.floor(Math.random() * soulmateEligiblePool.length)]
        : null;

      compatibilityContainer.replaceChildren();
      const topCharacterId = topCharacter && (topCharacter.id || topCharacter.characterId);
      const fullMatch1Character = topCharacterId
        ? allCharacters.find(character => String(character.id) === String(topCharacterId)) || topCharacter
        : topCharacter;
      renderCompatibilityLead(compatibilityContainer, diagnosisResult, preferences);
      [
        {key:"work", title:"WORK PARTNER", subtitle:"仕事仲間", result:workPartner, score:workPartner ? Math.round(workPartner.work) : null},
        {key:"buddy", title:"BEST BUDDY", subtitle:"最高の相棒", result:bestBuddy, score:bestBuddy ? Math.round(bestBuddy.buddy) : null},
        {key:"enemy", title:"ARCH ENEMY", subtitle:"宿命のライバル", result:archEnemy, score:archEnemy ? Math.round(archEnemy.enemy) : null},
        {key:"soulmate", title:"SOULMATE", subtitle:"運命のパートナー", result:soulmate, score:soulmate ? Math.round(soulmate.love) : null}
      ].forEach(item => {
        const card = document.createElement("article");
        card.className = "personality-compatibility-card compatibility-" + item.key;
        const heading = document.createElement("div");
        heading.className = "personality-compatibility-card-heading";
        const eyebrow = document.createElement("p"); eyebrow.className = "personality-compatibility-kicker"; eyebrow.textContent = item.title;
        const subtitle = document.createElement("h3"); subtitle.className = "personality-compatibility-subtitle"; subtitle.textContent = item.subtitle;
        heading.append(eyebrow, subtitle);
        const content = document.createElement("div");
        content.className = "personality-compatibility-card-content";
        if (!item.result) {
          const message = document.createElement("p"); message.className = "personality-compatibility-reason";
          message.textContent = item.key === "work"
            ? "職業が未選択のため、仕事仲間の診断はありません。"
            : item.key === "soulmate"
              ? "選択した恋愛対象の条件に合うキャラクターが見つかりませんでした。"
              : "条件に合うキャラクターが見つかりませんでした。";
          content.appendChild(message);
          card.append(heading, content); compatibilityContainer.appendChild(card); return;
        }
        const name = document.createElement("h4"); name.className = "personality-compatibility-name"; name.textContent = item.result.character.name;
        const intro = document.createElement("p");
        intro.className = "personality-compatibility-intro";
        const mainWorks = Array.isArray(item.result.character.main_works) ? item.result.character.main_works.filter(Boolean) : [];
        intro.textContent = mainWorks.length
          ? "主な登場作品：" + mainWorks.map(work => `『${work}』`).join("／")
          : "主な登場作品：作品情報なし";
        const rate = document.createElement("div"); rate.className = "personality-compatibility-rate"; rate.textContent = (item.key === "enemy" ? "対立傾向 " : "相性スコア ") + item.score + " / 100";
        const elementSection = renderCompatibilityElements(item.key, item.result, preferences, diagnosisResult);
        const reason = document.createElement("div"); reason.className = "personality-compatibility-reason compatibility-narrative-block";
        buildCompatibilityReason(item.key, item.result, preferences, fullMatch1Character).forEach((paragraph, index) => {
          if (!paragraph) return;
          const p = document.createElement("p");
          p.className = "compatibility-narrative-paragraph compatibility-narrative-paragraph-" + (index + 1);
          p.textContent = paragraph;
          reason.appendChild(p);
        });
        content.append(name, intro, rate);
        if (elementSection) content.appendChild(elementSection);
        content.appendChild(reason);
        card.append(heading, content);
        compatibilityContainer.appendChild(card);
      });
    }

    function renderCompatibilityLead(container, diagnosisResult, preferences) {
      if (!container || !diagnosisResult) return;
      const leadCharacter = diagnosisResult.topMatches && diagnosisResult.topMatches[0];
      const card = document.createElement("section");
      card.className = "personality-compatibility-lead";

      const label = document.createElement("span");
      label.className = "personality-compatibility-lead-label";
      label.textContent = "YOUR MATCH No.1";

      const name = document.createElement("strong");
      name.className = "personality-compatibility-lead-name";
      name.textContent = leadCharacter ? leadCharacter.name : "あなたの診断結果";

      const genderLabels = {male:"男性", female:"女性", other:"その他"};
      const preferenceLabels = {any:"性別を問わない", male:"男性キャラクター", female:"女性キャラクター"};
      const ageLabels = {"0-10":"10歳未満", "10-20":"10代", "20-30":"20代", "30-40":"30代", "40-50":"40代", "50-60":"50代", "60-70":"60代", "70-80":"70代", "80-90":"80代", "90-100":"90代", "100+":"100歳以上"};
      // 選択したユーザー自身の条件であることが明確になるよう、
      // キャラクター情報とは分けてプロフィールタグとして表示する。
      const profileHeading = document.createElement("p");
      profileHeading.className = "personality-compatibility-profile-heading";
      profileHeading.textContent = "あなたのプロフィール";

      const profileTags = document.createElement("div");
      profileTags.className = "personality-compatibility-profile-tags";
      const profileItems = [
        ["性別", genderLabels[preferences.userGender]],
        ["年代", ageLabels[preferences.userAge]],
        ["職業", preferences.userOccupation && preferences.userOccupation !== "unknown" ? preferences.userOccupation : ""],
        ["恋愛対象", preferenceLabels[preferences.partnerPreference]]
      ];
      profileItems.forEach(([title, value]) => {
        if (!value) return;
        const tag = document.createElement("span");
        tag.className = "personality-compatibility-profile-tag";
        tag.textContent = `${title}：${value}`;
        profileTags.appendChild(tag);
      });

      // ユーザー自身の性格・価値観を、相性診断でも再利用できる短いタグにする。
      const profile = diagnosisResult.userProfile || {};
      const axisLabels = {
        "行動力": "行動力がある", "協調性": "周囲と協力する", "正義感": "信念を大切にする",
        "知性": "論理的に考える", "社交性": "人との関わりを広げる", "感情性": "感情や気持ちを大切にする",
        "創造性": "新しい発想を生み出す", "責任感": "責任を持ってやり遂げる"
      };
      const strongestAxes = Object.keys(axisLabels)
        .map(axis => ({axis, score:Number(profile[axis]) || 0}))
        .sort((a,b) => b.score-a.score).slice(0,2).filter(item => item.score > 0);
      const motivation = diagnosisResult.motivation || {};
      const personalityHeading = document.createElement("p");
      personalityHeading.className = "personality-compatibility-profile-subheading";
      personalityHeading.textContent = "あなたの性格・価値観";
      const personalityTags = document.createElement("div");
      personalityTags.className = "personality-compatibility-profile-tags personality-compatibility-personality-tags";
      const userProfileTags = [];
      strongestAxes.forEach(item => userProfileTags.push(axisLabels[item.axis]));
      if (motivation.values) userProfileTags.push(`大切にする価値観：${motivation.values}`);
      if (motivation.aspiration) userProfileTags.push(`目指すこと：${motivation.aspiration}`);
      if (motivation.aversion) userProfileTags.push(`避けたいこと：${motivation.aversion}`);
      userProfileTags.forEach(labelText => {
        const tag = document.createElement("span");
        tag.className = "personality-compatibility-profile-tag";
        tag.textContent = labelText;
        personalityTags.appendChild(tag);
      });

      const note = document.createElement("p");
      note.className = "personality-compatibility-lead-note";
      note.append(document.createTextNode("※以下の相性診断は"));
      note.append(document.createTextNode("MATCH No.1のキャラクターではなく、あなた自身の性格や価値観をもとに判定しています。"));

      card.append(label, name, profileHeading, profileTags, personalityHeading, personalityTags, note);
      container.appendChild(card);
    }


    // 各相性診断で、ユーザー自身のプロフィールと候補キャラクターの特徴から
    // 診断種別に応じた「共通／相反する要素」をスコア直下に表示する。
    function renderCompatibilityElements(type, result, preferences, diagnosisResult) {
      if (!result || !result.character) return null;
      const character = result.character;
      const userMotivation = diagnosisResult && diagnosisResult.motivation ? diagnosisResult.motivation : {};
      const characterMotivation = character.motivation_classification || {};
      const tags = [];
      let heading = "あなたと共通する要素";

      if (type === "work") {
        const occupation = preferences.userOccupation && preferences.userOccupation !== "unknown"
          ? preferences.userOccupation : "";
        if (occupation) tags.push(`職業：${occupation}`);
      } else if (type === "buddy") {
        // ユーザーと候補キャラクター双方のスコアが高く、差も小さい軸だけを
        // 「共通する要素」として表示する。キャラクター側の得意軸だけを表示しない。
        const sharedAxes = getSharedBuddyAxes(result);
        sharedAxes.forEach(item => tags.push(item.axis));
      } else if (type === "enemy") {
        heading = "あなたと相反する要素";
        ["values", "aspiration", "aversion"].forEach(field => {
          const userValue = userMotivation[field];
          const characterValue = characterMotivation[field];
          if (userValue && characterValue && userValue !== characterValue) {
            const fieldLabel = field === "values" ? "大切にする価値観" : field === "aspiration" ? "目指すこと" : "避けたいこと";
            tags.push(`${fieldLabel}：${userValue} ↔ ${characterValue}`);
          }
        });
      } else if (type === "soulmate") {
        heading = "あなたと共通する価値観";
        // 段落②と同じユーザー価値観データを優先し、タグと説明文の判定元を統一する。
        // 一部の結果では diagnosisResult.motivation と result.userMotivation の参照元が異なり、
        // 説明文には共通価値観が出ているのにタグだけ表示されないことがあった。
        const soulmateUserMotivation = result.userMotivation || userMotivation;
        ["values", "aspiration", "aversion"].forEach(field => {
          const userValue = String(soulmateUserMotivation[field] || "").trim();
          const characterValue = String(characterMotivation[field] || "").trim();
          if (userValue && characterValue && userValue === characterValue) {
            tags.push(userValue);
          }
        });
      }

      // SOULMATEは一致項目が0件でも見出しごと消さず、判定結果を明示する。
      // 一致していない価値観を「共通」と偽ってタグ表示しない。
      if (!tags.length && type !== "soulmate") return null;
      const section = document.createElement("section");
      section.className = "personality-compatibility-elements compatibility-elements-" + type;
      const title = document.createElement("p");
      title.className = "personality-compatibility-elements-heading";
      title.textContent = heading;
      const list = document.createElement("div");
      list.className = "personality-compatibility-elements-tags";
      if (tags.length) {
        tags.forEach(text => {
          const tag = document.createElement("span");
          tag.className = "personality-compatibility-elements-tag";
          tag.textContent = text;
          list.appendChild(tag);
        });
      } else {
        const empty = document.createElement("span");
        empty.className = "personality-compatibility-elements-empty";
        empty.textContent = "今回の診断では、完全に一致する価値観はありません";
        list.appendChild(empty);
      }
      section.append(title, list);
      return section;
    }

    function getSharedBuddyAxes(result) {
      const userScores = result && result.userProfile ? result.userProfile : {};
      const charScores = result && result.character && result.character.scores ? result.character.scores : {};
      return Object.keys(charScores).map(axis => ({
        axis,
        user: Number(userScores[axis]) || 0,
        character: Number(charScores[axis]) || 0,
        gap: Math.abs((Number(userScores[axis]) || 0) - (Number(charScores[axis]) || 0))
      }))
        .filter(item => item.user >= 60 && item.character >= 60)
        .sort((a, b) => a.gap - b.gap || b.user + b.character - a.user - a.character)
        .slice(0, 3);
    }

    function buildCompatibilityReason(type, result, preferences, match1Character) {
      const character = result.character || {};
      const name = character.name || "このキャラクター";
      const clean = value => String(value || "").replace(/\s+/g, " ").trim();
      const description = clean(character.description);
      const spec = character.compatibilityNarrativeSpec || {};
      const seed = spec.closingSeeds || {};
      const axisDescriptions = {
        "行動力":"考えるだけで終わらせず自ら行動に移そうとする力",
        "協調性":"周囲と協力し互いの違いを受け入れながら物事を進める姿勢",
        "正義感":"自分なりの正しさを大切にしそれを守ろうとする気持ち",
        "知性":"情報を整理し物事の本質や解決策を見極めようとする力",
        "社交性":"人との交流を通じて関係を築き周囲とのつながりを広げる力",
        "感情性":"自分や他者の感情を受け止め気持ちに寄り添う感受性",
        "創造性":"固定観念にとらわれず新しい発想や表現を生み出す力",
        "責任感":"自分の役割や選択に向き合い結果を引き受ける姿勢"
      };
      const paragraphs = [];

      // WORK PARTNER: three paragraphs — character introduction, occupational connection, character-specific closing.
      if (type === "work") {
        const userJob = preferences.userOccupation && preferences.userOccupation !== "unknown"
          ? preferences.userOccupation : "";
        const charJob = character.occupationDetail && character.occupationDetail !== "不明"
          ? clean(character.occupationDetail)
          : (character.occupationCategory || character.occupation || "物語の中で担ってきた役割");
        const workStyles = {
          "学生":"学びや経験を重ね自分にできることを広げる",
          "会社員":"自分の役割を果たし周囲と連携して物事を進める",
          "経営者・管理職":"全体を見渡し方針を決めて人や組織を導く",
          "公務員":"公平さを意識し人々の暮らしや社会を支える",
          "医療・福祉":"相手の状況をくみ取り必要な支援につなげる",
          "教育・研究":"問いを掘り下げ知識を深めて人や社会に還元する",
          "IT・エンジニア":"仕組みを理解し課題を分析して解決する",
          "クリエイティブ・芸術":"発想や表現を具体的な形にして価値を生み出す",
          "営業・販売":"相手のニーズを捉え価値を伝えて信頼を築く",
          "接客・サービス":"相手の立場を考えその場に合った対応を選ぶ",
          "製造・建設":"技術を活かし確かな成果を形にする",
          "運輸・物流":"段取りと判断力で人や物の流れを支える",
          "軍事・警察":"規律と判断力を持ち人々や仲間を守る",
          "自営業・専門職":"専門性と自分の判断を活かして課題に向き合う"
        };
        const userStyle = workStyles[userJob] || "自分の経験や得意分野を活かして課題に向き合う";
        paragraphs.push(description
          ? `${name}は、${description.replace(/[。.!！?？]+$/g, "")}人物です。`
          : `${name}は、独自の信念や行動原理を持つ人物です。`);
        paragraphs.push(`あなたが${userJob ? `「${userJob}」` : "自分の仕事"}として${userStyle}ことは、${name}が担ってきた「${charJob}」という役割や立場、活かし方の面で接点があります。`);
        const workClosing = clean(spec.workPartnerClosing || character.workPartnerClosing);
        paragraphs.push(workClosing || `${name}が経験から培ってきた視点や専門性を参考にしながら、互いの得意分野を活かして取り組める仕事仲間になりそうです。`);
        return paragraphs;
      }

      // Paragraph 1: a short character-led introduction, separate from the user's profile.
      paragraphs.push(description ? `${name}は、${description.replace(/[。.!！?？]+$/g, "")}人物です。` : `${name}は、独自の信念や行動原理を持つキャラクターです。`);

      // Paragraph 2: dynamically explain only the tags actually shown for this result.
      if (type === "buddy") {
        const axes = getSharedBuddyAxes(result).map(item => item.axis).filter(axis => axisDescriptions[axis]).slice(0, 2);
        if (axes.length) {
          const axisLabels = axes.map(axis => `「${axis}」`).join("と");
          const details = axes.map(axis => axisDescriptions[axis]);
          let sharedText = `あなたとの共通する性格として当てはまるのは${axisLabels}です。あなたと${name}は、${details[0]}が共通しています。`;
          if (details.length === 2) sharedText += `また、${details[1]}にも共通点があります。`;
          paragraphs.push(sharedText);
        } else {
          paragraphs.push(`今回の診断では、あなたと${name}の性格傾向に複数の共通点が見られました。互いの考え方や行動の仕方を理解しやすい組み合わせです。`);
        }
      } else if (type === "enemy") {
        // 相反する価値観の違いは最大1項目だけ選び、指定の固定テンプレートに当てはめる。
        const userMotivation = result.userMotivation || {};
        const charMotivation = character.motivation_classification || {};
        const valueDescriptions = {
          values: {
            "愛する人・家族":"家族や大切な人との絆",
            "仲間・共同体":"仲間との支え合いや共同体",
            "自由・自立":"自分の意思で選べる自由",
            "正義・信念":"正しいと信じることや公正さ",
            "知識・真実":"知識や真実の追求",
            "力・影響力":"大きな力や影響力",
            "居場所・承認":"自分を受け入れてくれる居場所や他者からの理解",
            "正義・平和":"争いや不公正のない平和",
            "力・変革":"現状を変え、新しい可能性を切り開く力"
          },
          aspiration: {
            "大切な人を守る":"大切な人や弱い立場の人を守ること",
            "自由・自分の道":"束縛されず自分らしい道を選ぶこと",
            "正義・平和":"不正を正し、誰もが安心できる世界を実現すること",
            "知識・真実":"真実を明らかにし、知識や技術で未来を切り開くこと",
            "力・変革":"力や影響力を得て、社会や世界を変えること",
            "居場所・承認":"理解され、認められ、自分の居場所を得ること",
            "自由・自立":"自分の意思で選び、自立した生き方を貫くこと",
            "力・影響力":"強大な力や影響力を手に入れ、自分の望む秩序を築くこと"
          },
          aversion: {
            "喪失・危害":"大切な人を失うことや、無関係な人が傷つくこと",
            "束縛・支配":"自由を奪われ、他者に支配されること",
            "裏切り・不信":"信頼を裏切られ、仲間や大切な人に見捨てられること",
            "不正・不公正":"差別や搾取、不正がまかり通ること",
            "無力・敗北":"何もできず、守りたいものを守れないこと",
            "混乱・無秩序":"制御不能な混乱や、無責任な行動が広がること",
            "孤立・拒絶":"誰にも理解されず、居場所やつながりを失うこと",
            "弱さ・無力":"自分の弱さを突きつけられ、状況を変えられないこと"
          }
        };
        const differentField = ["values", "aspiration", "aversion"].find(field => {
          const userValue = String(userMotivation[field] || "").trim();
          const characterValue = String(charMotivation[field] || "").trim();
          return userValue && characterValue && userValue !== characterValue;
        });

        if (differentField) {
          const userValue = String(userMotivation[differentField]).trim();
          const characterValue = String(charMotivation[differentField]).trim();
          const userDescription = valueDescriptions[differentField][userValue] || userValue;
          const characterDescription = valueDescriptions[differentField][characterValue] || characterValue;
          paragraphs.push(`あなたは${userDescription}を重視する一方、${name}は${characterDescription}を重視します。そのため、同じ出来事に直面しても、何を守り、どの道を選ぶかで意見が分かれやすい関係です。`);
        } else {
          paragraphs.push(`あなたと${name}では、大切にする価値観に違いがあり、同じ出来事に直面しても、何を守り、どの道を選ぶかで意見が分かれやすい関係です。`);
        }
      } else if (type === "soulmate") {
        const userMotivation = result.userMotivation || {};
        const charMotivation = character.motivation_classification || {};
        const valueDescriptions = {
          "愛する人・家族":"大切な人とのつながりを守り身近な人を思いやること",
          "正義・信念":"自分が正しいと信じることを大切にしその信念に誠実であること",
          "知識・真実":"物事を深く知り真実や納得できる答えを求めること",
          "自由・自立":"自分の意思で選び自分らしい生き方を大切にすること",
          "力・影響力":"自分の力を高め周囲や社会に変化をもたらすこと",
          "仲間・共同体":"仲間とのつながりを大切にし支え合える居場所を築くこと",
          "不正・不公正":"不公平な扱いや理不尽な状況を受け入れず公平さを守ること",
          "喪失・危害":"大切な人や存在を失うことを避け傷つけないようにすること",
          "束縛・支配":"他者に支配されず、自分と相手の意思や自由を尊重すること",
          "混乱・無秩序":"無用な混乱を避け安心できる秩序や安定を保つこと",
          "無力・敗北":"無力なままでいることを避け困難を乗り越える力を身につけること",
          "裏切り・不信":"裏切りを避け誠実さと信頼に基づく関係を築くこと",
          "力・変革":"現状を変える力を持ち自分や周囲の可能性を広げること",
          "大切な人を守る":"大切な人を危険から守り安心して過ごせるようにすること",
          "居場所・承認":"自分を受け入れてくれる居場所を見つけ存在を認め合うこと",
          "正義・平和":"争いや不公正を減らし誰もが安心して暮らせる状態を目指すこと",
          "自由・自分の道":"周囲の期待に縛られず自分で選んだ道を歩むこと"
        };
        const sharedValues = ["values", "aspiration", "aversion"]
          .map(key => {
            const userValue = String(userMotivation[key] || "").trim();
            const characterValue = String(charMotivation[key] || "").trim();
            return userValue && userValue === characterValue ? userValue : "";
          })
          .filter((value, index, list) => value && list.indexOf(value) === index)
          .filter(value => valueDescriptions[value])
          .slice(0, 2);
        if (sharedValues.length) {
          const first = valueDescriptions[sharedValues[0]];
          let sharedText = `あなたと${name}は、${first}`;
          if (sharedValues.length === 2) sharedText += `と${valueDescriptions[sharedValues[1]]}`;
          sharedText += `を大切にしているため、価値観の相性の良さがあります。`;
          paragraphs.push(sharedText);
        } else {
          paragraphs.push(`あなたと${name}は、大切にしているものを知り、互いの考え方を尊重することで、少しずつ理解を深めていける組み合わせです。`);
        }
      } else {
        const userMotivation = result.userMotivation || {};
        const charMotivation = character.motivation_classification || {};
        const valueDescriptions = {
          values: {
            "愛する人・家族":"家族や大切な人との絆を守ること",
            "仲間・共同体":"仲間と支え合い、居場所や共同体を築くこと",
            "自由・自立":"誰かに支配されず、自分の意思で選ぶこと",
            "正義・信念":"正しいと信じることを貫き、公正さを守ること",
            "知識・真実":"知識や真実を追求し、新しい可能性を切り開くこと",
            "力・影響力":"大きな力や影響力を手にし、世界を動かすこと"
          },
          aversion: {
            "喪失・危害":"大切な人を失うことや、無関係な人が傷つくこと",
            "束縛・支配":"自由を奪われ、他者に支配されること",
            "裏切り・不信":"信頼を裏切られ、仲間や大切な人に見捨てられること",
            "不正・不公正":"差別や搾取、不正がまかり通ること",
            "無力・敗北":"何もできず、守りたいものを守れないこと",
            "混乱・無秩序":"制御不能な混乱や、無責任な行動が広がること"
          },
          aspiration: {
            "大切な人を守る":"大切な人や弱い立場の人を守り抜くこと",
            "自由・自分の道":"束縛から解放され、自分らしい人生を選ぶこと",
            "正義・平和":"不正を正し、誰もが安心できる世界を実現すること",
            "知識・真実":"真実を明らかにし、知識や技術で未来を切り開くこと",
            "力・変革":"力や影響力を得て、社会や世界を大きく変えること",
            "居場所・承認":"理解され、認められ、自分の居場所を得ること"
          }
        };
        const different = ["values", "aspiration", "aversion"].filter(key => {
          const userValue = String(userMotivation[key] || "").trim();
          const charValue = String(charMotivation[key] || "").trim();
          return userValue && charValue && userValue !== charValue;
        }).slice(0, 2);
        if (different.length) {
          const parts = different.map(key => {
            const userValue = String(userMotivation[key]).trim();
            const charValue = String(charMotivation[key]).trim();
            return `あなたが「${valueDescriptions[key][userValue] || userValue}」を大切にする一方、${name}は「${valueDescriptions[key][charValue] || charValue}」を重視します`;
          });
          paragraphs.push(`あなたと${name}では、${parts.join("。また、")}。そのため、同じ状況でも異なる判断を選びやすい関係です。`);
        } else {
          paragraphs.push(`あなたと${name}では、大切にする価値観や目指すものに違いが見られます。何を優先するかによって、同じ状況でも異なる判断を選びやすい関係です。`);
        }
      }

      // Paragraph 3: use the character-specific BEST BUDDY closing stored in character data.
      const closings = {
        enemy: "簡単には譲れないものがあるからこそ、互いの存在が強い刺激になります。競い合う中で、自分の信念を改めて確かめるライバルになりそうです。",
        soulmate: "無理に相手を変えようとせず、それぞれの考えや歩幅を尊重することが大切です。時間をかけて安心と信頼を育てていけるパートナーになれそうです。"
      };
      const closing = type === "buddy"
        ? clean(spec.bestBuddyClosing) || "互いの違いを認めながら、いざというときには自然に力を貸し合える相棒になれそうです。"
        : type === "soulmate"
          ? clean(spec.soulmateClosing) || "互いの気持ちや価値観を尊重しながら、少しずつ安心と信頼を育てていけるパートナーになれそうです。"
          : type === "enemy"
            ? clean(spec.archEnemyClosing) || closings.enemy
            : "互いを尊重しながら、少しずつ信頼を深めていける関係になりそうです。";
      paragraphs.push(closing);
      return paragraphs;
    }

    const PERSONALITY_AXES_12 = ["行動力", "協調性", "正義感", "知性", "社交性", "感情性", "創造性", "責任感", "野心", "支配欲", "利己性", "衝動性"];

    // キャラクターデータに設定された性格軸スコアを基準に、表示共通のTOP3を取得する。
    function getConfiguredCharacterTopAxes(character, count = 3) {
      const scores = character && character.scores ? character.scores : {};
      return PERSONALITY_AXES_12
        .map((axis, order) => ({ axis, score: Number(scores[axis]), order }))
        .filter(item => Number.isFinite(item.score))
        .sort((a, b) => b.score - a.score || a.order - b.order)
        .slice(0, count);
    }

    function getCharacter12AxisScores(character) {
      const scores = character && character.scores || {};
      const values = character && character.value_axes || {};
      return {
        ...scores,
        "野心": Number(values["野心"]) || 50,
        "支配欲": Number(values["支配欲"]) || 50,
        "利己性": Number(values["自己利益優先度"]) || 50,
        "衝動性": Math.round(
          (Number(scores["行動力"]) || 50) * 0.4 +
          (Number(scores["感情性"]) || 50) * 0.35 +
          (Number(values["手段の許容度"]) || 50) * 0.25
        )
      };
    }

    // YOUR PERSONALITY ANALYSIS専用。明示的に整備した12軸スコアを使用する。
    // 既存の相性診断等で使われる旧ヘルパーには手を加えない。
    function getReportCharacter12AxisScores(character) {
      const scores = character && character.scores || {};
      return Object.fromEntries(PERSONALITY_AXES_12.map(axis => [axis, Number(scores[axis]) || 50]));
    }

    function renderPersonalizedReport(result) {
      const container = document.getElementById("personality-report-content");
      if (!container || !result || !result.topMatches || !result.topMatches.length) return;

      const character = result.topMatches[0];
      const fullName = String(character.name || "このキャラクター");
      const custom = character.personalityAnalysis || {};
      const name = String(custom.displayName || fullName.split("／")[0]);
      const personDisplayName = String(custom.personDisplayName || fullName.split("／").pop() || name);
      const profile = result.extendedProfile || result.userProfile || {};
      const characterScores = character.scores || {};
      const topCharacterAxes = getConfiguredCharacterTopAxes(character, 3);
      const axisDescriptions = {
        "行動力": "考えたことを実際の行動に移す力",
        "協調性": "周囲と歩調を合わせ、協力関係を築く力",
        "正義感": "自分が正しいと信じることを大切にする姿勢",
        "知性": "情報を整理し、筋道を立てて判断する力",
        "社交性": "人との接点を広げ、関係を築く力",
        "感情性": "自分や他者の感情を敏感に受け取る感受性",
        "創造性": "既存の枠にとらわれず、新しい発想を生み出す力",
        "責任感": "自分の役割や選択に最後まで向き合う姿勢",
        "野心": "高い目標を掲げ、現状を超えようとする意欲",
        "支配欲": "状況の主導権を握り、自分の意思で動かそうとする傾向",
        "利己性": "自分の利益や必要性を優先して判断する傾向",
        "衝動性": "直感や感情をもとに素早く動く傾向"
      };

      // 段落②は、TOP1キャラクターに設定された性格軸スコアTOP3をそのまま表示する。
      const commonAxes = topCharacterAxes.map(item => item.axis);

      const sharedStrongestAxis = commonAxes[0] || topCharacterAxes[0]?.axis || "行動力";
      const sharedAxisDescription = axisDescriptions[sharedStrongestAxis];

      const shortIntro = custom.shortIntro || String(character.description || "独自の価値観と行動傾向を持つ").replace(/[。．]+$/, "");
      const achievement = custom.achievement || "自分の能力と経験を生かして数々の困難に向き合い、自らの選択に責任を持って行動してきました。";
      const narrative = custom.narrative || String(character.description || `${personDisplayName}は、独自の価値観と行動傾向を持つ人物です。`);

      const alignment = String(result.alignment && result.alignment.alignment || result.alignment || result.faction || "HERO").toUpperCase();
      const closingByAlignment = {
        "HERO": `自分の力を何のために使うのか。そして、誰と一緒に歩むのか。${name}と重なるあなたの姿には、大切な人や信じるものを守るために、自分の力を役立てようとする可能性が表れています。`,
        "DARK HERO": `自分の力を何のために使うのか。そして、誰と一緒に歩むのか。${name}と重なるあなたの姿には、自分なりの正義を貫く意志と、そのためにどこまでの手段を選ぶのかという問いが表れています。`,
        "VILLAIN": `自分の力を何のために使うのか。そして、誰と一緒に歩むのか。${name}と重なるあなたの姿には、自らの目的を実現しようとする強い意志が表れています。その力を何に向け、どこまでを許容するのかが、あなたの選択を形づくるでしょう。`
      };

      container.replaceChildren();

      // ① 導入見出し
      const introHeading = document.createElement("h4");
      introHeading.className = "personality-report-kicker";
      const introHeadingImage = document.createElement("img");
      introHeadingImage.className = "personality-result-intro-image";
      introHeadingImage.src = "images/result02_h3.webp";
      introHeadingImage.alt = "もしあなたがマーベルの世界にいたら";
      introHeading.appendChild(introHeadingImage);
      container.appendChild(introHeading);

      // ② キャラクター紹介と共通性格タグ
      const introParagraph = document.createElement("p");
      introParagraph.className = "personality-report-paragraph personality-report-intro";
      introParagraph.textContent = `あなたも${name}のように、${shortIntro}人物かもしれません。`;
      container.appendChild(introParagraph);

      const tagLead = document.createElement("p");
      tagLead.className = "personality-report-paragraph personality-report-tag-lead";
      tagLead.textContent = "あなたの診断結果では、特に下記の面に共通点が見られます。";
      container.appendChild(tagLead);

      const tagList = document.createElement("ul");
      tagList.className = "personality-report-axis-tags";
      commonAxes.forEach(axis => {
        const item = document.createElement("li");
        item.className = `personality-report-axis-tag personality-report-axis-${axis}`;
        const label = document.createElement("span");
        label.className = "personality-report-axis-tag-name";
        label.textContent = `【${axis}】`;
        const description = document.createElement("span");
        description.className = "personality-report-axis-tag-description";
        description.textContent = axisDescriptions[axis];
        item.append(label, description);
        tagList.appendChild(item);
      });
      container.appendChild(tagList);

      // ③ TOP1キャラクターの上位2性格軸を、固定テンプレートに沿って文章化
      const axisNarratives = Array.isArray(custom.topAxisNarratives) ? custom.topAxisNarratives : [];
      const topCharacterAxesForReport = topCharacterAxes.slice(0, 2);
      const topAxisNames = topCharacterAxesForReport.map(item => item.axis);
      const topAxisTexts = topCharacterAxesForReport.map(item => {
        const entry = axisNarratives.find(n => n && n.axis === item.axis && typeof n.text === "string" && n.text.trim());
        return entry ? entry.text.trim() : `${axisDescriptions[item.axis]}を生かして行動する傾向があります。`;
      });

      const shared = document.createElement("p");
      shared.className = "personality-report-paragraph personality-report-achievement";
      const leadText = document.createElement("span");
      leadText.textContent = `${name}が持つ`;
      const axisText = document.createElement("strong");
      axisText.textContent = topAxisNames.join("、");
      const middleText = document.createElement("span");
      middleText.textContent = "と重なる部分があります。";
      shared.append(leadText, axisText, middleText);

      topAxisTexts.forEach((text, index) => {
        if (index > 0) {
          const transition = document.createElement("span");
          transition.textContent = "また、";
          shared.appendChild(transition);
        }
        const narrativeText = document.createElement("span");
        const axisName = topAxisNames[index];
        narrativeText.textContent = `${text.replace(/[。.!！?？\s]+$/u, "")}。このような一面には、${axisName}が表れています。`;
        shared.appendChild(narrativeText);
        if (index < topAxisTexts.length - 1) {
          shared.appendChild(document.createTextNode(" "));
        }
      });
      container.appendChild(shared);

      // ④ キャラクター固有の人物紹介
      const characterHeading = document.createElement("h4");
      characterHeading.className = "personality-report-character-heading";
      characterHeading.textContent = `▶︎ ${personDisplayName}という人物`;
      container.appendChild(characterHeading);

      const characterParagraph = document.createElement("p");
      characterParagraph.className = "personality-report-paragraph personality-report-character-story";
      characterParagraph.textContent = narrative;
      container.appendChild(characterParagraph);

      // ⑤ 陣営判定に応じた締めくくり
      const closing = document.createElement("p");
      closing.className = "personality-report-paragraph personality-report-closing";
      closing.textContent = closingByAlignment[alignment] || closingByAlignment.HERO;
      container.appendChild(closing);

      // TOP1キャラクターのMCU初登場作品。データが登録されているキャラクターのみ表示。
      const first = character.firstAppearance || custom.firstAppearance;
      if (first && first.title) {
        const workSection = document.createElement("section");
        workSection.className = "personality-first-appearance";
        const workHeading = document.createElement("h4");
        workHeading.className = "personality-report-character-heading personality-first-appearance-heading";
        workHeading.textContent = `▶︎ ${fullName}の${first.sectionLabel || "初登場作品"}`;

        const workCard = document.createElement("div");
        workCard.className = "personality-first-appearance-card";
        workCard.appendChild(workHeading);
        const workMedia = document.createElement("div");
        workMedia.className = "personality-first-appearance-media";
        if (first.poster) {
          const poster = document.createElement("img");
          poster.className = "personality-first-appearance-poster";
          poster.src = first.poster;
          poster.alt = `${first.title}のポスター`;
          poster.loading = "lazy";
          poster.referrerPolicy = "no-referrer";
          poster.onerror = () => { poster.style.display = "none"; };
          workMedia.appendChild(poster);
        }
        const workInfo = document.createElement("div");
        workInfo.className = "personality-first-appearance-info";
        const workTitle = document.createElement("h5");
        workTitle.className = "personality-first-appearance-title";
        workTitle.textContent = first.title;
        const synopsis = document.createElement("p");
        synopsis.className = "personality-first-appearance-synopsis";
        synopsis.textContent = first.synopsis || "";
        const meta = document.createElement("p");
        meta.className = "personality-first-appearance-meta";
        meta.textContent = [first.year, first.category, first.director ? `監督：${first.director}` : ""].filter(Boolean).join("　／　");
        workInfo.append(workTitle, synopsis, meta);
        workMedia.appendChild(workInfo);
        workCard.appendChild(workMedia);
        workSection.appendChild(workCard);
        container.appendChild(workSection);
      }
    }

    // 不足特性ごとに専門メンバーを選ぶ補完型チーム
    function renderAssembleTeam(result) {
      const container = document.getElementById("personality-assemble-team-list");
      if (!container || !result || !result.topMatches || !result.topMatches.length) return;
      container.replaceChildren();

      const lead = result.topMatches[0];
      const topIds = new Set(result.topMatches.map(c => String(c.id || c.characterId || "")));
      const allCharacters = charactersData && Array.isArray(charactersData.characters)
        ? charactersData.characters : [];
      const axes = PERSONALITY_AXES_12;
      const profile = result.extendedProfile || result.userProfile || {};
      const axisMeta = {
        "行動力": {name:"INITIATOR", jp:"行動・突破", intro:"迷いを振り切って一歩を踏み出し、停滞した状況を動かす実行力をもたらします。", detail:"決断したらすぐに動き、危険な局面でも前進する力"},
        "協調性": {name:"CONNECTOR", jp:"連携・調和", intro:"異なる考えを持つ仲間をつなぎ、チームとして力を発揮するための調整力をもたらします。", detail:"仲間の立場を理解し、協力関係を築く力"},
        "正義感": {name:"JUSTICE KEEPER", jp:"正義・信念", intro:"困難な状況でも譲れない信念を示し、チームが進むべき方向を支えます。", detail:"自分の信じる正しさを貫き、守るべきもののために戦う力"},
        "知性": {name:"STRATEGIST", jp:"戦略・分析", intro:"情報を読み解き、論理と知識を使って複雑な問題の突破口を見つけます。", detail:"分析・知識・論理的思考によって解決策を導く力"},
        "社交性": {name:"COMMUNICATOR", jp:"対話・交流", intro:"人との接点を広げ、交渉や発信を通じてチームの可能性を広げます。", detail:"初対面の相手とも関係を築き、周囲を巻き込む力"},
        "感情性": {name:"EMPATH", jp:"共感・感受", intro:"人の痛みや感情の機微をくみ取り、合理性だけでは見落とす大切な視点をもたらします。", detail:"他者の気持ちを感じ取り、感情を行動の原動力に変える力"},
        "創造性": {name:"INNOVATOR", jp:"創造・発想", intro:"既存の常識に縛られない発想で、新しい選択肢や予想外の解決策を生み出します。", detail:"独創的なアイデアで、前例のない方法を生み出す力"},
        "責任感": {name:"GUARDIAN", jp:"責任・守護", intro:"任された役割を最後まで背負い、大切な仲間や目的を守り抜く安定感をもたらします。", detail:"困難から逃げず、最後まで役割と仲間を守り抜く力"},
        "野心": {name:"AMBITION DRIVER", jp:"野心・向上", intro:"高い目標を掲げ、現状に満足せずチームを次の段階へ押し上げます。", detail:"大きな目標を描き、成長や成果へ向けて挑戦を続ける力"},
        "支配欲": {name:"COMMANDER", jp:"主導・統制", intro:"状況を把握して主導権を取り、混乱した局面に方向性を与えます。", detail:"判断の主導権を握り、方針を定めて物事を動かす力"},
        "利己性": {name:"SELF-PRESERVER", jp:"自己判断・自衛", intro:"自分の立場や利益を冷静に見極め、無理のない選択でチームを支えます。", detail:"自分の必要性やリスクを把握し、現実的な判断を下す力"},
        "衝動性": {name:"INSTINCTIVE", jp:"直感・即応", intro:"迷いすぎず直感的に反応し、予測外の局面でも素早く動きます。", detail:"瞬間的な判断と行動で、変化に即応する力"}
      };

      // YOUR STRENGTHSもTOP1キャラクターに設定された性格軸スコアTOP3と一致させる。
      const strongestAxes = getConfiguredCharacterTopAxes(lead, 3)
        .map(item => ({ axis: item.axis, value: item.score }));
      const axisValues = axes.map(axis => ({axis, value:Number(profile[axis]) || 0}));

      // 各特性の質問数・選択肢スコアの分布差を補正する。
      // その特性を測る質問の全選択肢組み合わせから理論分布を作り、
      // ユーザーの素点を特性ごとのパーセンタイル（0〜100）に変換する。
      const personalityQuestions = (questionsData && Array.isArray(questionsData.questions))
        ? questionsData.questions.filter(q => q.type === "personality" && Array.isArray(q.axes))
        : [];
      const axisPercentiles = axisValues.map(item => {
        const related = personalityQuestions.filter(q => q.axes.includes(item.axis));
        // 全選択肢の組み合わせを配列で展開すると、16問×5択でも
        // 5^16件（約1,526億件）となり、ブラウザで Invalid array length が発生する。
        // 合計点ごとの組み合わせ数だけをMapで保持する動的計画法に変更する。
        // 得点の分布そのものは維持しつつ、状態数を小さく抑える。
        let distributionCounts = new Map([[0, 1]]);
        related.forEach(question => {
          const optionScores = (question.options || [])
            .map(option => Number(option.scores && option.scores[item.axis]))
            .filter(Number.isFinite);

          if (!optionScores.length) return;

          const nextCounts = new Map();
          distributionCounts.forEach((count, total) => {
            optionScores.forEach(score => {
              const nextTotal = total + score;
              nextCounts.set(nextTotal, (nextCounts.get(nextTotal) || 0) + count);
            });
          });
          distributionCounts = nextCounts;
        });

        if (!related.length || !distributionCounts.size) {
          return {...item, percentile:50};
        }

        let lower = 0;
        let equal = 0;
        let totalCombinations = 0;
        distributionCounts.forEach((count, total) => {
          const average = total / related.length;
          totalCombinations += count;
          if (average < item.value) lower += count;
          else if (average === item.value) equal += count;
        });

        const percentile = totalCombinations
          ? 100 * (lower + equal / 2) / totalCombinations
          : 50;
        return {...item, percentile};
      });

      const percentileAverage = axisPercentiles.reduce((sum,item)=>sum+item.percentile,0) / axisPercentiles.length;
      // 補正後の平均パーセンタイルより6ポイント以上低い特性を不足とする。
      // 素点ではなく各特性固有の採点分布を基準にすることで、特定軸への偏りを抑える。
      const gaps = axisPercentiles.filter(item => item.percentile <= percentileAverage - 6)
        .sort((a,b)=>a.percentile-b.percentile).slice(0,4);

      const leadCard = document.createElement("div");
      leadCard.className = "personality-team-lead";
      const leadLabel = document.createElement("span");
      leadLabel.className = "personality-team-role-label";
      leadLabel.textContent = "TEAM CENTER / YOUR MATCH No.1";
      const leadName = document.createElement("strong");
      leadName.textContent = lead.name;
      const leadText = document.createElement("p");
      leadText.textContent = "あなたの強みを活かしながら、不足しがちな特性を持つ仲間がチームを支えます。";
      const traitPanel = document.createElement("div");
      traitPanel.className = "personality-team-traits";
      [
        {title:"YOUR STRENGTHS", subtitle:"あなたが得意とする特性", items:strongestAxes, className:"is-strength"},
        {title:"YOUR GAPS", subtitle:"あなたに不足しがちな特性", items:gaps, className:"is-gap"}
      ].forEach(group => {
        const groupEl = document.createElement("section");
        groupEl.className = "personality-team-trait-group " + group.className;
        const heading = document.createElement("h4"); heading.textContent = group.title;
        const sub = document.createElement("p"); sub.textContent = group.subtitle;
        const tags = document.createElement("div"); tags.className = "personality-team-trait-tags";
        if (!group.items.length) {
          const empty = document.createElement("span"); empty.className = "personality-team-empty";
          empty.textContent = "特に大きな不足はありません"; tags.appendChild(empty);
        }
        group.items.forEach(item => { const tag = document.createElement("span"); tag.className = "personality-team-trait-tag"; tag.textContent = item.axis; tags.appendChild(tag); });
        groupEl.append(heading,sub,tags); traitPanel.appendChild(groupEl);
      });
      leadCard.append(leadLabel,leadName,leadText,traitPanel);
      container.appendChild(leadCard);

      const used = new Set(topIds);
      gaps.forEach(gap => {
        const meta = axisMeta[gap.axis];

        // 対象特性のスコア上位40%を候補プールにし、
        // プール内では全キャラクターを同じ確率で抽選する。
        // スコア順の1位固定や陣営・価値観による加点は行わない。
        const scoredCandidates = allCharacters
          .filter(character => {
            const id = String(character.id || character.characterId || "");
            const characterScores = getCharacter12AxisScores(character);
            return id && !used.has(id) && Number.isFinite(Number(characterScores[gap.axis]));
          })
          .map(character => ({
            character,
            score: Number(getCharacter12AxisScores(character)[gap.axis])
          }))
          .sort((a, b) => b.score - a.score);

        if (!scoredCandidates.length) return;
        const cutoffIndex = Math.max(0, Math.ceil(scoredCandidates.length * 0.4) - 1);
        const cutoffScore = scoredCandidates[cutoffIndex].score;
        const candidatePool = scoredCandidates
          .filter(item => item.score >= cutoffScore)
          .map(item => item.character);

        // Fisher-Yatesで候補プールを公平にシャッフルし、先頭を選出。
        for (let i = candidatePool.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [candidatePool[i], candidatePool[j]] = [candidatePool[j], candidatePool[i]];
        }
        const character = candidatePool[0];
        if (!character) return;
        used.add(String(character.id || character.characterId || ""));

        const card = document.createElement("article");
        card.className = "personality-team-member";
        const role = document.createElement("span");
        role.className = "personality-team-role-label";
        role.textContent = meta.name + " ／ " + meta.jp;
        const assignedTrait = document.createElement("div");
        assignedTrait.className = "personality-team-assigned-trait-wrap";
        const assignedTag = document.createElement("span");
        assignedTag.className = "personality-team-trait-tag personality-team-assigned-trait";
        assignedTag.textContent = gap.axis;
        assignedTrait.appendChild(assignedTag);
        const name = document.createElement("h4"); name.textContent = character.name;
        const characterDescription = String(character.description || "").trim();
        const intro = document.createElement("p");
        intro.className = "personality-team-role-intro";
        // キャラクターごとの紹介文を先に見せ、共通テンプレートに埋もれない構成にする。
        intro.textContent = characterDescription || `${character.name}は、独自の個性と経験を持つキャラクターです。`;
        const reason = document.createElement("p");
        reason.className = "personality-team-reason";
        reason.textContent = `あなたのチームでは「${gap.axis}」を補うメンバー。${meta.detail}を活かして、チームの弱点を支えます。`;
        card.append(role,assignedTrait,name,intro,reason);
        container.appendChild(card);
      });
    }

    // ヒーロータイプを表示
    function renderHeroType(heroType) {
      if (!heroTypeContainer || !heroType) return;
  
      heroTypeContainer.replaceChildren();

      const englishName = document.createElement("h3");
      englishName.className = "personality-hero-type-name type-" + heroType.id;
      englishName.textContent = heroType.name;

      const japaneseName = document.createElement("p");
      japaneseName.className = "personality-hero-type-japanese";
      japaneseName.textContent = heroType.japaneseName;
  
      const description = document.createElement("p");
      description.className = "personality-hero-type-description";
      description.textContent = heroType.description;
  
      heroTypeContainer.append(
        englishName,
        japaneseName,
        description
      );
    }
  
    // 診断で測定した12の性格軸をそのままレーダーチャートで表示
    function renderRadarChart(profile) {
      if (!radarChart || !profile) return;
  
      radarChart.replaceChildren();
  
      const namespace = "http://www.w3.org/2000/svg";
      const labels = PERSONALITY_AXES_12;
  
      const values = labels.map(label =>
        Math.max(0, Math.min(100, Number(profile[label]) || 0))
      );
  
      const centerX = 230;
      const centerY = 190;
      const radius = 125;
  
      const angleFor = index =>
        (-Math.PI / 2) + (Math.PI * 2 * index / labels.length);
  
      const pointFor = (index, value) => {
        const angle = angleFor(index);
        const distance = radius * value / 100;
  
        return [
          centerX + Math.cos(angle) * distance,
          centerY + Math.sin(angle) * distance
        ];
      };
  
      const svg = document.createElementNS(namespace, "svg");
      svg.setAttribute("viewBox", "0 0 460 390");
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", "12の性格軸のレーダーチャート");
  
      // レーダーの目盛り
      [20, 40, 60, 80, 100].forEach(level => {
        const points = labels.map((_, index) => {
          const point = pointFor(index, level);
          return point.join(",");
        }).join(" ");
  
        const polygon = document.createElementNS(namespace, "polygon");
        polygon.setAttribute("points", points);
        polygon.setAttribute("class", "personality-radar-grid");
        polygon.setAttribute("fill", "none");
        polygon.setAttribute("stroke", "#9aa0a6");
        polygon.setAttribute("stroke-opacity", "0.45");
        polygon.setAttribute("stroke-width", "1");
  
        svg.appendChild(polygon);
      });
  
      // 中心から各軸への線
      labels.forEach((label, index) => {
        const outer = pointFor(index, 100);
  
        const line = document.createElementNS(namespace, "line");
        line.setAttribute("x1", centerX);
        line.setAttribute("y1", centerY);
        line.setAttribute("x2", outer[0]);
        line.setAttribute("y2", outer[1]);
        line.setAttribute("class", "personality-radar-axis");
        line.setAttribute("stroke", "#9aa0a6");
        line.setAttribute("stroke-opacity", "0.45");
        line.setAttribute("stroke-width", "1");
  
        svg.appendChild(line);
      });
  
      // ユーザーのスコアを描画
      const dataPoints = labels.map((_, index) =>
        pointFor(index, values[index])
      );
  
      const dataPolygon = document.createElementNS(namespace, "polygon");
      dataPolygon.setAttribute(
        "points",
        dataPoints.map(point => point.join(",")).join(" ")
      );
      dataPolygon.setAttribute("class", "personality-radar-data");
      dataPolygon.setAttribute("fill", "rgba(220, 35, 55, 0.22)");
      dataPolygon.setAttribute("stroke", "#dc2337");
      dataPolygon.setAttribute("stroke-width", "2");
  
      svg.appendChild(dataPolygon);
  
      // スコアの頂点
      dataPoints.forEach(point => {
        const dot = document.createElementNS(namespace, "circle");
        dot.setAttribute("cx", point[0]);
        dot.setAttribute("cy", point[1]);
        dot.setAttribute("r", "3.5");
        dot.setAttribute("class", "personality-radar-point");
        dot.setAttribute("fill", "#dc2337");
  
        svg.appendChild(dot);
      });
  
      // 各軸のラベル
      labels.forEach((label, index) => {
        const point = pointFor(index, 116);
  
        const text = document.createElementNS(namespace, "text");
        text.setAttribute("x", point[0]);
        text.setAttribute("y", point[1]);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("dominant-baseline", "middle");
        text.setAttribute("class", "personality-radar-label");
        text.setAttribute("font-size", "10");
        text.setAttribute("fill", "currentColor");
        text.textContent = label;
  
        svg.appendChild(text);
      });
  
      radarChart.appendChild(svg);
    }
  
    // 8つの性格軸を表示
    // ヒーロー／アンチヒーロー／ヴィラン傾向を表示
    function renderAlignmentChart(alignment) {
      const container = document.getElementById("personality-alignment-result");
      if (!container || !alignment) return;

      container.replaceChildren();

      const label = document.createElement("div");
      label.className = "personality-alignment-label";
      label.textContent = alignment.label;

      const gaugeLabels = document.createElement("div");
      gaugeLabels.className = "personality-alignment-labels";
      ["HERO", "ANTI-HERO", "VILLAIN"].forEach(function (text) {
        const span = document.createElement("span");
        span.textContent = text;
        gaugeLabels.appendChild(span);
      });

      const track = document.createElement("div");
      track.className = "personality-alignment-track";
      const marker = document.createElement("div");
      marker.className = "personality-alignment-marker";
      marker.style.left = alignment.position + "%";
      track.appendChild(marker);

      const title = document.createElement("h4");
      title.className = "personality-alignment-title";
      title.textContent = alignment.title;

      const quote = document.createElement("p");
      quote.className = "personality-alignment-quote";
      quote.textContent = alignment.quote;

      const description = document.createElement("p");
      description.className = "personality-alignment-description";
      description.textContent = alignment.description;

      container.append(label, gaugeLabels, track);
      if (alignment.title) container.appendChild(title);
      container.append(quote, description);
    }

    function renderAxisChart(profile) {
      axisChart.replaceChildren();
  
      const axes = window.HeroPersonalityDiagnosis.axes;
  
      axes.forEach(function (axis) {
        const value = profile[axis];
  
        const row = document.createElement("div");
        row.className = "personality-axis-row";
  
        const label = document.createElement("span");
        label.textContent = axis;
  
        const track = document.createElement("div");
        track.className = "personality-axis-track";
  
        const bar = document.createElement("div");
        bar.className = "personality-axis-bar";
        bar.style.width = value + "%";
  
        track.appendChild(bar);
  
        const score = document.createElement("span");
        score.className = "personality-axis-value";
        score.textContent = value;
  
        row.append(label, track, score);
        axisChart.appendChild(row);
      });
    }
  
    // 新規7軸：価値観・行動原理の詳細を表示
    function renderValueAxisChart(profile) {
      const container = document.getElementById("personality-value-axis-chart");
      if (!container) return;
      container.replaceChildren();

      const axes = window.HeroPersonalityDiagnosis.valueAxes || [
        "野心", "支配欲", "自己利益優先度", "秩序志向", "手段の許容度", "他者への共感", "理想追求"
      ];
      const descriptions = {
        "野心": "能力・地位・影響力を高め、大きな目標や成果を実現しようとする欲求。",
        "支配欲": "他者や組織、環境の主導権を握り、自分の意志で動かそうとする欲求。",
        "自己利益優先度": "自分と他者の利益が衝突したとき、自分の利益をどの程度優先するか。",
        "秩序志向": "既存のルールや制度を維持するか、変革して新しい秩序を作るかという傾向。",
        "手段の許容度": "目的を達成するために、倫理的な妥協や強硬な手段をどこまで許容するか。",
        "他者への共感": "他者の感情や苦痛、異なる立場を理解し、配慮しようとする傾向。",
        "理想追求": "現実的な制約があっても、自分が信じる理想や未来像を実現しようとする傾向。"
      };
      const bandFor = value => value <= 20 ? "非常に低い" : value <= 40 ? "低い" : value <= 60 ? "中程度" : value <= 80 ? "高い" : "非常に高い";

      axes.forEach(function (axis) {
        const raw = profile && Number(profile[axis]);
        const value = Number.isFinite(raw) ? Math.max(0, Math.min(100, Math.round(raw))) : 0;
        const row = document.createElement("article");
        row.className = "personality-value-axis-row";
        row.dataset.axis = axis;

        const heading = document.createElement("div");
        heading.className = "personality-value-axis-heading";
        const label = document.createElement("h4");
        label.className = "personality-value-axis-name";
        label.textContent = axis;
        const scoreGroup = document.createElement("div");
        scoreGroup.className = "personality-value-axis-score-group";
        const score = document.createElement("strong");
        score.className = "personality-value-axis-value";
        score.textContent = String(value);
        const band = document.createElement("span");
        band.className = "personality-value-axis-band";
        band.textContent = bandFor(value);
        scoreGroup.append(score, band);
        heading.append(label, scoreGroup);

        const track = document.createElement("div");
        track.className = "personality-value-axis-track";
        track.setAttribute("role", "meter");
        track.setAttribute("aria-label", axis + "：" + value + "点／100点");
        track.setAttribute("aria-valuemin", "0");
        track.setAttribute("aria-valuemax", "100");
        track.setAttribute("aria-valuenow", String(value));
        const bar = document.createElement("div");
        bar.className = "personality-value-axis-bar";
        bar.style.width = value + "%";
        track.appendChild(bar);

        const description = document.createElement("p");
        description.className = "personality-value-axis-description";
        description.textContent = descriptions[axis] || "あなたの価値観・行動原理の傾向を表す指標です。";

        if (axis === "秩序志向") {
          const direction = document.createElement("p");
          direction.className = "personality-value-axis-direction";
          direction.textContent = "0：変革・既存秩序の見直し　／　50：状況に応じて使い分ける　／　100：既存秩序の維持";
          row.append(heading, track, description, direction);
        } else {
          row.append(heading, track, description);
        }
        container.appendChild(row);
      });
    }

    // もう一度診断
    retryButton.addEventListener("click", function () {
      currentQuestionIndex = 0;
      answers = {};
      activeQuestionsData = null;
  
      clearError();
      showScreen("start");
  
      window.scrollTo({
        top: document.getElementById("personality-test").offsetTop,
        behavior: "smooth"
      });
    });
  
  });
  