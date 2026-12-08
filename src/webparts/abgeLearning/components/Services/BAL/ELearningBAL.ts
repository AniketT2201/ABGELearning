// BAL = Business Access Layer.
// This file does two jobs for the E-learning dashboard:
//   1) FETCH   - reads the SharePoint lists (all columns "*", plus the lookup columns we need)
//   2) PREPARE - works out status / attempts / score / certificate for every training (TNI) row
// The screen (Dashboard.tsx) only shows what this file returns.

import SPCRUDOPS from "../DAL/SPCRUDOPS";
import { IAbgeLearningProps } from "../../IAbgeLearningProps";
import { LISTS, DEFAULT_TRAINING_IMAGE, PASS_SCORE } from "../../Config/AppConfig";

// ---------------------------------------------------------------------------
// 1) FETCH  (one small function per list)
// ---------------------------------------------------------------------------

// Reads a list. columns = what to select, expand = lookup columns to expand, filter = OData filter
const readList = async (
  props: IAbgeLearningProps,
  listName: string,
  columns: string,
  expand: string,
  filter: string,
  oldestFirst: boolean = false
): Promise<any[]> => {
  const db = await SPCRUDOPS();
  return db.getData(listName, columns, expand, filter, { column: "ID", isAscending: oldestFirst }, props);
};

