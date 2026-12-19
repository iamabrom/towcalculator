/*
 * Tow Calculator | towcalculator.app
 * Copyright (c) 2023-2026 Abrom Douglas III. All rights reserved.
 * Use requires a commercial license (see LICENSE).
 *
 * Pure towing math, kept separate from the UI so it can be unit tested.
 * All values are in pounds.
 */

export interface TowInputs {
  truckGVWR: number;
  truckGCWR: number;
  truckPayloadCapacity: number;
  /** Max tongue/pin weight: the lowest of the truck, receiver, and ball mount ratings. */
  truckMaxHitchWeight: number;
  truckPassengers: number;
  truckCargo: number;
  rvDryWeight: number;
  rvGVWR: number;
  rvHitchWeight: number;
  rvPayloadWater: number;
  rvPayloadPropane: number;
  rvPayloadBatteries: number;
  rvPayloadCampingGear: number;
  rvPayloadFoodClothesMisc: number;
}

export interface TowResults {
  /** GVWR - payload capacity (the truck's "as built" weight from the door-jamb sticker). */
  truckCurbWeight: number;
  /** GCWR - GVWR: what the truck can tow when its payload is fully used. */
  truckTowingCapacity: number;
  /** Passengers + cargo. */
  truckTotalPayload: number;
  /** Passengers + cargo + RV hitch (tongue/pin) weight. */
  truckTotalPayloadHitched: number;
  /** Payload capacity - hitched payload. Negative means the truck is overloaded. */
  truckPayloadLeftover: number;
  /** Truck max hitch weight - RV hitch weight. Negative means the hitch is overloaded. */
  truckHitchWeightLeftover: number;
  /** RV dry weight + everything loaded into it. */
  rvGrossWeightEstimate: number;
  /** Cargo Carrying Capacity (CCC) from the RVIA yellow sticker: RV GVWR - dry weight (UVW). */
  rvCargoCarryingCapacity: number;
  /** Remaining CCC: RV GVWR - RV gross estimate. Negative means the RV is overloaded. */
  rvAvailablePayload: number;
  /** Hitch weight as a % of the loaded RV weight (0 when the RV weight is unknown). */
  rvHitchWeightPercent: number;
  /** Truck curb + truck payload + RV gross: the whole rig's weight. */
  gcwHitched: number;
  /** GCWR - combined weight. Negative means GCWR is exceeded. */
  gcwAvailable: number;
}

/** Parses a text input as pounds; blank or invalid input counts as 0. */
export const toPounds = (value: string): number => {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n : 0;
};

export const calculateTow = (i: TowInputs): TowResults => {
  const truckCurbWeight = i.truckGVWR - i.truckPayloadCapacity;
  const truckTotalPayload = i.truckPassengers + i.truckCargo;
  const truckTotalPayloadHitched = truckTotalPayload + i.rvHitchWeight;
  const rvGrossWeightEstimate =
    i.rvDryWeight +
    i.rvPayloadWater +
    i.rvPayloadPropane +
    i.rvPayloadBatteries +
    i.rvPayloadCampingGear +
    i.rvPayloadFoodClothesMisc;
  // The hitch weight is part of the trailer's gross weight (it is carried by the
  // truck, but it is not extra weight), so it is not added again here.
  const gcwHitched = truckCurbWeight + truckTotalPayload + rvGrossWeightEstimate;

  return {
    truckCurbWeight,
    truckTowingCapacity: i.truckGCWR - i.truckGVWR,
    truckTotalPayload,
    truckTotalPayloadHitched,
    truckPayloadLeftover: i.truckPayloadCapacity - truckTotalPayloadHitched,
    truckHitchWeightLeftover: i.truckMaxHitchWeight - i.rvHitchWeight,
    rvGrossWeightEstimate,
    rvCargoCarryingCapacity: i.rvGVWR - i.rvDryWeight,
    rvAvailablePayload: i.rvGVWR - rvGrossWeightEstimate,
    rvHitchWeightPercent:
      rvGrossWeightEstimate > 0 ? (i.rvHitchWeight / rvGrossWeightEstimate) * 100 : 0,
    gcwHitched,
    gcwAvailable: i.truckGCWR - gcwHitched,
  };
};
