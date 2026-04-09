"use client";

import { useState } from "react";
import type {
  Budget,
  DesignPreference,
  Portability,
  Purpose,
  RecommendationInput
} from "@/lib/recommendation";
import { getRecommendation } from "@/lib/recommendation";

type UsageOption = {
  value: RecommendationInput["usageLevel"];
  label: string;
};

const purposeOptions: Array<{ value: Purpose; label: string }> = [
  { value: "gaming", label: "Gaming" },
  { value: "work", label: "Work/School" },
  { value: "undecided", label: "Not decided" }
];

const usageOptionsByPurpose: Record<Purpose, UsageOption[]> = {
  gaming: [
    { value: "light", label: "Light (Valorant, Genshin)" },
    { value: "medium", label: "Medium (Apex, FF14)" },
    { value: "heavy", label: "Heavy (AAA games)" }
  ],
  work: [
    { value: "light", label: "Light (browser, docs)" },
    { value: "medium", label: "Medium (programming)" },
    { value: "heavy", label: "Heavy (video editing)" }
  ],
  undecided: [
    { value: "light", label: "Light" },
    { value: "balanced", label: "Balanced" },
    { value: "long-term", label: "Long-term use" }
  ]
};

const budgetOptions: Array<{ value: Budget; label: string }> = [
  { value: "lt100", label: "<100k yen" },
  { value: "lt150", label: "<150k yen" },
  { value: "lt200", label: "<200k yen" },
  { value: "gte200", label: "200k+ yen" }
];

const portabilityOptions: Array<{ value: Portability; label: string }> = [
  { value: "daily", label: "Daily carry" },
  { value: "sometimes", label: "Sometimes" },
  { value: "desktop", label: "Desktop only" }
];

const designOptions: Array<{ value: DesignPreference; label: string }> = [
  { value: "simple", label: "Simple" },
  { value: "premium", label: "Premium" },
  { value: "gaming", label: "Gaming style" }
];

export function RecommendationForm() {
  const [purpose, setPurpose] = useState<Purpose>("gaming");
  const [usageLevel, setUsageLevel] = useState<RecommendationInput["usageLevel"]>("light");
  const [budget, setBudget] = useState<Budget>("lt150");
  const [portability, setPortability] = useState<Portability>("sometimes");
  const [designPreference, setDesignPreference] = useState<DesignPreference>("simple");

  const usageOptions = usageOptionsByPurpose[purpose];

  const recommendation = getRecommendation({
    purpose,
    usageLevel,
    budget,
    portability,
    designPreference
  });

  return (
    <div className="page-shell">
      <section className="hero">
        <p className="eyebrow">PC Configuration Advisor</p>
        <h1>入力条件から、買うべきPC構成を即決する。</h1>
        <p className="hero-copy">
          用途、予算、持ち運び方、見た目の好みを選ぶと、ルールベースで妥当な構成を返します。
        </p>
      </section>

      <div className="content-grid">
        <section className="panel form-panel">
          <div className="panel-heading">
            <h2>Input</h2>
            <p>フォームを変更すると結果がすぐ更新されます。</p>
          </div>

          <label className="field">
            <span>Purpose</span>
            <select
              value={purpose}
              onChange={(event) => {
                const nextPurpose = event.target.value as Purpose;
                setPurpose(nextPurpose);
                setUsageLevel(usageOptionsByPurpose[nextPurpose][0].value);
              }}
            >
              {purposeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Usage level</span>
            <select
              value={usageLevel}
              onChange={(event) =>
                setUsageLevel(event.target.value as RecommendationInput["usageLevel"])
              }
            >
              {usageOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Budget</span>
            <select value={budget} onChange={(event) => setBudget(event.target.value as Budget)}>
              {budgetOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Portability</span>
            <select
              value={portability}
              onChange={(event) => setPortability(event.target.value as Portability)}
            >
              {portabilityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="field">
            <span>Design preference</span>
            <select
              value={designPreference}
              onChange={(event) => setDesignPreference(event.target.value as DesignPreference)}
            >
              {designOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </section>

        <section className="panel result-panel">
          <div className="panel-heading">
            <h2>Recommendation</h2>
            <p>要求仕様に沿った構成と注意点を表示します。</p>
          </div>

          <div className="result-card">
            <div className="result-topline">
              <span className="badge">{recommendation.deviceType}</span>
              <strong>{recommendation.productLine}</strong>
            </div>

            <dl className="spec-grid">
              <div>
                <dt>CPU</dt>
                <dd>{recommendation.cpu}</dd>
              </div>
              <div>
                <dt>GPU</dt>
                <dd>{recommendation.gpu}</dd>
              </div>
              <div>
                <dt>RAM</dt>
                <dd>{recommendation.ram}</dd>
              </div>
              <div>
                <dt>Storage</dt>
                <dd>{recommendation.storage}</dd>
              </div>
            </dl>

            <div className="result-section">
              <h3>Reason</h3>
              <p>{recommendation.reason}</p>
            </div>

            <div className="result-section">
              <h3>Limitations</h3>
              <ul>
                {recommendation.limitations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            {recommendation.warning ? (
              <div className="warning-box">
                <h3>Budget warning</h3>
                <p>{recommendation.warning}</p>
              </div>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
