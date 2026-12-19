import { useMemo } from 'react';
import { useParams } from 'react-router';
import { computeDisproportionalityMatrix, PLAYER_DOSSIERS } from './dossierData.js';
import { AppealFormProvider, useAppealForm } from './AppealFormContext.jsx';
import AppealInputField from './AppealInputField.jsx';
import ShowData from './ShowData.jsx';
import { useAppealSlaTimer } from './useAppealSlaTimer.js';

function AppealFormBody() {
  const { isValid, handleSubmit, submittedData } = useAppealForm();

  return (
    <div className="appeal-panel">
      <form className="appeal-form" onSubmit={handleSubmit} noValidate>
        <h3>Formal Fair-Play Appeal</h3>
        <AppealInputField
          name="matchId"
          label="Match ID"
          placeholder="e.g. PGC-2026-M08"
        />
        <AppealInputField
          name="appealReason"
          label="Appeal Reason"
          multiline
          placeholder="Describe replay timestamps and supporting facts (min 20 chars)..."
        />
        <AppealInputField
          name="evidenceUrl"
          label="Evidence URL"
          type="url"
          placeholder="https://tribunal.example.com/evidence/..."
        />
        <AppealInputField
          name="confirmAccuracy"
          label="Confirm evidence accuracy"
          type="checkbox"
        />
        <button type="submit" className="submit-btn" disabled={!isValid}>
          Submit Appeal
        </button>
      </form>
      <ShowData data={submittedData} />
    </div>
  );
}

export default function DossierView() {
  const { playerID } = useParams();
  const normalizedId = (playerID ?? '').toLowerCase();
  const dossier = PLAYER_DOSSIERS[normalizedId];

  // Derived disproportionality matrix computed synchronously during render
  const matrix = useMemo(() => computeDisproportionalityMatrix(dossier), [dossier]);

  // Absolute deadline timestamp per dossier
  const deadlineMs = useMemo(() => {
    const hours = dossier?.slaDurationHours ?? 48;
    return Date.now() + hours * 3600 * 1000;
  }, [dossier]);

  const sla = useAppealSlaTimer(deadlineMs);

  if (!dossier) {
    return (
      <div role="alert" className="tribunal-alert">
        404: Dossier for player &ldquo;{playerID}&rdquo; not found. Select Himass or TanVuu.
      </div>
    );
  }

  return (
    <article className="dossier-card">
      <header className="dossier-header">
        <div>
          <p className="dossier-case-code">{dossier.caseCode}</p>
          <h2>{dossier.name} — {dossier.team}</h2>
          <p className="dossier-allegation">{dossier.allegation}</p>
        </div>
        <div className="sla-box" aria-live="polite">
          <span className="sla-label">Appeal SLA Remaining</span>
          <strong className="sla-timer">{sla.formatted}</strong>
        </div>
      </header>

      <section className="matrix-section" aria-label="Disproportionality matrix">
        <h3>Disproportionality Derived Matrix</h3>
        <dl className="matrix-grid" data-testid="disproportionality-matrix">
          <div>
            <dt>Baseline Precedent</dt>
            <dd>{matrix.baselineMatches} match(es)</dd>
          </div>
          <div>
            <dt>Issued Penalty</dt>
            <dd>{matrix.issuedMatches} match(es)</dd>
          </div>
          <div>
            <dt>Ratio</dt>
            <dd>{matrix.disproportionalityRatio}</dd>
          </div>
          <div>
            <dt>Severity Tier</dt>
            <dd>{matrix.severityTier}</dd>
          </div>
          <div className="matrix-wide">
            <dt>Recommendation</dt>
            <dd>{matrix.recommendation}</dd>
          </div>
        </dl>
      </section>

      <AppealFormProvider key={dossier.id} playerID={dossier.id}>
        <AppealFormBody />
      </AppealFormProvider>
    </article>
  );
}
