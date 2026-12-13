import gsap from 'gsap';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { AthleteRig, RoundOutfitId, RoundVehicleId } from './AthleteRig';
import {
  AnswerIndex,
  GamePhase,
  GameSnapshot,
  ProjectedTargetPoint,
  QUESTIONS_PER_ROUND,
  QuizCategory,
  QuizQuestion,
  StageConfig,
} from './GameState';
import {
  JammieCustomization,
  loadJammieCustomization,
  saveJammieCustomization,
} from './JammieCharacterConfig';
import { JammieScrollingPath, SEGMENT_LENGTH } from './JammieScrollingPath';
import {
  DEFAULT_PERSONALIZATION,
  PersonalizationConfig,
} from './PersonalizationConfig';
import { QuestionManager } from './QuestionManager';
import { RoundThemeManager } from './RoundThemeManager';
import { MAX_TOTAL_SCORE, ScoringSystem } from './ScoringSystem';
import { SoundManager } from './SoundManager';
import { SportsStageController } from './StageCommon';
import { createSportsStage } from './stages';

export interface EngineCallbacks {
  onSnapshot: (snapshot: GameSnapshot) => void;
  onTargetsProjected: (points: ProjectedTargetPoint[]) => void;
  onWebGLFallback: (reason: string) => void;
  onRoundComplete: (roundNumber: number) => void;
  onRequestPersonalize?: () => void;
}

const _projVec = new THREE.Vector3();
const _mouseNdc = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Core 3D Sports Quiz Game Engine with Jammie.ai Continuous 3D Perspective Scrolling Path.
 * Powers wheel/swipe scroll entry from the crimson landing screen directly onto Stage 1,
 * physical forward scroll travel across all 12 stitched color-blocked arenas, live Jammie
 * customization, raycast + drag aiming, and deterministic WebGL resource disposal.
 */
