/* Fictional encounter. Only the skill and effect names are taken from the game. */
const combat = (() => {
  const seconds = 110;
  const bucketSeconds = 5;
  const times = Array.from({ length: seconds / bucketSeconds }, (_, i) => (i + .5) * bucketSeconds);
  // Each DPS value is the average over one 5-second bucket, in thousands.
  const players = [
    {
      name: "队员 1", color: "#397cb7", style: "",
      values: [82, 116, 148, 223, 184, 116, 93, 141, 236, 202, 150, 109, 88, 72, 122, 172, 245, 216, 167, 142, 204, 156],
      buffs: [
        ["飞隼", "layers", "blue", [[2, 18, false], [21, 52, false], [54, 67, false], [72, 97, false], [101, 110, true]]],
        ["开物·火", "layers", "cyan", [[3, 33, false], [39, 69, false], [76, 106, false]]],
        ["火·特殊", "layers", "blue", [[3, 43, false], [44, 84, false], [86, 110, true]]],
        ["月引", "layers", "cyan", [[14, 19, false], [40, 45, false], [80, 85, false], [102, 107, false]]]
      ]
    },
    {
      name: "队员 2", color: "#30858b", style: "7 4",
      values: [56, 76, 124, 178, 137, 92, 102, 155, 176, 198, 143, 81, 74, 55, 108, 138, 176, 193, 136, 101, 159, 124],
      buffs: [
        ["易水", "layers", "blue", [[5, 29, false], [32, 47, false], [49, 57, false], [68, 92, false], [97, 110, true]]],
        ["开物·火", "layers", "cyan", [[1, 31, false], [34, 64, false], [71, 101, false]]],
        ["春雷", "layers", "blue", [[8, 20, false], [29, 41, false], [46, 58, false], [75, 87, false], [94, 106, false]]],
        ["火·特殊", "layers", "cyan", [[1, 41, false], [45, 85, false], [90, 110, true]]]
      ]
    },
    {
      name: "队员 3", color: "#6c8fc1", style: "2 4",
      values: [29, 53, 86, 93, 118, 79, 71, 110, 166, 105, 104, 72, 63, 59, 70, 121, 133, 152, 98, 89, 118, 98],
      buffs: [
        ["开物·火", "layers", "blue", [[4, 34, false], [38, 68, false], [76, 106, false]]],
        ["火·特殊", "layers", "cyan", [[4, 44, false], [48, 88, false], [92, 110, true]]],
        ["月引", "layers", "blue", [[11, 16, false], [36, 41, false], [54, 59, false], [80, 85, false], [100, 105, false]]],
        ["春雷", "layers", "cyan", [[14, 26, false], [36, 48, false], [58, 70, false], [83, 95, false], [98, 110, false]]]
      ]
    },
    {
      name: "队员 4", color: "#717cca", style: "10 4",
      values: [38, 58, 72, 105, 88, 54, 62, 75, 112, 87, 67, 58, 48, 62, 70, 102, 84, 119, 89, 67, 105, 79],
      buffs: [
        ["酣饮", "layers", "blue", [[8, 18, false], [31, 41, false], [56, 66, false], [80, 90, false], [98, 108, false]]],
        ["倾觞", "layers", "cyan", [[15, 25, false], [38, 52, false], [63, 72, false], [86, 96, false], [102, 110, true]]],
        ["易水", "layers", "blue", [[3, 22, false], [27, 47, false], [59, 67, false], [75, 96, false], [100, 110, true]]],
        ["养心", "layers", "cyan", [[6, 12, false], [22, 28, false], [33, 39, false], [63, 69, false], [82, 88, false]]]
      ]
    },
    {
      name: "队员 5", color: "#3f879f", style: "10 3 2 3",
      values: [12, 19, 34, 37, 23, 16, 31, 25, 54, 47, 28, 22, 11, 16, 24, 28, 38, 51, 31, 20, 43, 35],
      buffs: [
        ["凝心", "layers", "blue", [[5, 20, false], [24, 38, false], [41, 53, false], [57, 74, false], [79, 98, false], [101, 110, true]]],
        ["养心", "layers", "cyan", [[9, 15, false], [26, 32, false], [35, 41, false], [49, 55, false], [69, 75, false], [82, 88, false], [97, 103, false]]],
        ["易水", "layers", "blue", [[3, 20, false], [26, 43, false], [48, 56, false], [62, 78, false], [84, 110, true]]],
        ["开物·毒", "layers", "cyan", [[6, 36, false], [41, 71, false], [79, 109, false]]]
      ]
    }
  ];
  const boss = [
    { name: "真气失衡", spans: [[12, 27, false], [42, 57, false], [73, 88, false], [97, 110, true]] },
    { name: "离猎", spans: [[19, 39, false], [47, 67, false], [78, 98, false]] },
    { name: "步乱", spans: [[24, 44, false], [51, 71, false], [83, 103, false]] },
    { name: "暗灼", spans: [[10, 13.9, false], [32, 35.9, false], [43, 46.9, false], [65, 68.9, false], [82, 85.9, false], [103, 106.9, false]] },
    { name: "气竭层数标记", spans: [[16, 17.8, false], [45, 47, false], [81, 82.6, false], [105, 106.8, false]] }
  ];
  const skills = [
    { name: "爆血", icon: "zap", share: 23.5, color: "#3976ad" },
    { name: "无以为家", icon: "zap", share: 18.5, color: "#558ac1" },
    { name: "不谢花", icon: "zap", share: 15.5, color: "#73a3d2" },
    { name: "饮龙·酩酊", icon: "zap", share: 8.5, color: "#8cb4dc" },
    { name: "碧血·酩酊", icon: "zap", share: 6.5, color: "#9fc5e7" },
    { name: "其他伤害", icon: "layers", share: 27.5, color: "#bddaf2" }
  ];

  // Totals and the target's remaining HP use the same damage as the DPS chart.
  const damageByBucket = times.map((_, index) =>
    bucketSeconds * 1000 * players.reduce((sum, player) => sum + player.values[index], 0));
  const totalDamage = damageByBucket.reduce((sum, damage) => sum + damage, 0);
  let remaining = totalDamage;
  const hpTrend = [100, ...damageByBucket.map((damage) => (remaining -= damage) * 100 / totalDamage)];

  return {
    seconds, battleSeconds: seconds, snapshot: 34, totalDamage, teamDps: totalDamage / seconds,
    bossHp: hpTrend.at(-1), hpTrend, times, players, boss, skills
  };
})();
