import { WebPartContext } from '@microsoft/sp-webpart-base';

export interface IAbgeLearningProps {
  description: string;
  isDarkTheme: boolean;
  environmentMessage: string;
  userDisplayName: string;
  // Needed by the data layer (SPCRUDOPS) to talk to SharePoint
  currentSPContext: WebPartContext;
}
