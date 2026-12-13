
/* =========================
   テキスト入力とカード表示の連動
========================= */

const fieldBindings = [
    ["name-input", "display-name", "ニックネーム"],
    ["blood-input", "display-blood", ""],
    ["gender-input", "display-gender", ""],
    ["intro-input", "display-intro", ""],
  
    ["character-input", "display-character", ""],
    ["actor-input", "display-actor", ""],
    ["pair-input", "display-pair", ""],
    ["trigger-input", "display-trigger", ""],
  
    ["top1-input", "display-top1", ""],
    ["top2-input", "display-top2", ""],
    ["top3-input", "display-top3", ""],
  
    ["other-actors-input", "display-other-actors", ""],
    ["other-artists-input", "display-other-artists", ""],
    ["quote-input", "display-quote", ""],
  
    ["game-input", "display-game", ""],
    ["friend-input", "display-friend", ""],
    ["cosplay-input", "display-cosplay", ""],
    ["illustration-input", "display-illustration", ""],
  
    ["message-input", "display-message", ""]
  ];
  
  fieldBindings.forEach(function(binding) {
  
    const input = document.getElementById(binding[0]);
    const display = document.getElementById(binding[1]);
    const defaultText = binding[2];
  
    function updateText() {
      display.textContent = input.value || defaultText;
    }
  
    input.addEventListener("input", updateText);
    input.addEventListener("change", updateText);
  
  });
  
  
  /* =========================
     誕生日の表示
  ========================= */
  
  const birthdayInput = document.getElementById("birthday-input");
  const birthdayDisplay = document.getElementById("display-birthday");
  
  birthdayInput.addEventListener("input", function() {
  
    if (!birthdayInput.value) {
      birthdayDisplay.textContent = "";
      return;
    }
  
    const parts = birthdayInput.value.split("-");
  
    const month = Number(parts[1]);
    const day = Number(parts[2]);
  
    birthdayDisplay.textContent = month + "月" + day + "日";
  
  });
  
  
  /* =========================
     アイコン画像のアップロード
  ========================= */
  
  const iconInput = document.getElementById("icon-input");
  const iconDisplay = document.getElementById("display-icon");
  
  iconInput.addEventListener("change", function() {
  
    const file = iconInput.files[0];
  
    if (!file) {
      iconDisplay.removeAttribute("src");
      iconDisplay.style.display = "none";
      return;
    }
  
    if (!file.type.startsWith("image/")) {
      alert("画像ファイルを選択してください。");
      iconInput.value = "";
      return;
    }
  
    const reader = new FileReader();
  
    reader.onload = function(event) {
      iconDisplay.src = event.target.result;
      iconDisplay.style.display = "block";
    };
  
    reader.readAsDataURL(file);
  
  });
  
  
  /* =========================
     イラスト画像のアップロード
  ========================= */
  
  const artImageInput = document.getElementById("art-image-input");
  const artImageDisplay = document.getElementById("display-art-image");
  
  artImageInput.addEventListener("change", function() {
  
    const file = artImageInput.files[0];
  
    if (!file) {
      artImageDisplay.removeAttribute("src");
      artImageDisplay.style.display = "none";
      return;
    }
  
    if (!file.type.startsWith("image/")) {
      alert("画像ファイルを選択してください。");
      artImageInput.value = "";
      return;
    }
  
    const reader = new FileReader();
  
    reader.onload = function(event) {
      artImageDisplay.src = event.target.result;
      artImageDisplay.style.display = "block";
    };
  
    reader.readAsDataURL(file);
  
  });
  
  
  /* =========================
     マーベル経験値の計算
  ========================= */
  
  const experienceChecks = document.querySelectorAll(".experience-check");
  
  const experienceDisplay = document.getElementById("display-experience");
  const experienceCommentDisplay = document.getElementById("display-experience-comment");
  
  const experienceComments = [
    {
      min: 0,
      max: 0,
      comment: "これからマーベルの世界を楽しもう！"
    },
    {
      min: 10,
      max: 20,
      comment: "マーベルの世界に足を踏み入れた！"
    },
    {
      min: 30,
      max: 40,
      comment: "マーベルの魅力を知り始めた！"
    },
    {
      min: 50,
      max: 60,
      comment: "なかなかのマーベル好き！"
    },
    {
      min: 70,
      max: 80,
      comment: "かなりのマーベルファン！"
    },
    {
      min: 90,
      max: 100,
      comment: "筋金入りのマーベルファン！"
    }
  ];
  
  function updateExperience() {
  
    const total = experienceChecks.length;
  
    let checkedCount = 0;
  
    experienceChecks.forEach(function(check) {
      if (check.checked) {
        checkedCount++;
      }
    });
  
    const percentage = Math.round((checkedCount / total) * 100);
  
    experienceDisplay.textContent = percentage + "%";
  
    const result = experienceComments.find(function(item) {
      return percentage >= item.min && percentage <= item.max;
    });
  
    if (result) {
      experienceCommentDisplay.textContent = result.comment;
    }
  
  }
  
  experienceChecks.forEach(function(check) {
    check.addEventListener("change", updateExperience);
  });
  
  updateExperience();



