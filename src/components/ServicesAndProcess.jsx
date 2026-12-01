export default function ServicesAndProcess({ services, processSteps }) {
  return (
    <>
      <section className="section section--charcoal" id="services">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__tag">02</span> What We Do
              </p>
              <h2 className="section-title display">
                Motion &amp; stills, <span className="serif-italic">one lab</span>
              </h2>
            </div>
          </div>

          <div className="services-grid">
            {services.map((svc, idx) => (
              <article key={svc.title} className="service-card">
                <span className="service-card__num">
                  [ {String(idx + 1).padStart(2, '0')} ]
                </span>
                <h3 className="service-card__title">{svc.title}</h3>
                <p className="service-card__text">{svc.text}</p>
                {svc.points?.length > 0 && (
                  <ul className="tag-list">
                    {svc.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--stone" id="process">
        <div className="container">
          <div className="section-header">
            <div>
              <p className="eyebrow eyebrow--dark">
                <span className="eyebrow__tag">03</span> How It Works
              </p>
              <h2 className="section-title display">
                From brief to <span className="serif-italic">final cut</span>
              </h2>
            </div>
            <p className="section-lead">
              Four clear stages, zero agency bloat. You always know what happens next.
            </p>
          </div>

          <div className="process-grid">
            {processSteps.map((step, idx) => (
              <article key={step.title} className="step-card">
                <span className="step-card__num">
                  STEP {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="step-card__title">{step.title}</h3>
                <p className="step-card__text">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
