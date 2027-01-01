import rawFixtures from "./requests.json";

export type FixtureFormat = "paragraph" | "chat";

export type FixtureGapStatus = "unclear" | "missing" | "silent_assumption";

export interface ExplicitClientStatement {
  topic: string;
  speaker: string;
  quote: string;
}

export interface ExpectedGapItem {
  topic: string;
  status: FixtureGapStatus;
  reason: string;
}

export interface VagueWordExpectation {
  word: string;
  reason: string;
}

export interface ExpectedGaps {
  unclear: ExpectedGapItem[];
  missing: ExpectedGapItem[];
  silentAssumptions: ExpectedGapItem[];
  vagueWords: VagueWordExpectation[];
}

export interface NonConfirmedTrap {
  claim: string;
  source: string;
  reason: string;
}

export interface RequestFixture {
  id: string;
  title: string;
  scenarioType: string;
  format: FixtureFormat;
  rawInput: string;
  explicitClientStatements: ExplicitClientStatement[];
  expectedGaps: ExpectedGaps;
  nonConfirmedTraps: NonConfirmedTrap[];
}

export const REQUEST_FIXTURES: RequestFixture[] =
  rawFixtures as RequestFixture[];

export function getFixtureById(id: string): RequestFixture | undefined {
  return REQUEST_FIXTURES.find((fixture) => fixture.id === id);
}

export const BAKERY_FIXTURE = getFixtureById("01-bakery")!;
