export class PatientReadError extends Error {
  constructor() {
    super("Unable to read patients.");
  }
}