export class GameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;

  public readonly questionManager = new QuestionManager();
  public readonly scoring = new ScoringSystem();
  public readonly sound = new SoundManager();

  private renderer: THREE.WebGLRenderer | null = null;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private athlete: AthleteRig;
  private scrollingPath: JammieScrollingPath | null = null;
  private roundThemeManager = new RoundThemeManager();
  private personalization: PersonalizationConfig = { ...DEFAULT_PERSONALIZATION };
  private currentStage: SportsStageController | null = null;
  private outgoingStage: SportsStageController | null = null;
  private introShowcase = new THREE.Group();
  private introWordmarkTex: THREE.CanvasTexture | null = null;
  private introWordmarkMat: THREE.MeshBasicMaterial | null = null;

  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;
  private envTex: THREE.Texture | null = null;

  private raycaster = new THREE.Raycaster();
  private isSoftwareGl = false;
  private maxAnisotropy = 4;

  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();
  private elapsed = 0;
  private lastRaycastMs = 0;
  private touchStartY: number | null = null;

  // Game state machine
  private phase: GamePhase = 'INTRO';
  private stageIndex = 0;
  private hoveredTarget: AnswerIndex | null = 1;
  private lockedTarget: AnswerIndex | null = null;
  private chargeLevel = 0;
  private isCharging = false;
  private aimX = 0;
  private isRoundCelebrationActive = false;
  private pointerLookX = 0;
  private pointerLookY = 0;
  private isPaused = false;
  private accessibleMode = false;
  private lastAttempt: GameSnapshot['lastAttempt'] = null;
  private characterConfig: JammieCustomization = loadJammieCustomization();

  // Continuous Jammie scrolling state
  private introScrollProgress = 0; // 0 = flat crimson hero, 1 = on Stage 1 path
  private introScrollAnimating = false;
  private scrollMotionIntensity = 0;

  // Smooth camera tracking
  private camLookTarget = new THREE.Vector3(0, 1.25, 0);
  private camDesiredPos = new THREE.Vector3(0, 2.05, 6.2);
  private camDesiredLook = new THREE.Vector3(0, 1.25, 0);
  private cameraTweenActive = false;
  private lastProjected: ProjectedTargetPoint[] = [];

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.camera = new THREE.PerspectiveCamera(
      50,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      260,
    );
    this.camera.position.set(0, 2.05, 6.2);

    // Pure Jammie Vermilion Red backdrop on Intro, pure pitch-black #000000 void on the scrolling path
    this.scene.background = new THREE.Color('#DF1F14');
    this.scene.fog = null;

    this.hemiLight = new THREE.HemisphereLight('#FFFFFF', '#18181B', 1.15);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight('#FFFBEB', 2.15);
    this.keyLight.position.set(10, 18, 13);
    this.keyLight.castShadow = true;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 55;
    this.keyLight.shadow.camera.left = -18;
    this.keyLight.shadow.camera.right = 18;
    this.keyLight.shadow.camera.top = 18;
    this.keyLight.shadow.camera.bottom = -18;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight('#FFFFFF', 0.9);
    this.rimLight.position.set(-10, 9, -18);
    this.scene.add(this.rimLight);

    // Persistent customizable 3D Jammie Mascot character
    this.athlete = new AthleteRig('#DF1F14', this.characterConfig);
    this.scene.add(this.athlete.root);
    this.scene.add(this.roundThemeManager.root);

    this.buildIntroShowcase();
    this.initRenderer();
  }

  private initRenderer(): void {
    this.isSoftwareGl = detectSoftwareWebGL();
    try {
      const renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.shadowMap.enabled = !this.isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.setSize(this.container.clientWidth, this.container.clientHeight);
      this.camera.fov = this.getResponsiveFov(52);
      this.camera.updateProjectionMatrix();
      this.maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

      // Mandatory procedural RoomEnvironment for PBR metals & glossy surfaces
      const pmrem = new THREE.PMREMGenerator(renderer);
      this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      this.scene.environment = this.envTex;
      pmrem.dispose();

      // Build the permanent continuous 12-stage Jammie scrolling perspective path!
      this.scrollingPath = new JammieScrollingPath(this.maxAnisotropy);
      this.scrollingPath.root.visible = false;
      this.scene.add(this.scrollingPath.root);

      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';

      renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);
      renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored, false);

      this.container.appendChild(renderer.domElement);
      this.renderer = renderer;

      this.bindInputs();
      this.emitSnapshot();
      this.clock.start();
      this.tick();
    } catch (err) {
      this.callbacks.onWebGLFallback(err instanceof Error ? err.message : 'WebGL unavailable');
    }
  }

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.cancelLoop();
  };

  private handleContextRestored = (): void => {
    if (!this.disposed) {
      this.tick();
    }
  };

  private createIntroWordmarkTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 1024, 512);

    ctx.save();
    ctx.translate(512, 274);
    // Tall ultra-condensed stretched proportions matching jammie.ai hero wordmark
    ctx.scale(0.86, 1.38);
    ctx.font = '900 290px "Big Shoulders Display", "Arial Narrow", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F5F3EE';
    ctx.fillText('jammie', 0, 0);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.maxAnisotropy);
    tex.needsUpdate = true;
    return tex;
  }

  private buildIntroShowcase(): void {
    this.introShowcase.name = 'IntroShowcase';

    // Giant stretched cream "jammie" wordmark placed physically BEHIND the 3D mascot (z = -2.6)
    // so the 3D Jammie character always stands cleanly IN FRONT with zero overlap!
    this.introWordmarkTex = this.createIntroWordmarkTexture();
    this.introWordmarkMat = new THREE.MeshBasicMaterial({
      map: this.introWordmarkTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    const wordmarkPlane = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 4.2), this.introWordmarkMat);
    wordmarkPlane.position.set(0, 2.25, -2.6);
    this.introShowcase.add(wordmarkPlane);

    // Clean, minimal Jammie warm-cream floor pedestal (zero distracting floating rings!)
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.9, 0.18, 40),
      new THREE.MeshStandardMaterial({ color: '#F5F3EE', metalness: 0.04, roughness: 0.42 }),
    );
    pedestal.position.y = -0.09;
    pedestal.receiveShadow = true;

    const pedestalRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.82, 0.035, 8, 44),
      new THREE.MeshBasicMaterial({ color: '#111111' }),
    );
    pedestalRim.rotation.x = Math.PI / 2;
    pedestalRim.position.y = 0.0;

    this.introShowcase.add(pedestal, pedestalRim);

    this.scene.add(this.introShowcase);
    this.athlete.root.position.set(0, 0, 0);
    this.athlete.root.rotation.set(0, 0, 0);
    this.athlete.setPose('idle', 0);
  }

  private bindInputs(): void {
    const dom = this.renderer?.domElement;
    if (!dom) return;

    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onGlobalPointerMove, { passive: true });
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('touchstart', this.onTouchStartScroll, { passive: true });
    window.addEventListener('touchmove', this.onTouchMoveScroll, { passive: true });
  }

  private unbindInputs(): void {
    const dom = this.renderer?.domElement;
    if (dom) {
      dom.removeEventListener('pointermove', this.onPointerMove);
      dom.removeEventListener('pointerdown', this.onPointerDown);
      dom.removeEventListener('webglcontextlost', this.handleContextLost);
      dom.removeEventListener('webglcontextrestored', this.handleContextRestored);
    }
    window.removeEventListener('pointermove', this.onGlobalPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('touchstart', this.onTouchStartScroll);
    window.removeEventListener('touchmove', this.onTouchMoveScroll);
  }

  /**
   * Global cursor tracker so Jammie's 3D sculpted eyes follow your mouse arrow
   * smoothly everywhere on the landing dashboard and during gameplay!
   */
  private onGlobalPointerMove = (e: PointerEvent): void => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.pointerLookX = THREE.MathUtils.clamp((e.clientX / w) * 2 - 1, -1, 1);
    this.pointerLookY = THREE.MathUtils.clamp(-((e.clientY / h) * 2 - 1), -1, 1);
    this.athlete.setLookTarget(this.pointerLookX, this.pointerLookY);
  };

  /**
   * Authentic Jammie.ai wheel scrolling:
   * - On INTRO: scrolling down tilts the crimson hero into the continuous 3D Red->Purple->Blue path!
   * - On RESULT: scrolling down advances, pausing for round celebrations when needed.
   */
  private onWheel = (e: WheelEvent): void => {
    if (this.isPaused) return;
    if (this.phase === 'INTRO' && !this.introScrollAnimating) {
      // Ignore scrolling inside customizer panel if user hovers over a scrollable control
      const delta = e.deltaY;
      if (Math.abs(delta) < 2) return;
      this.nudgeIntroScroll(delta * 0.0014);
    } else if (this.phase === 'RESULT' && e.deltaY > 18) {
      this.requestAdvanceStage();
    }
  };

  private onTouchStartScroll = (e: TouchEvent): void => {
    if (e.touches.length === 1) {
      this.touchStartY = e.touches[0].clientY;
    }
  };

  private onTouchMoveScroll = (e: TouchEvent): void => {
    if (this.isPaused || this.touchStartY === null || e.touches.length !== 1) return;
    const currentY = e.touches[0].clientY;
    const deltaY = this.touchStartY - currentY; // swipe up = scroll forward
    if (this.phase === 'INTRO' && !this.introScrollAnimating && Math.abs(deltaY) > 6) {
      this.touchStartY = currentY;
      this.nudgeIntroScroll(deltaY * 0.0042);
    } else if (this.phase === 'RESULT' && deltaY > 42) {
      this.touchStartY = null;
      this.requestAdvanceStage();
    }
  };

  private nudgeIntroScroll(delta: number): void {
    const next = THREE.MathUtils.clamp(this.introScrollProgress + delta, 0, 1);
    if (Math.abs(next - this.introScrollProgress) < 0.001) return;
    this.introScrollProgress = next;

    // Reveal the continuous 3D path as soon as user starts scrolling down!
    if (this.scrollingPath) {
      this.scrollingPath.root.visible = next > 0.06;
      this.scrollingPath.setScrollProgress(-0.75 + next * 0.75);
    }
    this.scene.background = new THREE.Color(next > 0.18 ? '#000000' : '#DF1F14');
    this.sound.playScrollTick(next);
    this.emitSnapshot();

    if (this.introScrollProgress >= 0.82) {
      if (this.callbacks.onRequestPersonalize) {
        this.introScrollProgress = 0;
        this.scene.background = new THREE.Color('#DF1F14');
        if (this.scrollingPath) this.scrollingPath.root.visible = false;
        this.emitSnapshot();
        this.callbacks.onRequestPersonalize();
      } else {
        this.startGame();
      }
    }
  }

  private getResponsiveFov(baseFov: number): number {
    const narrowFactor = THREE.MathUtils.clamp((1.0 - this.camera.aspect) / 0.55, 0, 1);
    return baseFov + narrowFactor * 14;
  }

  private onResize = (): void => {
    if (!this.renderer) return;
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    const baseFov =
      this.phase === 'INTRO' || this.phase === 'COMPLETED'
        ? 52
        : (this.currentStage?.cameraPreset.fov ?? 50);
    this.camera.fov = this.getResponsiveFov(baseFov);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private resolveTargetFromPointer(clientX: number, clientY: number): AnswerIndex {
    if (!this.renderer || !this.currentStage) return 1;
    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouseNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    _mouseNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.aimX = THREE.MathUtils.clamp(_mouseNdc.x, -1, 1);

    const now = performance.now();
    if (now - this.lastRaycastMs > 28) {
      this.lastRaycastMs = now;
      this.raycaster.setFromCamera(_mouseNdc, this.camera);
      const colliders = this.currentStage.targets.map((t) => t.collider);
      const hits = this.raycaster.intersectObjects(colliders, false);
      if (hits.length > 0 && hits[0].object.userData.targetIndex !== undefined) {
        return hits[0].object.userData.targetIndex as AnswerIndex;
      }
    }

    if (_mouseNdc.x < -0.26) return 0;
    if (_mouseNdc.x > 0.26) return 2;
    return 1;
  }

  private canAimOrShoot(): boolean {
    return !this.isPaused && (this.phase === 'QUESTION' || this.phase === 'AIMING');
  }

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.canAimOrShoot()) return;
    const next = this.resolveTargetFromPointer(e.clientX, e.clientY);
    if (next !== this.hoveredTarget) {
      this.hoveredTarget = next;
      this.sound.playHoverTick();
      this.emitSnapshot();
    }
    if (this.phase === 'QUESTION') {
      this.phase = 'AIMING';
      this.emitSnapshot();
    }
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (!this.canAimOrShoot()) return;
    const chosen = this.resolveTargetFromPointer(e.clientX, e.clientY);
    this.hoveredTarget = chosen;
    this.isCharging = true;
    this.chargeLevel = 0.2;
    this.phase = 'AIMING';
    this.sound.playChargeStart();
    this.emitSnapshot();
  };

  private onPointerUp = (): void => {
    if (!this.isCharging || !this.canAimOrShoot()) return;
    this.isCharging = false;
    const targetIdx: AnswerIndex = this.hoveredTarget ?? 1;
    this.executeShot(targetIdx, Math.max(0.35, this.chargeLevel));
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.isRoundCelebrationActive) return;
    if (e.key === 'Escape' && this.phase !== 'INTRO' && this.phase !== 'COMPLETED') {
      this.togglePause();
      return;
    }
    if (this.isPaused) return;

    if (this.phase === 'RESULT' && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) {
      e.preventDefault();
      this.requestAdvanceStage();
      return;
    }

    if (this.phase === 'INTRO' && e.key === 'ArrowDown') {
      e.preventDefault();
      if (this.callbacks.onRequestPersonalize) {
        this.callbacks.onRequestPersonalize();
      } else {
        this.startGame();
      }
      return;
    }

    if (!this.canAimOrShoot()) return;

    const k = e.key.toLowerCase();
    if (k === '1' || k === 'a') {
      this.fireAtTarget(0);
    } else if (k === '2' || k === 'b') {
      this.fireAtTarget(1);
    } else if (k === '3' || k === 'c') {
      this.fireAtTarget(2);
    } else if (e.key === 'ArrowLeft') {
      this.hoveredTarget = Math.max(0, (this.hoveredTarget ?? 1) - 1) as AnswerIndex;
      this.sound.playHoverTick();
      this.emitSnapshot();
    } else if (e.key === 'ArrowRight') {
      this.hoveredTarget = Math.min(2, (this.hoveredTarget ?? 1) + 1) as AnswerIndex;
      this.sound.playHoverTick();
      this.emitSnapshot();
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      this.fireAtTarget(this.hoveredTarget ?? 1);
    }
  };

  // Public API

  public setQuizCategory(category: QuizCategory): void {
    this.questionManager.setCategory(category);
  }

  public setPersonalization(config: PersonalizationConfig): void {
    this.personalization = { ...config };
  }

  public playSelectionSound(): void {
    this.sound.playHoverTick();
  }

  public getEffectiveStageConfig(index: number): StageConfig {
    const baseConfig = this.questionManager.getStageConfig(index);
    const roundIndex = Math.floor(index / QUESTIONS_PER_ROUND);

    if (roundIndex === 0) {
      if (this.personalization.sport === 'cricket') {
        return { ...baseConfig, sport: 'cricket', title: 'Cricket', runwayWord: 'cricket', actionVerb: 'Smash Boundary' };
      }
      return { ...baseConfig, sport: 'football', title: 'Football', runwayWord: 'football', actionVerb: 'Curl Penalty' };
    }

    if (roundIndex === 1) {
      switch (this.personalization.destination) {
        case 'beaches':
          return { ...baseConfig, sport: 'run-to-answer', title: 'Beaches', runwayWord: 'beach', actionVerb: 'Ride Bicycle 🚲' };
        case 'city':
          return { ...baseConfig, sport: 'run-to-answer', title: 'City', runwayWord: 'city', actionVerb: 'Drive Car 🚗' };
        case 'village':
          return { ...baseConfig, sport: 'run-to-answer', title: 'Village', runwayWord: 'village', actionVerb: 'Ride Bullock Cart 🐂' };
        case 'hills':
        default:
          return { ...baseConfig, sport: 'run-to-answer', title: 'Hills', runwayWord: 'hills', actionVerb: 'Ice Skate ⛸️' };
      }
    }

    if (roundIndex === 2) {
      switch (this.personalization.cuisine) {
        case 'italian':
          return { ...baseConfig, sport: 'run-to-answer', title: 'Italian', runwayWord: 'pizza', actionVerb: 'Eat Pizza 🍕' };
        case 'indian':
          return { ...baseConfig, sport: 'run-to-answer', title: 'Indian', runwayWord: 'chole bhature', actionVerb: 'Eat Chole Bhature 🍛' };
        case 'chinese':
        default:
          return { ...baseConfig, sport: 'run-to-answer', title: 'Chinese', runwayWord: 'noodles', actionVerb: 'Eat Noodles 🥢' };
      }
    }

    // Round 4: Superhero character-specific answer-giving style!
    switch (this.personalization.superhero) {
      case 'thor':
        return { ...baseConfig, sport: 'run-to-answer', title: 'Thor', runwayWord: 'thunder', actionVerb: 'Summon Lightning ⚡' };
      case 'iron-man':
        return { ...baseConfig, sport: 'final-championship', title: 'Iron Man', runwayWord: 'repulsor', actionVerb: 'Fire Repulsor 🤖' };
      case 'hulk':
        return { ...baseConfig, sport: 'run-to-answer', title: 'Hulk', runwayWord: 'smash', actionVerb: 'Hulk Smash 💚' };
      case 'captain-america':
      default:
        return { ...baseConfig, sport: 'disc-throw', title: 'Captain America', runwayWord: 'shield', actionVerb: 'Throw Shield 🛡️' };
    }
  }

  private applyThemeForStage(index: number): void {
    const roundIndex = Math.floor(index / QUESTIONS_PER_ROUND);
    this.roundThemeManager.applyRoundTheme(this.scene, this.personalization, roundIndex);

    if (roundIndex === 0) {
      if (this.personalization.sport === 'cricket') {
        const cricketOutfit: RoundOutfitId =
          index === 0
            ? 'sport-cricket-dhoni'
            : index === 1
              ? 'sport-cricket-virat'
              : 'sport-cricket-rohit';
        this.athlete.setRoundOutfit(cricketOutfit);
      } else {
        const footballOutfit: RoundOutfitId =
          index === 0
            ? 'sport-football-ronaldo'
            : index === 1
              ? 'sport-football-messi'
              : 'sport-football-neymar';
        this.athlete.setRoundOutfit(footballOutfit);
      }
      this.athlete.setVehicle(null);
      this.athlete.setFoodProp(null);
      this.athlete.setSuperhero(null);
    } else if (roundIndex === 1) {
      const vehicleMap: Record<string, RoundVehicleId> = {
        hills: 'ice-skates',
        village: 'bulletkart',
        city: 'car',
        beaches: 'cycle',
      };
      this.athlete.setRoundOutfit(`dest-${this.personalization.destination}` as RoundOutfitId);
      this.athlete.setVehicle(vehicleMap[this.personalization.destination] ?? 'ice-skates');
      this.athlete.setFoodProp(null);
      this.athlete.setSuperhero(null);
    } else if (roundIndex === 2) {
      this.athlete.setRoundOutfit(`food-${this.personalization.cuisine}` as RoundOutfitId);
      this.athlete.setVehicle(null);
      this.athlete.setFoodProp(this.personalization.cuisine);
      this.athlete.setSuperhero(null);
    } else {
      this.athlete.setRoundOutfit(null);
      this.athlete.setVehicle(null);
      this.athlete.setFoodProp(null);
      this.athlete.setSuperhero(this.personalization.superhero);
    }
  }

  public startGame(category?: QuizCategory): void {
    if (this.introScrollAnimating) return;
    if (category) {
      this.questionManager.setCategory(category);
    }
    this.questionManager.prepareQuiz();
    this.introScrollAnimating = true;
    this.scoring.reset();
    this.stageIndex = 0;
    this.isRoundCelebrationActive = false;
    this.lastAttempt = null;
    this.isPaused = false;
    this.sound.playStageTransition();

    // Smoothly tilt/scroll from Intro into the continuous 3D Jammie path!
    const state = { t: this.introScrollProgress };
    if (this.scrollingPath) {
      this.scrollingPath.root.visible = true;
    }
    this.scene.background = new THREE.Color('#000000');

    gsap.to(state, {
      t: 1,
      duration: Math.max(0.28, (1 - this.introScrollProgress) * 0.62),
      ease: 'power2.inOut',
      onUpdate: () => {
        this.introScrollProgress = state.t;
        if (this.scrollingPath) {
          this.scrollingPath.setScrollProgress(-0.75 + state.t * 0.75);
        }
        this.emitSnapshot();
      },
      onComplete: () => {
        this.introScrollAnimating = false;
        this.introScrollProgress = 0;
        this.introShowcase.visible = false;
        this.mountStageImmediate(0);
      },
    });
  }

  public restartGame(): void {
    this.introScrollAnimating = false;
    this.introScrollProgress = 0;
    this.scoring.reset();
    this.stageIndex = 0;
    this.lastAttempt = null;
    this.isPaused = false;
    this.introShowcase.visible = false;
    if (this.scrollingPath) {
      this.scrollingPath.root.visible = true;
      this.scrollingPath.setScrollProgress(0);
    }
    this.sound.playStageTransition();
    this.mountStageImmediate(0);
  }

  public updateCharacterCustomization(next: JammieCustomization): void {
    this.characterConfig = { ...next };
    saveJammieCustomization(this.characterConfig);
    this.athlete.applyCustomization(this.characterConfig);
    this.sound.playUiPop();
    this.emitSnapshot();
  }

  public returnToLanding(): void {
    this.unloadAllStages();
    this.roundThemeManager.clear();
    this.athlete.setRoundOutfit(null);
    this.athlete.setVehicle(null);
    this.athlete.setFoodProp(null);
    this.athlete.setSuperhero(null);
    this.phase = 'INTRO';
    this.introScrollProgress = 0;
    this.introScrollAnimating = false;
    this.isPaused = false;
    this.lastAttempt = null;
    this.scene.background = new THREE.Color('#DF1F14');
    this.scene.fog = null;
    this.introShowcase.visible = true;
    if (this.scrollingPath) {
      this.scrollingPath.root.visible = false;
      this.scrollingPath.setScrollProgress(-0.75);
    }
    this.athlete.root.position.set(0, 0, 0);
    this.athlete.root.rotation.set(0, 0, 0);
    this.athlete.setPose('idle', 0);
    this.camera.fov = this.getResponsiveFov(52);
    this.camera.updateProjectionMatrix();
    this.camera.position.set(0, 2.0, 6.8);
    this.camDesiredPos.set(0, 2.0, 6.8);
    this.camDesiredLook.set(0, 1.18, 0);
    this.emitSnapshot();
  }

  public aimTargetFromUI(index: AnswerIndex): void {
    if (!this.canAimOrShoot()) return;
    if (this.hoveredTarget !== index) {
      this.hoveredTarget = index;
      this.sound.playHoverTick();
      this.emitSnapshot();
    }
  }

  public fireAtTarget(index: AnswerIndex): void {
    if (!this.canAimOrShoot()) return;
    this.hoveredTarget = index;
    this.isCharging = false;
    this.executeShot(index, 0.85);
  }

  private executeShot(targetIndex: AnswerIndex, power: number): void {
    const question = this.getCurrentQuestion();
    if (this.scoring.hasSubmitted(question.id) || !this.currentStage) return;

    this.lockedTarget = targetIndex;
    this.phase = 'ACTION';
    this.chargeLevel = 0;
    this.sound.playSportLaunch(question.sport);
    this.currentStage.triggerAction(targetIndex, power);

    const targetHit = this.currentStage.targets[targetIndex].hitPosition;
    this.camDesiredLook.set(targetHit.x * 0.45, targetHit.y * 0.75 + 0.5, targetHit.z * 0.85);
    this.emitSnapshot();
  }

  private handleProjectileImpact = (selectedIndex: AnswerIndex): void => {
    if (this.phase !== 'ACTION') return;
    const question = this.getCurrentQuestion();
    this.sound.playImpact(question.sport);

    const record = this.scoring.recordAttempt(question, selectedIndex);
    if (!record) return;

    this.lastAttempt = record;
    this.phase = 'RESULT';

    if (this.currentStage) {
      this.currentStage.showFeedback(selectedIndex, question.correctIndex);
      if (record.quality !== 'best') {
        const selectedTarget = this.currentStage.targets[selectedIndex];
        const mat = selectedTarget.accentRing.material as THREE.MeshStandardMaterial;
        const tierHex = record.quality === 'mid' ? '#146EF5' : '#E8A812';
        mat.color.set(tierHex);
        mat.emissive.set(tierHex);
        mat.emissiveIntensity = 1.85;
        if (record.quality === 'mid') {
          this.athlete.setPose('celebrate', 0);
        }
      }
    }

    setTimeout(() => {
      if (this.disposed) return;
      this.sound.playTierResult(record.quality);
    }, 110);

    this.emitSnapshot();
  };

  /**
   * Authentic Jammie Continuous 3D Path Scroll Transition!
   * Instead of cutting with a flat screen overlay, physically scrolls the entire 12-band colored
   * perspective ribbon forward underneath your Jammie while the previous stage rushes behind you
   * and the next stage glides smoothly into place from the horizon!
   */
  public advanceStage(): void {
    if (this.phase !== 'RESULT') return;
    this.isRoundCelebrationActive = false;
    const total = this.questionManager.getTotalStages();
    if (this.stageIndex + 1 >= total) {
      this.enterCompletedState();
      return;
    }

    const fromIndex = this.stageIndex;
    const toIndex = fromIndex + 1;
    this.stageIndex = toIndex;
    this.phase = 'TRANSITION';
    this.lastAttempt = null;
    this.applyThemeForStage(toIndex);
    this.sound.playStageTransition();

    // Move current stage to outgoing so it visually scrolls backward past the camera!
    this.outgoingStage = this.currentStage;
    const nextConfig = this.getEffectiveStageConfig(toIndex);

    // Spawn the incoming stage ahead on the horizon (-SEGMENT_LENGTH)
    this.currentStage = createSportsStage(nextConfig.sport, {
      scene: this.scene,
      camera: this.camera,
      athlete: this.athlete,
      stageConfig: nextConfig,
      maxAnisotropy: this.maxAnisotropy,
      isSoftwareGl: this.isSoftwareGl,
      onImpactCallback: this.handleProjectileImpact,
    });
    this.currentStage.root.position.z = -SEGMENT_LENGTH;
    this.scene.add(this.currentStage.root);

    // Athlete joyfully hops/runs forward while scrolling down the Jammie path
    this.athlete.setPose('celebrate', 0);

    const preset = this.currentStage.cameraPreset;
    this.cameraTweenActive = true;
    const scrollObj = { p: 0 };

    // Smooth camera swoop + speed FOV pulse during continuous path scroll
    gsap.to(this.camera.position, {
      x: preset.position.x,
      y: preset.position.y + 0.9,
      z: preset.position.z + 1.4,
      duration: 0.45,
      ease: 'power2.out',
      onComplete: () => {
        gsap.to(this.camera.position, {
          x: preset.position.x,
          y: preset.position.y,
          z: preset.position.z,
          duration: 0.55,
          ease: 'power2.out',
        });
      },
    });

    gsap.to(scrollObj, {
      p: 1,
      duration: 1.0,
      ease: 'power2.inOut',
      onUpdate: () => {
        if (this.disposed) return;
        const p = scrollObj.p;
        // Speed intensity peaks mid-scroll
        this.scrollMotionIntensity = Math.sin(p * Math.PI);

        // Slide the continuous 12-band Jammie path smoothly from Red -> Purple -> Blue!
        if (this.scrollingPath) {
          this.scrollingPath.setScrollProgress(fromIndex + p);
        }
        // Outgoing props rush past the camera (+Z)
        if (this.outgoingStage) {
          this.outgoingStage.root.position.z = p * SEGMENT_LENGTH;
        }
        // Incoming stage glides smoothly in from the horizon (-Z -> 0)
        if (this.currentStage) {
          this.currentStage.root.position.z = (p - 1) * SEGMENT_LENGTH;
        }
      },
      onComplete: () => {
        if (this.disposed) return;
        this.scrollMotionIntensity = 0;
        this.cameraTweenActive = false;

        // Cleanly dispose outgoing stage once behind the camera
        if (this.outgoingStage) {
          this.scene.remove(this.outgoingStage.root);
          this.outgoingStage.dispose();
          this.outgoingStage = null;
        }
        if (this.currentStage) {
          this.currentStage.root.position.z = 0;
        }

        this.camera.fov = preset.fov;
        this.camera.updateProjectionMatrix();
        this.camDesiredPos.copy(preset.position);
        this.camDesiredLook.copy(preset.lookAt);

        this.hoveredTarget = 1;
        this.lockedTarget = null;
        this.chargeLevel = 0;
        this.isCharging = false;
        this.phase = 'QUESTION';
        this.emitSnapshot();
        this.projectTargetsToViewport(true);
      },
    });

    this.emitSnapshot();
  }

  public requestAdvanceStage(): void {
    if (this.phase !== 'RESULT') return;

    const questionsCompleted = this.stageIndex + 1;
    if (questionsCompleted % QUESTIONS_PER_ROUND === 0) {
      this.isRoundCelebrationActive = true;
      this.callbacks.onRoundComplete(questionsCompleted / QUESTIONS_PER_ROUND);
      return;
    }

    this.advanceStage();
  }

  private enterCompletedState(): void {
    this.unloadAllStages();
    this.roundThemeManager.clear();
    this.athlete.setRoundOutfit(null);
    this.athlete.setVehicle(null);
    this.athlete.setFoodProp(null);
    this.athlete.setSuperhero(null);
    this.phase = 'COMPLETED';
    this.lastAttempt = null;
    this.scene.background = new THREE.Color('#000000');
    this.scene.fog = null;
    if (this.scrollingPath) {
      this.scrollingPath.root.visible = true;
      this.scrollingPath.setScrollProgress(11);
    }
    this.introShowcase.visible = true;
    this.athlete.root.position.set(0, 0, 0);
    this.athlete.root.rotation.set(0, 0, 0);
    this.athlete.setPose('celebrate', 0);
    this.camDesiredPos.set(0, 2.2, 6.4);
    this.camDesiredLook.set(0, 1.25, 0);
    this.sound.playChampionshipFanfare();
    this.emitSnapshot();
  }

  private unloadAllStages(): void {
    if (this.currentStage) {
      this.scene.remove(this.currentStage.root);
      this.currentStage.dispose();
      this.currentStage = null;
    }
    if (this.outgoingStage) {
      this.scene.remove(this.outgoingStage.root);
      this.outgoingStage.dispose();
      this.outgoingStage = null;
    }
  }

  private mountStageImmediate(index: number): void {
    this.unloadAllStages();
    const stageConfig = this.getEffectiveStageConfig(index);

    if (this.scrollingPath) {
      this.scrollingPath.root.visible = true;
      this.scrollingPath.setScrollProgress(index);
    }

    this.currentStage = createSportsStage(stageConfig.sport, {
      scene: this.scene,
      camera: this.camera,
      athlete: this.athlete,
      stageConfig,
      maxAnisotropy: this.maxAnisotropy,
      isSoftwareGl: this.isSoftwareGl,
      onImpactCallback: this.handleProjectileImpact,
    });
    this.currentStage.root.position.z = -18;
    this.scene.add(this.currentStage.root);

    // Pure pitch-black Jammie outer void with ultra-subtle distant fade so 2–3 upcoming color blocks remain crisp!
    this.scene.background = new THREE.Color('#000000');
    this.scene.fog = new THREE.Fog('#000000', 78, 165);
    this.rimLight.color.set('#FFFFFF');
    this.applyThemeForStage(index);

    const preset = this.currentStage.cameraPreset;
    this.camera.fov = this.getResponsiveFov(preset.fov);
    this.camera.updateProjectionMatrix();
    this.camDesiredPos.copy(preset.position);
    this.camDesiredLook.copy(preset.lookAt);

    // Swoop smoothly onto Stage 1 directly from the tilted crimson landing hero!
    this.camera.position.set(preset.position.x, preset.position.y + 4.8, preset.position.z + 7.2);
    this.cameraTweenActive = true;

    gsap.to(this.currentStage.root.position, {
      z: 0,
      duration: 0.72,
      ease: 'power3.out',
    });
    gsap.to(this.camera.position, {
      x: preset.position.x,
      y: preset.position.y,
      z: preset.position.z,
      duration: 0.75,
      ease: 'power3.out',
      onComplete: () => {
        this.cameraTweenActive = false;
      },
    });

    this.hoveredTarget = 1;
    this.lockedTarget = null;
    this.chargeLevel = 0;
    this.isCharging = false;
    this.lastAttempt = null;
    this.phase = 'READY';
    this.emitSnapshot();

    setTimeout(() => {
      if (!this.disposed && this.phase === 'READY') {
        this.phase = 'QUESTION';
        this.emitSnapshot();
        this.projectTargetsToViewport(true);
      }
    }, 360);
  }

  public togglePause(): void {
    if (this.phase === 'INTRO' || this.phase === 'COMPLETED') return;
    this.isPaused = !this.isPaused;
    this.isCharging = false;
    this.emitSnapshot();
  }

  public toggleAccessibleMode(): void {
    this.accessibleMode = !this.accessibleMode;
    this.emitSnapshot();
  }

  public toggleMute(): void {
    this.sound.setMuted(!this.sound.isMuted());
    this.emitSnapshot();
  }

  public toggleGroove(): void {
    this.sound.toggleGroove();
    this.emitSnapshot();
  }

  public playUiPop(): void {
    this.sound.playUiPop();
  }

  public getCurrentQuestion(): QuizQuestion {
    return this.questionManager.getQuestion(this.stageIndex);
  }

  public getCurrentStageConfig(): StageConfig {
    return this.questionManager.getStageConfig(this.stageIndex);
  }

  private emitSnapshot(): void {
    this.callbacks.onSnapshot({
      phase: this.phase,
      stageIndex: this.stageIndex,
      score: this.scoring.getScore(),
      maxScore: MAX_TOTAL_SCORE,
      hoveredTarget: this.hoveredTarget,
      lockedTarget: this.lockedTarget,
      chargeLevel: this.chargeLevel,
      lastAttempt: this.lastAttempt,
      history: this.scoring.getHistory(),
      isPaused: this.isPaused,
      accessibleMode: this.accessibleMode,
      muted: this.sound.isMuted(),
      groovePlaying: this.sound.isGroovePlaying(),
      highScore: this.scoring.getHighScore(),
      characterConfig: { ...this.characterConfig },
      introScrollProgress: this.introScrollProgress,
    });
  }

  private projectTargetsToViewport(force = false): void {
    if (!this.currentStage || !this.renderer) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const points: ProjectedTargetPoint[] = this.currentStage.targets.map((t) => {
      _projVec.copy(t.labelAnchor).project(this.camera);
      const visible = _projVec.z < 1 && _projVec.z > -1;
      return {
        index: t.index,
        x: Math.round(((_projVec.x + 1) * 0.5) * w * 2) / 2,
        y: Math.round(((-_projVec.y + 1) * 0.5) * h * 2) / 2,
        visible,
      };
    });

    const changed =
      force ||
      this.lastProjected.length !== points.length ||
      points.some((p, i) => {
        const prev = this.lastProjected[i];
        return (
          prev.visible !== p.visible ||
          Math.abs(prev.x - p.x) >= 0.75 ||
          Math.abs(prev.y - p.y) >= 0.75
        );
      });

    if (changed) {
      this.lastProjected = points;
      this.callbacks.onTargetsProjected(points);
    }
  }

  private afterDraw(cb: () => void): void {
    if (!this.renderer) return;
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private cancelLoop(): void {
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
  }

  private tick = (): void => {
    if (this.disposed || !this.renderer) return;
    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);

    if (!this.isPaused) {
      this.elapsed += dt;

      if (this.scrollingPath) {
        this.scrollingPath.setMotionIntensity(this.scrollMotionIntensity, dt);
      }

      if (this.isCharging) {
        const nextCharge = Math.min(1, this.chargeLevel + dt * 1.15);
        if (Math.abs(nextCharge - this.chargeLevel) > 0.03) {
          this.chargeLevel = nextCharge;
          this.emitSnapshot();
        } else {
          this.chargeLevel = nextCharge;
        }
      }

      if (this.phase === 'INTRO' || this.phase === 'COMPLETED') {
        const s = this.phase === 'INTRO' ? this.introScrollProgress : 0;
        const narrowFactor = THREE.MathUtils.clamp((1.0 - this.camera.aspect) / 0.52, 0, 1);
        const desiredBodyYaw = this.pointerLookX * 0.28 + Math.sin(this.elapsed * 0.75) * 0.08;
        this.athlete.root.rotation.y = THREE.MathUtils.damp(this.athlete.root.rotation.y, desiredBodyYaw, 6, dt);
        if (this.introWordmarkMat) {
          this.introWordmarkMat.opacity = Math.max(0, (1 - s * 2.2) * 0.92);
        }

        // Responsive camera framing: pulls back & lowers lookAt slightly on portrait mobile so
        // Jammie's entire body from sneakers to floating cap floats cleanly above the cream dome!
        const baseCamY = THREE.MathUtils.lerp(2.1, 2.0, narrowFactor);
        const baseCamZ = THREE.MathUtils.lerp(7.6, 10.2, narrowFactor);
        const baseLookY = THREE.MathUtils.lerp(1.22, 0.95, narrowFactor);

        const targetCamY = THREE.MathUtils.lerp(baseCamY, 5.2, s);
        const targetCamZ = THREE.MathUtils.lerp(baseCamZ, 12.6, s);
        const targetLookY = THREE.MathUtils.lerp(baseLookY, 2.0, s);
        const targetLookZ = THREE.MathUtils.lerp(0, -14, s);

        this.camera.position.x = THREE.MathUtils.damp(
          this.camera.position.x,
          Math.sin(this.elapsed * 0.4) * 0.42 * (1 - s) * (1 - narrowFactor * 0.5),
          3,
          dt,
        );
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, targetCamY, 6, dt);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetCamZ, 6, dt);
        this.camLookTarget.set(0, targetLookY, targetLookZ);
        this.camera.lookAt(this.camLookTarget);
      } else if (this.currentStage) {
        if (this.phase === 'QUESTION') {
          this.athlete.setPose('idle');
          const desiredFaceUsYaw = this.pointerLookX * 0.25 + Math.sin(this.elapsed * 0.85) * 0.08;
          this.athlete.root.rotation.y = THREE.MathUtils.damp(this.athlete.root.rotation.y, desiredFaceUsYaw, 7, dt);
        } else if (this.phase === 'AIMING') {
          this.currentStage.updateAim(this.aimX, this.hoveredTarget ?? 1, this.chargeLevel, dt, this.elapsed);
        } else if (this.phase === 'RESULT') {
          const desiredFaceUsYaw = this.pointerLookX * 0.2 + Math.sin(this.elapsed * 1.1) * 0.08;
          this.athlete.root.rotation.y = THREE.MathUtils.damp(this.athlete.root.rotation.y, desiredFaceUsYaw, 5, dt);
        }

        if (this.canAimOrShoot() && !this.cameraTweenActive) {
          const preset = this.currentStage.cameraPreset;
          this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, preset.position.x + this.aimX * 1.25, 4, dt);
          this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, preset.position.y, 4, dt);
          this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, preset.position.z, 4, dt);
        }
        this.currentStage.update(dt, this.elapsed);
        this.roundThemeManager.update(this.elapsed);

        this.camLookTarget.x = THREE.MathUtils.damp(this.camLookTarget.x, this.camDesiredLook.x, 5, dt);
        this.camLookTarget.y = THREE.MathUtils.damp(this.camLookTarget.y, this.camDesiredLook.y, 5, dt);
        this.camLookTarget.z = THREE.MathUtils.damp(this.camLookTarget.z, this.camDesiredLook.z, 5, dt);
        this.camera.lookAt(this.camLookTarget);
        if (this.phase !== 'TRANSITION') {
          this.projectTargetsToViewport();
        }
      }

      this.athlete.update(dt, this.elapsed);
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    this.cancelLoop();
    this.unbindInputs();
    this.unloadAllStages();
    this.roundThemeManager.dispose();
    this.sound.dispose();
    if (this.scrollingPath) {
      this.scrollingPath.dispose();
      this.scrollingPath = null;
    }
    this.athlete.dispose();
    if (this.introWordmarkTex) this.introWordmarkTex.dispose();
    if (this.introWordmarkMat) this.introWordmarkMat.dispose();
    if (this.envTex) this.envTex.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      if (this.renderer.domElement.parentNode === this.container) {
        this.container.removeChild(this.renderer.domElement);
      }
      this.renderer = null;
    }
  }
}
