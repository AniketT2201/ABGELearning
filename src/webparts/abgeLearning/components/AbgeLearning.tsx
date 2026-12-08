import * as React from 'react';
import type { IAbgeLearningProps } from './IAbgeLearningProps';
import Dashboard from './Dashboard/Dashboard';

// The web part opens the Dashboard page. Later, when we add Exam / Attempt Result pages,
// the switch between pages will be added here.
const AbgeLearning = (props: IAbgeLearningProps): React.ReactElement => {
  return <Dashboard {...props} />;
};

export default AbgeLearning;
