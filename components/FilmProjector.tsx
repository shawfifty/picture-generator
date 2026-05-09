export function FilmProjector() {
  return (
    <div className="projector-art" aria-hidden="true">
      <div className="projector-beam" />
      <div className="forest-line forest-line--back" />
      <div className="forest-line forest-line--front" />
      <div className="projector-box">
        <span className="projector-reel projector-reel--one" />
        <span className="projector-reel projector-reel--two" />
      </div>
    </div>
  );
}
