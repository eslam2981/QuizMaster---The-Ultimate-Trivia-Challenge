class SoundController {
    constructor() {
        this.audioCtx = null;
    }
    init() {
        if (!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    }

    playTone(frequency, type, duration, vol = 0.1, delay = 0) {
        this.init();
        const oscillator = this.audioCtx.createOscillator();
        const gainNode = this.audioCtx.createGain();
        
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(frequency, this.audioCtx.currentTime + delay);
        
        gainNode.gain.setValueAtTime(vol, this.audioCtx.currentTime + delay);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + delay + duration);
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioCtx.destination);
        
        oscillator.start(this.audioCtx.currentTime + delay);
        oscillator.stop(this.audioCtx.currentTime + delay + duration);
    }


    playCorrect() {
        this.playTone(523.25, 'sine', 0.1, 0.1, 0);    
        this.playTone(659.25, 'sine', 0.1, 0.1, 0.1);  
        this.playTone(783.99, 'sine', 0.3, 0.1, 0.2);  
    }

    playWrong() {
        this.playTone(300, 'sawtooth', 0.2, 0.1, 0);
        this.playTone(200, 'sawtooth', 0.3, 0.1, 0.15);
    }
    playTick() {
        this.playTone(900, 'sine', 0.05, 0.03, 0); 
    }
}

export const sounds = new SoundController();
