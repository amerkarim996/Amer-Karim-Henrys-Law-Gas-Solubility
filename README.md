# Amer Karim · Henry's Law and Gas Solubility

How much gas dissolves at a partial pressure, the Henry constant read back from measurements, and the pressure a wanted concentration needs. In Arabic.

**Live:** https://amerkarim996.github.io/Amer-Karim-Henrys-Law-Gas-Solubility/

## What it does

1. **The concentration.** `c = k_H × p` with the Henry constant in `mol/(L·atm)` and the pressure in atmospheres, and the moles and the mass in a chosen volume when the molar mass is given. A constant of 0.034 at 1 atm gives 0.034 mol/L, which is 1.088 g of oxygen in a litre.
2. **The constant from two readings.** Each reading gives its own constant, and the page prints the mean and the relative spread between them, so a pair of measurements that do not fit the law shows up as a number rather than a feeling.
3. **The pressure a target needs.** `p = c / k_H`, in atmospheres and in kilopascals.

Refused in Arabic: a Henry constant of zero or below, a negative partial pressure, a zero volume or molar mass when the mass is asked for, two readings at the same pressure, a zero target concentration, and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Henry.solubility(0.034, 2).concentration          // 0.068
Henry.solubility(0.034, 1, 1, 32).mass            // 1.088
Henry.constantFromTwo(0.03, 1, 0.08, 2).mean      // 0.035
Henry.pressureFor(0.034, 0.085).pressure          // 2.5
```

## Tests

```bash
npm test
```

The 13 tests cover the concentration at one atmosphere, the doubling with pressure, the mass in a litre, the constant from a measurement, two readings agreeing with a zero spread, two readings disagreeing with their spread, the pressure a target needs, the round trip from that pressure back to the target, a zero pressure dissolving nothing without being refused, every refusal with its Arabic message, the library in a bare `vm` context, no duplicate id, and the page loading that same library without multiplying the constant itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
