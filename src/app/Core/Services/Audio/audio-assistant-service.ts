import {
  DOCUMENT,
  isPlatformBrowser,
} from '@angular/common';

import {
  inject,
  Injectable,
  OnDestroy,
  PLATFORM_ID,
  signal,
} from '@angular/core';

import {
  NavigationEnd,
  Router,
} from '@angular/router';

import { filter, Subscription } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AudioAssistantService implements OnDestroy {
  private readonly router = inject(Router);
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);

  private audio: HTMLAudioElement | null = null;
  private routerSubscription?: Subscription;

  // Remembered between visits; the floating button reads it.
  readonly muted = signal(false);
  private get isMuted(): boolean {
    return this.muted();
  }
  private userInteracted = false;
  private currentRoute = '';

  private readonly audioBasePath = '/Assets/Audio/';

  private readonly audioFiles: Record<string, string> = {
    welcome: 'Welcome%20Page.mp3',
    home: 'Home.mp3',
    about: 'About.mp3',
    chicken: 'Chicken.mp3',
    chicks: 'Chicks.mp3',
    feed: 'Feed.mp3',
    feedType: 'FeedType.mp3',
    feedProducts: 'FeedProduct.mp3',
    contact: 'Contact.mp3',
    cycleCalculator: 'cycle-calculator.mp3',
    notFound: 'NotFound.mp3',
    rawMaterials: 'row-matrials.mp3',
    medicines: 'medicine-products.mp3',
    medicinesCategory: 'medicines-category.mp3',
  };

  constructor() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.muted.set(this.readMuted());
    this.audio = new Audio();
    this.audio.preload = 'auto';
    this.audio.volume = 1;

    // تشغيل الصوت عند كل انتقال ناجح.
    this.routerSubscription = this.router.events
      .pipe(
        filter(
          (event): event is NavigationEnd =>
            event instanceof NavigationEnd
        )
      )
      .subscribe((event) => {
        this.playForRoute(event.urlAfterRedirects);
      });

    // معالجة الصفحة الحالية لو الـ Service اتفعّل بعد بدء التنقل.
    this.currentRoute = this.router.url;
    this.playForRoute(this.currentRoute);

    // السماح بمحاولة التشغيل بعد تفاعل المستخدم.
    const unlockAudio = () => {
      if (this.userInteracted) {
        return;
      }

      this.userInteracted = true;

      this.document.removeEventListener('click', unlockAudio);
      this.document.removeEventListener('keydown', unlockAudio);
      this.document.removeEventListener('touchstart', unlockAudio);

      if (!this.isMuted && this.currentRoute) {
        this.playForRoute(this.currentRoute);
      }
    };

    this.document.addEventListener('click', unlockAudio);
    this.document.addEventListener('keydown', unlockAudio);
    this.document.addEventListener('touchstart', unlockAudio);
  }

  private getAudioFile(url: string): string | null {
    const path = url.split('?')[0].split('#')[0];

    if (path === '/' || path === '/welcome') {
      return this.audioFiles['welcome'];
    }

    if (path === '/home') {
      return this.audioFiles['home'];
    }

    if (path === '/about') {
      return this.audioFiles['about'];
    }

    if (path === '/chicken') {
      return this.audioFiles['chicken'];
    }

    if (path === '/chicks') {
      return this.audioFiles['chicks'];
    }

    if (path === '/feed/products' || path.startsWith('/feed/products/')) {
      return this.audioFiles['feedProducts'];
    }

    if (path === '/feed/company' || path.startsWith('/feed/company/')) {
      return this.audioFiles['feedType'];
    }

    if (path === '/feed') {
      return this.audioFiles['feed'];
    }

    if (path === '/contact') {
      return this.audioFiles['contact'];
    }

    if (path === '/cycle-calculator') {
      return this.audioFiles['cycleCalculator'];
    }

    if (path === '/raw-materials') {
      return this.audioFiles['rawMaterials'];
    }
    if (path === '/medicines/products' || path.startsWith('/medicines/products')) {
      return this.audioFiles['medicines'];
    }
    if (path === '/medicines') {
      return this.audioFiles['medicinesCategory'];
    }



    return this.audioFiles['notFound'];
  }

  private playForRoute(url: string): void {
    if (!this.audio) {
      return;
    }

    this.currentRoute = url;

    const audioFile = this.getAudioFile(url);

    if (!audioFile) {
      this.stop();
      return;
    }

    const audioUrl = this.audioBasePath + audioFile;

    // لو نفس الملف شغال بالفعل، لا تعيد تشغيله.
    if (
      this.audio.src.endsWith(audioUrl) &&
      !this.audio.paused
    ) {
      return;
    }

    this.audio.pause();
    this.audio.currentTime = 0;
    this.audio.src = audioUrl;
    this.audio.load();

    if (this.isMuted) {
      return;
    }

    void this.tryPlay();
  }

  private async tryPlay(): Promise<void> {
    if (!this.audio || this.isMuted) {
      return;
    }

    try {
      await this.audio.play();
    } catch (error) {
      console.warn(
        'تعذر تشغيل صوت الصفحة. تحقق من مسار الملف أو سياسة التشغيل التلقائي.',
        error
      );
    }
  }

  stop(): void {
    if (!this.audio) {
      return;
    }

    this.audio.pause();
    this.audio.currentTime = 0;
  }

  mute(): void {
    this.remember(true);
    this.audio?.pause();
  }

  unmute(): void {
    this.remember(false);

    // playForRoute skips a file that is already loaded and playing, so this resumes the current page.
    if (this.currentRoute) {
      this.playForRoute(this.currentRoute);
    }
  }

  toggleMute(): void {
    this.isMuted ? this.unmute() : this.mute();
  }

  private readMuted(): boolean {
    try {
      return localStorage.getItem('alzainhom_audio_muted') === '1';
    } catch {
      return false;
    }
  }

  private remember(muted: boolean): void {
    this.muted.set(muted);
    try {
      localStorage.setItem('alzainhom_audio_muted', muted ? '1' : '0');
    } catch {
      // Storage blocked: the choice lasts until the page closes.
    }
  }

  setVolume(volume: number): void {
    if (this.audio) {
      this.audio.volume = Math.min(1, Math.max(0, volume));
    }
  }

  ngOnDestroy(): void {
    this.routerSubscription?.unsubscribe();

    if (this.audio) {
      this.audio.pause();
      this.audio.src = '';
      this.audio = null;
    }
  }
}
