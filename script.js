
/* =========================
   テキスト入力とカード表示の連動
========================= */

const fieldBindings = [
    ["name-input", "display-name", "ニックネーム"],
    ["badge-input", "display-badge", ""],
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

        const top3Numbers = {
          "top1-input": "① ",
          "top2-input": "② ",
          "top3-input": "③ "
        };
      
        if (top3Numbers[input.id] && input.value.trim() !== "") {
          display.textContent = top3Numbers[input.id] + input.value;
        } else {
          display.textContent = input.value || defaultText;
        }
      
      }
  
    input.addEventListener("input", updateText);
    input.addEventListener("change", updateText);
  
  });
  
  
/* =========================
   誕生日の表示
========================= */

const birthdayMonth = document.getElementById("birthday-month");
const birthdayDay = document.getElementById("birthday-day");
const birthdayDisplay = document.getElementById("display-birthday");

function updateBirthday() {

  const month = birthdayMonth.value;
  const day = birthdayDay.value;

  if (month && day) {
    birthdayDisplay.textContent = month + "月" + day + "日";
  } else {
    birthdayDisplay.textContent = "";
  }

}

birthdayMonth.addEventListener("change", updateBirthday);
birthdayDay.addEventListener("change", updateBirthday);

updateBirthday();
  
  


/* =========================
   マーベル経験値・ファンタイプの計算
========================= */

const experienceChecks = document.querySelectorAll(".experience-check");
const fanHistoryChecks = document.querySelectorAll(".fan-history-check");

const experienceDisplay = document.getElementById("display-experience");
const experienceCommentDisplay = document.getElementById("display-experience-comment");
const fanTypeDisplay = document.getElementById("display-fan-type");


// 経験値に応じたコメント
function getExperienceComment(percentage) {

  if (percentage === 0) {
    return "まだ見ぬマーベルの世界へ！";
  }

  if (percentage <= 10) {
    return "マーベルの世界に足を踏み入れた！";
  }

  if (percentage <= 20) {
    return "ヒーローたちの物語を知り始めた！";
  }

  if (percentage <= 30) {
    return "マーベルの魅力に目覚めた！";
  }

  if (percentage <= 40) {
    return "立派なマーベルファン！";
  }

  if (percentage <= 50) {
    return "なかなかのマーベル通！";
  }

  if (percentage <= 60) {
    return "マーベル愛が深まってきた！";
  }

  if (percentage <= 70) {
    return "筋金入りのマーベルファン！";
  }

  if (percentage <= 80) {
    return "マーベルの世界を知り尽くす強者！";
  }

  if (percentage <= 90) {
    return "アベンジャーズ級のマーベル愛！";
  }

  return "YOU ARE A LEGENDARY MARVEL FAN!";
}


// ファンタイプ設定
const fanTypeSettings = [
  { key: "movie", name: "映画タイプ" },
  { key: "comic", name: "コミックタイプ" },
  { key: "collector", name: "コレクタータイプ" },
  { key: "event", name: "イベントタイプ" },
  { key: "game", name: "ゲームタイプ" }
];


// 経験値・ファンタイプ更新
function updateExperience() {

  // チェックされた項目のポイントを合計
  let totalPoints = 0;

  experienceChecks.forEach(function(check) {

    if (check.checked) {
      totalPoints += Number(check.dataset.points || 0);
    }

  });


  // ファン歴ポイント
  const selectedHistory = document.querySelector(
    'input[name="fan-history"]:checked'
  );

  const historyPoints = selectedHistory
    ? Number(selectedHistory.value)
    : 0;


  // 総合経験値（最大100％）
  const percentage = Math.min(
    totalPoints + historyPoints,
    100
  );

  experienceDisplay.textContent = percentage + "%";


  // 経験値コメント
  const experienceComment = getExperienceComment(percentage);


  // ファンタイプ計算
  const fanTypeResults = fanTypeSettings.map(function(type) {

    let totalTypeCount = 0;
    let checkedTypeCount = 0;

    experienceChecks.forEach(function(check) {

      const types = (check.dataset.types || "").split(/\s+/);

      if (types.includes(type.key)) {

        totalTypeCount++;

        if (check.checked) {
          checkedTypeCount++;
        }

      }

    });

    const typePercentage = totalTypeCount === 0
      ? 0
      : Math.round((checkedTypeCount / totalTypeCount) * 100);

    return type.name + "：" + typePercentage + "%";

  });


  // 経験値コメント表示
experienceCommentDisplay.textContent = experienceComment;

// ファンタイプ表示
fanTypeDisplay.textContent = fanTypeResults.join(" ／ ");

}


// チェックボックスの変更を監視
experienceChecks.forEach(function(check) {
  check.addEventListener("change", updateExperience);
});


