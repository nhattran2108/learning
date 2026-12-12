/* So khớp chuỗi con chung dài nhất (LCS) – trả về các cặp chỉ số [i, j] khớp nhau. */
(function (root) {
  'use strict';

  function lcsPairs(a, b, eq) {
    eq = eq || function (x, y) { return x === y; };
    const n = a.length, m = b.length;
    const dp = [];
    for (let i = 0; i <= n; i++) dp.push(new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = eq(a[i], b[j]) ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const pairs = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (eq(a[i], b[j])) { pairs.push([i, j]); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
      else j++;
    }
    return pairs;
  }

  const ZhDiff = { lcsPairs: lcsPairs };
  if (typeof module === 'object' && module.exports) module.exports = ZhDiff;
  else root.ZhDiff = ZhDiff;
})(this);
