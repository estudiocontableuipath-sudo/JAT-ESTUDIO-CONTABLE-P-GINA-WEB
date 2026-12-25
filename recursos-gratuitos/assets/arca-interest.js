/* Interés resarcitorio simple: cuota vencida × tasa mensual / 30 × días corridos.
 * Fuentes: Res. ME 3/2024 art. 7 y Res. ME 823/2025. La tasa futura no se garantiza.
 * Este simulador usa las fechas nominales 16/26 (10 días), no un calendario bancario.
 */
(function(root){
  const round = value => Math.round((value + Number.EPSILON) * 100) / 100;
  function estimateLatePayment(quota, monthlyRate, days=10){
    if (![quota, monthlyRate, days].every(Number.isFinite) || quota < 0 || monthlyRate < 0 || days < 0 || !Number.isInteger(days)) throw new Error('Revisá cuota, tasa y días de mora.');
    const installment = round(quota);
    const interest = round(installment * monthlyRate / 100 / 30 * days);
    return {installment, interest, total:round(installment+interest), days, monthlyRate, dailyRate:monthlyRate/30};
  }
  root.JATLatePayment=estimateLatePayment;
  if(typeof module!=='undefined'&&module.exports)module.exports={estimateLatePayment};
})(typeof window==='undefined'?globalThis:window);
