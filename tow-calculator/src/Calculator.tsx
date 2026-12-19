/*
 * Tow Calculator | towcalculator.app
 * Copyright (c) 2023-2026 Abrom Douglas III. All rights reserved.
 * Use requires a commercial license (see LICENSE).
 */

import { useState, useEffect, useMemo } from "react";
import { calculateTow, toPounds } from "./calc";

// localStorage can throw (private browsing, blocked site data), so guard every access.
const loadSaved = (key: string): string => {
  try {
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
};

const save = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Saving is a convenience only; the calculator works without it.
  }
};

// Escapes user-typed text before it is written into the printable report's HTML.
const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// Formats a raw text input with thousands separators, e.g. "12000" -> "12,000".
const fmtInput = (value: string): string => toPounds(value).toLocaleString();

const Calculator = () => {
  // ============================ User Inputs ============================
  const [rvDryWeight, setrvDryWeight] = useState<string>(() => loadSaved("rvDryWeight"));
  const [rvGVWR, setrvGVWR] = useState<string>(() => loadSaved("rvGVWR"));
  const [rvHitchWeight, setrvHitchWeight] = useState<string>(() => loadSaved("rvHitchWeight"));
  const [truckGVWR, settruckGVWR] = useState<string>(() => loadSaved("truckGVWR"));
  const [truckGCWR, settruckGCWR] = useState<string>(() => loadSaved("truckGCWR"));
  const [truckPayloadCapacity, settruckPayloadCapacity] = useState<string>(() => loadSaved("truckPayloadCapacity"));
  const [truckMaxHitchWeight, settruckMaxHitchWeight] = useState<string>(() => loadSaved("truckMaxHitchWeight"));
  const [truckPassengers, settruckPassengers] = useState<string>(() => loadSaved("truckPassengers"));
  const [truckCargo, settruckCargo] = useState<string>(() => loadSaved("truckCargo"));
  const [rvPayloadWater, setrvPayloadWater] = useState<string>(() => loadSaved("rvPayloadWater"));
  const [rvPayloadPropane, setrvPayloadPropane] = useState<string>(() => loadSaved("rvPayloadPropane"));
  const [rvPayloadBatteries, setrvPayloadBatteries] = useState<string>(() => loadSaved("rvPayloadBatteries"));
  const [rvPayloadCampingGear, setrvPayloadCampingGear] = useState<string>(() => loadSaved("rvPayloadCampingGear"));
  const [rvPayloadFoodClothesMisc, setrvPayloadFoodClothesMisc] = useState<string>(() => loadSaved("rvPayloadFoodClothesMisc"));

  // ============================ Print Dialog ============================
  const [showPrintDialog, setShowPrintDialog] = useState(false);
  const [truckName, setTruckName] = useState("");
  const [trailerName, setTrailerName] = useState("");

  // ============================ Persist Inputs ============================
  useEffect(() => {
    save("rvDryWeight", rvDryWeight);
    save("rvGVWR", rvGVWR);
    save("rvHitchWeight", rvHitchWeight);
    save("truckGVWR", truckGVWR);
    save("truckGCWR", truckGCWR);
    save("truckPayloadCapacity", truckPayloadCapacity);
    save("truckMaxHitchWeight", truckMaxHitchWeight);
    save("truckPassengers", truckPassengers);
    save("truckCargo", truckCargo);
    save("rvPayloadWater", rvPayloadWater);
    save("rvPayloadPropane", rvPayloadPropane);
    save("rvPayloadBatteries", rvPayloadBatteries);
    save("rvPayloadCampingGear", rvPayloadCampingGear);
    save("rvPayloadFoodClothesMisc", rvPayloadFoodClothesMisc);
  }, [
    truckGVWR,
    truckPayloadCapacity,
    truckGCWR,
    truckMaxHitchWeight,
    truckPassengers,
    truckCargo,
    rvHitchWeight,
    rvDryWeight,
    rvGVWR,
    rvPayloadWater,
    rvPayloadPropane,
    rvPayloadBatteries,
    rvPayloadCampingGear,
    rvPayloadFoodClothesMisc,
  ]);

  // ============================ Calculated Outputs ============================
  const {
    truckCurbWeight,
    truckTowingCapacity,
    truckTotalPayload,
    truckTotalPayloadHitched,
    truckPayloadLeftover,
    truckHitchWeightLeftover,
    rvGrossWeightEstimate,
    rvCargoCarryingCapacity,
    rvAvailablePayload,
    rvHitchWeightPercent,
    gcwHitched: GCVWHitched,
    gcwAvailable: GCVWAvailable,
  } = useMemo(
    () =>
      calculateTow({
        truckGVWR: toPounds(truckGVWR),
        truckGCWR: toPounds(truckGCWR),
        truckPayloadCapacity: toPounds(truckPayloadCapacity),
        truckMaxHitchWeight: toPounds(truckMaxHitchWeight),
        truckPassengers: toPounds(truckPassengers),
        truckCargo: toPounds(truckCargo),
        rvDryWeight: toPounds(rvDryWeight),
        rvGVWR: toPounds(rvGVWR),
        rvHitchWeight: toPounds(rvHitchWeight),
        rvPayloadWater: toPounds(rvPayloadWater),
        rvPayloadPropane: toPounds(rvPayloadPropane),
        rvPayloadBatteries: toPounds(rvPayloadBatteries),
        rvPayloadCampingGear: toPounds(rvPayloadCampingGear),
        rvPayloadFoodClothesMisc: toPounds(rvPayloadFoodClothesMisc),
      }),
    [
      truckGVWR,
      truckPayloadCapacity,
      truckGCWR,
      truckMaxHitchWeight,
      truckPassengers,
      truckCargo,
      rvHitchWeight,
      rvDryWeight,
      rvGVWR,
      rvPayloadWater,
      rvPayloadPropane,
      rvPayloadBatteries,
      rvPayloadCampingGear,
      rvPayloadFoodClothesMisc,
    ]
  );

  const generatePrintableReport = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    // Cut the link back to this page so the report window can't navigate it.
    printWindow.opener = null;

    const logoUrl = window.location.origin + "/logo512.png";
    const currentDate = new Date();
    const formattedDate = new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }).format(currentDate);
    const copyrightYear = new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
    }).format(currentDate);
    const html = `
  <html>
    <head>
      <title>Tow Calculator Report | towcalculator.app</title>
      <style>
        body { font-family: sans-serif; padding: 2rem; max-width: 800px; margin: auto; }
        .header { display: flex; align-items: center; gap: 1rem; }
        .header img { max-width: 120px; height: auto; }
        .header-text { display: flex; flex-direction: column; justify-content: center; }
        .header-text h2, .header-text h3 { margin: 0.2rem 0; line-height: 1.2; }
        h2, h3 { margin: 0.3rem 0; }
        table { width: 80%; border-collapse: collapse; margin-top: 0.50rem; }
        th { width: 65%; }
        td { width: 35%; }
        th, td { border: 1px solid #ccc; padding: 0.25rem; text-align: left; }
        .section { margin-top: 1.25rem; }

        /* Keep the printed report on a single page. */
        @page { size: auto; margin: 0.4in; }
        @media print {
          body { padding: 0; font-size: 12px; }
          .header img { max-width: 90px; }
          .header-text p { margin: 0.2rem 0; }
          table { width: 100%; margin-top: 0.25rem; }
          th, td { padding: 0.15rem 0.3rem; }
          .section { margin-top: 0.75rem; break-inside: avoid; }
          .footer { margin: 0.75rem 0 0; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <img src="${logoUrl}" alt="Logo" />
        <div class="header-text">
          <h2>Tow Calculator</h2>
          <h3>Truck: ${escapeHtml(truckName)}</h3>
          <h3>Trailer: ${escapeHtml(trailerName)}</h3>
          <p>Date: ${formattedDate}</p>
        </div>
      </div>

      <div class="section">
        <h3>Truck Data</h3>
        <table>
          <tr><th>GVWR</th><td>${fmtInput(truckGVWR)} lbs</td></tr>
          <tr><th>GCWR</th><td>${fmtInput(truckGCWR)} lbs</td></tr>
          <tr><th>Payload Capacity</th><td>${fmtInput(truckPayloadCapacity)} lbs</td></tr>
          <tr><th>Max Hitch Weight</th><td>${fmtInput(truckMaxHitchWeight)} lbs</td></tr>
          <tr><th>Passengers</th><td>${fmtInput(truckPassengers)} lbs</td></tr>
          <tr><th>Cargo</th><td>${fmtInput(truckCargo)} lbs</td></tr>
          <tr><th>Curb Weight</th><td>${truckCurbWeight.toLocaleString()} lbs</td></tr>
          <tr><th>Towing Capacity</th><td>${truckTowingCapacity.toLocaleString()} lbs</td></tr>
          <tr><th>Total Payload (with Hitch)</th><td>${truckTotalPayloadHitched.toLocaleString()} lbs</td></tr>
          <tr><th>Available Payload</th><td>${truckPayloadLeftover.toLocaleString()} lbs</td></tr>
          <tr><th>Hitch Weight Remaining</th><td>${truckHitchWeightLeftover.toLocaleString()} lbs</td></tr>
        </table>
      </div>

      <div class="section">
        <h3>RV / Trailer Data</h3>
        <table>
          <tr><th>Dry Weight (UVW)</th><td>${fmtInput(rvDryWeight)} lbs</td></tr>
          <tr><th>GVWR</th><td>${fmtInput(rvGVWR)} lbs</td></tr>
          <tr><th>Cargo Carrying Capacity (CCC)</th><td>${rvCargoCarryingCapacity.toLocaleString()} lbs</td></tr>
          <tr><th>Hitch Weight</th><td>${fmtInput(rvHitchWeight)} lbs</td></tr>
          <tr><th>Water</th><td>${fmtInput(rvPayloadWater)} lbs</td></tr>
          <tr><th>Propane</th><td>${fmtInput(rvPayloadPropane)} lbs</td></tr>
          <tr><th>Batteries</th><td>${fmtInput(rvPayloadBatteries)} lbs</td></tr>
          <tr><th>Camping Gear</th><td>${fmtInput(rvPayloadCampingGear)} lbs</td></tr>
          <tr><th>Food/Clothes/Misc</th><td>${fmtInput(rvPayloadFoodClothesMisc)} lbs</td></tr>
          <tr><th>Gross Weight Estimate</th><td>${rvGrossWeightEstimate.toLocaleString()} lbs</td></tr>
          <tr><th>Remaining CCC</th><td>${rvAvailablePayload.toLocaleString()} lbs</td></tr>
          <tr><th>Hitch Weight %</th><td>${rvHitchWeightPercent.toFixed(1)}%</td></tr>
        </table>
      </div>

      <div class="section">
        <h3>GCWR Summary</h3>
        <table>
          <tr><th>GCWR Hitched</th><td>${GCVWHitched.toLocaleString()} lbs</td></tr>
          <tr><th>GCWR Available</th><td>${GCVWAvailable.toLocaleString()} lbs</td></tr>
        </table>
      </div>

      <script>window.onload = () => window.print();</script>
      <p class="footer" style="font-style: italic;">© ${copyrightYear} https://towcalculator.app</p>
    </body>
  </html>
`;
    printWindow.document.write(html);
    printWindow.document.close();
    setShowPrintDialog(false);
  };

  return (
    <div>
      <div>
      <div>
        <img src="/logo512.png" alt="Tow Calculator logo" />
        <h2>Towing Calculator</h2>
        <hr></hr>
        {/* ============================ Truck Specs ============================ */}
        <h3>Truck Specs</h3>
        <div className="input-group">
          <label>GVWR:</label>
          <input
            type="number"
            value={truckGVWR}
            onChange={(e) => settruckGVWR(e.target.value)}
          />
        </div>
        <div className="HelpText">
          <strong>G</strong>ross <strong>V</strong>ehicle <strong>W</strong>
          eight <strong>R</strong>ating
        </div>
        <div className="input-group">
          <label>GCWR:</label>
          <input
            type="number"
            value={truckGCWR}
            onChange={(e) => settruckGCWR(e.target.value)}
          />
        </div>
        <div className="HelpText">
          <strong>G</strong>ross <strong>C</strong>ombined <strong>W</strong>
          eight <strong>R</strong>ating
        </div>
        <div className="input-group">
          <label>Payload Capacity:</label>
          <input
            type="number"
            value={truckPayloadCapacity}
            onChange={(e) => settruckPayloadCapacity(e.target.value)}
          />
        </div>
        <div className="input-group">
          <label>Max Hitch Weight:</label>
          <input
            type="number"
            value={truckMaxHitchWeight}
            onChange={(e) => settruckMaxHitchWeight(e.target.value)}
          />
        </div>
        <div className="HelpText">
          Max tongue/pin weight. Use the lowest of the truck, receiver, and
          ball mount ratings, and the weight-distribution rating if you use a
          WD hitch.
        </div>
        <div className="input-group">
          <span className="result-label">Curb Weight:</span>
          <span className="result-value">
            {truckCurbWeight.toLocaleString()}
          </span>
        </div>
        <div className="HelpText">GVWR - Payload capacity</div>
        <div className="input-group">
          <span className="result-label">Towing Capacity:</span>
          <span className="result-value">
            {truckTowingCapacity.toLocaleString()}
          </span>
        </div>
        <div className="HelpText">GCWR - GVWR (assumes payload is at max)</div>
      </div>
      {/* ============================ RV Specs ============================ */}
      <h3>RV Specs</h3>
      <div className="input-group">
        <label>Dry Weight (UVW):</label>
        <input
          type="number"
          value={rvDryWeight}
          onChange={(e) => setrvDryWeight(e.target.value)}
        />
      </div>
      <div className="HelpText">
        <strong>U</strong>nloaded <strong>V</strong>ehicle <strong>W</strong>
        eight from the RV's yellow sticker
      </div>
      <div className="input-group">
        <label>GVWR:</label>
        <input
          type="number"
          value={rvGVWR}
          onChange={(e) => setrvGVWR(e.target.value)}
        />
      </div>
      <div className="HelpText">
        <strong>G</strong>ross <strong>V</strong>ehicle <strong>W</strong>
        eight <strong>R</strong>ating
      </div>
      <div className="input-group">
        <label>Hitch Weight:</label>
        <input
          type="number"
          value={rvHitchWeight}
          onChange={(e) => setrvHitchWeight(e.target.value)}
        />
      </div>
      <div className="HelpText">
        Typically 10-15% of loaded weight for travel trailers, 15-25% for
        fifth wheels. Check it below under "Hitch Weight %".
      </div>
      {/* ============================ Truck GVWR & Payload ============================ */}
      <h3>Truck GVWR & Payload</h3>
      <div className="input-group">
        <label>Passengers</label>
        <input
          type="number"
          value={truckPassengers}
          onChange={(e) => settruckPassengers(e.target.value)}
        />
      </div>
      <div className="input-group">
        <label>Cargo</label>
        <input
          type="number"
          value={truckCargo}
          onChange={(e) => settruckCargo(e.target.value)}
        />
      </div>
      <div className="HelpText">
        Count everything that rides in or on the truck: the weight-distribution
        hitch, toolbox, bed cover, and that cooler you swear is light.
      </div>
      <div className="input-group">
        <span className="result-label">Total Payload (no hitch):</span>
        <span className="result-value">
          {truckTotalPayload.toLocaleString()}
        </span>
      </div>
      <div className="HelpText">Passengers + Cargo</div>
      <div className="input-group">
        <span className="result-label">RV Hitch Weight:</span>
        <span className="result-value">{fmtInput(rvHitchWeight)}</span>
      </div>
      <div className="HelpText">Entered above in RV specs</div>
      <div className="input-group">
        <span className="result-label">Hitch Weight Remaining:</span>
        <span className="result-value">
          {truckHitchWeightLeftover.toLocaleString()}
        </span>
      </div>
      <div className="HelpText">
        Max hitch weight - RV hitch weight. Negative number here means the
        hitch is overloaded.
      </div>
      <div className="input-group">
        <span className="result-label">Total payload (w/ hitch):</span>
        <span className="result-value">
          {truckTotalPayloadHitched.toLocaleString()}
        </span>
      </div>
      <div className="HelpText">Total payload + Hitch weight</div>
      <div className="input-group">
        <span className="result-label">Truck Available Payload:</span>
        <span className="result-value">
          {truckPayloadLeftover.toLocaleString()}
        </span>
      </div>
      <div className="HelpText">
        Remaining available payload in truck. Negative number here means truck
        is overloaded.
      </div>
      {/* ============================ RV GVWR & Cargo Carrying Capacity ============================ */}
      <h3>RV GVWR & Cargo Carrying Capacity</h3>
      <div className="input-group">
        <span className="result-label">Dry Weight (UVW):</span>
        <span className="result-value">{fmtInput(rvDryWeight)}</span>
      </div>
      <div className="HelpText">Entered above in RV specs</div>
      <div className="input-group">
        <label>Total Water:</label>
        <input
          type="number"
          value={rvPayloadWater}
          onChange={(e) => setrvPayloadWater(e.target.value)}
        />
      </div>
      <div className="HelpText">1 gallon of water ≈ 8.34 lbs.</div>
      <div className="input-group">
        <label>Propane:</label>
        <input
          type="number"
          value={rvPayloadPropane}
          onChange={(e) => setrvPayloadPropane(e.target.value)}
        />
      </div>
      <div className="HelpText">
        Verify if this is already included in RV dry weight
      </div>
      <div className="input-group">
        <label>Batteries:</label>
        <input
          type="number"
          value={rvPayloadBatteries}
          onChange={(e) => setrvPayloadBatteries(e.target.value)}
        />
      </div>
      <div className="HelpText">
        Verify if this is already included in RV dry weight
      </div>
      <div className="input-group">
        <label>Camping Gear:</label>
        <input
          type="number"
          value={rvPayloadCampingGear}
          onChange={(e) => setrvPayloadCampingGear(e.target.value)}
        />
      </div>
      <div className="input-group">
        <label>Food/Clothes/Misc:</label>
        <input
          type="number"
          value={rvPayloadFoodClothesMisc}
          onChange={(e) => setrvPayloadFoodClothesMisc(e.target.value)}
        />
      </div>
      <div className="input-group">
        <span className="result-label">Gross Weight Estimate:</span>
        <span className="result-value">
          {rvGrossWeightEstimate.toLocaleString()}
        </span>
      </div>
      <div className="HelpText">Dry weight + all cargo</div>
      <div className="input-group">
        <span className="result-label">Hitch Weight %:</span>
        <span className="result-value">
          {rvHitchWeightPercent.toFixed(1)}%
        </span>
      </div>
      <div className="HelpText">
        Hitch weight ÷ gross weight estimate. Below ~10% on a travel trailer
        risks trailer sway.
      </div>
      <div className="input-group">
        <span className="result-label">RV GVWR:</span>
        <span className="result-value">{fmtInput(rvGVWR)}</span>
      </div>
      <div className="HelpText">Entered above in RV specs</div>
      <div className="input-group">
        <span className="result-label">Cargo Carrying Capacity (CCC):</span>
        <span className="result-value">
          {rvCargoCarryingCapacity.toLocaleString()}
        </span>
      </div>
      <div className="HelpText">
        RV GVWR - Dry weight (UVW). Should match the CCC on the RV's yellow
        sticker.
      </div>
      <div className="input-group">
        <span className="result-label">Remaining CCC:</span>
        <span className="result-value">
          {rvAvailablePayload.toLocaleString()}
        </span>
      </div>
      <div className="HelpText">
        CCC - everything you've loaded. Negative number here means RV is
        overloaded.
      </div>
      {/* ============================ GCWR and Tow Capacity ============================ */}
      <h3>GCWR and Tow Capacity</h3>
      <div className="input-group">
        <span className="result-label">GCWR Hitched:</span>
        <span className="result-value">{GCVWHitched.toLocaleString()}</span>
      </div>
      <div className="HelpText">
        Truck curb weight + truck payload + RV gross weight estimate
      </div>
      <div className="input-group">
        <span className="result-label">GCWR Available:</span>
        <span className="result-value">{GCVWAvailable.toLocaleString()}</span>
      </div>
      <div className="HelpText">
        GCWR - GCWR Hitched (immediately above value). This is how much more you
        could tow, in theory.
      </div>
      <div className="print-button-container">
      <button onClick={() => setShowPrintDialog(true)}>Generate Tow Report</button>
      </div>
      {showPrintDialog && (
        <div className="print-dialog">
          <div className="print-dialog-content">
            <h3>Provide Truck and Trailer Name</h3>
            <label>Truck Name: </label>
            <input type="text" value={truckName} onChange={(e) => setTruckName(e.target.value)} />
            <br></br>
            <br></br>
            <label>Trailer Name: </label>
            <input type="text" value={trailerName} onChange={(e) => setTrailerName(e.target.value)} />
            <div style={{ marginTop: '1rem' }}>
              <button onClick={generatePrintableReport}>Generate Report</button>
              <button onClick={() => setShowPrintDialog(false)} style={{ marginLeft: '1rem' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
      <div className="footer">
        <hr></hr>
        <p>
          The towing calculator was created by Abrom Douglas III. Support
          this app and others{" "}
          <a href="https://ko-fi.com/abrom" target="_blank" rel="noreferrer">
            here
          </a>
          .
        </p>
        <p>
          To learn more visit the{" "}
          <a
            href="https://github.com/iamabrom/towcalculator#readme"
            target="_blank" rel="noreferrer"
          >
            GitHub repo
          </a>
        </p>
        <p>
          Something broken, want a feature added, or just want to say hi- create
          a{" "}
          <a
            href="https://github.com/iamabrom/towcalculator/issues/new"
            target="_blank" rel="noreferrer"
          >
            issue
          </a>{" "}
          or start/participate in a{" "}
          <a
            href="https://github.com/iamabrom/towcalculator/discussions"
            target="_blank" rel="noreferrer"
          >
            discussion
          </a>
        </p>
        <hr></hr>
        <p className="copyrightcenter">
          ©{new Date().getFullYear()}{" Abrom Douglas III"}
          <br></br>
          <a href="https://weekendrvers.com" target="_blank" rel="noreferrer">
            weekendrvers.com
          </a>{" "}
          <a href="https://abrom.dev" target="_blank" rel="noreferrer">
            abrom.dev
          </a>
        </p>
      </div>
    </div>
    </div>
  );
};

export default Calculator;
