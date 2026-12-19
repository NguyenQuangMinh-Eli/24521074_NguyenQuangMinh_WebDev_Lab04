export default function ShowData({ data }) {
  if (!data) return null;

  return (
    <section className="show-data-card" aria-label="Submitted appeal inspector">
      <h3>Submitted Appeal Record</h3>
      <dl className="json-inspector" data-testid="show-data-inspector">
        {Object.entries(data).map(([key, val]) => (
          <div key={key} className="data-row">
            <dt>{key}</dt>
            <dd>{String(val)}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