/* =========================
   カード画像の生成
========================= */

async function createCardImage() {

    const card = document.getElementById("profile-card");
  
    if (!window.htmlToImage) {
      throw new Error("画像変換ライブラリを読み込めませんでした。");
    }
  
    const blob = await htmlToImage.toBlob(card, {
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: "#ffffff"
    });
  
    if (!blob) {
      throw new Error("画像を生成できませんでした。");
    }
  
    return blob;
  }
  
  
  /* =========================
     ダウンロードボタン
  ========================= */
  
  const downloadButton = document.getElementById("download-button");
  const actionMessage = document.getElementById("action-message");
  
  downloadButton.addEventListener("click", async function() {
  
    try {
  
      downloadButton.disabled = true;
      downloadButton.textContent = "画像を作成中...";
  
      actionMessage.textContent = "";
  
      const blob = await createCardImage();
  
      const url = URL.createObjectURL(blob);
  
      const link = document.createElement("a");
  
      link.href = url;
      link.download = "HERO-FAN-CARD.png";
  
      document.body.appendChild(link);
      link.click();
      link.remove();
  
      setTimeout(function() {
        URL.revokeObjectURL(url);
      }, 1000);
  
      actionMessage.textContent = "PNG画像を保存しました！";
  
    } catch (error) {
  
      console.error(error);
      actionMessage.textContent =
        "画像の作成に失敗しました。ページを再読み込みしてお試しください。";
  
    } finally {
  
      downloadButton.disabled = false;
      downloadButton.textContent = "PNG画像をダウンロード";
  
    }
  
  });
  
  
  /* =========================
     X共有ボタン
  ========================= */
  
  const shareButton = document.getElementById("share-button");
  
  shareButton.addEventListener("click", async function() {
  
    let fallbackWindow = null;
  
    try {
  
      shareButton.disabled = true;
      shareButton.textContent = "画像を準備中...";
      actionMessage.textContent = "";
  
      const blob = await createCardImage();
  
      const file = new File(
        [blob],
        "HERO-FAN-CARD.png",
        { type: "image/png" }
      );
  
      const shareText =
        "HERO FAN CARDを作成しました！\n" +
        "#マーベル好きと繋がりたい #MCU好きと繋がりたい";
  
      // 画像ファイルの共有に対応しているか確認
      if (
        navigator.share &&
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
  
        await navigator.share({
          files: [file],
          title: "HERO FAN CARD",
          text: shareText
        });
  
        actionMessage.textContent =
          "共有画面を開きました。Xを選択して投稿してください。";
  
      } else {
  
        // 画像共有に対応していない場合はPNGを保存
        const url = URL.createObjectURL(blob);
  
        const link = document.createElement("a");
        link.href = url;
        link.download = "HERO-FAN-CARD.png";
  
        document.body.appendChild(link);
        link.click();
        link.remove();
  
        setTimeout(function() {
          URL.revokeObjectURL(url);
        }, 1000);
  
        // Xの投稿画面を開く
        const intentURL =
          "https://twitter.com/intent/tweet?text=" +
          encodeURIComponent(shareText);
  
        window.open(intentURL, "_blank");
  
        actionMessage.textContent =
          "画像を保存しました。Xの投稿画面で画像を添付してください。";
  
      }
  
    } catch (error) {
  
      if (error.name === "AbortError") {
        actionMessage.textContent = "共有をキャンセルしました。";
      } else {
        console.error(error);
        actionMessage.textContent =
          "共有に失敗しました。PNGダウンロードをご利用ください。";
      }
  
    } finally {
  
      shareButton.disabled = false;
      shareButton.textContent = "Xに画像を共有";
  
    }
  
  });
  
  