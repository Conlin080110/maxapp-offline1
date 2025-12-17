import { useEffect, useMemo, useState } from "react";
import Page from "../components/Page.jsx";

const LS_KEY = "maxapp_checklist_v1";

function safeParse(s, fallback){
  try { const v = JSON.parse(s); return v ?? fallback; } catch { return fallback; }
}

export default function Checklist() {
  const [text, setText] = useState("");
  const [items, setItems] = useState([]); // {id, text, done, ts}

  useEffect(() => {
    const raw = localStorage.getItem(LS_KEY);
    const data = safeParse(raw, []);
    if (Array.isArray(data)) setItems(data);
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(items));
  }, [items]);

  const add = () => {
    const t = (text || "").trim();
    if (!t) return;
    const id = crypto?.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
    setItems([{ id, text: t, done: false, ts: Date.now() }, ...items]);
    setText("");
  };

  const toggle = (id) => setItems(items.map(x => x.id === id ? { ...x, done: !x.done } : x));
  const remove = (id) => setItems(items.filter(x => x.id !== id));
  const clearDone = () => {
    if (!confirm("완료된 항목을 모두 지울까?")) return;
    setItems(items.filter(x => !x.done));
  };

  const sorted = useMemo(() => {
    const undone = items.filter(x => !x.done);
    const done = items.filter(x => x.done).sort((a,b)=>b.ts-a.ts);
    return { undone, done };
  }, [items]);

  return (
    <Page title="체크리스트">
      <div className="card">
        <div className="sectionTitle">추가</div>
        <div className="row">
          <label>할 일</label>
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="예: 우산 챙기기 / 과제 제출"
            onKeyDown={(e) => { if (e.key === "Enter") add(); }}
          />
        </div>
        <div className="btnRow">
          <button className="primaryBtn" onClick={add} type="button">추가</button>
          <button className="secondaryBtn" onClick={clearDone} type="button">완료 삭제</button>
        </div>
      </div>

      <div className="card">
        <div className="sectionTitle">미완료 ({sorted.undone.length})</div>
        {sorted.undone.length === 0 ? (
          <div className="muted">미완료 항목이 없어요.</div>
        ) : (
          sorted.undone.map((x) => (
            <div className="todoRow" key={x.id}>
              <button className={"checkBtn " + (x.done ? "on" : "")} onClick={() => toggle(x.id)} type="button" aria-label="toggle">
                {x.done ? "✓" : ""}
              </button>
              <div className="todoText">{x.text}</div>
              <button className="miniBtn" onClick={() => remove(x.id)} type="button" title="삭제">✕</button>
            </div>
          ))
        )}
      </div>

      <div className="card">
        <div className="sectionTitle">완료 ({sorted.done.length})</div>
        {sorted.done.length === 0 ? (
          <div className="muted">아직 완료한 항목이 없어요.</div>
        ) : (
          sorted.done.map((x) => (
            <div className="todoRow done" key={x.id}>
              <button className={"checkBtn " + (x.done ? "on" : "")} onClick={() => toggle(x.id)} type="button" aria-label="toggle">
                {x.done ? "✓" : ""}
              </button>
              <div className="todoText">{x.text}</div>
              <button className="miniBtn" onClick={() => remove(x.id)} type="button" title="삭제">✕</button>
            </div>
          ))
        )}
      </div>
    </Page>
  );
}
