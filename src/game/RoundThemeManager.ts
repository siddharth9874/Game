import * as THREE from 'three';
import {
  CuisineThemeId,
  DestinationThemeId,
  getRoundThemeOption,
  PersonalizationConfig,
  SportThemeId,
  SuperheroThemeId,
} from './PersonalizationConfig';

/**
 * Dynamically builds and swaps 3D round environments, path overlays,
 * and roadside/background props based on the player's 4-round personalization.
 */
export class RoundThemeManager {
  public readonly root = new THREE.Group();
  private activeKey = '';
  private animatedProps: THREE.Object3D[] = [];
  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];

  constructor() {
    this.root.name = 'RoundThemeEnvironment';
  }

  private trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  private trackMat<T extends THREE.Material>(mat: T): T {
    this.materials.push(mat);
    return mat;
  }

  private createThemedPathTexture(bgHex: string, word: string, accentHex: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1536;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle side lane borders
    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.28;
    ctx.fillRect(0, 0, 14, canvas.height);
    ctx.fillRect(canvas.width - 14, 0, 14, canvas.height);

    // Giant slanted lowercase theme word matching the chosen sport / destination / cuisine / hero
    ctx.save();
    ctx.translate(canvas.width * 0.5, canvas.height * 0.56);
    ctx.rotate(0.22);
    ctx.font = '800 185px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(word.toLowerCase(), 0, 0);
    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }

  public clear(): void {
    while (this.root.children.length > 0) {
      this.root.remove(this.root.children[0]);
    }
    this.animatedProps = [];
    for (const geo of this.geometries) geo.dispose();
    for (const mat of this.materials) {
      (mat as THREE.MeshStandardMaterial).map?.dispose();
      (mat as THREE.MeshStandardMaterial).emissiveMap?.dispose();
      mat.dispose();
    }
    this.geometries = [];
    this.materials = [];
    this.activeKey = '';
  }

  public applyRoundTheme(
    scene: THREE.Scene,
    config: PersonalizationConfig,
    roundIndex: number,
  ): void {
    const themeOpt = getRoundThemeOption(config, roundIndex);
    const key = `${roundIndex}:${themeOpt.id}`;
    if (this.activeKey === key) return;

    this.clear();
    this.activeKey = key;

    // Update sky/background & subtle fog tint
    scene.background = new THREE.Color(themeOpt.skyHex);
    scene.fog = new THREE.FogExp2(themeOpt.skyHex, 0.011);

    // Solid themed path runner covering any hardcoded stage words underneath
    const pathTex = this.createThemedPathTexture(themeOpt.pathHex, themeOpt.label, themeOpt.accentHex);
    const pathGeo = this.trackGeo(new THREE.PlaneGeometry(17.6, 44));
    const pathMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        map: pathTex,
        emissive: new THREE.Color('#FFFFFF'),
        emissiveMap: pathTex,
        emissiveIntensity: 0.32,
        roughness: 0.85,
      }),
    );
    const pathOverlay = new THREE.Mesh(pathGeo, pathMat);
    pathOverlay.rotation.x = -Math.PI / 2;
    pathOverlay.position.set(0, 0.025, -16);
    this.root.add(pathOverlay);

    // Wide themed ground surround so the entire background matches the round's theme
    const surround = new THREE.Mesh(
      this.trackGeo(new THREE.PlaneGeometry(76, 64)),
      this.trackMat(
        new THREE.MeshStandardMaterial({
          color: themeOpt.pathHex,
          roughness: 0.92,
        }),
      ),
    );
    surround.rotation.x = -Math.PI / 2;
    surround.position.set(0, -0.06, -18);
    this.root.add(surround);

    if (roundIndex === 0) {
      this.buildSportProps(config.sport);
    } else if (roundIndex === 1) {
      this.buildDestinationProps(config.destination);
    } else if (roundIndex === 2) {
      this.buildCuisineProps(config.cuisine);
    } else {
      this.buildSuperheroProps(config.superhero);
    }
  }

  private buildSportProps(sport: SportThemeId): void {
    const towerGeo = this.trackGeo(new THREE.BoxGeometry(0.45, 9, 0.45));
    const towerMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.6 }));
    const lightPanelGeo = this.trackGeo(new THREE.BoxGeometry(2.2, 0.9, 0.35));
    const lightPanelMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: '#FFFBEB',
        emissive: '#FEF08A',
        emissiveIntensity: 1.8,
      }),
    );

    // Stadium tiered stands + sitting crowd on left, right, and far grandstand
    const tierMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.78 }));
    const seatMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85 }));

    const palette =
      sport === 'cricket'
        ? ['#1D4ED8', '#F97316', '#FACC15', '#F5F3EE', '#109E5B']
        : ['#DF1F14', '#38BDF8', '#FACC15', '#F5F3EE', '#146EF5'];

    const spectatorBodyGeo = this.trackGeo(new THREE.BoxGeometry(0.46, 0.56, 0.36));
    const spectatorHeadGeo = this.trackGeo(new THREE.SphereGeometry(0.18, 8, 8));
    const headMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#E2A884', roughness: 0.6 }));
    const jerseyMats = palette.map((hex) =>
      this.trackMat(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55 })),
    );

    for (const side of [-1, 1]) {
      for (let tier = 0; tier < 3; tier += 1) {
        const tierX = side * (13.4 + tier * 2.15);
        const tierY = 0.7 + tier * 1.25;
        const stand = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.2, 1.35, 38)), tierMat);
        stand.position.set(tierX, tierY, -16);
        this.root.add(stand);

        const bench = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.85, 0.16, 36)), seatMat);
        bench.position.set(tierX - side * 0.35, tierY + 0.74, -16);
        this.root.add(bench);

        // Individual sitting spectators along the tier
        for (let rowZ = -32; rowZ <= 0; rowZ += 1.45) {
          const jMat = jerseyMats[Math.abs(Math.round(rowZ * 3 + tier + side)) % jerseyMats.length];
          const body = new THREE.Mesh(spectatorBodyGeo, jMat);
          body.position.set(tierX - side * 0.25, tierY + 1.08, rowZ);
          const head = new THREE.Mesh(spectatorHeadGeo, headMat);
          head.position.set(tierX - side * 0.25, tierY + 1.52, rowZ);
          this.animatedProps.push(body, head);
          this.root.add(body, head);
        }
      }
    }

    // Far end grandstand + sitting crowd
    for (let tier = 0; tier < 3; tier += 1) {
      const backY = 0.8 + tier * 1.25;
      const backZ = -33.5 - tier * 1.9;
      const backStand = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(34, 1.35, 2.0)), tierMat);
      backStand.position.set(0, backY, backZ);
      this.root.add(backStand);

      for (let rowX = -15; rowX <= 15; rowX += 1.5) {
        const jMat = jerseyMats[Math.abs(Math.round(rowX * 2 + tier)) % jerseyMats.length];
        const body = new THREE.Mesh(spectatorBodyGeo, jMat);
        body.position.set(rowX, backY + 1.05, backZ + 0.2);
        const head = new THREE.Mesh(spectatorHeadGeo, headMat);
        head.position.set(rowX, backY + 1.48, backZ + 0.2);
        this.root.add(body, head);
      }
    }

    // Stadium floodlights on both flanks
    for (const side of [-1, 1]) {
      for (const zPos of [-10, -24]) {
        const tower = new THREE.Mesh(towerGeo, towerMat);
        tower.position.set(side * 11.5, 4.5, zPos);
        this.root.add(tower);

        const panel = new THREE.Mesh(lightPanelGeo, lightPanelMat);
        panel.position.set(side * 11.1, 8.8, zPos);
        panel.rotation.y = side * -0.45;
        this.root.add(panel);
      }
    }

    // Wide stadium ground surround so the background matches the chosen sport
    const surroundColor =
      sport === 'cricket' ? '#115E38' : sport === 'football' ? '#136535' : '#C97B35';
    const surround = new THREE.Mesh(
      this.trackGeo(new THREE.PlaneGeometry(72, 60)),
      this.trackMat(new THREE.MeshStandardMaterial({ color: surroundColor, roughness: 0.92 })),
    );
    surround.rotation.x = -Math.PI / 2;
    surround.position.set(0, -0.05, -18);
    this.root.add(surround);

    if (sport === 'cricket') {
      // Proper Cricket Stadium: 22-yard pitch, white batting/bowling creases, stumps + bails at both ends, boundary rope, & scoreboard
      const pitchMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#D6B686', roughness: 0.9 }));
      const pitch = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(3.6, 36)), pitchMat);
      pitch.rotation.x = -Math.PI / 2;
      pitch.position.set(0, 0.04, -15);
      this.root.add(pitch);

      // White crease lines
      const creaseMat = this.trackMat(new THREE.MeshBasicMaterial({ color: '#FFFFFF' }));
      for (const zPos of [-2, -26]) {
        const crease = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(4.2, 0.14)), creaseMat);
        crease.rotation.x = -Math.PI / 2;
        crease.position.set(0, 0.05, zPos);
        this.root.add(crease);
      }

      // Gold/cream boundary rope
      const ropeMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#E8A812', emissive: '#E8A812', emissiveIntensity: 0.45 }));
      const ropeGeo = this.trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 38, 8));
      for (const side of [-1, 1]) {
        const rope = new THREE.Mesh(ropeGeo, ropeMat);
        rope.rotation.x = Math.PI / 2;
        rope.position.set(side * 9.5, 0.14, -16);
        this.root.add(rope);
      }

      // Wooden stumps + bails at both ends
      const stumpGeo = this.trackGeo(new THREE.CylinderGeometry(0.075, 0.075, 1.45, 8));
      const bailGeo = this.trackGeo(new THREE.BoxGeometry(0.28, 0.06, 0.06));
      const stumpMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#FDE68A' }));
      for (const side of [-1, 1]) {
        for (const zPos of [-6, -22]) {
          for (let i = -1; i <= 1; i += 1) {
            const stump = new THREE.Mesh(stumpGeo, stumpMat);
            stump.position.set(side * 8.1 + i * 0.24, 0.72, zPos);
            this.root.add(stump);
          }
          const bail = new THREE.Mesh(bailGeo, stumpMat);
          bail.position.set(side * 8.1, 1.48, zPos);
          this.root.add(bail);
        }
      }

      // Stadium scoreboard at far end
      const board = new THREE.Mesh(
        this.trackGeo(new THREE.BoxGeometry(10, 2.8, 0.5)),
        this.trackMat(new THREE.MeshStandardMaterial({ color: '#0F172A', emissive: '#109E5B', emissiveIntensity: 0.35 })),
      );
      board.position.set(0, 5.8, -32.5);
      this.root.add(board);
    } else if (sport === 'football') {
      // Proper Football Stadium: Striped green grass, center circle, halfway line, penalty boxes, goalposts + mesh nets, corner flags
      const stripeMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#1B8A49', roughness: 0.9 }));
      for (let i = 0; i < 6; i += 1) {
        const stripe = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(15, 3.2)), stripeMat);
        stripe.rotation.x = -Math.PI / 2;
        stripe.position.set(0, 0.03, -2 - i * 6.4);
        this.root.add(stripe);
      }

      const lineMat = this.trackMat(new THREE.MeshBasicMaterial({ color: '#F5F3EE', transparent: true, opacity: 0.85 }));
      const lineGeo = this.trackGeo(new THREE.PlaneGeometry(13.5, 0.22));
      for (const zPos of [-4, -12, -20, -28]) {
        const line = new THREE.Mesh(lineGeo, lineMat);
        line.rotation.x = -Math.PI / 2;
        line.position.set(0, 0.045, zPos);
        this.root.add(line);
      }

      // Center circle
      const circle = new THREE.Mesh(this.trackGeo(new THREE.RingGeometry(2.6, 2.85, 32)), lineMat);
      circle.rotation.x = -Math.PI / 2;
      circle.position.set(0, 0.045, -14);
      this.root.add(circle);

      // Full 3D goalposts + white mesh net + corner flags
      const postGeo = this.trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 3.2, 8));
      const crossbarGeo = this.trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 4.4, 8));
      const postMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#F8FAFC' }));
      const netMat = this.trackMat(new THREE.MeshBasicMaterial({ color: '#F8FAFC', wireframe: true, transparent: true, opacity: 0.45 }));
      for (const side of [-1, 1]) {
        const p1 = new THREE.Mesh(postGeo, postMat);
        p1.position.set(side * 9.2, 1.6, -13);
        const p2 = new THREE.Mesh(postGeo, postMat);
        p2.position.set(side * 9.2, 1.6, -17.4);
        const bar = new THREE.Mesh(crossbarGeo, postMat);
        bar.rotation.x = Math.PI / 2;
        bar.position.set(side * 9.2, 3.2, -15.2);
        const goalNet = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.4, 3.1, 4.3)), netMat);
        goalNet.position.set(side * 9.9, 1.55, -15.2);
        this.root.add(p1, p2, bar, goalNet);
      }
    } else {
      // Proper Volleyball Stadium: Court boundary lines, attack lines, tall red-and-white antennas, taut net, referee stand
      const courtLineMat = this.trackMat(new THREE.MeshBasicMaterial({ color: '#FFFBEB', transparent: true, opacity: 0.9 }));
      for (const zPos of [-8, -14, -20]) {
        const line = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(13, 0.22)), courtLineMat);
        line.rotation.x = -Math.PI / 2;
        line.position.set(0, 0.045, zPos);
        this.root.add(line);
      }

      const postMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#146EF5' }));
      const antennaMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#DF1F14' }));
      const postGeo = this.trackGeo(new THREE.CylinderGeometry(0.13, 0.13, 4.4, 8));
      const antGeo = this.trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 1.1, 8));
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(postGeo, postMat);
        post.position.set(side * 7.6, 2.2, -14);
        const ant = new THREE.Mesh(antGeo, antennaMat);
        ant.position.set(side * 7.4, 4.5, -14);
        this.root.add(post, ant);
      }

      const topTape = new THREE.Mesh(
        this.trackGeo(new THREE.BoxGeometry(15.2, 0.14, 0.08)),
        this.trackMat(new THREE.MeshStandardMaterial({ color: '#FFFFFF' })),
      );
      topTape.position.set(0, 3.95, -14);
      this.root.add(topTape);

      const netMat = this.trackMat(
        new THREE.MeshBasicMaterial({ color: '#F8FAFC', wireframe: true, transparent: true, opacity: 0.78 }),
      );
      const net = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(15, 1.7, 18, 5)), netMat);
      net.position.set(0, 3.1, -14);
      this.root.add(net);
    }
  }

  private buildDestinationProps(destination: DestinationThemeId): void {
    if (destination === 'city') {
      // Neon skyscrapers with lit windows
      const winMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: '#38BDF8', emissive: '#38BDF8', emissiveIntensity: 1.5 }),
      );
      const bldgMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.5 }));
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i += 1) {
          const h = 7 + (i % 3) * 3.5;
          const bldg = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(3.2, h, 3.2)), bldgMat);
          bldg.position.set(side * 12, h / 2, -7 - i * 7);
          this.root.add(bldg);

          const strip = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.25, h * 0.75, 0.25)), winMat);
          strip.position.set(side * 10.35, h * 0.5, -7 - i * 7);
          this.root.add(strip);
        }
      }
    } else if (destination === 'beaches') {
      // Palm trees + turquoise wave strips
      const trunkMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#92400E', roughness: 0.9 }));
      const frondMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#16A34A', roughness: 0.7 }));
      const waveMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: '#06B6D4', emissive: '#0891B2', emissiveIntensity: 0.5 }),
      );
      for (const side of [-1, 1]) {
        const ocean = new THREE.Mesh(this.trackGeo(new THREE.PlaneGeometry(8, 42)), waveMat);
        ocean.rotation.x = -Math.PI / 2;
        ocean.position.set(side * 13.5, 0.01, -16);
        this.root.add(ocean);

        for (let i = 0; i < 3; i += 1) {
          const z = -8 - i * 9;
          const trunk = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.22, 0.35, 5.2, 7)), trunkMat);
          trunk.position.set(side * 10.2, 2.6, z);
          trunk.rotation.z = side * 0.14;
          this.root.add(trunk);

          const crown = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(2.1, 1.4, 6)), frondMat);
          crown.position.set(side * 9.8, 5.4, z);
          this.root.add(crown);
        }
      }
    } else if (destination === 'village') {
      // Warm cottages, lush village trees & grazing farm animals
      const wallMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#FEF3C7', roughness: 0.85 }));
      const roofMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#B45309', roughness: 0.8 }));
      const trunkMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.9 }));
      const treeMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.8 }));
      const cowMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#F5F3EE', roughness: 0.75 }));
      const spotMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#292524', roughness: 0.8 }));
      const sheepMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#FEFCE8', roughness: 0.9 }));

      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i += 1) {
          const z = -8 - i * 9;
          const house = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.8, 2.2, 2.8)), wallMat);
          house.position.set(side * 12.2, 1.1, z);
          this.root.add(house);

          const roof = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(2.4, 1.6, 4)), roofMat);
          roof.position.set(side * 12.2, 3, z);
          roof.rotation.y = Math.PI / 4;
          this.root.add(roof);

          // Village tree with trunk + double canopy
          const trunk = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.22, 0.3, 2.1, 8)), trunkMat);
          trunk.position.set(side * 10.4, 1.05, z - 4.2);
          const canopy = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(1.45, 10, 10)), treeMat);
          canopy.position.set(side * 10.4, 2.65, z - 4.2);
          const canopyTop = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(1.05, 8, 8)), treeMat);
          canopyTop.position.set(side * 10.4, 3.65, z - 4.2);
          this.root.add(trunk, canopy, canopyTop);

          // Grazing cow near pasture
          const cowX = side * 9.6;
          const cowZ = z + 2.2;
          const cowBody = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.95, 0.56, 0.52)), cowMat);
          cowBody.position.set(cowX, 0.52, cowZ);
          cowBody.rotation.y = side * 0.4;
          const cowSpot = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.4, 0.35, 0.55)), spotMat);
          cowSpot.position.set(cowX, 0.56, cowZ);
          cowSpot.rotation.y = side * 0.4;
          const cowHead = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.32, 0.3, 0.3)), cowMat);
          cowHead.position.set(cowX - side * 0.52, 0.68, cowZ + 0.12);
          this.root.add(cowBody, cowSpot, cowHead);

          // Fluffy grazing sheep nearby
          const sheepX = side * 11.1;
          const sheepZ = z - 2.1;
          const sheepBody = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.36, 8, 8)), sheepMat);
          sheepBody.scale.set(1.25, 0.9, 0.9);
          sheepBody.position.set(sheepX, 0.38, sheepZ);
          const sheepHead = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.16, 8, 8)), spotMat);
          sheepHead.position.set(sheepX - side * 0.42, 0.44, sheepZ);
          this.root.add(sheepBody, sheepHead);
        }
      }

      // Far horizon treeline
      for (let tx = -14; tx <= 14; tx += 4.5) {
        const trunk = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.22, 0.3, 2.2, 8)), trunkMat);
        trunk.position.set(tx, 1.1, -33);
        const canopy = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(1.6, 10, 10)), treeMat);
        canopy.position.set(tx, 2.8, -33);
        this.root.add(trunk, canopy);
      }
    } else {
      // Hills: lush rolling green mounds + pine trees
      const hillMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.9 }));
      const pineMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#166534', roughness: 0.85 }));
      const trunkMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#78350F', roughness: 0.9 }));
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i += 1) {
          const z = -6 - i * 8;
          const hill = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(4.2, 12, 10)), hillMat);
          hill.scale.set(1.4, 0.78, 1.4);
          hill.position.set(side * 13, 0.8, z);
          this.root.add(hill);

          const trunk = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 1.8, 7)), trunkMat);
          trunk.position.set(side * 10.2, 0.9, z - 3);
          const cone = new THREE.Mesh(this.trackGeo(new THREE.ConeGeometry(1.2, 2.8, 7)), pineMat);
          cone.position.set(side * 10.2, 2.6, z - 3);
          this.root.add(trunk, cone);
        }
      }
    }
  }

  private buildCuisineProps(cuisine: CuisineThemeId): void {
    const darkWoodMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#451A03', roughness: 0.85 }));
    const goldMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: '#FDE047', emissive: '#F59E0B', emissiveIntensity: 0.9 }),
    );

    if (cuisine === 'indian') {
      // Indian Dhaba & Spice Bazaar: colourful canopies, marigold garlands & glowing brass diyas
      const saffronMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#F97316', roughness: 0.6 }));
      const magentaMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#DB2777', roughness: 0.6 }));
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i += 1) {
          const z = -7 - i * 9;
          const stall = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.6, 1.5, 2.8)), darkWoodMat);
          stall.position.set(side * 10.6, 0.75, z);
          const canopy = new THREE.Mesh(
            this.trackGeo(new THREE.ConeGeometry(2.3, 1.2, 4)),
            i % 2 === 0 ? saffronMat : magentaMat,
          );
          canopy.position.set(side * 10.6, 2.8, z);
          canopy.rotation.y = Math.PI / 4;

          const diya = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.35, 10, 10)), goldMat);
          diya.position.set(side * 8.8, 2.4, z);
          this.animatedProps.push(diya);
          this.root.add(stall, canopy, diya);
        }
      }
    } else if (cuisine === 'chinese') {
      // Chinese Night Market: crimson archway gates & glowing red paper lanterns
      const redMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: '#DF1F14', emissive: '#B91C1C', emissiveIntensity: 0.95 }),
      );
      const pillarMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#7F1D1D', roughness: 0.5 }));
      for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i += 1) {
          const z = -6 - i * 7.5;
          const post = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 4.4, 10)), pillarMat);
          post.position.set(side * 8.8, 2.2, z);
          const arm = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.4, 0.14, 0.14)), goldMat);
          arm.position.set(side * 8.2, 4.2, z);

          const lantern = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.68, 12, 12)), redMat);
          lantern.scale.set(1, 1.25, 1);
          lantern.position.set(side * 7.7, 3.4, z);
          this.animatedProps.push(lantern);
          this.root.add(post, arm, lantern);
        }
      }
    } else {
      // Italian Trattoria Piazza: warm stone arches, red-white cafe tables & glowing street lamps
      const stoneMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#D6B686', roughness: 0.85 }));
      const redClothMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#DC2626', roughness: 0.7 }));
      const greenMat = this.trackMat(new THREE.MeshStandardMaterial({ color: '#15803D', roughness: 0.6 }));
      for (const side of [-1, 1]) {
        for (let i = 0; i < 3; i += 1) {
          const z = -7 - i * 9;
          const arch = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(2.6, 3.6, 2.6)), stoneMat);
          arch.position.set(side * 11.4, 1.8, z);

          const tableTop = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 16)), redClothMat);
          tableTop.position.set(side * 8.8, 1.1, z);
          const tableLeg = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.1, 0.15, 1.1, 8)), darkWoodMat);
          tableLeg.position.set(side * 8.8, 0.55, z);

          const lamp = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.32, 10, 10)), goldMat);
          lamp.position.set(side * 8.8, 3.8, z);
          const bush = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.65, 8, 8)), greenMat);
          bush.position.set(side * 9.8, 0.65, z - 3.5);
          this.animatedProps.push(lamp);
          this.root.add(arch, tableTop, tableLeg, lamp, bush);
        }
      }
    }
  }

  private buildSuperheroProps(hero: SuperheroThemeId): void {
    const heroColors: Record<SuperheroThemeId, string> = {
      thor: '#38BDF8',
      hulk: '#4ADE80',
      'iron-man': '#FACC15',
      'captain-america': '#3B82F6',
    };
    const hex = heroColors[hero];
    const energyMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 1.6,
        roughness: 0.25,
      }),
    );

    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i += 1) {
        const z = -8 - i * 8;
        const pylon = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.22, 0.35, 5.2, 6)), energyMat);
        pylon.position.set(side * 9.5, 2.6, z);
        this.root.add(pylon);

        const floatingOrb = new THREE.Mesh(this.trackGeo(new THREE.OctahedronGeometry(0.7)), energyMat);
        floatingOrb.position.set(side * 9.5, 5.9, z);
        this.root.add(floatingOrb);
        this.animatedProps.push(floatingOrb);
      }
    }
  }

  public update(elapsed: number): void {
    for (let i = 0; i < this.animatedProps.length; i += 1) {
      const obj = this.animatedProps[i];
      obj.position.y += Math.sin(elapsed * 3.6 + i * 0.45) * 0.0028;
    }
  }

  public dispose(): void {
    this.clear();
  }
}
