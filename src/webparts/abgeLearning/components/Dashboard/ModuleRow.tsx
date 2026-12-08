import * as React from 'react';
import { formatDate } from '../Utils/Helpers';

// One training row (picture on the left, details + buttons on the right).
// The "type" decides which details are shown:
//   basic     -> name and level only
//   pending   -> + status and the Exam / Launch / Upload GVC buttons
//   attempted -> + attempts, score, last attempt date, best score
//   completed -> + attempts, score, completion date and the Certificate / View Test buttons
interface IModuleRowProps {
  item: any; // one prepared TNI row (see ELearningBAL.ts)
  type: 'basic' | 'pending' | 'attempted' | 'completed';
  showButtons?: boolean; // default true
  onAction: (action: string, item: any) => void; // called when a button is clicked
}

// "Label : value" line used many times below
const Line = (p: { label: string; value: any }): React.ReactElement => (
  <div className="abg-row__line">
    <span className="abg-row__label">{p.label}</span>
    <span>:</span>
    <span className="abg-row__value">{p.value}</span>
  </div>
);

const ModuleRow = (props: IModuleRowProps): React.ReactElement => {
  const { item, type, onAction } = props;
  const calc = item.calc;
  const showButtons = props.showButtons !== false;

  // Old rule: for attempt 1 to 5 use the last attempt's score/date, otherwise the final score / created date
  const useLastAttempt = typeof calc.attempts === 'number' && calc.attempts <= 5;
  const scoreToShow = useLastAttempt ? calc.lastScore : calc.score;
  const dateToShow = useLastAttempt ? calc.lastAttemptDate : item.Created;

  return (
    <div className="abg-row">
      <div className="abg-row__image">
        <img src={calc.image} alt="" />
      </div>

      <div className="abg-row__details">
        <div className="abg-row__title">{item.Modules && item.Modules.ModuleName}</div>
        <div className="abg-row__level">Level : {item.Level && item.Level.LevelName}</div>

        {type !== 'basic' && <Line label="Status" value={calc.status} />}

        {type === 'attempted' && (
          <>
            <Line label="Total Attempts" value={calc.attemptsText} />
            <Line label="Score" value={calc.lastScore} />
            <Line label="Last Attempted" value={formatDate(calc.lastAttemptDate)} />
            <Line label="Best Score" value={calc.bestScore} />
          </>
        )}

        {type === 'completed' && (
          <>
            <Line label="Total Attempts" value={calc.attemptsText} />
            <Line label="Score" value={scoreToShow} />
            {/* Completion date is hidden for GVC attempts */}
            {calc.showCompletedDate && <Line label="Completion Date" value={formatDate(dateToShow)} />}
          </>
        )}

        {/* ---------- Buttons ---------- */}
        {showButtons && type === 'pending' && (
          <div className="abg-row__buttons">
            {calc.showExam && <button className="abg-btn abg-btn--dark" onClick={() => onAction('Exam', item)}>Exam</button>}
            <button className="abg-btn" onClick={() => onAction('Launch', item)}>Launch</button>
            <button className="abg-btn abg-btn--gold" onClick={() => onAction('Upload GVC', item)}>Upload GVC</button>
          </div>
        )}

        {showButtons && type === 'attempted' && (
          <div className="abg-row__buttons">
            {calc.attempts < 5 && <button className="abg-btn" onClick={() => onAction('Launch', item)}>Launch</button>}
            {calc.showExam && <button className="abg-btn abg-btn--dark" onClick={() => onAction('Exam', item)}>Exam</button>}
            {calc.attempts === 5 && <button className="abg-btn abg-btn--gold" onClick={() => onAction('Upload GVC', item)}>Upload GVC</button>}
          </div>
        )}

        {showButtons && type === 'completed' && calc.showReviewCertificate && (
          <div className="abg-row__buttons">
            {calc.showCertificate && (
              <a className="abg-btn abg-btn--dark" href={calc.certificateUrl} target="_blank" rel="noreferrer">Certificate</a>
            )}
            {calc.showAnswers && <button className="abg-btn" onClick={() => onAction('View Test', item)}>View Test</button>}
          </div>
        )}
      </div>
    </div>
  );
};

export default ModuleRow;
