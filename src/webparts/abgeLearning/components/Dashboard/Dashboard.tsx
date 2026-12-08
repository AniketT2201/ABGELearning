import * as React from 'react';
import '../Styles/Dashboard.scss';
import type { IAbgeLearningProps } from '../IAbgeLearningProps';
import { getDashboardData } from '../Services/BAL/ELearningBAL';
import { currentFinancialYear, previousFinancialYear, nextFinancialYear } from '../Utils/Helpers';
import Card from './Card';
import ModuleRow from './ModuleRow';
import TniBox from './TniBox';

// The 8 clickable cards. Clicking a card shows its section on the right side.
type CardName = 'pending' | 'attempted' | 'completed' | 'assigned' | 'tniCurrent' | 'tniNext' | 'historical' | 'gvc';

const Dashboard = (props: IAbgeLearningProps): React.ReactElement => {
  // ------------------------- State (what the screen remembers) -------------------------
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string>('');
  const [tniList, setTniList] = React.useState<any[]>([]);
  const [batchList, setBatchList] = React.useState<any[]>([]);
  const [activeTab, setActiveTab] = React.useState<'elearning' | 'classroom'>('elearning');
  const [activeCard, setActiveCard] = React.useState<CardName>('pending');
  const [notice, setNotice] = React.useState<string>('');

  // ------------------------- Load data once when the page opens -------------------------
  React.useEffect(() => {
    getDashboardData(props)
      .then((data) => {
        setTniList(data.tniList);
        setBatchList(data.batchList);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message || 'Could not load the dashboard data.');
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ------------------------- The lists behind each card -------------------------
  const thisYear = currentFinancialYear();
  const nextYear = nextFinancialYear();
  const lastYear = previousFinancialYear();

  // Only E-learning trainings count on this tab
  const elearning = tniList.filter((t) => t.TrainingType === 'Elearning');
  const allocated = elearning.filter((t) => t.BatchFlag === 'Batchallocated');

  const pendingList = allocated.filter((t) => t.calc.examStatus === 'Pending');
  const attemptedList = elearning.filter((t) => t.calc.examStatus === 'Repeat');
  const competentList = elearning.filter((t) => t.calc.examStatus === 'Competent');
  const qualifiedList = elearning.filter((t) => t.calc.examStatus === 'Qualified');
  const completedList = [...competentList, ...qualifiedList];

  // "Assigned" = everything allocated to a batch, whatever its exam status is
  const assignedPending = pendingList;
  const assignedRepeat = allocated.filter((t) => t.calc.examStatus === 'Repeat');
  const assignedCompleted = allocated.filter((t) => t.calc.examStatus === 'Competent' || t.calc.examStatus === 'Qualified');
  const assignedCount = assignedPending.length + assignedRepeat.length + assignedCompleted.length;

  // "My Learning Curve" lists (all trainings, every type)
  const tniCurrentList = tniList.filter((t) => t.calc.finYear === thisYear);
  const tniNextList = tniList.filter((t) => t.calc.finYear === nextYear);
  const historicalList = tniList.filter((t) => t.calc.finYear === lastYear);
  const gvcList = batchList.filter((b) => b.TrainingStatus === 'GVCCompleted');

  // ------------------------- Button clicks inside the rows -------------------------
  // Launch / Exam / Upload GVC / View Test will be built in the next phase.
  const onAction = (action: string, item: any): void => {
    setNotice(`"${action}" for ${item.Modules.ModuleName} will be added in the next phase.`);
  };

  // ------------------------- Small helpers to keep the markup short -------------------------
  // One card on the left (click = open its section)
  const card = (name: CardName, count: number, label: string, colour: 'a' | 'b'): React.ReactElement => (
    <Card count={count} label={label} colour={colour} isActive={activeCard === name} onClick={() => setActiveCard(name)} />
  );

  // A list of rows (used by the Pending / Attempted / Completed / Assigned sections)
  const rows = (list: any[], type: 'basic' | 'pending' | 'attempted' | 'completed', showButtons?: boolean): React.ReactNode =>
    list.map((item) => <ModuleRow key={item.ID} item={item} type={type} showButtons={showButtons} onAction={onAction} />);

  // A grid of picture boxes (used by the 4 "Learning Curve" sections)
  const boxes = (list: any[], isBatch?: boolean): React.ReactElement => (
    <div className="abg-grid">
      {list.map((item, index) => (
        <TniBox
          key={item.ID}
          index={index}
          image={item.calc.image}
          name={isBatch ? item.Module.ModuleName : item.Modules.ModuleName}
          level={isBatch ? item.Level : item.Level && item.Level.LevelName}
        />
      ))}
    </div>
  );

  // Shown when a section has nothing to display
  const emptyText = <div className="abg-empty">No records found.</div>;

  // ------------------------- Screen -------------------------
  if (loading) {
    return <div className="abg-learning abg-message">Loading your trainings...</div>;
  }
  if (error) {
    return <div className="abg-learning abg-message abg-message--error">{error}</div>;
  }

  return (
    <div className="abg-learning">
      {/* ---------- Header with the E-learning / Classroom switch ---------- */}
      <div className="abg-header">
        <div className="abg-header__title">My Safety Trainings</div>
        <div className="abg-header__tabs">
          <span
            className={`abg-tab ${activeTab === 'elearning' ? 'abg-tab--active' : ''}`}
            onClick={() => setActiveTab('elearning')}
          >
            E-learning
          </span>
          <span
            className={`abg-tab ${activeTab === 'classroom' ? 'abg-tab--active' : ''}`}
            onClick={() => setActiveTab('classroom')}
          >
            Classroom
          </span>
        </div>
      </div>

      {notice && (
        <div className="abg-notice">
          {notice} <span className="abg-notice__close" onClick={() => setNotice('')}>×</span>
        </div>
      )}

      {/* ---------- Classroom tab: coming in the next phase ---------- */}
      {activeTab === 'classroom' && <div className="abg-message">The Classroom dashboard will be added in the next phase.</div>}

      {/* ---------- E-learning tab ---------- */}
      {activeTab === 'elearning' && (
        <div className="abg-layout">
          {/* LEFT side: the 8 cards */}
          <div className="abg-layout__cards">
            <div className="abg-cards">
              {card('pending', pendingList.length, 'Pending', 'a')}
              {card('attempted', attemptedList.length, 'Attempted', 'b')}
              {card('completed', completedList.length, 'Completed', 'a')}
              {card('assigned', assignedCount, 'Assigned', 'b')}
            </div>

            <div className="abg-subtitle">My Learning Curve</div>
            <div className="abg-cards">
              {card('tniCurrent', tniCurrentList.length, `TNI ${thisYear}`, 'a')}
              {card('tniNext', tniNextList.length, `TNI ${nextYear}`, 'b')}
              {card('historical', historicalList.length, 'Historical Data', 'a')}
              {card('gvc', gvcList.length, 'GVC Trainings', 'b')}
            </div>
          </div>

          {/* RIGHT side: only the section of the clicked card is shown */}
          <div className="abg-layout__sections">
            {activeCard === 'pending' && (
              <>
                {rows(pendingList, 'pending')}
                {pendingList.length === 0 && emptyText}
              </>
            )}

            {activeCard === 'attempted' && (
              <>
                {rows(attemptedList, 'attempted')}
                {attemptedList.length === 0 && emptyText}
              </>
            )}

            {activeCard === 'completed' && (
              <>
                {rows(completedList, 'completed')}
                {completedList.length === 0 && emptyText}
              </>
            )}

            {activeCard === 'assigned' && (
              <>
                {rows(assignedPending, 'basic')}
                {rows(assignedRepeat, 'attempted', false)}
                {rows(assignedCompleted, 'completed')}
                {assignedCount === 0 && emptyText}
              </>
            )}

            {activeCard === 'tniCurrent' && (
              <>
                {boxes(tniCurrentList)}
                {tniCurrentList.length === 0 && emptyText}
              </>
            )}

            {activeCard === 'tniNext' && (
              <>
                {boxes(tniNextList)}
                {tniNextList.length === 0 && emptyText}
              </>
            )}

            {activeCard === 'historical' && (
              <>
                {boxes(historicalList)}
                {historicalList.length === 0 && emptyText}
              </>
            )}

            {activeCard === 'gvc' && (
              <>
                {boxes(gvcList, true)}
                {gvcList.length === 0 && emptyText}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
