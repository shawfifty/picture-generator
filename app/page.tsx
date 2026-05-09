export default function Page() {
  return (
    <main className="app-shell">
      <div className="app-grid">
        <section className="panel hero-panel" aria-labelledby="hero-title">
          <div>
            <p className="hero-kicker">Forest Projector</p>
            <h1 className="hero-title" id="hero-title">森林放映机</h1>
          </div>
          <p className="hero-copy">
            上传一张照片，先保留原始记忆，再生成一版暖光、胶片颗粒和手绘柔边的幻想电影感图像。
          </p>
        </section>
        <section className="panel workspace-panel" aria-labelledby="workspace-title">
          <div className="workspace-heading">
            <h2 id="workspace-title">图片切换工作台</h2>
            <p>下一步会加入上传、mock AI 风格生成、原图和幻想胶片版对比。</p>
          </div>
        </section>
      </div>
    </main>
  );
}
