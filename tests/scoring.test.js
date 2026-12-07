// 執行：node tests/scoring.test.js
// 用幾種典型作答模擬不同世代，確認推算結果落在合理範圍。
const assert = require("assert");
const QUESTIONS = require("../js/questions.js");
const Scoring = require("../js/scoring.js");

const YEAR = 2026;
let failed = 0;

function check(name, answers, [lo, hi]) {
  const r = Scoring.estimate(QUESTIONS, answers, YEAR);
  const ok = r.kind === "age" && r.age >= lo && r.age <= hi;
  console.log(`${ok ? "✓" : "✗"} ${name}：${r.kind === "age" ? r.age + " 歲" : r.kind}（預期 ${lo}–${hi}）`);
  if (!ok) failed++;
}

// 題號：1 灌籃 2 放學 3 是在哈囉 4 五燈獎 5 音樂 6 楓之谷 7 健素糖 8 拍照 9 小幸運 10 BB.Call
check(
  "五年級生（約 1965 年生）",
  { 1: false, 2: "a", 3: false, 4: true, 5: "a", 6: false, 7: true, 8: "a", 9: false, 10: true },
  [50, 65]
);
check(
  "六年級生（約 1978 年生）",
  { 1: true, 2: "b", 3: false, 4: true, 5: "a", 6: false, 7: true, 8: "a", 9: true, 10: true },
  [42, 54]
);
check(
  "七年級生（約 1988 年生）",
  { 1: true, 2: "b", 3: false, 4: false, 5: "b", 6: true, 7: false, 8: "b", 9: true, 10: false },
  [32, 42]
);
check(
  "八年級生（約 1995 年生）",
  { 1: true, 2: "c", 3: true, 4: false, 5: "c", 6: true, 7: false, 8: "c", 9: true, 10: false },
  [25, 35]
);
check(
  "國中生（約 2012 年生）",
  { 1: false, 2: "d", 3: true, 4: false, 5: "d", 6: false, 7: false, 8: "d", 9: false, 10: false },
  [12, 20]
);

const allYes = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.type === "recognize" ? true : "a"]));
assert.strictEqual(Scoring.estimate(QUESTIONS, allYes, YEAR).kind, "allYes");
const allNo = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.type === "recognize" ? false : "d"]));
assert.strictEqual(Scoring.estimate(QUESTIONS, allNo, YEAR).kind, "allNo");
console.log("✓ 全部認得／全部不認得會回傳特別結果");

if (failed) {
  console.error(`${failed} 個案例不符預期`);
  process.exit(1);
}
