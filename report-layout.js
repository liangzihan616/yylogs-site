document.getElementById("report-content").innerHTML = `
<section class="overview" id="combat" aria-labelledby="overview-title">
        <div class="section-heading">
          <div><p class="section-kicker">COMBAT OVERVIEW</p><h2 id="overview-title">战斗总览</h2><p class="encounter-name">技能与 Buff 采用游戏内名称</p></div>
          <p class="sample-badge"><span></span> 虚构战斗演示</p>
        </div>
        <div class="stat-grid">
          <article class="stat glass">
            <span class="tile"><svg class="icon" aria-hidden="true"><use href="#i-trend"/></svg></span>
            <h3>总伤害</h3>
            <p class="stat-value">—</p>
            <p class="stat-note">全队累计伤害</p>
            
          </article>
          <article class="stat glass">
            <span class="tile"><svg class="icon" aria-hidden="true"><use href="#i-clock"/></svg></span>
            <h3>战斗时长</h3>
            <p class="stat-value">—</p>
            <p class="stat-note">从开战到目标被击败</p>
            
          </article>
          <article class="stat glass">
            <span class="tile"><svg class="icon" aria-hidden="true"><use href="#i-heart"/></svg></span>
            <h3>目标剩余血量</h3>
            <p class="stat-value"><span id="replay-hp">—</span> <small>%</small></p>
            <p class="stat-note">随回放时间变化</p>
            <svg viewBox="0 0 102 42" class="sparkline" id="hp-trend" aria-hidden="true"></svg>
          </article>
          <article class="stat glass">
            <span class="tile"><svg class="icon" aria-hidden="true"><use href="#i-users"/></svg></span>
            <h3>团队人数</h3>
            <p class="stat-value">—</p>
            <p class="stat-note">本场参战人数</p>
            
          </article>
        </div>
      </section>

      <section class="glass replay-bar" aria-label="战斗回放">
        <button class="icon-button replay-toggle" id="replay-toggle" type="button" aria-label="以 4 倍速播放战斗"><svg class="icon" aria-hidden="true"><use href="#i-play"/></svg></button>
        <div class="replay-track"><label for="replay-clock">战斗回放 <small>· 4×</small></label><input id="replay-clock" type="range" min="0" step="0.01" value="0"></div>
        <span class="replay-time"><strong id="replay-time"></strong><span id="replay-end"></span></span>
      </section>
      <div class="buff-grid">
        <section class="panel glass player-panel" aria-labelledby="buff-title">
          <header class="panel-header">
            <div class="heading-group"><span class="tile"><svg class="icon" aria-hidden="true"><use href="#i-layers"/></svg></span><div><h2 id="buff-title">玩家 Buff 追踪</h2><p>生效时间与覆盖范围</p></div></div>
            <label class="select-player"><span class="sr-only">选择玩家</span><select id="player-picker"></select><svg class="icon" aria-hidden="true"><use href="#i-chevron"/></svg></label>
          </header>
          <div class="timeline" id="buff-timeline"></div>
          <div class="timeline-key"><span><i></i>生效中</span><span><i></i>已结束</span><span class="timeline-reference"></span></div>
        </section>

        <section class="panel glass boss-panel" aria-labelledby="boss-title">
          <header class="panel-header">
            <div class="heading-group"><span class="tile"><svg class="icon" aria-hidden="true"><use href="#i-target"/></svg></span><div><h2 id="boss-title">目标 Debuff 状态</h2><p>查看当前生效的减益</p></div></div>
            <span class="soft-badge">剩余时间</span>
          </header>
          <ul class="boss-list" id="boss-list"></ul>
        </section>
      </div>

      <section class="panel glass dps-panel" id="players-dps" aria-labelledby="dps-title">
        <header class="panel-header chart-header">
          <div class="heading-group"><span class="tile"><svg class="icon" aria-hidden="true"><use href="#i-wave"/></svg></span><div><h2 id="dps-title">玩家 DPS 曲线</h2><p>每 5 秒统计平均 DPS，竖线标记当前回放时间</p></div></div>
          <div class="line-legend" id="line-legend" aria-label="可见玩家"></div>
        </header>
        <figure class="dps-figure">
          <span class="unit-label" aria-hidden="true">DPS</span>
          <div class="dps-chart" id="dps-chart">
            <svg class="dps-svg" id="dps-svg" aria-hidden="true"></svg>
            <input class="dps-probe" id="dps-probe" type="range" min="0" max="21" value="11" aria-label="查看各时间点的 DPS" aria-describedby="probe-hint">
            <div class="chart-tooltip glass" id="chart-tooltip" hidden></div>
          </div>
          <figcaption id="probe-hint">悬停、触摸图表或使用方向键查看各时间点的 DPS。</figcaption>
        </figure>
      </section>

      <section class="panel glass skill-panel" id="skills" aria-labelledby="skills-title">
        <header class="panel-header">
          <div class="heading-group"><span class="tile"><svg class="icon" aria-hidden="true"><use href="#i-pie"/></svg></span><div><h2 id="skills-title">技能伤害占比</h2><p>各技能对团队输出的贡献</p></div></div>
          <span class="soft-badge">全队合计</span>
        </header>
        <div class="skill-layout">
          <div class="donut-wrap">
            <svg class="donut" id="skills-donut" viewBox="0 0 220 220" role="img" aria-labelledby="ring-title ring-desc"><title id="ring-title">技能伤害环形图</title><desc id="ring-desc">演示中伤害最高的五项技能及其他伤害，占比见列表。</desc></svg>
            <div class="donut-center" aria-live="polite"><span id="donut-label">总 DPS</span><strong id="donut-value">—</strong></div>
          </div>
          <div class="skill-table">
            <div class="skill-table-head"><span>技能</span><span>伤害占比</span></div>
            <div id="skill-legend" class="skill-legend" role="group" aria-label="技能列表"></div>
          </div>
        </div>
      </section>
`;
