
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
  
    let questionsData = null;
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
        questionsData.questions.length !== 15 ||
        charactersData.characters.length !== 218
      ) {
        throw new Error("診断データの内容を確認してください（15問・218キャラクター）。");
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
      const questions = questionsData.questions;
      const question = questions[currentQuestionIndex];
  
      const currentNumber = currentQuestionIndex + 1;
      const percentage = Math.round(
        (currentNumber / questions.length) * 100
      );
  
      questionNumber.textContent =
        "QUESTION " +
        String(currentNumber).padStart(2, "0") +
        " / " +
        questions.length;
  
      progressPercent.textContent = percentage + "%";
      progressBar.style.width = percentage + "%";
  
      questionTitle.textContent = question.prompt;
  
      optionsContainer.replaceChildren();
  
      backButton.disabled = currentQuestionIndex === 0;
  
      question.options.forEach(function (option, index) {
        const button = document.createElement("button");
  
        button.type = "button";
        button.className = "personality-option";
        button.textContent =
          String.fromCharCode(65 + index) + ". " + option.label;
  
        button.addEventListener("click", function () {
          selectAnswer(index);
        });
  
        optionsContainer.appendChild(button);
      });
    }
  
    // 回答選択
    function selectAnswer(optionIndex) {
      const question = questionsData.questions[currentQuestionIndex];
  
      answers[question.id] = optionIndex;
  
      if (currentQuestionIndex < questionsData.questions.length - 1) {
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
            questionsData,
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
        "感情性": "感情表現",
        "創造性": "創造性",
        "責任感": "責任感"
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

        // 1位のみ、ユーザーとの共通点を追加表示する。
        if (index === 0) {
          const featureSection = document.createElement("section");
          featureSection.className = "personality-common-section";

          const featureHeading = document.createElement("h4");
          featureHeading.className = "personality-common-heading";
          featureHeading.textContent = "あなたと共通する特徴";

          const featureTags = document.createElement("div");
          featureTags.className = "personality-common-tags";

          const profile = result.userProfile || {};
          const characterScores = character.scores || {};
          const closestAxes = Object.keys(axisTagLabels)
            .map(axis => ({
              axis,
              gap: Math.abs((Number(profile[axis]) || 0) - (Number(characterScores[axis]) || 0))
            }))
            .sort((a, b) => a.gap - b.gap)
            .slice(0, 4);

          closestAxes.forEach(item => {
            const tag = document.createElement("span");
            tag.className = "personality-common-tag personality-common-tag-feature";
            tag.textContent = axisTagLabels[item.axis];
            featureTags.appendChild(tag);
          });

          featureSection.append(featureHeading, featureTags);

          const valueSection = document.createElement("section");
          valueSection.className = "personality-common-section";

          const valueHeading = document.createElement("h4");
          valueHeading.className = "personality-common-heading";
          valueHeading.textContent = "共通する価値観";

          const valueTags = document.createElement("div");
          valueTags.className = "personality-common-tags";

          const userMotivation = result.motivation || {};
          const characterMotivation = character.motivation_classification || {};
          ["values", "aversion", "aspiration"].forEach(field => {
            if (userMotivation[field] && characterMotivation[field] === userMotivation[field]) {
              const tag = document.createElement("span");
              tag.className = "personality-common-tag personality-common-tag-value";
              tag.textContent = userMotivation[field];
              valueTags.appendChild(tag);
            }
          });

          if (valueTags.children.length === 0) {
            const empty = document.createElement("span");
            empty.className = "personality-common-empty";
            empty.textContent = "今回の回答と完全に一致する価値観項目はありません";
            valueTags.appendChild(empty);
          }

          valueSection.append(valueHeading, valueTags);
          card.append(featureSection, valueSection);
        }

        resultList.appendChild(card);
      });

      renderPersonalizedReport(result);
      renderHeroType(result.heroType);
      renderRadarChart(result.heroProfile);
      renderAlignmentChart(result.alignment);
      renderAxisChart(result.userProfile);
      renderAssembleTeam(result);
    }

    // 回答スコアと1位キャラクターの特性から個別レポートを生成
    function renderPersonalizedReport(result) {
      const container = document.getElementById("personality-report-content");
      if (!container || !result || !result.userProfile || !result.topMatches.length) return;

      const profile = result.userProfile;
      const character = result.topMatches[0];
      const fullName = character.name || "このキャラクター";
      const name = fullName.split("／")[0];
      const traits = {
        "行動力": ["行動を起こす速さ", "勢いが先に立ち、準備や周囲の歩調を見落とすこと"],
        "協調性": ["周囲と歩調を合わせる感覚", "相手を優先しすぎて、自分の希望を後回しにすること"],
        "正義感": ["自分なりの正しさを大切にする気持ち", "正しさにこだわるあまり、別の立場や事情を受け入れにくくなること"],
        "知性": ["情報を読み解き、先を見通して判断する力", "考えを巡らせすぎて、動き出すタイミングを逃すこと"],
        "社交性": ["人との関わりを広げる力", "人との関わりに気を配りすぎて、一人で落ち着く時間が足りなくなること"],
        "感情性": ["感情の動きや人の気持ちを受け取る感度", "感情が大きく揺れたとき、冷静さを保つのが難しくなること"],
        "創造性": ["既存の方法にとらわれない発想力", "独自の方法を優先して、周囲との認識にずれが生まれること"],
        "責任感": ["自分の役割や選択に向き合い、結果を引き受ける姿勢", "何でも自分で背負い込み、助けを求めるのが遅くなること"]
      };
      const axisNames = Object.keys(traits);
      const userScores = axisNames.map(axis => ({ axis, value: Number(profile[axis]) || 0 }));
      const charScores = character.scores || {};
      const strongest = [...userScores].sort((a,b) => b.value-a.value).slice(0,2);
      const weakest = [...userScores].sort((a,b) => a.value-b.value).slice(0,2);
      const closest = axisNames.map(axis => ({
        axis,
        gap: Math.abs((Number(profile[axis]) || 0) - (Number(charScores[axis]) || 0))
      })).sort((a,b) => a.gap-b.gap).slice(0,2).map(item => item.axis);
      const characterStrong = axisNames
        .map(axis => ({axis, value:Number(charScores[axis]) || 0}))
        .sort((a,b) => b.value-a.value).slice(0,2).map(item => item.axis);
      const characterLow = axisNames
        .map(axis => ({axis, value:Number(charScores[axis]) || 0}))
        .sort((a,b) => a.value-b.value).slice(0,2).map(item => item.axis);
      const axisMeaning = axis => traits[axis][0];
      const overlapText = closest.map(axis => `${axis}（${axisMeaning(axis)}）`).join("と");
      const userStrengthText = strongest.map(item => `${item.axis}（${axisMeaning(item.axis)}）`).join("と");
      const characterStrengthText = characterStrong.map(axis => axisMeaning(axis)).join("と");
      const characterDescription = String(character.description || "独自の価値観と行動傾向を持つキャラクターです。").replace(/[。．]+$/, "");
      const weakText = weakest.map(item => `${item.axis}では、${traits[item.axis][1]}`).join("こと。また、");

      // キャラクター本人の思想・目的に結びつけた締めくくり。
      // 登録説明文から読み取れる人物像を優先し、陣営だけで定型文を決めない。
      const closingById = {
        "027": `その知性や行動力を、自分の信じる理想を押し通すために使うのか、それとも誰かの可能性を広げるために使うのか。${name}の姿は、力や才能を何のために使うのかを考えさせます。あなたなら、どんな選択をするでしょうか。`,
        "137": `相手の心理を読み取る力や発想力を、誰かを理解するために使うのか、自分の思いどおりに操るために使うのか。カサンドラ・ノヴァの姿は、他者を理解することと尊重することの違いを突きつけます。あなたなら、その力を何のために使うでしょうか。`,
        "001": `生み出した技術や知性は、名声を得るためにも、誰かを守るためにも使えます。トニー・スタークの歩みは、自分の才能にどんな責任を持つのかを問いかけます。あなたなら、その力を何のために使うでしょうか。`,
        "002": `信念を貫くことと、異なる考えを持つ相手と向き合うこと。その両方をどう両立させるのか、スティーブ・ロジャースの姿が問いかけます。あなたなら、何を譲らず、誰と共に進むでしょうか。`,
        "026": `誰かに認められたいという思いと、自分自身の道を選ぶ意志。ロキの歩みは、その二つにどう折り合いをつけるのかを考えさせます。あなたなら、自分の価値を何によって証明するでしょうか。`,
        "029": `圧倒的な力を手にしたとき、それを自分の正当性を示すために使うのか、誰かと共に未来を築くために使うのか。ヘラの姿は、力と支配の境界を考えさせます。あなたなら、どんな道を選ぶでしょうか。`,
        "030": `知識や魔術を自分の欲求のために使うのか、それとも誰かとのつながりのために使うのか。アガサの歩みは、自由であることと他者を信頼することの関係を考えさせます。あなたなら、何を選ぶでしょうか。`,
        "024": `人の目を引く演出や巧みな話術は、真実を伝えるためにも、真実を覆い隠すためにも使えます。ミステリオの姿は、他者からの評価と自分自身の価値を考えさせます。あなたなら、何を本当の評価だと考えるでしょうか。`,
        "023": `優れた知識や技術への誇りは、大きな成果を生む一方で、執着によって判断を曇らせることもあります。ドクター・オクトパスの姿は、目的とそのために払う代償を問いかけます。あなたなら、どこで立ち止まるでしょうか。`,
        "028": `論理だけで世界を正そうとしたとき、そこに生きる人々の意思を見落としてしまうことがあります。ウルトロンの姿は、正しさを誰が決めるのかを問いかけます。あなたなら、どんな声に耳を傾けるでしょうか。`,
        "039": `理想を掲げるだけでなく、異なる立場の相手と共存する道を探すこと。プロフェッサーXの姿は、信念を対話へとつなげる難しさと大切さを示しています。あなたなら、どんな未来を誰と築くでしょうか。`,
        "036": `誰かを守るために距離を置くのか、それでも仲間と共に歩むのか。ローガンの歩みは、不器用な優しさと誰かを守る覚悟を考えさせます。あなたなら、誰のために一歩を踏み出すでしょうか。`,
        "037": `冗談や破天荒な振る舞いの奥にある、大切な人を守りたいという思い。デッドプールの姿は、自分らしさを失わずに誰かとつながる方法を考えさせます。あなたなら、その個性を誰のために使うでしょうか。`,
        "027": `その知性や行動力を、自分の目的を押し通すために使うのか、それとも誰かの可能性を広げるために使うのか。サノスの姿は、力や才能を何のために使うのかを考えさせます。あなたなら、どんな選択をするでしょうか。`
      };
      let closing = closingById[String(character.characterId || character.id || "")];
      if (!closing) {
        const desc = characterDescription;
        if (/支配|野心|独善|自己利益|承認欲求|執着/.test(desc)) {
          closing = `自分の信念や目的を強く持つことは、大きな推進力になります。一方で、それを優先するあまり、周囲の意思を置き去りにしていないかも問われます。${name}の姿を通して、あなたなら自分の望みと他者の意思をどう両立させるでしょうか。`;
        } else if (/仲間|家族|守る|責任|共感/.test(desc)) {
          closing = `自分の力を何のために使うのか。そして、誰と一緒に歩むのか。${name}の姿は、大切な人や仲間とのつながりが選択をどう変えるのかを考えさせます。あなたなら、誰のためにその力を使うでしょうか。`;
        } else if (/知性|研究|分析|計画|戦略/.test(desc)) {
          closing = `知識や計画は、可能性を切り開く力にも、考えに固執する原因にもなります。${name}の姿は、考え抜いた先で何を選び、どう行動するのかを問いかけます。あなたなら、その力をどんな未来につなげるでしょうか。`;
        } else {
          closing = `${name}の人物像は、自分の個性や能力をどのように生かすのかを考えさせます。あなたなら、その力を何のために使い、どんな道を選ぶでしょうか。`;
        }
      }

      const paragraphs = [
        `もしあなたがマーベルの世界にいたら……\nあなたも${name}のように、${characterDescription}。あなたの診断結果では、特に${overlapText}の面に共通点が見られます。`,
        `あなたの強みは、${userStrengthText}にあります。${name}が持つ${characterStrengthText}とも重なる部分があり、状況を見極めたり、自分なりの方法で局面を動かしたりする場面で、その個性が表れそうです。`,
        closing
      ];

      container.replaceChildren();
      paragraphs.forEach((text, index) => {
        const p = document.createElement("p");
        p.className = "personality-report-paragraph";

        // 冒頭の定型文の後で必ず改行する
        if (index === 0 && text.startsWith("もしあなたがマーベルの世界にいたら……\n")) {
          p.appendChild(document.createTextNode("もしあなたがマーベルの世界にいたら……"));
          p.appendChild(document.createElement("br"));
          p.appendChild(document.createTextNode(text.slice("もしあなたがマーベルの世界にいたら……\n".length)));
        } else {
          p.textContent = text;
        }
        container.appendChild(p);
      });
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
      const axes = ["行動力", "協調性", "正義感", "知性", "社交性", "感情性", "創造性", "責任感"];
      const profile = result.userProfile || {};
      const axisMeta = {
        "行動力": {name:"INITIATOR", jp:"行動・突破", intro:"迷いを振り切って一歩を踏み出し、停滞した状況を動かす実行力をもたらします。", detail:"決断したらすぐに動き、危険な局面でも前進する力"},
        "協調性": {name:"CONNECTOR", jp:"連携・調和", intro:"異なる考えを持つ仲間をつなぎ、チームとして力を発揮するための調整力をもたらします。", detail:"仲間の立場を理解し、協力関係を築く力"},
        "正義感": {name:"JUSTICE KEEPER", jp:"正義・信念", intro:"困難な状況でも譲れない信念を示し、チームが進むべき方向を支えます。", detail:"自分の信じる正しさを貫き、守るべきもののために戦う力"},
        "知性": {name:"STRATEGIST", jp:"戦略・分析", intro:"情報を読み解き、論理と知識を使って複雑な問題の突破口を見つけます。", detail:"分析・知識・論理的思考によって解決策を導く力"},
        "社交性": {name:"COMMUNICATOR", jp:"対話・交流", intro:"人との接点を広げ、交渉や発信を通じてチームの可能性を広げます。", detail:"初対面の相手とも関係を築き、周囲を巻き込む力"},
        "感情性": {name:"EMPATH", jp:"共感・感受", intro:"人の痛みや感情の機微をくみ取り、合理性だけでは見落とす大切な視点をもたらします。", detail:"他者の気持ちを感じ取り、感情を行動の原動力に変える力"},
        "創造性": {name:"INNOVATOR", jp:"創造・発想", intro:"既存の常識に縛られない発想で、新しい選択肢や予想外の解決策を生み出します。", detail:"独創的なアイデアで、前例のない方法を生み出す力"},
        "責任感": {name:"GUARDIAN", jp:"責任・守護", intro:"任された役割を最後まで背負い、大切な仲間や目的を守り抜く安定感をもたらします。", detail:"困難から逃げず、最後まで役割と仲間を守り抜く力"}
      };

      const axisValues = axes.map(axis => ({axis, value:Number(profile[axis]) || 0}));
      const strongestAxes = [...axisValues].sort((a,b)=>b.value-a.value).slice(0,3);

      // 各特性の質問数・選択肢スコアの分布差を補正する。
      // その特性を測る質問の全選択肢組み合わせから理論分布を作り、
      // ユーザーの素点を特性ごとのパーセンタイル（0〜100）に変換する。
      const personalityQuestions = (questionsData && Array.isArray(questionsData.questions))
        ? questionsData.questions.filter(q => q.type === "personality" && Array.isArray(q.axes))
        : [];
      const axisPercentiles = axisValues.map(item => {
        const related = personalityQuestions.filter(q => q.axes.includes(item.axis));
        let distribution = [0];
        related.forEach(question => {
          const optionScores = (question.options || []).map(option => Number(option.scores && option.scores[item.axis]));
          const next = [];
          distribution.forEach(total => optionScores.forEach(score => {
            if (Number.isFinite(score)) next.push(total + score);
          }));
          distribution = next;
        });
        if (!related.length || !distribution.length) {
          return {...item, percentile:50};
        }
        distribution = distribution.map(total => total / related.length).sort((a,b)=>a-b);
        let lower = 0, upper = 0;
        distribution.forEach(value => {
          if (value < item.value) lower++;
          else if (value === item.value) upper++;
        });
        const percentile = 100 * (lower + upper / 2) / distribution.length;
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
            return id && !used.has(id) && character.scores
              && Number.isFinite(Number(character.scores[gap.axis]));
          })
          .map(character => ({
            character,
            score: Number(character.scores[gap.axis])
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
  
    // 5つの指標をレーダーチャートで表示
    function renderRadarChart(profile) {
      if (!radarChart || !profile) return;
  
      radarChart.replaceChildren();
  
      const namespace = "http://www.w3.org/2000/svg";
      const labels = ["突破力", "知略", "共感力", "カリスマ性", "信念"];
  
      const values = labels.map(label =>
        Math.max(0, Math.min(100, Number(profile[label]) || 0))
      );
  
      const centerX = 160;
      const centerY = 125;
      const radius = 82;
  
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
      svg.setAttribute("viewBox", "0 0 320 270");
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", "5つのヒーロー指標のレーダーチャート");
  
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
        const point = pointFor(index, 119);
  
        const text = document.createElementNS(namespace, "text");
        text.setAttribute("x", point[0]);
        text.setAttribute("y", point[1]);
        text.setAttribute("text-anchor", "middle");
        text.setAttribute("dominant-baseline", "middle");
        text.setAttribute("class", "personality-radar-label");
        text.setAttribute("font-size", "11");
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
  
    // もう一度診断
    retryButton.addEventListener("click", function () {
      currentQuestionIndex = 0;
      answers = {};
  
      clearError();
      showScreen("start");
  
      window.scrollTo({
        top: document.getElementById("personality-test").offsetTop,
        behavior: "smooth"
      });
    });
  
  });
  