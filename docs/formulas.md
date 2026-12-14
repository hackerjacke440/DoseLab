# Formulas

All examples use the app's "Load an example" values. They are arithmetic exercises, not dosing guidance.

| Calculator | Formula | Example | Result |
|---|---|---|---|
| Dose to volume | `V = (Qp ÷ Qd) × Vd` | 125 mg prescribed; 500 mg in 5 mL | 1.25 mL |
| Rule of Three | `X = (B × C) ÷ A` | 500 mg → 5 mL; 125 mg → X | 1.25 mL |
| Volume | `V = Q ÷ C` | 300 mg at 40 mg/mL | 7.5 mL |
| Concentration | `C = Q ÷ V` | 1 g in 250 mL total | 4 mg/mL |
| Dilution | `C1 × V1 = C2 × V2` | C1 10 mg/mL, C2 2 mg/mL, V2 50 mL | V1 10 mL, diluent 40 mL |
| Reconstitution | `C = Qtot ÷ Vfinal`, `V = Qc ÷ C` | 1 g, final volume 4 mL; need 600 mg | 250 mg/mL, 2.4 mL |
| Infusion rate | `D = V ÷ T` | 1000 mL over 8 h | 125 mL/h |
| Drops per minute | `N = (V × F) ÷ T` (T in min) | 500 mL over 4 h, 20 drops/mL | ≈ 41.667 drops/min |
| Infusion duration | `T = V ÷ D` | 750 mL at 100 mL/h | 7.5 h (450 min) |
| Weight-based | `Q = d × P`, `q = Q ÷ n` | 15 mg/kg, 22 kg | 330 mg |
| Unit conversion | `y = x × k` | 2.5 g to mg | 2500 mg |

## Assumptions and limits

| Calculator | Rule |
|---|---|
| Dose to volume | Prescribed and available quantities are of the same kind (mass or IU) |
| Rule of Three | A and C are of the same kind; the user confirms the relationship is proportional |
| Volume | Mass goes with mass/volume; IU goes with IU/mL |
| Concentration | V is the **total** volume |
| Dilution | C2 ≤ C1 and V2 ≥ V1 |
| Reconstitution | Final volume or final concentration is required; final volume is never assumed to equal solvent volume |
| Infusion rate, duration | Constant rate |
| Drops per minute | The user enters the drop factor; there is no default |
| Weight-based | The user supplies all values; no maximum dose is checked |
| Unit conversion | Same dimension only |

## Precision and display

- Arithmetic uses `decimal.js` with 40 significant digits.
- Results show at most 3 decimal places, rounded half-up. Values under 0.1 keep 3 significant digits.
- A rounded result is marked with `≈`.

Full explanations and common mistakes: [`src/content/formulas.ts`](../src/content/formulas.ts).
