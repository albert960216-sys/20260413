let growthY; // 藤蔓生長到的高度
let currentScrollY = 0; // 當前的視差位移量（累積值）
let hoveredIndex = -1; // 目前懸停的葉子索引
let iframeElement = null; // iframe 網頁元素
let closeBtn = null; // 關閉按鈕
let isExpanded = false; // 是否處於放大模式
const urls = [
  "https://albert960216-sys.github.io/20260302/",
  "https://albert960216-sys.github.io/20260316/",
  "https://albert960216-sys.github.io/20260323/",
  "https://albert960216-sys.github.io/20260330-1/"
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  growthY = height; // 從底部開始
}

function draw() {
  background(135, 206, 235); // 天空藍

  // 自動捲動邏輯
  let scrollSpeed = 10; // 設定下沉/上浮的特定速度
  if (mouseY < height / 5) {
    // 如果在上面五分之一，畫面下沉
    currentScrollY += scrollSpeed;
  } else if (mouseY > height * 4 / 5) {
    // 如果在下面五分之一，畫面上浮
    currentScrollY -= scrollSpeed;
  }

  // 限制位移：確保根部不離底且頂部不低於螢幕最上層
  currentScrollY = constrain(currentScrollY, 0, max(0, -growthY));

  push();
  translate(0, currentScrollY);

  let centerX = width / 2;
  let amplitude = 40; // 旋轉的左右幅度
  let frequency = 0.02; // 旋轉的頻率（緊湊度）

  // 繪製三條旋轉纏繞的主藤蔓
  stroke(34, 139, 34); // 森林綠
  strokeWeight(25);    // 粗一點
  noFill();
  
  for (let i = 0; i < 3; i++) {
    let phase = i * TWO_PI / 3; // 三條線互差 120 度
    beginShape();
    for (let y = height; y > growthY; y -= 10) {
      let x = centerX + sin(y * frequency + phase) * amplitude;
      vertex(x, y);
    }
    endShape();
  }

  // 繪製更大的葉子
  noStroke();
  let leafInterval = 380; // 些微減少樹葉間的間隔
  let leafCount = 0;
  const chineseNums = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
  
  let currentFoundHover = -1;

  // 起點下移並跳過第一個間隔，達成「沒有第一片樹葉」的效果
  for (let y = height - leafInterval; y > growthY; y -= leafInterval) {
    // 交替左右：leafCount 為偶數在右 (1)，奇數在左 (-1)
    let side = (leafCount % 2 === 0) ? 1 : -1; 
    let leafX = centerX + side * 65;
    let leafY = y + currentScrollY;

    // 碰撞偵測：判斷滑鼠是否在葉子上 (考慮旋轉後的範圍，這裡用距離簡化判斷)
    if (!isExpanded && dist(mouseX, mouseY, leafX, leafY) < 70) {
      currentFoundHover = leafCount;
    }
    
    push();
    translate(centerX, y);
    // 右側 (1): 逆時針旋轉使尖端向上（左下往右上）
    // 左側 (-1): 順時針旋轉使尖端向上（右下往左上）
    rotate(side === 1 ? -QUARTER_PI : QUARTER_PI); 
    
    fill(50, 205, 50);
    ellipse(side * 65, 0, 130, 60); // 繪製更大的橢圓形葉子

    // 繪製文字標籤
    fill(255); // 白色文字
    textAlign(CENTER, CENTER);
    textSize(22);
    let label = "第" + (chineseNums[leafCount] || leafCount) + "周";
    text(label, side * 65, 0);
    
    pop();
    leafCount++;
  }

  // 處理 Iframe 邏輯
  handleIframeInteraction(currentFoundHover);

  // 無限生長邏輯：移除限制，持續向上
  growthY -= 4; 

  pop();

  // 在左上角顯示操作提示
  fill(20, 80, 20); // 深綠色文字
  textAlign(LEFT, TOP);
  textSize(20);
  text("滑鼠移動到葉子上觀看，點選可執行", 20, 20);
}

function handleIframeInteraction(foundHover) {
  if (isExpanded) return; // 放大模式下不處理懸停邏輯

  if (foundHover !== hoveredIndex) {
    hoveredIndex = foundHover;
    
    // 如果離開葉子，移除 iframe
    if (hoveredIndex === -1 || !urls[hoveredIndex]) {
      if (iframeElement) {
        iframeElement.remove();
        iframeElement = null;
      }
    } else {
      // 如果移入有連結的葉子，生成小 iframe
      if (iframeElement) iframeElement.remove();
      iframeElement = createElement('iframe');
      iframeElement.attribute('src', urls[hoveredIndex]);
      iframeElement.style('border', '2px solid #228B22');
      iframeElement.style('border-radius', '10px');
      iframeElement.style('pointer-events', 'none'); // 懸停時不可點擊內部，避免干擾滑鼠事件
      iframeElement.size(250, 180);
    }
  }

  // 如果小視窗存在，更新其位置使其跟隨葉子移動
  if (iframeElement && !isExpanded) {
    let side = (hoveredIndex % 2 === 0) ? 1 : -1;
    let leafInterval = 380;
    let y = (height - leafInterval) - (hoveredIndex * leafInterval);
    iframeElement.position(width / 2 + (side * 140) - (side === -1 ? 250 : 0), y + currentScrollY - 90);
  }
}

function mousePressed() {
  if (hoveredIndex !== -1 && !isExpanded && urls[hoveredIndex]) {
    expandIframe();
  }
}

function expandIframe() {
  isExpanded = true;
  if (!iframeElement) return;

  // 在展開前重新設定 src 屬性，強制刷新 iframe 內容
  iframeElement.attribute('src', urls[hoveredIndex]);

  iframeElement.style('pointer-events', 'auto'); // 允許操作內部網頁
  iframeElement.size(width * 0.75, height * 0.75);
  iframeElement.position(width * 0.125, height * 0.125);
  iframeElement.style('box-shadow', '0 0 50px rgba(0,0,0,0.5)');
  
  // 生成關閉按鈕
  closeBtn = createButton('X');
  closeBtn.position(width * 0.125 + width * 0.75 - 40, height * 0.125 + 10);
  closeBtn.style('background', '#ff4444');
  closeBtn.style('color', 'white');
  closeBtn.style('border', 'none');
  closeBtn.style('border-radius', '50%');
  closeBtn.style('width', '30px');
  closeBtn.style('height', '30px');
  closeBtn.style('cursor', 'pointer');
  closeBtn.mousePressed(closeIframe);
}

function closeIframe() {
  if (iframeElement) {
    iframeElement.remove();
    iframeElement = null;
  }
  if (closeBtn) {
    closeBtn.remove();
    closeBtn = null;
  }
  isExpanded = false;
  hoveredIndex = -1;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (isExpanded && iframeElement) {
    iframeElement.size(width * 0.75, height * 0.75);
    iframeElement.position(width * 0.125, height * 0.125);
    closeBtn.position(width * 0.125 + width * 0.75 - 40, height * 0.125 + 10);
  }
}