// ファン歴ラジオボタンの変更を監視
fanHistoryChecks.forEach(function(check) {
  check.addEventListener("change", updateExperience);
});


// 初期表示
updateExperience();




/* 画像トリミング機能 */
// 画像トリミング処理を作成する関数
function setupCropEditor(config) {
    const fileInput = document.getElementById(config.input);
    const displayImage = document.getElementById(config.output);
    const editor = document.getElementById(config.editor);
    const instruction = document.getElementById(config.instruction);
    const stage = document.getElementById(config.stage);
    const cropImage = document.getElementById(config.image);
    const zoomSlider = document.getElementById(config.zoom);
    const confirmButton = document.getElementById(config.confirm);
    const cancelButton = document.getElementById(config.cancel);

    let originalImage = new Image();
    let imageUrl = null;

    let baseScale = 1;
    let zoom = 1;
    let imageScale = 1;
    let imageLeft = 0;
    let imageTop = 0;

    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let startLeft = 0;
    let startTop = 0;

    // 画像の位置を調整
    function updateImagePosition() {
        const stageWidth = stage.clientWidth;
        const stageHeight = stage.clientHeight;

        const imageWidth = originalImage.naturalWidth * imageScale;
        const imageHeight = originalImage.naturalHeight * imageScale;

        // 画像がトリミング範囲からはみ出さないようにする
        imageLeft = Math.min(0, Math.max(stageWidth - imageWidth, imageLeft));
        imageTop = Math.min(0, Math.max(stageHeight - imageHeight, imageTop));

        cropImage.style.width = imageWidth + "px";
        cropImage.style.height = imageHeight + "px";
        cropImage.style.left = imageLeft + "px";
        cropImage.style.top = imageTop + "px";
    }

    // ズーム変更
    function updateZoom() {
        const stageWidth = stage.clientWidth;
        const stageHeight = stage.clientHeight;

        const oldScale = imageScale;
        zoom = Number(zoomSlider.value);

        imageScale = baseScale * zoom;

        // 中央を基準に拡大・縮小
        const centerX = stageWidth / 2;
        const centerY = stageHeight / 2;

        const ratio = imageScale / oldScale;

        imageLeft = centerX - (centerX - imageLeft) * ratio;
        imageTop = centerY - (centerY - imageTop) * ratio;

        updateImagePosition();
    }

    // ファイル選択
    fileInput.addEventListener("change", function(event) {
        const file = event.target.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("画像ファイルを選択してください。");
            fileInput.value = "";
            return;
        }

        if (imageUrl) {
            URL.revokeObjectURL(imageUrl);
        }

        imageUrl = URL.createObjectURL(file);

        originalImage = new Image();

        originalImage.onload = function() {
            editor.style.display = "block";

            requestAnimationFrame(function() {
                const stageWidth = stage.clientWidth;
                const stageHeight = stage.clientHeight;

                // トリミング範囲を覆うサイズに調整
                baseScale = Math.max(
                    stageWidth / originalImage.naturalWidth,
                    stageHeight / originalImage.naturalHeight
                );

                zoomSlider.value = 1;
                zoom = 1;
                imageScale = baseScale;

                imageLeft = (stageWidth - originalImage.naturalWidth * imageScale) / 2;
                imageTop = (stageHeight - originalImage.naturalHeight * imageScale) / 2;

                cropImage.src = imageUrl;

                cropImage.style.position = "absolute";
                cropImage.style.maxWidth = "none";
                cropImage.style.maxHeight = "none";
                cropImage.style.display = "block";
                cropImage.style.pointerEvents = "none";

                updateImagePosition();

                instruction.style.display = "block";
            });
        };

        originalImage.onerror = function() {
            alert("画像を読み込めませんでした。");
            URL.revokeObjectURL(imageUrl);
            imageUrl = null;
            fileInput.value = "";
        };

        originalImage.src = imageUrl;
    });

    // ズームスライダー
    zoomSlider.addEventListener("input", updateZoom);

    // 画像をドラッグして移動
    stage.addEventListener("pointerdown", function(event) {
        if (!originalImage.naturalWidth) return;

        isDragging = true;

        dragStartX = event.clientX;
        dragStartY = event.clientY;

        startLeft = imageLeft;
        startTop = imageTop;

        stage.setPointerCapture(event.pointerId);
    });

    stage.addEventListener("pointermove", function(event) {
        if (!isDragging) return;

        imageLeft = startLeft + (event.clientX - dragStartX);
        imageTop = startTop + (event.clientY - dragStartY);

        updateImagePosition();
    });

    function stopDragging() {
        isDragging = false;
    }

    stage.addEventListener("pointerup", stopDragging);
    stage.addEventListener("pointercancel", stopDragging);

    // トリミング確定
    confirmButton.addEventListener("click", function() {
        if (!originalImage.naturalWidth) return;

        const stageWidth = stage.clientWidth;
        const stageHeight = stage.clientHeight;

        const sourceX = -imageLeft / imageScale;
        const sourceY = -imageTop / imageScale;

        const sourceWidth = stageWidth / imageScale;
        const sourceHeight = stageHeight / imageScale;

        const canvas = document.createElement("canvas");

        canvas.width = 1200;
        canvas.height = Math.round(1200 * stageHeight / stageWidth);

        const context = canvas.getContext("2d");

        context.drawImage(
            originalImage,
            sourceX,
            sourceY,
            sourceWidth,
            sourceHeight,
            0,
            0,
            canvas.width,
            canvas.height
        );

        displayImage.src = canvas.toDataURL("image/png");
        displayImage.style.display = "block";

        editor.style.display = "none";
        instruction.style.display = "none";

        if (imageUrl) {
            URL.revokeObjectURL(imageUrl);
            imageUrl = null;
        }

        fileInput.value = "";
    });

    // キャンセル
    cancelButton.addEventListener("click", function() {
        editor.style.display = "none";
        instruction.style.display = "none";

        if (imageUrl) {
            URL.revokeObjectURL(imageUrl);
            imageUrl = null;
        }

        fileInput.value = "";
    });
}


