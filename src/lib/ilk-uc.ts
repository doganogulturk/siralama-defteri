/**
 * Ana ekran kartındaki "1. x • 2. y • 3. z" satırının adları. Yer dar olduğu için yalnızca ad; ama aynı ad
 * birden çok kez geçiyorsa ("Pepsi • Pepsi • Pepsi") ayıran çeşit de yazılıyor.
 */
export function ilkUcAdlari(kayitlar: { ad: string; alt_ad: string | null }[]): string[] {
  return kayitlar.map(k => {
    const tekrar = kayitlar.filter(b => b.ad === k.ad).length > 1;
    return tekrar && k.alt_ad ? `${k.ad} ${k.alt_ad}` : k.ad;
  });
}
