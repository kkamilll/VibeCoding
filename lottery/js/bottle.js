/**
 * BottleEngine - Silnik renderowania i fizyki Zakręcania Butelką (Spin the Bottle)
 */
class BottleEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;

    this.items = [];
    this.currentAngle = 0; // w radianach (szyjka Butelki)
    this.isSpinning = false;
    this.spinDuration = 5000;
    this.onSpinComplete = null;
    this.lastSectorIndex = -1;
    this.isDpiSet = false;

    if (this.canvas) {
      this.setupDPI();
      this.draw();
    }
  }

  setupDPI() {
    if (!this.canvas || !this.ctx || this.isDpiSet) return;
    const dpr = window.devicePixelRatio || 1;
    if (dpr > 1) {
      this.canvas.width = 600 * dpr;
      this.canvas.height = 600 * dpr;
      this.ctx.scale(dpr, dpr);
      this.isDpiSet = true;
    }
  }

  setItems(items) {
    this.items = items;
    this.draw();
  }

  setSpinDuration(seconds) {
    this.spinDuration = seconds * 1000;
  }

  draw() {
    if (!this.canvas || !this.ctx) return;
    const ctx = this.ctx;
    const width = 600;
    const height = 600;
    const centerX = width / 2;
    const centerY = height / 2;
    const outerRadius = 220;

    ctx.clearRect(0, 0, width, height);

    if (!this.items || this.items.length === 0) {
      ctx.save();
      ctx.fillStyle = '#5b656b';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(window.i18n.t('emptyCanvas'), centerX, centerY);
      ctx.restore();
      return;
    }

    const count = this.items.length;
    const sectorAngle = (2 * Math.PI) / count;

    const badgeRadius = Math.max(5, Math.min(46, sectorAngle * outerRadius * 0.45));

    // 1. Rysowanie graczy / opcji w okręgu
    for (let i = 0; i < count; i++) {
      const angle = i * sectorAngle;
      const x = centerX + Math.cos(angle) * outerRadius;
      const y = centerY + Math.sin(angle) * outerRadius;

      ctx.save();
      ctx.translate(x, y);

      // Karta opcji / Kółko z tekstem
      ctx.beginPath();
      ctx.arc(0, 0, badgeRadius, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#2c7350';
      ctx.stroke();

      // Tekst opcji
      ctx.fillStyle = '#23292d';
      ctx.font = '600 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (badgeRadius >= 18) {
        const chars = Array.from(this.items[i].text);
        const text = chars.length > 9 ? chars.slice(0, 8).join('') + '…' : this.items[i].text;
        ctx.fillText(text, 0, 0, badgeRadius * 2 - 8);
      }

      ctx.restore();
    }

    // 2. Rysowanie butelki
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(this.currentAngle);

    // Cień pod butelką
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, 5, 30, 90, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.filter = 'blur(6px)';
    ctx.fill();
    ctx.restore();

    // Główny korpus butelki
    // Dolna podstawa butelki (dno skierowane w dół: +y)
    ctx.beginPath();
    ctx.moveTo(-22, 60);
    ctx.quadraticCurveTo(-26, 90, -18, 100);
    ctx.lineTo(18, 100);
    ctx.quadraticCurveTo(26, 90, 22, 60);
    // Ramiona i szyjka (szyjka skierowana w górę: -y)
    ctx.quadraticCurveTo(24, 0, 10, -30);
    ctx.lineTo(8, -90); // Szyjka
    ctx.lineTo(-8, -90);
    ctx.lineTo(-10, -30);
    ctx.quadraticCurveTo(-24, 0, -22, 60);
    ctx.closePath();

    ctx.fillStyle = '#3f7d4e';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#255233';
    ctx.stroke();

    // Zakrętka na czubku (szyjka)
    ctx.fillStyle = '#c9a24a';
    ctx.fillRect(-9, -96, 18, 8);
    ctx.strokeStyle = '#8a6a22';
    ctx.strokeRect(-9, -96, 18, 8);

    // Etykieta na Butelce
    ctx.fillStyle = '#f3ead2';
    ctx.fillRect(-16, 20, 32, 35);
    ctx.fillStyle = '#5a3b1e';
    ctx.font = '800 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPIN', 0, 37);

    // Błyszczące refleksy światła na szkle
    ctx.beginPath();
    ctx.moveTo(-15, 50);
    ctx.lineTo(-6, -75);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.stroke();

    ctx.restore();
  }

  spin() {
    if (this.isSpinning || !this.items || this.items.length === 0) return;

    this.isSpinning = true;
    const startTime = performance.now();
    const startAngle = this.currentAngle;

    const fullRotations = 6 + Math.floor(Math.random() * 6);
    const randomTarget = Math.random() * Math.PI * 2;
    const totalDelta = fullRotations * Math.PI * 2 + randomTarget;
    const targetAngle = startAngle + totalDelta;

    const sectorAngle = (Math.PI * 2) / this.items.length;

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / this.spinDuration);

      const easeOut = 1 - Math.pow(1 - progress, 3.8);
      this.currentAngle = startAngle + totalDelta * easeOut;

      // Szyjka butelki celuje pod kątem (currentAngle - Math.PI / 2)
      // Sprawdzanie sektora
      const tipAngle = (this.currentAngle - Math.PI / 2 + Math.PI * 4) % (Math.PI * 2);
      const currentSector = Math.floor(tipAngle / sectorAngle);

      if (currentSector !== this.lastSectorIndex) {
        this.lastSectorIndex = currentSector;
        if (window.soundEngine) window.soundEngine.playTick();
      }

      this.draw();

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.isSpinning = false;
        this.currentAngle = targetAngle % (Math.PI * 2);
        this.draw();

        const winnerIndex = this.calculateWinnerIndex();
        const winnerItem = this.items[winnerIndex];

        if (this.onSpinComplete) {
          this.onSpinComplete(winnerItem, winnerIndex);
        }
      }
    };

    requestAnimationFrame(animate);
  }

  calculateWinnerIndex() {
    if (!this.items || this.items.length === 0) return -1;
    const count = this.items.length;
    const sectorAngle = (2 * Math.PI) / count;

    // Szyjka butelki znajduje się pod kątem -Math.PI / 2 w lokalnym układzie butelki
    // Zatem aktualny kąt szyjki w przestrzeni świata to: (this.currentAngle - Math.PI/2)
    let pointerAngle = (this.currentAngle - Math.PI / 2) % (2 * Math.PI);
    if (pointerAngle < 0) pointerAngle += 2 * Math.PI;

    // Odnajdujemy najbliższy sektor opcji (sektory są w kątach i * sectorAngle)
    let minDiff = Infinity;
    let closestIndex = 0;

    for (let i = 0; i < count; i++) {
      const targetSectorAngle = (i * sectorAngle) % (2 * Math.PI);
      let diff = Math.abs(pointerAngle - targetSectorAngle);
      if (diff > Math.PI) diff = 2 * Math.PI - diff;

      if (diff < minDiff) {
        minDiff = diff;
        closestIndex = i;
      }
    }

    return closestIndex;
  }
}

window.BottleEngine = BottleEngine;