// Who is logged in
const getUserEmail = (props: IAbgeLearningProps): string =>
  props.currentSPContext.pageContext.user.email.replace(/'/g, "''");
const getUserId = (props: IAbgeLearningProps): number =>
  props.currentSPContext.pageContext.legacyPageContext.userId;

// Module list - used for the module picture (attachment)
export const getModules = (props: IAbgeLearningProps): Promise<any[]> =>
  readList(props, LISTS.modules, "*,AttachmentFiles", "AttachmentFiles", "");

// The logged in person in EmployeeMaster
export const getEmployee = (props: IAbgeLearningProps): Promise<any[]> =>
  readList(props, LISTS.employees, "*", "", `EmailAddress eq '${getUserEmail(props)}'`);

// Exam attempts of the logged in person (oldest first)
export const getExamAttempts = (props: IAbgeLearningProps): Promise<any[]> =>
  readList(
    props,
    LISTS.examAttempts,
    "*,Module/ID,Module/ModuleName,Employee/ID,Employee/Title",
    "Module,Employee",
    `Employee/Id eq ${getUserId(props)}`,
    true
  );

// Certificates (PDF files) of the logged in person
export const getCertificates = (props: IAbgeLearningProps): Promise<any[]> =>
  readList(
    props,
    LISTS.certificates,
    "*,File_x0020_Type,File/ServerRelativeUrl",
    "File",
    `EmployeeID eq '${getUserEmail(props)}'`,
    true
  );

// GVC certificates (certificate is an attachment on the item)
export const getGvcCertificates = (props: IAbgeLearningProps): Promise<any[]> =>
  readList(
    props,
    LISTS.gvcCertificates,
    "*,AttachmentFiles,Module/ID,Module/ModuleName",
    "AttachmentFiles,Module",
    `Employee/Id eq ${getUserId(props)}`,
    true
  );

// Batch allocations of one employee (employeeId = ID from EmployeeMaster)
export const getBatchAllocations = (props: IAbgeLearningProps, employeeId: number): Promise<any[]> =>
  readList(
    props,
    LISTS.batchAllocation,
    "*,BatchName/ID,BatchName/BatchName,FinancialYear/FinancialYear,EmployeeID/EmployeeID,Module/ID,Module/ModuleName",
    "BatchName,FinancialYear,EmployeeID,Module",
    `EmployeeIDId eq ${employeeId}`
  );

// Training Need Identification (TNI) rows of one employee - this is the main list of the dashboard
export const getTniList = (props: IAbgeLearningProps, employeeId: number): Promise<any[]> =>
  readList(
    props,
    LISTS.tni,
    "*,EmployeeName/EmployeeName,FinancialYear/FinancialYear,EmployeeID/EmployeeID,Modules/ID,Modules/ModuleName,Level/LevelName",
    "EmployeeName,FinancialYear,EmployeeID,Modules,Level",
    `EmployeeIDId eq ${employeeId} and EmployeeFlag eq 'Active'`
  );

// ---------------------------------------------------------------------------
// 2) PREPARE  (calculate status, score, certificate ... for each row)
// ---------------------------------------------------------------------------

// Picture of a module = first attachment of the module, otherwise the default picture
const getModuleImage = (modules: any[], moduleId: number): string => {
  const module = modules.find((m) => m.ID === moduleId);
  const files = module && module.AttachmentFiles;
  return files && files.length > 0 ? files[0].ServerRelativeUrl : DEFAULT_TRAINING_IMAGE;
};

// Takes one TNI row and returns the same row plus a "calc" object with the worked-out values.
// Everything we calculate is kept inside "calc" so it never clashes with a SharePoint column name.
const prepareTniRow = (row: any, lists: any): any => {
  const { modules, attempts, certificates, gvcCertificates, batches } = lists;

  const moduleId = row.Modules && row.Modules.ID;
  const finYear = row.FinancialYear && row.FinancialYear.FinancialYear;

  // Exam attempts for this module in this financial year
  const myAttempts = attempts.filter((a: any) => a.Module && a.Module.ID === moduleId && a.FinancialYear === finYear);

  // Batches allocated to this employee for this module (needed before the Exam button can show)
  const myBatches = batches.filter(
    (b: any) =>
      b.Module && b.Module.ID === moduleId &&
      b.EmployeeID && row.EmployeeID && b.EmployeeID.EmployeeID === row.EmployeeID.EmployeeID
  );

  // Starting values = "no attempt yet"
  const calc: any = {
    finYear,
    image: getModuleImage(modules, moduleId),
    batchData: myBatches,
    attempts: 0,
    attemptsText: "0",
    status: "Pending",
    examStatus: "Pending",
    score: 0,
    lastScore: "",
    lastAttemptDate: "",
    bestScore: 0,
    showExam: false,
    showCertificate: false,
    showReviewCertificate: false,
    showAnswers: false,
    showCompletedDate: false,
    certificateUrl: ""
  };

  if (myAttempts.length > 0) {
    const first = myAttempts[0];
    const attemptNo = parseInt(first.Attempts, 10);

    calc.attempts = attemptNo;
    calc.attemptsText = String(attemptNo);
    // Attempt 6 is the "GVC attempt" - its status is shown as it is, others show "Attempt n - status"
    calc.status = attemptNo === 6 ? first.Status : `Attempt ${first.Attempts} - ${first.Status}`;
    calc.examStatus = first.Status;
    calc.score = first.TotalScore;
    calc.lastScore = first["Score" + attemptNo];
    calc.lastAttemptDate = first["AttemptDate" + attemptNo];

    // Best score = highest of Score1..Score5 across the attempts
    myAttempts.forEach((a: any) => {
      [a.Score1, a.Score2, a.Score3, a.Score4, a.Score5].forEach((s) => {
        calc.bestScore = Math.max(calc.bestScore, Number(s) || 0);
      });
    });

    // Passed: find the certificate to show
    if (calc.score >= PASS_SCORE) {
      if (attemptNo === 6) {
        // GVC attempt -> certificate is an attachment in the GVC certificate list
        const gvc = gvcCertificates.filter((g: any) => g.ModuleId === moduleId);
        if (gvc.length > 0 && gvc[0].AttachmentFiles && gvc[0].AttachmentFiles.length > 0) {
          calc.showCertificate = true;
          calc.showReviewCertificate = true;
          calc.certificateUrl = gvc[0].AttachmentFiles[0].ServerRelativeUrl;
          calc.attemptsText = "GVC Attempt";
          calc.showCompletedDate = false;
        }
      } else {
        // Normal attempt -> certificate is a PDF in the CourseCertificates library
        const cert = certificates.filter((c: any) => String(c.EmpExamAttemptID) === String(first.ID));
        if (cert.length > 0 && cert[0].File_x0020_Type === "pdf") {
          calc.showCertificate = true;
          calc.showAnswers = true;
          calc.showReviewCertificate = true;
          calc.certificateUrl = cert[0].File.ServerRelativeUrl;
          calc.showCompletedDate = true;
        }
      }
    }
  }

  // Exam button: only for allocated E-learning with module material, fewer than 5 attempts and not yet passed
  if (
    row.BatchFlag === "Batchallocated" &&
    row.TrainingType === "Elearning" &&
    row.IsModuleRespositoryReferred === "Yes" &&
    myBatches.length > 0
  ) {
    calc.showExam = calc.attempts < 5 && calc.score < PASS_SCORE;
  }

  return { ...row, calc };
};

// ---------------------------------------------------------------------------
// 3) The one function the dashboard calls
// ---------------------------------------------------------------------------
export const getDashboardData = async (props: IAbgeLearningProps): Promise<{ tniList: any[]; batchList: any[] }> => {
  // Step 1: lists that do not depend on anything else
  const [modules, employees, attempts, certificates, gvcCertificates] = await Promise.all([
    getModules(props),
    getEmployee(props),
    getExamAttempts(props),
    getCertificates(props),
    getGvcCertificates(props)
  ]);

  // Step 2: the lists that need the employee's ID
  const employeeId = employees.length > 0 ? employees[0].ID : 0;
  const [batches, tniRows] = await Promise.all([getBatchAllocations(props, employeeId), getTniList(props, employeeId)]);

  // Step 3: work out the values for every TNI row
  const lists = { modules, attempts, certificates, gvcCertificates, batches };
  const tniList = tniRows.map((row) => prepareTniRow(row, lists));

  // Batch rows only need their module picture (used by the GVC section)
  const batchList = batches.map((b) => ({ ...b, calc: { image: getModuleImage(modules, b.Module && b.Module.ID) } }));

  return { tniList, batchList };
};