// アイコン画像のトリミング設定
setupCropEditor({
    input: "icon-input",
    output: "display-icon",
    editor: "icon-crop-editor",
    instruction: "icon-crop-instruction",
    stage: "icon-crop-stage",
    image: "icon-crop-image",
    zoom: "icon-crop-zoom",
    confirm: "icon-crop-confirm",
    cancel: "icon-crop-cancel"
});


// イラスト画像のトリミング設定
setupCropEditor({
    input: "art-image-input",
    output: "display-art-image",
    editor: "art-crop-editor",
    instruction: "art-crop-instruction",
    stage: "art-crop-stage",
    image: "art-crop-image",
    zoom: "art-crop-zoom",
    confirm: "art-crop-confirm",
    cancel: "art-crop-cancel"
});

/* =========================
   カード画像の生成
========================= */

async function createCardImage() {

    const card = document.getElementById("profile-card");
  
    if (!window.htmlToImage) {
      throw new Error("画像変換ライブラリを読み込めませんでした。");
    }
  
    const blob = await htmlToImage.toBlob(card, {
      pixelRatio: 4,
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
        }, 60000);
  
  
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
        }, 6000);
  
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
  
  
/* =========================
   MOBILE PREVIEW DOCK
   Keeps a live miniature preview available without occupying form space.
========================= */
document.addEventListener("DOMContentLoaded", () => {
  const sourceCard = document.getElementById("profile-card");
  const thumb = document.getElementById("mobile-preview-thumb");
  const modalContent = document.getElementById("mobile-preview-modal-content");
  const modal = document.getElementById("mobile-preview-modal");
  const openButton = document.getElementById("mobile-preview-open");
  const closeButton = document.getElementById("mobile-preview-close");

  if (!sourceCard || !thumb || !modalContent || !modal || !openButton || !closeButton) return;

  const makePreviewClone = () => {
    const clone = sourceCard.cloneNode(true);
    clone.removeAttribute("id");
    clone.querySelectorAll("[id]").forEach((element) => element.removeAttribute("id"));
    clone.querySelectorAll("input, textarea, select, button").forEach((element) => {
      element.remove();
    });
    clone.setAttribute("aria-hidden", "true");
    return clone;
  };

  const refreshPreviews = () => {
    const thumbClone = makePreviewClone();
    const modalClone = makePreviewClone();
    thumb.replaceChildren(thumbClone);
    modalContent.replaceChildren(modalClone);
  };

  const openModal = () => {
    refreshPreviews();
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("mobile-preview-modal-open");
    closeButton.focus();
  };

  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("mobile-preview-modal-open");
    openButton.focus();
  };

  openButton.addEventListener("click", openModal);
  closeButton.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });

  refreshPreviews();

  // Hide the floating card preview while the personality diagnosis section is visible.
  // This only toggles the dock's presentation; the form, answers and preview source remain untouched.
  const previewDock = document.getElementById("mobile-preview-dock");
  const personalitySection = document.getElementById("personality-test");
  if (previewDock && personalitySection && "IntersectionObserver" in window) {
    const sectionVisibilityObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        previewDock.classList.toggle("is-hidden", entry.isIntersecting);
      });
    }, {
      root: null,
      threshold: 0
    });
    sectionVisibilityObserver.observe(personalitySection);
  }

  const observer = new MutationObserver(refreshPreviews);
  observer.observe(sourceCard, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["src", "style", "class"]
  });
});
