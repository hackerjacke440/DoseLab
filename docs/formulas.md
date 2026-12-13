# Formulas

| Module | Formula | Assumptions and limits |
|---|---|---|
| Basic dose | V = (Qp ÷ Qd) × Vd | Qp and Qd same dimension |
| Rule of Three | X = (B × C) / A | A, C same dimension; user confirms proportionality |
| Volume | V = Q ÷ C | mass with mass/volume, IU with IU/mL |
| Concentration | C = Q ÷ V | V is total volume |
| Dilution | C1·V1 = C2·V2 | C2 ≤ C1, V2 ≥ V1 |
| Reconstitution | V = Qc ÷ (Qtot ÷ Vfinal) | final volume or concentration required; never assumed from solvent |
| Infusion rate | D = V ÷ T | constant rate |
| Drops/min | N = V·F ÷ T(min) | drop factor entered by user |
| Duration | T = V ÷ D | constant rate |
| Weight-based | Q = d·P ; q = Q ÷ n | values supplied by user; no maximum is checked |
| Conversion | y = x·k | same dimension only |

Full explanations and worked examples: `src/content/formulas.ts`.

Display: at most 3 decimals, half-up; values under 0.1 keep 3 significant digits. 40-digit internal precision.
