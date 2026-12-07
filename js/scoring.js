// 流行年齡推算
// 核心假設（記憶窗口）：流行期間落在 8–22 歲之間的流行元素最容易被認得。
// 做法：對每個可能的出生年計算「產生這組作答」的可能性，取後驗平均。
(function (root) {
  const MIN_AGE = 12;
  const MAX_AGE = 65;
  const WINDOW = [8, 22];

  // 某年發生的流行元素，對「當時 a 歲」的人來說被認得的機率
  function recognizeProbAtAge(a) {
    if (a < 0) return 0.05; // 出生前：多半只能靠重播或長輩
    if (a < WINDOW[0]) return 0.35; // 太小，印象模糊
    if (a <= WINDOW[1]) return 0.9; // 記憶窗口
    return 0.4; // 成年後：聽過但不一定接觸
  }

  // 情境題：選項和「當時 a 歲」的契合程度
  function scenarioAffinityAtAge(a) {
    if (a < 0) return 0.02;
    if (a >= WINDOW[0] && a <= WINDOW[1]) return 1;
    return 0.1;
  }

  function averageOverPeriod(period, birthYear, fn) {
    let sum = 0;
    let n = 0;
    for (let y = period[0]; y <= period[1]; y++) {
      sum += fn(y - birthYear);
      n++;
    }
    return sum / n;
  }

  // 單一題目在指定出生年下的對數可能性
  function logLikelihood(question, answer, birthYear) {
    if (question.type === "recognize") {
      const p = averageOverPeriod(question.period, birthYear, recognizeProbAtAge);
      return Math.log(answer === true ? p : 1 - p);
    }
    const affinities = question.options.map((o) =>
      averageOverPeriod(o.period, birthYear, scenarioAffinityAtAge)
    );
    const total = affinities.reduce((s, v) => s + v, 0);
    const idx = question.options.findIndex((o) => o.key === answer);
    return Math.log(affinities[idx] / total);
  }

  // answers: { [questionId]: true | false | "a".."d" }
  function estimate(questions, answers, currentYear) {
    const answered = questions.filter((q) => answers[q.id] !== undefined);
    const recognize = answered.filter((q) => q.type === "recognize");
    if (recognize.length > 0) {
      const yes = recognize.filter((q) => answers[q.id] === true).length;
      if (yes === recognize.length) return { kind: "allYes" };
      if (yes === 0) return { kind: "allNo" };
    }

    const births = [];
    for (let b = currentYear - MAX_AGE; b <= currentYear - MIN_AGE; b++) births.push(b);
    const logs = births.map((b) =>
      answered.reduce((s, q) => s + logLikelihood(q, answers[q.id], b), 0)
    );
    const maxLog = Math.max(...logs);
    const weights = logs.map((l) => Math.exp(l - maxLog));
    const total = weights.reduce((s, w) => s + w, 0);
    const meanBirth = births.reduce((s, b, i) => s + b * weights[i], 0) / total;
    const age = Math.min(MAX_AGE, Math.max(MIN_AGE, Math.round(currentYear - meanBirth)));
    return { kind: "age", age };
  }

  // 除錯用：拿掉某一題後的推算結果，用來看每題對結果的影響
  function contributions(questions, answers, currentYear) {
    const full = estimate(questions, answers, currentYear);
    return questions.map((q) => {
      const rest = Object.assign({}, answers);
      delete rest[q.id];
      const without = estimate(questions, rest, currentYear);
      const delta =
        full.kind === "age" && without.kind === "age" ? full.age - without.age : null;
      return { id: q.id, answer: answers[q.id], without, delta };
    });
  }

  const Scoring = { estimate, contributions, MIN_AGE, MAX_AGE };
  if (typeof module !== "undefined" && module.exports) module.exports = Scoring;
  else root.Scoring = Scoring;
})(typeof window !== "undefined" ? window : globalThis);
