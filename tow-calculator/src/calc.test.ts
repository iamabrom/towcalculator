import { describe, expect, test } from "vitest";
import { calculateTow, toPounds, type TowInputs } from "./calc";

const blank: TowInputs = {
  truckGVWR: 0,
  truckGCWR: 0,
  truckPayloadCapacity: 0,
  truckMaxHitchWeight: 0,
  truckPassengers: 0,
  truckCargo: 0,
  rvDryWeight: 0,
  rvGVWR: 0,
  rvHitchWeight: 0,
  rvPayloadWater: 0,
  rvPayloadPropane: 0,
  rvPayloadBatteries: 0,
  rvPayloadCampingGear: 0,
  rvPayloadFoodClothesMisc: 0,
};

// A typical half-ton truck pulling a ~30' travel trailer.
const example: TowInputs = {
  truckGVWR: 7050,
  truckGCWR: 17000,
  truckPayloadCapacity: 1800,
  truckMaxHitchWeight: 1000,
  truckPassengers: 450,
  truckCargo: 150,
  rvDryWeight: 6000,
  rvGVWR: 7800,
  rvHitchWeight: 800,
  rvPayloadWater: 0,
  rvPayloadPropane: 60,
  rvPayloadBatteries: 60,
  rvPayloadCampingGear: 300,
  rvPayloadFoodClothesMisc: 250,
};

describe("toPounds", () => {
  test("parses numbers and treats blank/invalid as 0", () => {
    expect(toPounds("1234.5")).toBe(1234.5);
    expect(toPounds("")).toBe(0);
    expect(toPounds("abc")).toBe(0);
  });
});

describe("calculateTow", () => {
  test("all-blank inputs produce zeros, not NaN", () => {
    const r = calculateTow(blank);
    for (const value of Object.values(r)) expect(value).toBe(0);
  });

  test("worked example", () => {
    const r = calculateTow(example);
    expect(r.truckCurbWeight).toBe(5250); // 7050 - 1800
    expect(r.truckTowingCapacity).toBe(9950); // 17000 - 7050
    expect(r.truckTotalPayload).toBe(600); // 450 + 150
    expect(r.truckTotalPayloadHitched).toBe(1400); // 600 + 800
    expect(r.truckPayloadLeftover).toBe(400); // 1800 - 1400
    expect(r.truckHitchWeightLeftover).toBe(200); // 1000 - 800
    expect(r.rvGrossWeightEstimate).toBe(6670); // 6000 + 60 + 60 + 300 + 250
    expect(r.rvCargoCarryingCapacity).toBe(1800); // 7800 - 6000 (GVWR - UVW)
    expect(r.rvAvailablePayload).toBe(1130); // 7800 - 6670 (remaining CCC)
    expect(r.rvHitchWeightPercent).toBeCloseTo(11.99, 2); // 800 / 6670
    expect(r.gcwHitched).toBe(12520); // 5250 + 600 + 6670
    expect(r.gcwAvailable).toBe(4480); // 17000 - 12520
  });

  test("hitch weight is not double-counted in the combined weight", () => {
    const withHitch = calculateTow(example);
    const noHitch = calculateTow({ ...example, rvHitchWeight: 0 });
    expect(withHitch.gcwHitched).toBe(noHitch.gcwHitched);
  });

  test("combined weight equals the truck's loaded weight plus the trailer's weight off the hitch", () => {
    // A CAT scale weighs: truck axles (truck + passengers + cargo + hitch) and
    // trailer axles (trailer gross - hitch). Those two must add up to our GCW.
    const r = calculateTow(example);
    const truckAxles = r.truckCurbWeight + r.truckTotalPayloadHitched;
    const trailerAxles = r.rvGrossWeightEstimate - example.rvHitchWeight;
    expect(truckAxles + trailerAxles).toBe(r.gcwHitched);
  });

  test("overloads show up as negative numbers", () => {
    const r = calculateTow({ ...example, truckCargo: 1000, rvPayloadWater: 1500 });
    expect(r.truckPayloadLeftover).toBeLessThan(0);
    expect(r.rvAvailablePayload).toBeLessThan(0);
  });

  test("a hitch weight over the truck's max shows a negative hitch leftover", () => {
    const r = calculateTow({ ...example, rvHitchWeight: 1100 });
    expect(r.truckHitchWeightLeftover).toBe(-100);
  });

  test("remaining CCC equals CCC minus everything loaded into the RV", () => {
    const r = calculateTow(example);
    const loaded = r.rvGrossWeightEstimate - example.rvDryWeight;
    expect(r.rvAvailablePayload).toBe(r.rvCargoCarryingCapacity - loaded);
  });
});
