# Safety and privacy

DoseLab is for education only. A result is labelled **"Mathematically valid input. Verification required."** and is never presented as approved.

## Refused inputs

The app explains the problem instead of giving a result when:

- a required value is missing, zero, negative or not a number;
- a value is outside the supported range (below 1e-12 or above 1e12);
- units are incompatible;
- the Rule of Three relationship has not been confirmed;
- a dilution would concentrate;
- reconstitution data are inconsistent, or the final volume is below the solvent volume;
- the quantity to draw is more than the vial holds;
- the number of doses per day is not a whole number.

## Warnings

| Warning | When |
|---|---|
| Possible thousands separator | Input such as `1.000` or `1,000`. **It is read as one**, not one thousand |
| Syringe capacity exceeded | The volume is larger than the capacity entered |
| Very small volume | Under 0.1 mL |
| More than the available volume | The result needs more than one stock container |
| Drop rounding | Drops per minute is not a whole number |
| Solvent is not final volume | Shown on every reconstitution |

## Not checked

Clinical appropriateness, maximum doses, compatibility and stability. A mathematically valid result can still be clinically wrong.

## Privacy

- No account, server, analytics or external request.
- History (last 20 calculations), progress and preferences stay in the browser.
- History can be switched off, or deleted together with progress, in Settings.
- A content security policy limits loading to the app's own origin.
- Do not enter patient-identifying information.
