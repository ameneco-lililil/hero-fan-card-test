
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
        charactersData.characters.length !== 75
      ) {
        throw new Error("診断データの内容を確認してください（15問・75キャラクター）。");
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
        startButton.textContent = "DIAGNOSIS START";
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

      result.topMatches.forEach(function (character) {
        const card = document.createElement("div");

        card.className =
          "personality-result-card rank-" + character.rank;

        const rank = document.createElement("div");
        rank.className = "personality-result-rank";
        rank.textContent = "RANK " + character.rank;

        const name = document.createElement("h3");
        name.className = "personality-result-name";
        name.textContent = character.name;

        const category = document.createElement("div");
        category.className = "personality-result-category";
        category.textContent = character.category || "";

        const rate = document.createElement("div");
        rate.className = "personality-match-rate";
        rate.textContent = character.matchRate + "% MATCH";

        const track = document.createElement("div");
        track.className = "personality-match-track";

        const bar = document.createElement("div");
        bar.className = "personality-match-bar";
        bar.style.width = character.matchRate + "%";

        track.appendChild(bar);

        const description = document.createElement("p");
        description.className = "personality-result-description";
        description.textContent = character.description || "";

        card.append(
          rank,
          name,
          category,
          rate,
          track,
          description
        );

        resultList.appendChild(card);
      });

      renderAxisChart(result.userProfile);
    }

    // 8つの性格軸を表示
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
