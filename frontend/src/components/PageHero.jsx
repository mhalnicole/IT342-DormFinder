import React from 'react';

export default function PageHero({ title, subtitle, children, centered }) {
  let innerStyle = {
    maxWidth: 1100,
    margin: '0 auto',
    padding: '34px 24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20,
    flexWrap: 'wrap',
  };

  let actionStyle = {};

  if (centered) {
    innerStyle = {
      maxWidth: 760,
      margin: '0 auto',
      padding: '44px 24px',
      textAlign: 'center',
    };
    actionStyle = { marginTop: 20 };
  }

  return (
    <section className="page-hero">
      <div style={innerStyle}>
        <div>
          <h1 className="page-hero-title">{title}</h1>
          {subtitle && <p className="page-hero-subtitle">{subtitle}</p>}
        </div>
        {children && <div style={actionStyle}>{children}</div>}
      </div>
    </section>
  );
}
