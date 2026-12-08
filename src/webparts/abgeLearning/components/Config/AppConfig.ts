// All "settings" of the app live here, so they are changed in ONE place.

// SharePoint list names. The year in the name changes every year (e.g. TNI2223 -> TNI2324),
// so when that happens, only edit the names below.
export const LISTS = {
  modules: "ModuleMaster",
  employees: "EmployeeMaster",
  examAttempts: "EmployeeExamAttempts",
  certificates: "CourseCertificates",
  gvcCertificates: "CourseCertificateGVC",
  batchAllocation: "BatchAllocation2223",
  tni: "TNI2223"
};

// Picture shown when a module has no image attached
export const DEFAULT_TRAINING_IMAGE =
  "/sites/ABG_TrainingManagement/_catalogs/masterpage/Custom/SourceCode/IMAGES/elearning_training_img.png";

// Pass mark for an exam (score of 80 or more = passed)
export const PASS_SCORE = 80;
