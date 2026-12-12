(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Henry = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function positive(v, name) {
    num(v, name);
    if (v <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return v;
  }

  function notNegative(v, name) {
    num(v, name);
    if (v < 0) throw new Error(name + ' لازم يكون موجب أو صفر');
    return v;
  }

  // concentration of the dissolved gas from the Henry constant and its partial pressure
  function solubility(kH, pressure, volume, mr) {
    positive(kH, 'ثابت هنري');
    notNegative(pressure, 'الضغط الجزئي');
    var concentration = kH * pressure;
    var out = { concentration: concentration, kH: kH, pressure: pressure };
    if (volume !== undefined || mr !== undefined) {
      positive(volume, 'الحجم');
      positive(mr, 'الكتلة المولية');
      out.moles = concentration * volume;
      out.mass = out.moles * mr;
    }
    return out;
  }

  // the constant from a measured concentration at a measured pressure
  function constantFrom(concentration, pressure) {
    notNegative(concentration, 'التركيز');
    positive(pressure, 'الضغط الجزئي');
    return { kH: concentration / pressure, concentration: concentration, pressure: pressure };
  }

  // the constant from two readings, and how far the two disagree
  function constantFromTwo(c1, p1, c2, p2) {
    notNegative(c1, 'التركيز الأول');
    notNegative(c2, 'التركيز التاني');
    positive(p1, 'الضغط الأول');
    positive(p2, 'الضغط التاني');
    if (p1 === p2) throw new Error('الضغطين لازم يكونوا مختلفين، وإلا مفيش قراءتين');
    var k1 = c1 / p1, k2 = c2 / p2;
    var mean = (k1 + k2) / 2;
    return {
      k1: k1,
      k2: k2,
      mean: mean,
      spread: Math.abs(k1 - k2),
      relativeSpread: mean === 0 ? 0 : Math.abs(k1 - k2) / mean * 100
    };
  }

  // the partial pressure a wanted concentration needs
  function pressureFor(kH, target) {
    positive(kH, 'ثابت هنري');
    positive(target, 'التركيز المطلوب');
    return { pressure: target / kH, kH: kH, target: target };
  }

  return {
    solubility: solubility,
    constantFrom: constantFrom,
    constantFromTwo: constantFromTwo,
    pressureFor: pressureFor
  };
}));
