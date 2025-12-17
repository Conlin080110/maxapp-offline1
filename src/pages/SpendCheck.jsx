import { useMemo, useState } from "react";
import Page from "../components/Page.jsx";
import ResultCard from "../components/ResultCard.jsx";

function toNum(v) {
  const n = Number(String(v).replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : 0;
}
function fmt(n) {
  return n.toLocaleString("ko-KR");
}
function grade(ratio) {
  if (ratio <= 0) return { label: "—", sub: "값을 입력해줘", emoji: "🧠" };
  if (ratio <= 0.03) return { label: "여유 👍", sub: "부담 거의 없음", emoji: "🟢" };
  if (ratio <= 0.08) return { label: "괜찮음 👍", sub: "대부분 무리 없는 수준", emoji: "🟢" };
  if (ratio <= 0.15) return { label: "고민 ⚠️", sub: "필요한 지 다시 체크", emoji: "🟡" };
  if (ratio <= 0.25) return { label: "비추 ❌", sub: "다른 지출 영향 큼", emoji: "🟠" };
  return { label: "무리 ❌", sub: "지금은 안 사는 게 좋음", emoji: "🔴" };
}

export default function SpendCheck() {
  const [price, setPrice] = useState("");
  const [budget, setBudget] = useState("");
  const [mustBuy, setMustBuy] = useState(false);

  const p = useMemo(() => toNum(price), [price]);
  const b = useMemo(() => Math.max(0, toNum(budget)), [budget]);
  const ratio = useMemo(() => (b > 0 ? p / b : 0), [p, b]);
  const verdict = useMemo(() => grade(ratio), [ratio]);

  const message = useMemo(() => {
    if (!p || !b) return "가격과 월 가용금액을 입력해줘.";
    const pct = Math.round(ratio * 1000) / 10;
    if (mustBuy) return `필수 구매 체크됨. 그래도 월 가용금액의 약 ${pct}%야. 다른 지출 줄일 계획을 같이 세워!`;
    return `이 지출은 월 가용금액의 약 ${pct}%`;
  }, [p, b, ratio, mustBuy]);

  const copy = async () => {
    try {
      const pct = b > 0 ? Math.round(ratio * 1000) / 10 : 0;
      await navigator.clipboard.writeText(`사도 되나? 결과: ${verdict.label} (가격 ${fmt(p)}원 / 월 ${fmt(b)}원, ${pct}%)`);
      alert("복사했어요!");
    } catch {
      alert("복사 실패. 브라우저 권한을 확인해줘.");
    }
  };

  return (
    <Page title="사도 되나?">
      <div className="card">
        <div className="sectionTitle">입력</div>
        <div className="row">
          <label>가격</label>
          <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="numeric" placeholder="예: 59000" />
        </div>
        <div className="row">
          <label>월 가용금액</label>
          <input value={budget} onChange={(e) => setBudget(e.target.value)} inputMode="numeric" placeholder="예: 300000" />
        </div>

        <label className="toggle">
          <input type="checkbox" checked={mustBuy} onChange={(e) => setMustBuy(e.target.checked)} />
          <span>이건 필수 구매다</span>
        </label>

        <div className="muted" style={{ paddingTop: 4 }}>
          팁: ‘월 가용금액’은 용돈/월 자유지출/남는 돈 중 하나로 잡으면 돼.
        </div>
      </div>

      <ResultCard label={`${verdict.emoji} 판단`} value={verdict.label} sub={message} right={<button className="copyBtn" onClick={copy} type="button">복사</button>} />
    </Page>
  );
}
