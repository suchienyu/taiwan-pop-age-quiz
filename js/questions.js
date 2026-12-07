// 題庫 v0.1，內容來源：docs/question-bank-draft.md
// period: [起, 迄] 代表在台灣最盛行的年份區間
(function (root) {
  const QUESTIONS = [
    {
      id: 1,
      type: "recognize",
      category: "卡通",
      text: "你看過《灌籃高手》嗎？",
      period: [1995, 2002],
    },
    {
      id: 2,
      type: "scenario",
      category: "生活",
      text: "小時候放學後，你最常做什麼？",
      options: [
        { key: "a", text: "去柑仔店買零食、看布袋戲", period: [1975, 1990] },
        { key: "b", text: "租漫畫、打紅白機或大型電玩", period: [1988, 2000] },
        { key: "c", text: "去網咖、經營無名小站", period: [2000, 2010] },
        { key: "d", text: "滑手機、看 YouTube", period: [2012, 2025] },
      ],
    },
    {
      id: 3,
      type: "recognize",
      category: "網路用語",
      text: "你聽過或用過「是在哈囉」嗎？",
      period: [2020, 2023],
    },
    {
      id: 4,
      type: "recognize",
      category: "綜藝",
      text: "你看過《五燈獎》嗎？",
      period: [1980, 1995],
    },
    {
      id: 5,
      type: "scenario",
      category: "音樂",
      text: "你第一次「擁有自己的音樂」是用什麼聽？",
      options: [
        { key: "a", text: "錄音帶、卡帶隨身聽", period: [1978, 1995] },
        { key: "b", text: "CD、CD 隨身聽", period: [1993, 2005] },
        { key: "c", text: "MP3 隨身聽、下載音樂", period: [2003, 2012] },
        { key: "d", text: "手機串流（KKBOX、Spotify、YouTube）", period: [2012, 2025] },
      ],
    },
    {
      id: 6,
      type: "recognize",
      category: "遊戲",
      text: "你玩過《楓之谷》嗎？",
      period: [2005, 2010],
    },
    {
      id: 7,
      type: "recognize",
      category: "零食",
      text: "你吃過「健素糖」嗎？",
      period: [1970, 1990],
    },
    {
      id: 8,
      type: "scenario",
      category: "生活",
      text: "你學生時期拍照記錄生活，主要用什麼？",
      options: [
        { key: "a", text: "底片相機，拍完拿去沖洗", period: [1975, 1998] },
        { key: "b", text: "拍貼機、即可拍", period: [1995, 2005] },
        { key: "c", text: "數位相機，拍完上傳部落格", period: [2003, 2011] },
        { key: "d", text: "手機拍照，發 IG 或限時動態", period: [2012, 2025] },
      ],
    },
    {
      id: 9,
      type: "recognize",
      category: "流行歌",
      text: "你聽過田馥甄的〈小幸運〉嗎？",
      period: [2015, 2017],
    },
    {
      id: 10,
      type: "recognize",
      category: "通訊工具",
      text: "你用過 B.B.Call（呼叫器）嗎？",
      period: [1990, 1998],
    },
  ];

  if (typeof module !== "undefined" && module.exports) module.exports = QUESTIONS;
  else root.QUESTIONS = QUESTIONS;
})(typeof window !== "undefined" ? window : globalThis);
