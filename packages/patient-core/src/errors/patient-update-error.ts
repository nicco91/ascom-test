export class PatientUpdateError extends Error {
  constructor() {
    super("Unable to update patient.");
  }
}
