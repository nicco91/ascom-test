export function getPatientCredentials() {
  const username = process.env.PATIENT_API_USERNAME;
  const password = process.env.PATIENT_API_PASSWORD;
  if (username && password) return { username, password };
}
