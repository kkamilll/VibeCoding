/**
 * CoinEngine - Logika i obsługa 3D Rzutu Monetą (Orzeł czy Reszka)
 */
class CoinEngine {
  constructor(coinElId) {
    this.coinEl = document.getElementById(coinElId);
    this.isFlipping = false;
    this.currentRotation = 0;
    this.onSpinComplete = null;
  }

  flip() {
    if (this.isFlipping || !this.coinEl) return;

    this.isFlipping = true;
    if (window.soundEngine) window.soundEngine.playCoinFlip();

    // Losowanie wyniku (0 = Orzeł, 1 = Reszka)
    const resultSide = Math.random() < 0.5 ? 0 : 1;

    // Kąt obrotu: minimum 5 pełnych obrotów (1800 deg) + poprawny kąt dla wyniku
    const extraRotations = 5 * 360;
    const shownSide = (this.currentRotation / 180) % 2;
    const targetDeg = extraRotations + (shownSide === resultSide ? 0 : 180);
    this.currentRotation += targetDeg;

    const from = this.currentRotation - targetDeg;
    const animation = this.coinEl.animate([
      { transform: `translateY(0) rotateY(${from}deg)`, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
      { transform: `translateY(-120px) rotateY(${from + targetDeg * 0.6}deg)`, easing: 'cubic-bezier(0.5, 0, 0.8, 0.6)' },
      { transform: `translateY(0) rotateY(${this.currentRotation}deg)` }
    ], { duration: 2200 });
    this.coinEl.style.transform = `rotateY(${this.currentRotation}deg)`;

    animation.onfinish = () => {
      this.isFlipping = false;
      window.soundEngine.playCoinLand();
      const text = window.i18n.t(resultSide === 0 ? 'coinHeadsResult' : 'coinTailsResult');
      if (this.onSpinComplete) this.onSpinComplete({ text });
    };
  }
}

window.CoinEngine = CoinEngine;
