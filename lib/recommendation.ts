export type Purpose = "gaming" | "work" | "undecided";
export type UsageLevel = "light" | "medium" | "heavy";
export type UndecidedLevel = "light" | "balanced" | "long-term";
export type Budget = "lt100" | "lt150" | "lt200" | "gte200";
export type Portability = "daily" | "sometimes" | "desktop";
export type DesignPreference = "simple" | "premium" | "gaming";

export type RecommendationInput = {
  purpose: Purpose;
  usageLevel: UsageLevel | UndecidedLevel;
  budget: Budget;
  portability: Portability;
  designPreference: DesignPreference;
};

export type RecommendationResult = {
  deviceType: "laptop" | "desktop";
  productLine: string;
  cpu: string;
  gpu: string;
  ram: string;
  storage: string;
  reason: string;
  limitations: string[];
  warning?: string;
};

const budgetRank: Record<Budget, number> = {
  lt100: 0,
  lt150: 1,
  lt200: 2,
  gte200: 3
};

const gpuBudgetNeed: Record<string, number> = {
  "RTX 5060 Ti": 1,
  "RX 9060 XT": 2,
  "RTX 5070 Ti": 3
};

const gpuDowngradePath: Record<string, string | null> = {
  "RTX 5070 Ti": "RX 9060 XT",
  "RX 9060 XT": "RTX 5060 Ti",
  "RTX 5060 Ti": null
};

function resolveLaptopLine(designPreference: DesignPreference): string {
  if (designPreference === "simple") {
    return "HP OmniBook";
  }
  if (designPreference === "premium") {
    return "MacBook Air";
  }
  return "HP Victus";
}

function resolveLaptopReason(input: RecommendationInput, productLine: string): string {
  const purposeText =
    input.purpose === "gaming"
      ? "持ち運び前提でもゲーム用途をこなせる"
      : input.purpose === "work"
        ? "作業用途に必要な安定性と携帯性を両立できる"
        : "用途未確定でも外に持ち出せる汎用性が高い";

  return `${purposeText}ため、${productLine} 系のモバイルノートを推奨します。16GB RAM を基準にしているので、日常用途から中程度の作業まで無理なく対応できます。`;
}

function resolveLaptopLimitations(input: RecommendationInput): string[] {
  if (input.purpose === "gaming") {
    return [
      "重量級タイトルを高画質・高フレームレートで安定させるには限界があります。",
      "将来的なGPU交換や大幅な拡張は想定しづらい構成です。"
    ];
  }

  if (input.purpose === "work" && input.usageLevel === "heavy") {
    return [
      "4K動画編集や長時間レンダリングでは処理時間が長くなりやすいです。",
      "高負荷時は排熱と騒音が増えやすく、据え置きワークステーションには劣ります。"
    ];
  }

  return [
    "本格的な3Dゲームや重いクリエイティブ作業には余裕が少ないです。",
    "メモリやストレージ増設の自由度はデスクトップより限定されます。"
  ];
}

function resolveDesktopConfig(input: RecommendationInput): RecommendationResult {
  if (input.purpose !== "gaming") {
    const workHeavy = input.purpose === "work" && input.usageLevel === "heavy";
    return {
      deviceType: "desktop",
      productLine: workHeavy ? "Creator Desktop" : "Balanced Desktop",
      cpu: workHeavy ? "Ryzen 7 9700X" : "Ryzen 5 9600X",
      gpu: workHeavy ? "RTX 5060 Ti" : "Integrated / Entry GPU",
      ram: workHeavy ? "32GB DDR5" : "16GB DDR5",
      storage: workHeavy ? "1TB NVMe SSD" : "512GB NVMe SSD",
      reason: workHeavy
        ? "据え置き前提なら動画編集のような重めの作業でも、ノートより冷却と拡張性を確保しやすいためです。"
        : "持ち運び不要なら、日常用途や学習用途で十分な性能を低めの予算で確保しやすいためです。",
      limitations: workHeavy
        ? [
            "4K素材の本格編集や多数のエフェクトでは、さらに上位GPUや大容量メモリが欲しくなる可能性があります。",
            "持ち運びはできず、モニターや周辺機器も別途必要です。"
          ]
        : [
            "外出先利用には向かず、設置スペースが必要です。",
            "3Dゲームや重いクリエイティブ作業には追加のGPU強化が必要になる場合があります。"
          ]
    };
  }

  let gpu = "RTX 5060 Ti";
  if (input.usageLevel === "medium") {
    gpu = "RX 9060 XT";
  }
  if (input.usageLevel === "heavy") {
    gpu = "RTX 5070 Ti";
  }

  const originalGpu = gpu;
  let warning: string | undefined;
  while (gpuBudgetNeed[gpu] > budgetRank[input.budget] && gpuDowngradePath[gpu]) {
    gpu = gpuDowngradePath[gpu] as string;
  }
  if (gpuBudgetNeed[gpu] > budgetRank[input.budget]) {
    warning = "予算内では要求に対して十分なGPUを確保しにくいため、画質や快適さの妥協が必要です。";
  } else if (gpu !== originalGpu) {
    warning = `予算に合わせてGPUを ${originalGpu} から ${gpu} に調整しています。`;
  }

  const cpu = input.usageLevel === "heavy" ? "Ryzen 7 9800X3D" : "Ryzen 7 9700X";
  const limitations =
    input.usageLevel === "heavy"
      ? [
          "4K最高設定やレイトレーシング重視では、さらに上位GPUが欲しくなる可能性があります。",
          "モニターや周辺機器を含めると総額はさらに上がります。"
        ]
      : [
          "重いAAAタイトルを常に最高設定で遊ぶには余裕が足りない場合があります。",
          "持ち運びは現実的ではなく、設置スペースも必要です。"
        ];

  return {
    deviceType: "desktop",
    productLine: "Custom Desktop",
    cpu,
    gpu,
    ram: "32GB DDR5",
    storage: "1TB NVMe SSD",
    reason:
      input.usageLevel === "heavy"
        ? "据え置き前提なので、重いゲームを優先したCPU/GPU構成を組みやすく、拡張性も確保できます。"
        : "据え置き運用ならノートより性能単価が良く、将来のパーツ交換もしやすいためです。",
    limitations,
    warning
  };
}

function resolveLaptopConfig(input: RecommendationInput): RecommendationResult {
  const productLine = resolveLaptopLine(input.designPreference);
  const cpu = productLine === "MacBook Air" ? "Apple M-series" : "Core Ultra 5 / Ryzen AI 5";
  const gpu =
    input.purpose === "gaming"
      ? "Integrated / Entry Laptop GPU"
      : "Integrated Graphics";

  return {
    deviceType: "laptop",
    productLine,
    cpu,
    gpu,
    ram: "16GB",
    storage: "512GB SSD",
    reason: resolveLaptopReason(input, productLine),
    limitations: resolveLaptopLimitations(input),
    warning:
      input.budget === "lt100"
        ? "10万円未満だと、希望デザインやメモリ容量を維持したまま選べるモデルがかなり限られます。"
        : undefined
  };
}

export function getRecommendation(input: RecommendationInput): RecommendationResult {
  const deviceType = input.portability === "desktop" ? "desktop" : "laptop";
  return deviceType === "desktop" ? resolveDesktopConfig(input) : resolveLaptopConfig(input);
}
