import type { JsonValue } from "@/lib/parse-payload";

/** Full request body used by appointment search. Empty values must still be sent. */
export const APPOINTMENT_SEARCH_SCHEMA: Record<string, JsonValue> = {
  ClinicName: "",
  DoctorName: "",
  SpecialtyCode: "",
  SpecialtyFrom: "",
  SubSpecialtyCode: "",
  Appointremark: "",
  VisitDate: "",
  VN: "",
  AN: "",
  EntryDateTimeFrom: "",
  EntryDateTimeTo: "",
  RightCode: "",
  HNAppointmentOccupyType: "",
  HNAppointmentWithType: "",
  ListOfHNAppointmentWithType: [],
  SaleUserCode1: "",
  SaleUserCode2: "",
  ListOfSalesUserCode: [],
  PrePatientNo: "",
  ListOfPrePatientNo: [],
  Ward: "",
  RightCodeName: "",
  ListOfDoctorGroup: [],
  ListOfClinicGroup: [],
  HNCheckFlag: "",
  IsHNCheckFlag: false,
  WIH: false,
  getNoDaySearchSystem: true,
  CallFromInterface: false,
  RequireDepositData: false,
  EnglishView: false,
  BirthDateTime: "",
  PassportNumber: "",
  ThaiIDCard: "",
  MobilePhoneNo: "",
  Email: "",
  LastName: "",
  FirstName: "",
  AppointmentStatus: "",
  AppointmentNo: "",
  NameRemarks: "",
  HN: "",
  PreHN: "",
  Clinic: "",
  Doctor: "",
  ViewByUserID: "",
  ViewByComputerName: "",
  CxlReasonCode: "",
  AppointDateTimeTo: "",
  AppointDateTimeFrom: "",
  ContextKey: "",
  ListOfHN: [],
  ListOfProcedure: [],
  RequireNickName: false,
  MainAppointmentNoCheckFlag: "",
  CxlDateTimeFrom: "",
  CxlDateTimeTo: "",
  DiagRms: "",
  IDCard: "",
};

export const APPOINTMENT_SEARCH_KEYS = Object.keys(APPOINTMENT_SEARCH_SCHEMA);

export type SchemaDiff = {
  missing: string[];
  extra: string[];
  filled: Record<string, JsonValue>;
};

function isRecord(value: JsonValue): value is { [key: string]: JsonValue } {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function completeAgainstSchema(
  incoming: JsonValue,
  schema: Record<string, JsonValue> = APPOINTMENT_SEARCH_SCHEMA,
): SchemaDiff {
  const source = isRecord(incoming) ? incoming : {};
  const filled: Record<string, JsonValue> = {};
  const missing: string[] = [];

  for (const key of Object.keys(schema)) {
    if (Object.prototype.hasOwnProperty.call(source, key)) {
      filled[key] = source[key];
    } else {
      filled[key] = schema[key];
      missing.push(key);
    }
  }

  const extra = Object.keys(source).filter((key) => !Object.prototype.hasOwnProperty.call(schema, key));
  for (const key of extra) {
    filled[key] = source[key];
  }

  return { missing, extra, filled };
}

export const SAMPLE_PARTIAL_APPOINTMENT = `{
  "HN": "20281/69",
  "ViewByUserID": "SOTIN",
  "ViewByComputerName": "com1",
  "AppointDateTimeFrom": "2026-08-31T00:00:00",
  "AppointDateTimeTo": "2026-12-01T23:59:59",
  "ContextKey": "ReU",
  "getNoDaySearchSystem": true
}`;
